// Conexão com o Supabase (projeto compartilhado com o Mão Amiga; as tabelas do
// Saúde Digital usam o prefixo saude_ e só são acessadas pelas funções saude_*).
// A chave publicável é pública por natureza: a proteção está no banco (RLS + sessão).

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qieyvgplcqpmvwlokqkb.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_-CCI1iR40PnGOancvmNX3g_1AwVH6VJ';

const TOKEN_KEY = 'saude-digital-token';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY));

export const EVENTO_SESSAO_EXPIRADA = 'saude-digital:sessao-expirada';

export async function rpc(nome, args = {}) {
  let resp;
  try {
    resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nome}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Verifique a internet e tente de novo.');
  }
  const texto = await resp.text();
  const corpo = texto ? JSON.parse(texto) : null;
  if (!resp.ok) {
    const msg = corpo?.message || 'Erro no servidor.';
    if (corpo?.code === '28000' && /Sessão expirada/.test(msg)) {
      setToken(null);
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }
    throw new Error(msg);
  }
  return corpo;
}

// Chamada que exige usuário logado.
export function rpcSessao(nome, args = {}) {
  return rpc(nome, { p_token: getToken(), ...args });
}
