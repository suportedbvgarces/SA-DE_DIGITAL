// Armazenamento dos dados do sistema no Supabase.
//
// Mantém a mesma interface que as telas já usam (base44.entities.X.list/get/filter/create/update/delete).
// Os registros ficam na tabela saude_registros, protegida por RLS: só as funções saude_*
// mexem nela, e todas exigem uma sessão válida de matrícula.

import { rpcSessao } from './supabase';

const ENTITIES = ['Patient', 'Appointment', 'Professional', 'HealthUnit', 'MedicalRecord', 'Medication'];

// Ordenação no formato do Base44: 'campo' (crescente) ou '-campo' (decrescente).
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

export const base44 = {
  entities: Object.fromEntries(ENTITIES.map(nome => [nome, criarEntidade(nome)])),
};

// Backup: exporta e importa todos os cadastros (usado em Configurações; importar é só para admin).
export async function exportarBackup() {
  const dados = {};
  for (const nome of ENTITIES) dados[nome] = await base44.entities[nome].list();
  return { sistema: 'saude-digital', versao: 1, gerado_em: new Date().toISOString(), dados };
}

export async function importarBackup(backup) {
  if (!backup || backup.sistema !== 'saude-digital' || typeof backup.dados !== 'object') {
    throw new Error('Arquivo de backup inválido.');
  }
  return rpcSessao('saude_importar', { p_dados: backup.dados });
}
