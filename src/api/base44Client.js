import { supabase } from '@/lib/supabase';

// Mesma interface que as telas já usavam (base44.entities.X.list/create/update/delete),
// agora ligada ao Supabase. Quem decide o que cada papel pode fazer é o banco (RLS), não este arquivo.
const TABELAS = {
  Patient: 'patients', Appointment: 'appointments', Professional: 'professionals',
  HealthUnit: 'health_units', MedicalRecord: 'medical_records', Medication: 'medications',
};
const SOMENTE_SERVIDOR = ['id', 'created_date', 'created_by'];

function limpar(dados) {
  const out = {};
  for (const [k, v] of Object.entries(dados || {})) {
    if (SOMENTE_SERVIDOR.includes(k)) continue;
    out[k] = v === '' || v === undefined ? null : v;
  }
  return out;
}

function erroAmigavel(error) {
  const e = new Error(
    error.code === '42501' ? 'Você não tem permissão para esta ação.'
    : error.code === '23514' ? 'Algum campo está fora do limite ou do formato permitido.'
    : error.code === '23502' ? 'Preencha os campos obrigatórios.'
    : error.code === '22007' || error.code === '22008' ? 'Data inválida.'
    : error.code === '22P02' ? 'Algum valor está em formato inválido.'
    : 'Não foi possível concluir a operação.'
  );
  e.code = error.code;
  return e;
}

function entidade(nome) {
  const tabela = TABELAS[nome];
  return {
    async list(ordem = '-created_date', limite = 1000) {
      const desc = String(ordem).startsWith('-');
      const campo = String(ordem).replace(/^-/, '') || 'created_date';
      const { data, error } = await supabase.from(tabela).select('*').order(campo, { ascending: !desc }).limit(limite);
      if (error) throw erroAmigavel(error);
      return data;
    },
    async create(dados) {
      const { data, error } = await supabase.from(tabela).insert(limpar(dados)).select().single();
      if (error) throw erroAmigavel(error);
      return data;
    },
    async update(id, dados) {
      const { data, error } = await supabase.from(tabela).update(limpar(dados)).eq('id', id).select();
      if (error) throw erroAmigavel(error);
      if (!data?.length) throw new Error('Você não tem permissão para alterar este registro.');
      return data[0];
    },
    async delete(id) {
      const { data, error } = await supabase.from(tabela).delete().eq('id', id).select('id');
      if (error) throw erroAmigavel(error);
      if (!data?.length) throw new Error('Apenas administradores podem excluir registros.');
      return true;
    },
  };
}

export const base44 = {
  entities: Object.fromEntries(Object.keys(TABELAS).map((n) => [n, entidade(n)])),
};
