import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { supabase, emailDe, chamarFuncao } from '@/lib/supabase';

// Login real pelo Supabase Auth. A matrícula vira um e-mail interno (nunca é enviado e-mail).
// Papéis: admin, clinico, recepcao. As permissões de verdade ficam no banco (RLS).

const AuthContext = createContext(null);
const OCIOSO_MS = 15 * 60 * 1000; // sai sozinho após 15 minutos sem uso

async function carregarPerfil(userId) {
  const { data } = await supabase.from('perfis').select('id, matricula, nome, papel, ativo, trocar_senha').eq('id', userId).maybeSingle();
  if (!data || !data.ativo) return null;
  return { id: data.id, matricula: data.matricula, name: data.nome, role: data.papel, mustChangePassword: data.trocar_senha };
}

export function MatriculaAuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [locked, setLocked] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    let vivo = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session ? await carregarPerfil(data.session.user.id) : null;
      if (vivo) { setCurrentUser(u); setCarregando(false); }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') setCurrentUser(null);
    });
    return () => { vivo = false; sub.subscription.unsubscribe(); };
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    if (!currentUser) return undefined;
    const reiniciar = () => { clearTimeout(timer.current); timer.current = setTimeout(logout, OCIOSO_MS); };
    const eventos = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    eventos.forEach((e) => window.addEventListener(e, reiniciar, { passive: true }));
    reiniciar();
    return () => { eventos.forEach((e) => window.removeEventListener(e, reiniciar)); clearTimeout(timer.current); };
  }, [currentUser, logout]);

  const login = async (matricula, senha) => {
    if (!String(matricula).trim() || !senha) return false;
    const { data, error } = await supabase.auth.signInWithPassword({ email: emailDe(matricula), password: senha });
    if (error || !data.user) return false;
    const u = await carregarPerfil(data.user.id);
    if (!u) { await supabase.auth.signOut(); return false; }
    setCurrentUser(u);
    setLocked(false);
    return true;
  };

  // Confere de novo a senha de quem já está logado (usado pelas telas com cadeado).
  const verifyPassword = async (senha) => {
    if (!currentUser || !senha) return false;
    const { error } = await supabase.auth.signInWithPassword({ email: emailDe(currentUser.matricula), password: senha });
    return !error;
  };

  // Devolve mensagem de erro, ou null se deu certo.
  const changePassword = async (atual, nova) => {
    const r = await chamarFuncao({ acao: 'trocar_senha', atual, nova });
    if (r.erro) return r.erro;
    // A senha mudou no servidor: entra de novo com a nova.
    const { error } = await supabase.auth.signInWithPassword({ email: emailDe(currentUser.matricula), password: nova });
    if (error) { await logout(); return 'Senha alterada. Entre novamente com a nova senha.'; }
    setCurrentUser(await carregarPerfil(currentUser.id));
    return null;
  };

  return (
    <AuthContext.Provider value={{ currentUser, carregando, locked, setLocked, login, logout, verifyPassword, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useMatriculaAuth = () => useContext(AuthContext);

// Atalhos de permissão só para esconder botões. O banco recusa de qualquer jeito.
export const podeVerProntuarios = (u) => ['admin', 'clinico'].includes(u?.role);
export const ehAdmin = (u) => u?.role === 'admin';
export const NOMES_PAPEL = { admin: 'Administrador', clinico: 'Clínico', recepcao: 'Recepção' };
