// Armazenamento dos dados do sistema no Supabase.
//
// Mantém a mesma interface que as telas já usam (db.entities.X.list/get/filter/create/update/delete).
// Os registros ficam na tabela saude_registros, protegida por RLS: só as funções saude_*
// mexem nela, e todas exigem uma sessão válida de matrícula.

import { rpcSessao } from './supabase';

const ENTITIES = ['Patient', 'Appointment', 'Professional', 'HealthUnit', 'MedicalRecord', 'Medication'];

// Ordenação: 'campo' (crescente) ou '-campo' (decrescente).
function ordenar(lista, sort) {
  if (!sort) return lista;
  const desc = sort.startsWith('-');
  const campo = desc ? sort.slice(1) : sort;
  return [...lista].sort((a, b) => {
    const va = a[campo] ?? '';
    const vb = b[campo] ?? '';
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
}

function criarEntidade(entidade) {
  const todos = async () => (await rpcSessao('saude_listar', { p_entidade: entidade })) || [];
  return {
    async list(sort = '-created_date', limit) {
      const lista = ordenar(await todos(), sort);
      return limit ? lista.slice(0, limit) : lista;
    },
    async filter(criterios = {}, sort = '-created_date', limit) {
      const lista = (await todos()).filter(item => Object.entries(criterios).every(([k, v]) => item[k] === v));
      const ordenada = ordenar(lista, sort);
      return limit ? ordenada.slice(0, limit) : ordenada;
    },
    async get(id) {
      const item = (await todos()).find(x => x.id === id);
      if (!item) throw new Error('Registro não encontrado.');
      return item;
    },
    create(dados) {
      return rpcSessao('saude_salvar', { p_entidade: entidade, p_id: null, p_dados: dados });
    },
    update(id, dados) {
      return rpcSessao('saude_salvar', { p_entidade: entidade, p_id: id, p_dados: dados });
    },
    async delete(id) {
      await rpcSessao('saude_excluir', { p_entidade: entidade, p_id: id });
      return { id };
    },
  };
}

export const db = {
  entities: Object.fromEntries(ENTITIES.map(nome => [nome, criarEntidade(nome)])),
};

// Backup: exporta e importa todos os cadastros (usado em Configurações; importar é só para admin).
export async function exportarBackup() {
  const dados = {};
  for (const nome of ENTITIES) dados[nome] = await db.entities[nome].list();
  return { sistema: 'saude-digital', versao: 1, gerado_em: new Date().toISOString(), dados };
}

export async function importarBackup(backup) {
  if (!backup || backup.sistema !== 'saude-digital' || typeof backup.dados !== 'object') {
    throw new Error('Arquivo de backup inválido.');
  }
  return rpcSessao('saude_importar', { p_dados: backup.dados });
}

// ---- Dados da versão anterior, que ficavam só no navegador ----
// Na primeira entrada, envia esses cadastros ao servidor (sem apagar nada lá) e guarda
// uma cópia no navegador com outro nome, por segurança.
const LOCAL_PREFIX = 'saude-digital-dados:';
const LOCAL_ENVIADO = 'saude-digital-dados-enviados:';
const LOCAL_CHAVES = {
  Patient: 'patients', Appointment: 'appointments', Professional: 'professionals',
  HealthUnit: 'health-units', MedicalRecord: 'medical-records', Medication: 'medications',
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function novoUuid() {
  if (globalThis.crypto?.randomUUID) { try { return crypto.randomUUID(); } catch { /* sem HTTPS */ } }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export async function enviarDadosLocais() {
  let storage;
  try { storage = window.localStorage; } catch { return 0; }
  const dados = {};
  let existe = false;
  for (const [nome, chave] of Object.entries(LOCAL_CHAVES)) {
    try {
      const lista = JSON.parse(storage.getItem(LOCAL_PREFIX + chave));
      if (Array.isArray(lista) && lista.length) { dados[nome] = lista; existe = true; }
    } catch { /* ignora */ }
  }
  if (!existe) return 0;

  // Ids antigos que não são UUID ganham um novo, e as ligações (paciente, profissional, unidade) acompanham.
  const troca = {};
  for (const lista of Object.values(dados)) {
    for (const item of lista) if (item?.id && !UUID.test(item.id)) troca[item.id] = novoUuid();
  }
  for (const lista of Object.values(dados)) {
    for (const item of lista) {
      for (const [k, v] of Object.entries(item || {})) {
        if ((k === 'id' || k.endsWith('_id')) && typeof v === 'string' && troca[v]) item[k] = troca[v];
      }
    }
  }

  const total = await rpcSessao('saude_mesclar', { p_dados: dados });
  for (const chave of Object.values(LOCAL_CHAVES)) {
    const v = storage.getItem(LOCAL_PREFIX + chave);
    if (v !== null) { storage.setItem(LOCAL_ENVIADO + chave, v); storage.removeItem(LOCAL_PREFIX + chave); }
  }
  return total;
}
