-- Saúde Digital no Supabase (projeto compartilhado com o Mão Amiga).
-- Tabelas próprias com prefixo saude_; não usa auth.users, então não dispara o
-- gatilho ao_criar_usuario do Mão Amiga. RLS ligado sem políticas: a API não lê
-- nem grava as tabelas direto; tudo passa pelas funções saude_*, que exigem sessão.
-- Já aplicado no projeto qieyvgplcqpmvwlokqkb.

create table public.saude_usuarios (
  matricula text primary key check (matricula ~ '^[A-Z0-9._-]{2,30}$'),
  nome text not null check (char_length(nome) between 1 and 120),
  papel text not null default 'user' check (papel in ('admin','user')),
  senha_hash text not null,               -- bcrypt (pgcrypto)
  trocar_senha boolean not null default true,
  falhas int not null default 0,          -- 5 erros seguidos = bloqueio de 5 minutos
  bloqueado_ate timestamptz,
  criado_em timestamptz not null default now()
);

create table public.saude_sessoes (
  token uuid primary key default gen_random_uuid(),
  matricula text not null references public.saude_usuarios(matricula) on delete cascade,
  expira_em timestamptz not null default now() + interval '12 hours'
);
create index saude_sessoes_matricula_idx on public.saude_sessoes(matricula);

create table public.saude_registros (
  id uuid primary key default gen_random_uuid(),
  entidade text not null check (entidade in ('Patient','Appointment','Professional','HealthUnit','MedicalRecord','Medication')),
  dados jsonb not null default '{}'::jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  criado_por text,
  atualizado_por text
);
create index saude_registros_entidade_idx on public.saude_registros(entidade, created_date desc);

alter table public.saude_usuarios enable row level security;
alter table public.saude_sessoes enable row level security;
alter table public.saude_registros enable row level security;
revoke all on public.saude_usuarios, public.saude_sessoes, public.saude_registros from anon, authenticated;

-- ---------- Funções internas ----------
create function public.saude__usuario_da_sessao(p_token uuid)
returns public.saude_usuarios language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios;
begin
  select us.* into u from public.saude_sessoes s join public.saude_usuarios us on us.matricula = s.matricula
   where s.token = p_token and s.expira_em > now();
  if u.matricula is null then raise exception 'Sessão expirada. Entre novamente.' using errcode = '28000'; end if;
  update public.saude_sessoes set expira_em = now() + interval '12 hours' where token = p_token;
  return u;
end $$;

create function public.saude__exige_admin(p_token uuid)
returns public.saude_usuarios language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios := public.saude__usuario_da_sessao(p_token);
begin
  if u.papel <> 'admin' then raise exception 'Apenas administradores podem fazer isso.' using errcode = '42501'; end if;
  return u;
end $$;

create function public.saude__json_usuario(u public.saude_usuarios)
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('matricula', u.matricula, 'name', u.nome, 'role', u.papel, 'mustChangePassword', u.trocar_senha)
$$;

create function public.saude__json_registro(r public.saude_registros)
returns jsonb language sql immutable set search_path = '' as $$
  select r.dados || jsonb_build_object('id', r.id, 'created_date', r.created_date, 'updated_date', r.updated_date)
$$;

-- ---------- Login e usuários ----------
create function public.saude_login(p_matricula text, p_senha text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios; v_token uuid;
begin
  select * into u from public.saude_usuarios where matricula = upper(trim(p_matricula));
  if u.matricula is null then return null; end if;
  if u.bloqueado_ate is not null and u.bloqueado_ate > now() then
    raise exception 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' using errcode = '28000';
  end if;
  if u.senha_hash <> extensions.crypt(p_senha, u.senha_hash) then
    update public.saude_usuarios
       set bloqueado_ate = case when falhas + 1 >= 5 then now() + interval '5 minutes' else null end,
           falhas = case when falhas + 1 >= 5 then 0 else falhas + 1 end
     where matricula = u.matricula;
    return null;
  end if;
  update public.saude_usuarios set falhas = 0, bloqueado_ate = null where matricula = u.matricula;
  delete from public.saude_sessoes where expira_em < now();
  insert into public.saude_sessoes (matricula) values (u.matricula) returning token into v_token;
  return public.saude__json_usuario(u) || jsonb_build_object('token', v_token);
end $$;

create function public.saude_logout(p_token uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.saude_sessoes where token = p_token
$$;

create function public.saude_eu(p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin return public.saude__json_usuario(public.saude__usuario_da_sessao(p_token)); end $$;

create function public.saude_verificar_senha(p_token uuid, p_senha text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios := public.saude__usuario_da_sessao(p_token);
begin return u.senha_hash = extensions.crypt(p_senha, u.senha_hash); end $$;

create function public.saude_trocar_senha(p_token uuid, p_atual text, p_nova text)
returns text language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios := public.saude__usuario_da_sessao(p_token);
begin
  if u.senha_hash <> extensions.crypt(p_atual, u.senha_hash) then return 'A senha atual está incorreta.'; end if;
  if char_length(p_nova) < 6 then return 'A nova senha precisa ter pelo menos 6 caracteres.'; end if;
  if p_nova = '1234@' then return 'Escolha uma senha diferente da senha inicial.'; end if;
  if p_nova = p_atual then return 'A nova senha precisa ser diferente da atual.'; end if;
  update public.saude_usuarios set senha_hash = extensions.crypt(p_nova, extensions.gen_salt('bf')), trocar_senha = false
   where matricula = u.matricula;
  return null;
end $$;

create function public.saude_usuarios_listar(p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.saude__exige_admin(p_token);
  return coalesce((select jsonb_agg(public.saude__json_usuario(x) order by x.criado_em) from public.saude_usuarios x), '[]'::jsonb);
end $$;

create function public.saude_usuario_criar(p_token uuid, p_matricula text, p_nome text, p_papel text)
returns text language plpgsql security definer set search_path = '' as $$
declare m text := upper(trim(p_matricula));
begin
  perform public.saude__exige_admin(p_token);
  if m = '' or coalesce(trim(p_nome), '') = '' then return 'Preencha matrícula e nome.'; end if;
  if m !~ '^[A-Z0-9._-]{2,30}$' then return 'A matrícula deve ter de 2 a 30 letras, números, ponto, hífen ou sublinhado.'; end if;
  if exists (select 1 from public.saude_usuarios where matricula = m) then return format('A matrícula %s já está cadastrada.', m); end if;
  insert into public.saude_usuarios (matricula, nome, papel, senha_hash, trocar_senha)
  values (m, trim(p_nome), case when p_papel = 'admin' then 'admin' else 'user' end, extensions.crypt('1234@', extensions.gen_salt('bf')), true);
  return null;
end $$;

create function public.saude_usuario_redefinir(p_token uuid, p_matricula text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  perform public.saude__exige_admin(p_token);
  update public.saude_usuarios set senha_hash = extensions.crypt('1234@', extensions.gen_salt('bf')), trocar_senha = true, falhas = 0, bloqueado_ate = null
   where matricula = p_matricula;
  delete from public.saude_sessoes where matricula = p_matricula;
  return null;
end $$;

create function public.saude_usuario_remover(p_token uuid, p_matricula text)
returns text language plpgsql security definer set search_path = '' as $$
declare eu public.saude_usuarios := public.saude__exige_admin(p_token); alvo public.saude_usuarios;
begin
  if p_matricula = eu.matricula then return 'Você não pode remover o próprio usuário.'; end if;
  select * into alvo from public.saude_usuarios where matricula = p_matricula;
  if alvo.papel = 'admin' and (select count(*) from public.saude_usuarios where papel = 'admin') <= 1 then
    return 'O sistema precisa de pelo menos um administrador.';
  end if;
  delete from public.saude_usuarios where matricula = p_matricula;
  return null;
end $$;

-- ---------- Cadastros (pacientes, agenda, prontuários, etc.) ----------
create function public.saude_listar(p_token uuid, p_entidade text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.saude__usuario_da_sessao(p_token);
  return coalesce((select jsonb_agg(public.saude__json_registro(r) order by r.created_date desc)
                     from public.saude_registros r where r.entidade = p_entidade), '[]'::jsonb);
end $$;

create function public.saude_salvar(p_token uuid, p_entidade text, p_id uuid, p_dados jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios := public.saude__usuario_da_sessao(p_token); r public.saude_registros;
  d jsonb := coalesce(p_dados, '{}'::jsonb) - 'id' - 'created_date' - 'updated_date';
begin
  if jsonb_typeof(d) <> 'object' then raise exception 'Dados inválidos.'; end if;
  if p_id is null then
    insert into public.saude_registros (entidade, dados, criado_por, atualizado_por)
    values (p_entidade, d, u.matricula, u.matricula) returning * into r;
  else
    update public.saude_registros set dados = dados || d, updated_date = now(), atualizado_por = u.matricula
     where id = p_id and entidade = p_entidade returning * into r;
    if r.id is null then raise exception 'Registro não encontrado.'; end if;
  end if;
  return public.saude__json_registro(r);
end $$;

create function public.saude_excluir(p_token uuid, p_entidade text, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.saude__usuario_da_sessao(p_token);
  delete from public.saude_registros where id = p_id and entidade = p_entidade;
end $$;

create function public.saude_importar(p_token uuid, p_dados jsonb)
returns int language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios := public.saude__exige_admin(p_token); ent text; item jsonb; total int := 0; v_id uuid;
begin
  for ent in select k from jsonb_object_keys(p_dados) k
             where k in ('Patient','Appointment','Professional','HealthUnit','MedicalRecord','Medication')
               and jsonb_typeof(p_dados -> k) = 'array' loop
    delete from public.saude_registros where entidade = ent;
    for item in select * from jsonb_array_elements(p_dados -> ent) loop
      begin v_id := (item ->> 'id')::uuid; exception when others then v_id := gen_random_uuid(); end;
      insert into public.saude_registros (id, entidade, dados, created_date, updated_date, criado_por, atualizado_por)
      values (coalesce(v_id, gen_random_uuid()), ent, item - 'id' - 'created_date' - 'updated_date',
              coalesce((item ->> 'created_date')::timestamptz, now()), coalesce((item ->> 'updated_date')::timestamptz, now()),
              u.matricula, u.matricula)
      on conflict (id) do nothing;
      total := total + 1;
    end loop;
  end loop;
  return total;
end $$;

-- ---------- Permissões ----------
do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'saude%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
end $$;
grant execute on function public.saude_login(text,text), public.saude_logout(uuid), public.saude_eu(uuid),
  public.saude_verificar_senha(uuid,text), public.saude_trocar_senha(uuid,text,text),
  public.saude_usuarios_listar(uuid), public.saude_usuario_criar(uuid,text,text,text),
  public.saude_usuario_redefinir(uuid,text), public.saude_usuario_remover(uuid,text),
  public.saude_listar(uuid,text), public.saude_salvar(uuid,text,uuid,jsonb), public.saude_excluir(uuid,text,uuid),
  public.saude_importar(uuid,jsonb)
to anon, authenticated;

-- Administrador inicial: ADM001 / 1234@ (troca obrigatória no 1º acesso)
insert into public.saude_usuarios (matricula, nome, papel, senha_hash, trocar_senha)
values ('ADM001', 'Administrador', 'admin', extensions.crypt('1234@', extensions.gen_salt('bf')), true);

-- Envia ao servidor os cadastros que estavam só no navegador (versão anterior); não apaga nada.
create function public.saude_mesclar(p_token uuid, p_dados jsonb)
returns int language plpgsql security definer set search_path = '' as $$
declare u public.saude_usuarios := public.saude__usuario_da_sessao(p_token); ent text; item jsonb; total int := 0; v_id uuid; n int;
begin
  for ent in select k from jsonb_object_keys(p_dados) k
             where k in ('Patient','Appointment','Professional','HealthUnit','MedicalRecord','Medication')
               and jsonb_typeof(p_dados -> k) = 'array' loop
    for item in select * from jsonb_array_elements(p_dados -> ent) loop
      continue when jsonb_typeof(item) <> 'object';
      begin v_id := (item ->> 'id')::uuid; exception when others then v_id := null; end;
      insert into public.saude_registros (id, entidade, dados, created_date, updated_date, criado_por, atualizado_por)
      values (coalesce(v_id, gen_random_uuid()), ent, item - 'id' - 'created_date' - 'updated_date',
              coalesce((item ->> 'created_date')::timestamptz, now()), coalesce((item ->> 'updated_date')::timestamptz, now()),
              u.matricula, u.matricula)
      on conflict (id) do nothing;
      get diagnostics n = row_count; total := total + n;
    end loop;
  end loop;
  return total;
end $$;
revoke all on function public.saude_mesclar(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.saude_mesclar(uuid, jsonb) to anon, authenticated;
