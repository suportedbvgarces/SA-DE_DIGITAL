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
  // crypto.subtle só existe em HTTPS ou localhost. Aberto pelo IP da rede (ex.: no celular),
  // o navegador não oferece; nesse caso usa o cálculo SHA-256 abaixo, com o mesmo resultado.
  if (globalThis.crypto?.subtle) {
    try {
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch { /* usa o cálculo alternativo */ }
  }
  return sha256Hex(bytes);
}

function sha256Hex(bytes) {
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const len = bytes.length;
  const total = Math.ceil((len + 9) / 64) * 64;
  const msg = new Uint8Array(total);
  msg.set(bytes);
  msg[len] = 0x80;
  const bits = len * 8;
  const dv = new DataView(msg.buffer);
  dv.setUint32(total - 8, Math.floor(bits / 0x100000000));
  dv.setUint32(total - 4, bits >>> 0);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  const W = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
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
