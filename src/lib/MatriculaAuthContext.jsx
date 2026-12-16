import React, { createContext, useContext, useState } from 'react';

// ATENÇÃO: os usuários ficam salvos só neste navegador (localStorage), com a senha
// guardada como hash SHA-256. Serve para testes. Para uso real com vários computadores,
// o cadastro precisa ir para um servidor (ex.: Supabase Auth).

const MatriculaAuthContext = createContext(null);
const USERS_KEY = 'saude-digital-usuarios';
const SESSION_KEY = 'saude-digital-sessao';
export const SENHA_INICIAL = '1234@';

export async function hashSenha(senha) {
  const bytes = new TextEncoder().encode(String(senha));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}


function loadUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch { /* ignora */ }
  return null;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

const normaliza = (m) => String(m || '').trim().toUpperCase();

export function MatriculaAuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadUsers() || []);
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null; } catch { return null; }
  });
  const [locked, setLocked] = useState(false);

  // Garante que exista o administrador padrão (ADM001 / 1234@, troca obrigatória no 1º acesso).
  const getUsers = async () => {
    let list = loadUsers();
    if (!list) {
      list = [{ matricula: 'ADM001', name: 'Administrador', role: 'admin', passwordHash: await hashSenha(SENHA_INICIAL), mustChangePassword: true }];
      saveUsers(list);
      setUsers(list);
    }
    return list;
  };

  const persist = (list) => { saveUsers(list); setUsers(list); };

  const startSession = (user) => {
    const session = { matricula: user.matricula, name: user.name, role: user.role, mustChangePassword: !!user.mustChangePassword };
    setCurrentUser(session);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  };

  const login = async (matricula, password) => {
    const list = await getUsers();
    const user = list.find(u => u.matricula === normaliza(matricula));
    if (!user || user.passwordHash !== await hashSenha(password)) return false;
    startSession(user);
    setLocked(false);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(SESSION_KEY);
  };

  const verifyPassword = async (input) => {
    if (!currentUser) return false;
    const list = await getUsers();
    const user = list.find(u => u.matricula === currentUser.matricula);
    return !!user && user.passwordHash === await hashSenha(input);
  };

  // Retorna mensagem de erro, ou null se deu certo.
  const changePassword = async (senhaAtual, novaSenha) => {
    if (!(await verifyPassword(senhaAtual))) return 'A senha atual está incorreta.';
    if (String(novaSenha).length < 6) return 'A nova senha precisa ter pelo menos 6 caracteres.';
    if (novaSenha === SENHA_INICIAL) return 'Escolha uma senha diferente da senha inicial.';
    if (novaSenha === senhaAtual) return 'A nova senha precisa ser diferente da atual.';
    const hash = await hashSenha(novaSenha);
    const list = (await getUsers()).map(u => u.matricula === currentUser.matricula ? { ...u, passwordHash: hash, mustChangePassword: false } : u);
    persist(list);
    startSession(list.find(u => u.matricula === currentUser.matricula));
    return null;
  };

  const addUser = async ({ matricula, name, role }) => {
    if (currentUser?.role !== 'admin') return 'Apenas administradores podem cadastrar usuários.';
    const m = normaliza(matricula);
    if (!m || !String(name || '').trim()) return 'Preencha matrícula e nome.';
    const list = await getUsers();
    if (list.some(u => u.matricula === m)) return `A matrícula ${m} já está cadastrada.`;
    persist([...list, { matricula: m, name: String(name).trim(), role: role === 'admin' ? 'admin' : 'user', passwordHash: await hashSenha(SENHA_INICIAL), mustChangePassword: true }]);
    return null;
  };

  const resetPassword = async (matricula) => {
    if (currentUser?.role !== 'admin') return 'Apenas administradores podem redefinir senhas.';
    const hash = await hashSenha(SENHA_INICIAL);
    persist((await getUsers()).map(u => u.matricula === matricula ? { ...u, passwordHash: hash, mustChangePassword: true } : u));
    return null;
  };

  const removeUser = async (matricula) => {
    if (currentUser?.role !== 'admin') return 'Apenas administradores podem remover usuários.';
    if (matricula === currentUser.matricula) return 'Você não pode remover o próprio usuário.';
    const list = await getUsers();
    const alvo = list.find(u => u.matricula === matricula);
    if (alvo?.role === 'admin' && list.filter(u => u.role === 'admin').length <= 1) return 'O sistema precisa de pelo menos um administrador.';
    persist(list.filter(u => u.matricula !== matricula));
    return null;
  };

  return (
    <MatriculaAuthContext.Provider value={{
      currentUser, users, locked, setLocked,
      login, logout, verifyPassword, changePassword, addUser, resetPassword, removeUser, ensureUsers: getUsers,
    }}>
      {children}
    </MatriculaAuthContext.Provider>
  );
}

export const useMatriculaAuth = () => useContext(MatriculaAuthContext);
