import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configurado = Boolean(url && key);

// A sessão fica só na aba (sessionStorage): fechou a aba, saiu do sistema.
export const supabase = configurado
  ? createClient(url, key, {
      auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    })
  : null;

export const emailDe = (matricula) => `${String(matricula).trim().toLowerCase()}@usuarios.saudedigital.app`;

// Chama a função de servidor "gerir-usuarios". Devolve { ok, ...dados } ou { erro }.
export async function chamarFuncao(corpo) {
  const { data, error } = await supabase.functions.invoke('gerir-usuarios', { body: corpo });
  if (error) {
    try {
      const j = await error.context.json();
      return { erro: j.erro || 'Não foi possível concluir.' };
    } catch {
      return { erro: 'Não foi possível concluir. Tente de novo.' };
    }
  }
  return data;
}
