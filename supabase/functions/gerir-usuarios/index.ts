// Função de servidor: cria, redefine e remove usuários e troca a própria senha.
// Usa a chave de serviço que o Supabase injeta no servidor. Ela NUNCA vai para o app.
import { createClient } from "npm:@supabase/supabase-js@2";

const DOMINIO = "usuarios.saudedigital.app";
const emailDe = (m: string) => `${m.toLowerCase()}@${DOMINIO}`;
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const resp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

function senhaTemporaria(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
  const nums = "23456789";
  const todos = letras + nums;
  const b = crypto.getRandomValues(new Uint32Array(12));
  const out = Array.from(b, (x) => todos[x % todos.length]);
  out[0] = letras[b[0] % letras.length];
  out[1] = nums[b[1] % nums.length];
  return out.join("");
}

function senhaFraca(s: string): string | null {
  if (s.length < 10) return "A senha precisa ter pelo menos 10 caracteres.";
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return "Use letras e números na senha.";
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return resp({ erro: "Método não permitido." }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth = req.headers.get("Authorization") ?? "";

  const doUsuario = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: eu } = await doUsuario.auth.getUser();
  if (eu || !user) return resp({ erro: "Sessão inválida." }, 401);

  const admin = createClient(url, service, { auth: { persistSession: false } });
  const { data: perfil } = await admin.from("perfis").select("*").eq("id", user.id).maybeSingle();
  if (!perfil || !perfil.ativo) return resp({ erro: "Acesso negado." }, 403);

  let corpo: Record<string, any>;
  try { corpo = await req.json(); } catch { return resp({ erro: "Pedido inválido." }, 400); }
  const acao = String(corpo.acao ?? "");

  // Qualquer usuário logado troca a própria senha (inclusive na primeira entrada).
  if (acao === "trocar_senha") {
    const atual = String(corpo.atual ?? "");
    const nova = String(corpo.nova ?? "");
    const fraca = senhaFraca(nova);
    if (fraca) return resp({ erro: fraca }, 400);
    if (nova === atual) return resp({ erro: "A nova senha precisa ser diferente da atual." }, 400);
    const teste = createClient(url, anon, { auth: { persistSession: false } });
    const { error: ea } = await teste.auth.signInWithPassword({ email: emailDe(perfil.matricula), password: atual });
    if (ea) return resp({ erro: "A senha atual está incorreta." }, 400);
    const { error: ep } = await admin.auth.admin.updateUserById(user.id, { password: nova });
    if (ep) return resp({ erro: "Não foi possível trocar a senha." }, 400);
    await admin.from("perfis").update({ trocar_senha: false }).eq("id", user.id);
    return resp({ ok: true });
  }

  // O resto é só para administradores com a senha já trocada.
  if (perfil.papel !== "admin" || perfil.trocar_senha) return resp({ erro: "Acesso negado." }, 403);

  if (acao === "criar") {
    const matricula = String(corpo.matricula ?? "").trim().toUpperCase();
    const nome = String(corpo.nome ?? "").trim();
    const papel = ["admin", "clinico", "recepcao"].includes(corpo.papel) ? corpo.papel : "recepcao";
    if (!/^[A-Z0-9]{3,20}$/.test(matricula)) return resp({ erro: "Matrícula: 3 a 20 letras ou números, sem espaços." }, 400);
    if (nome.length < 2 || nome.length > 120) return resp({ erro: "Informe o nome." }, 400);
    const senha = senhaTemporaria();
    const { data: novo, error: ec } = await admin.auth.admin.createUser({
      email: emailDe(matricula), password: senha, email_confirm: true,
    });
    if (ec || !novo.user) return resp({ erro: `Não foi possível criar. A matrícula ${matricula} pode já existir.` }, 400);
    const { error: ei } = await admin.from("perfis").insert({
      id: novo.user.id, matricula, nome, papel, trocar_senha: true, ativo: true,
    });
    if (ei) {
      await admin.auth.admin.deleteUser(novo.user.id);
      return resp({ erro: `Não foi possível criar. A matrícula ${matricula} pode já existir.` }, 400);
    }
    return resp({ ok: true, matricula, senha_temporaria: senha });
  }

  if (acao === "redefinir") {
    const id = String(corpo.id ?? "");
    const { data: alvo } = await admin.from("perfis").select("id,matricula").eq("id", id).maybeSingle();
    if (!alvo) return resp({ erro: "Usuário não encontrado." }, 404);
    const senha = senhaTemporaria();
    const { error: ep } = await admin.auth.admin.updateUserById(id, { password: senha });
    if (ep) return resp({ erro: "Não foi possível redefinir." }, 400);
    await admin.from("perfis").update({ trocar_senha: true }).eq("id", id);
    return resp({ ok: true, matricula: alvo.matricula, senha_temporaria: senha });
  }

  if (acao === "ativar" || acao === "desativar") {
    const id = String(corpo.id ?? "");
    if (id === user.id) return resp({ erro: "Você não pode desativar o próprio usuário." }, 400);
    const { data: alvo } = await admin.from("perfis").select("papel,ativo").eq("id", id).maybeSingle();
    if (!alvo) return resp({ erro: "Usuário não encontrado." }, 404);
    if (acao === "desativar" && alvo.papel === "admin") {
      const { count } = await admin.from("perfis").select("id", { count: "exact", head: true })
        .eq("papel", "admin").eq("ativo", true);
      if ((count ?? 0) <= 1) return resp({ erro: "O sistema precisa de pelo menos um administrador ativo." }, 400);
    }
    await admin.from("perfis").update({ ativo: acao === "ativar" }).eq("id", id);
    return resp({ ok: true });
  }

  if (acao === "remover") {
    const id = String(corpo.id ?? "");
    if (id === user.id) return resp({ erro: "Você não pode remover o próprio usuário." }, 400);
    const { data: alvo } = await admin.from("perfis").select("papel,ativo").eq("id", id).maybeSingle();
    if (!alvo) return resp({ erro: "Usuário não encontrado." }, 404);
    if (alvo.papel === "admin" && alvo.ativo) {
      const { count } = await admin.from("perfis").select("id", { count: "exact", head: true })
        .eq("papel", "admin").eq("ativo", true);
      if ((count ?? 0) <= 1) return resp({ erro: "O sistema precisa de pelo menos um administrador ativo." }, 400);
    }
    const { error: er } = await admin.auth.admin.deleteUser(id);
    if (er) return resp({ erro: "Não foi possível remover." }, 400);
    return resp({ ok: true });
  }

  return resp({ erro: "Ação desconhecida." }, 400);
});
