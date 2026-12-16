// Armazenamento dos dados do sistema.
//
// Mantém a mesma interface que as telas já usam (base44.entities.X.list/get/create/update/delete),
// mas grava os registros no próprio navegador (localStorage), como já é feito com os usuários.
// Para usar com vários computadores ao mesmo tempo, troque só este arquivo por um servidor
// (ex.: Supabase); as telas não precisam mudar.

const PREFIX = 'saude-digital-dados:';

const ENTITIES = {
  Patient: 'patients',
  Appointment: 'appointments',
  Professional: 'professionals',
  HealthUnit: 'health-units',
  MedicalRecord: 'medical-records',
  Medication: 'medications',
};

function novoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try { return crypto.randomUUID(); } catch { /* contexto sem HTTPS: usa o alternativo */ }
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

function ler(chave) {
  try {
    const dados = JSON.parse(localStorage.getItem(PREFIX + chave));
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function gravar(chave, lista) {
  try {
    localStorage.setItem(PREFIX + chave, JSON.stringify(lista));
  } catch (e) {
    throw new Error('Não foi possível salvar: o armazenamento do navegador está cheio ou bloqueado.');
  }
}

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

function criarEntidade(chave) {
  return {
    async list(sort = '-created_date', limit) {
      const lista = ordenar(ler(chave), sort);
      return limit ? lista.slice(0, limit) : lista;
    },
    async filter(criterios = {}, sort = '-created_date', limit) {
      const lista = ler(chave).filter(item => Object.entries(criterios).every(([k, v]) => item[k] === v));
      const ordenada = ordenar(lista, sort);
      return limit ? ordenada.slice(0, limit) : ordenada;
    },
    async get(id) {
      const item = ler(chave).find(x => x.id === id);
      if (!item) throw new Error('Registro não encontrado.');
      return item;
    },
    async create(dados) {
      const agora = new Date().toISOString();
      const item = { ...dados, id: novoId(), created_date: agora, updated_date: agora };
      gravar(chave, [...ler(chave), item]);
      return item;
    },
    async update(id, dados) {
      const lista = ler(chave);
      const i = lista.findIndex(x => x.id === id);
      if (i === -1) throw new Error('Registro não encontrado.');
      const item = { ...lista[i], ...dados, id, created_date: lista[i].created_date, updated_date: new Date().toISOString() };
      lista[i] = item;
      gravar(chave, lista);
      return item;
    },
    async delete(id) {
      gravar(chave, ler(chave).filter(x => x.id !== id));
      return { id };
    },
  };
}

export const base44 = {
  entities: Object.fromEntries(Object.entries(ENTITIES).map(([nome, chave]) => [nome, criarEntidade(chave)])),
};

// Backup: exporta e importa todos os cadastros (usado em Configurações).
export function exportarBackup() {
  return {
    sistema: 'saude-digital',
    versao: 1,
    gerado_em: new Date().toISOString(),
    dados: Object.fromEntries(Object.entries(ENTITIES).map(([nome, chave]) => [nome, ler(chave)])),
  };
}

export function importarBackup(backup) {
  if (!backup || backup.sistema !== 'saude-digital' || typeof backup.dados !== 'object') {
    throw new Error('Arquivo de backup inválido.');
  }
  let total = 0;
  for (const [nome, chave] of Object.entries(ENTITIES)) {
    const lista = backup.dados[nome];
    if (Array.isArray(lista)) { gravar(chave, lista); total += lista.length; }
  }
  return total;
}
