import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { rpc, rpcSessao, getToken, setToken, EVENTO_SESSAO_EXPIRADA } from '@/api/supabase';
import { enviarDadosLocais } from '@/api/dados';
import { queryClientInstance } from '@/lib/query-client';

// Login por matrícula guardado no Supabase (tabela saude_usuarios, senha com bcrypt).
// A sessão é um token aleatório que vale 12 horas desde o último uso; fica no sessionStorage
// e some ao fechar a aba. Após 5 senhas erradas, a matrícula fica bloqueada por 5 minutos.

const MatriculaAuthContext = createContext(null);
const SESSION_KEY = 'saude-digital-sessao';
export const SENHA_INICIAL = '1234@';

const lerSessao = () => {
  if (!getToken()) return null;
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null; } catch { return null; }
};

export function MatriculaAuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(lerSessao);
  const [locked, setLocked] = useState(false);

  const guardar = (user) => {
    const sessao = user ? { matricula: user.matricula, name: user.name, role: user.role, mustChangePassword: !!user.mustChangePassword } : null;
    setCurrentUser(sessao);
    sessao ? sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessao)) : sessionStorage.removeItem(SESSION_KEY);
  };

  // Confere com o servidor se a sessão salva ainda vale (e atualiza nome/papel).
  useEffect(() => {
    if (getToken()) rpcSessao('saude_eu').then(guardar).catch(() => {});
    const expirou = () => guardar(null);
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, expirou);
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, expirou);
  }, []);

  // Retorna true, false (matrícula/senha erradas) ou lança erro com mensagem.
  const login = async (matricula, password) => {
    const r = await rpc('saude_login', { p_matricula: matricula, p_senha: password });
    if (!r) return false;
    setToken(r.token);
    guardar(r);
    setLocked(false);
    // Cadastros que ficaram no navegador na versão anterior vão para o servidor.
    enviarDadosLocais().then(n => {
      if (n > 0) {
        toast.success(`${n} cadastro(s) deste aparelho foram enviados ao servidor.`);
        queryClientInstance.invalidateQueries();
      }
    }).catch(e => toast.error(`Não foi possível enviar os cadastros deste aparelho: ${e.message}`));
    return true;
  };

  const logout = () => {
    const token = getToken();
    if (token) rpc('saude_logout', { p_token: token }).catch(() => {});
    setToken(null);
    guardar(null);
    setUsers([]);
  };

  const verifyPassword = async (input) => {
    try { return !!(await rpcSessao('saude_verificar_senha', { p_senha: input })); } catch { return false; }
  };

  const tentar = async (fn) => { try { return await fn(); } catch (e) { return e.message; } };

  const refreshUsers = async () => {
    if (currentUser?.role !== 'admin') return [];
    const lista = await rpcSessao('saude_usuarios_listar').catch(() => []);
    setUsers(lista || []);
    return lista;
  };

  // Retornam mensagem de erro, ou null se deu certo.
  const changePassword = (senhaAtual, novaSenha) => tentar(async () => {
    const msg = await rpcSessao('saude_trocar_senha', { p_atual: senhaAtual, p_nova: novaSenha });
    if (!msg) guardar({ ...currentUser, mustChangePassword: false });
    return msg;
  });

  const addUser = ({ matricula, name, role }) => tentar(async () => {
    const msg = await rpcSessao('saude_usuario_criar', { p_matricula: matricula, p_nome: name, p_papel: role });
    if (!msg) await refreshUsers();
    return msg;
  });

  const resetPassword = (matricula) => tentar(async () => {
    const msg = await rpcSessao('saude_usuario_redefinir', { p_matricula: matricula });
    if (!msg) await refreshUsers();
    return msg;
  });

  const removeUser = (matricula) => tentar(async () => {
    const msg = await rpcSessao('saude_usuario_remover', { p_matricula: matricula });
    if (!msg) await refreshUsers();
    return msg;
  });

  return (
    <MatriculaAuthContext.Provider value={{
      currentUser, users, locked, setLocked,
      login, logout, verifyPassword, changePassword, addUser, resetPassword, removeUser, ensureUsers: refreshUsers,
    }}>
      {children}
    </MatriculaAuthContext.Provider>
  );
}

export const useMatriculaAuth = () => useContext(MatriculaAuthContext);
