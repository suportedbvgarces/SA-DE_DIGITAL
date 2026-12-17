-- Saúde Digital: banco com proteção por papel (RLS em TODAS as tabelas).
-- Cole no SQL Editor do Supabase (ou aplique como migração) UMA vez.
-- Papéis: admin (tudo), clinico (médicos/enfermagem: prontuários e atendimento), recepcao (cadastros e agenda).

create extension if not exists pgcrypto;

-- Funções internas ficam fora do schema exposto pela API.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create domain public.txt_curto as text check (char_length(value) <= 300);
create domain public.txt_longo as text check (char_length(value) <= 5000);

create type public.papel_usuario as enum ('admin', 'clinico', 'recepcao');

-- Um perfil por usuário do Supabase Auth. Criado só pela função de servidor (gerir-usuarios).
create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  matricula text not null unique check (matricula ~ '^[A-Z0-9]{3,20}$'),
  nome text not null check (char_length(nome) between 2 and 120),
  papel public.papel_usuario not null default 'recepcao',
  ativo boolean not null default true,
  trocar_senha boolean not null default true,
  created_date timestamptz not null default now()
);
alter table public.perfis enable row level security;

-- Papel de quem está logado. Vazio (null) se não tem perfil, está inativo ou ainda não trocou a senha inicial.
create function privado.papel_atual() returns public.papel_usuario
language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = (select auth.uid()) and ativo and not trocar_senha
$$;
revoke execute on function privado.papel_atual() from public, anon;
grant execute on function privado.papel_atual() to authenticated;

create policy perfis_ler_proprio on public.perfis for select to authenticated
  using (id = (select auth.uid()));
create policy perfis_ler_admin on public.perfis for select to authenticated
  using (privado.papel_atual() = 'admin');
-- Sem policies de escrita: ninguém altera perfis pelo app. Só a função de servidor (chave de serviço).

-- ---------------------------------------------------------------- cadastros
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  full_name txt_curto not null check (char_length(full_name) >= 2),
  cpf txt_curto not null,
  sus_card txt_curto,
  birth_date date not null,
  gender text not null check (gender in ('masculino','feminino','outro')),
  phone txt_curto, email txt_curto, address txt_curto, neighborhood txt_curto,
  blood_type text check (blood_type in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  allergies txt_longo, chronic_conditions txt_longo,
  emergency_contact txt_curto, emergency_phone txt_curto,
  status text not null default 'ativo' check (status in ('ativo','inativo','falecido')),
  photo_url txt_curto,
  created_date timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users(id) on delete set null
);

create table public.health_units (
  id uuid primary key default gen_random_uuid(),
  name txt_curto not null,
  type txt_curto not null,
  cnes txt_curto, address txt_curto, neighborhood txt_curto, phone txt_curto,
  operating_hours txt_curto, services txt_longo,
  status text not null default 'ativa' check (status in ('ativa','inativa','em_reforma')),
  created_date timestamptz not null default now()
);

create table public.professionals (
  id uuid primary key default gen_random_uuid(),
  full_name txt_curto not null,
  cpf txt_curto,
  role txt_curto not null,
  specialty txt_curto, council_number txt_curto, phone txt_curto, email txt_curto,
  health_unit_id uuid references public.health_units(id) on delete set null,
  health_unit_name txt_curto,
  status text not null default 'ativo' check (status in ('ativo','inativo','licença','férias')),
  created_date timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete set null,
  patient_name txt_curto not null,
  professional_id uuid references public.professionals(id) on delete set null,
  professional_name txt_curto not null,
  health_unit_id uuid references public.health_units(id) on delete set null,
  health_unit_name txt_curto,
  date date not null,
  time text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  type txt_curto not null,
  status text not null default 'agendado'
    check (status in ('agendado','confirmado','em_atendimento','concluído','cancelado','falta')),
  notes txt_longo,
  created_date timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users(id) on delete set null
);

create table public.medical_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete set null,
  patient_name txt_curto not null,
  patient_cpf txt_curto, patient_birth_date date, patient_gender txt_curto, patient_race txt_curto,
  patient_phone txt_curto, patient_address txt_curto, patient_neighborhood txt_curto,
  patient_sus_card txt_curto, patient_reference_unit txt_curto,
  blood_type txt_curto, allergies txt_longo, chronic_conditions txt_longo, continuous_medications txt_longo,
  bp_systolic numeric check (bp_systolic between 0 and 400),
  bp_diastolic numeric check (bp_diastolic between 0 and 300),
  heart_rate numeric check (heart_rate between 0 and 300),
  temperature numeric check (temperature between 20 and 50),
  weight numeric check (weight between 0 and 700),
  height numeric check (height between 0 and 300),
  spo2 numeric check (spo2 between 0 and 100),
  professional_id uuid references public.professionals(id) on delete set null,
  professional_name txt_curto not null,
  appointment_id uuid references public.appointments(id) on delete set null,
  date date not null, return_date date,
  record_type txt_curto default 'consulta',
  status text not null default 'em_atendimento' check (status in ('em_atendimento','concluído','aguardando')),
  chief_complaint txt_longo not null,
  anamnesis txt_longo, physical_exam txt_longo, diagnosis txt_longo, icd_code txt_curto,
  conduct txt_longo, prescription txt_longo, referral txt_longo, exams_requested txt_longo, notes txt_longo,
  created_date timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users(id) on delete set null
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  name txt_curto not null,
  generic_name txt_curto, dosage txt_curto,
  category txt_curto not null,
  quantity_in_stock numeric check (quantity_in_stock >= 0),
  minimum_stock numeric check (minimum_stock >= 0),
  health_unit_id uuid references public.health_units(id) on delete set null,
  health_unit_name txt_curto,
  expiry_date date, batch_number txt_curto,
  status text not null default 'disponível'
    check (status in ('disponível','em_falta','vencido','baixo_estoque')),
  created_date timestamptz not null default now()
);

create index on public.appointments (date);
create index on public.appointments (patient_id);
create index on public.medical_records (patient_id);
create index on public.patients (full_name);

-- ---------------------------------------------------------------- auditoria (quem mexeu em quê; sem o conteúdo)
create table public.auditoria (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  usuario_id uuid references auth.users(id) on delete set null,
  tabela text not null,
  acao text not null,
  registro_id uuid
);
alter table public.auditoria enable row level security;
create policy auditoria_ler_admin on public.auditoria for select to authenticated
  using (privado.papel_atual() = 'admin');
-- Sem policy de escrita: só os gatilhos abaixo gravam, e ninguém apaga pelo app.

create function privado.auditar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.auditoria (usuario_id, tabela, acao, registro_id)
  values ((select auth.uid()), tg_table_name, tg_op, case when tg_op = 'DELETE' then old.id else new.id end);
  return null;
end $$;
revoke execute on function privado.auditar() from public, anon, authenticated;

create trigger auditar_patients after insert or update or delete on public.patients
  for each row execute function privado.auditar();
create trigger auditar_medical_records after insert or update or delete on public.medical_records
  for each row execute function privado.auditar();
create trigger auditar_appointments after insert or update or delete on public.appointments
  for each row execute function privado.auditar();

-- ---------------------------------------------------------------- RLS por papel
alter table public.patients enable row level security;
alter table public.health_units enable row level security;
alter table public.professionals enable row level security;
alter table public.appointments enable row level security;
alter table public.medical_records enable row level security;
alter table public.medications enable row level security;

-- Pacientes e agenda: os três papéis leem/criam/editam; só admin apaga.
create policy patients_ler on public.patients for select to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy patients_criar on public.patients for insert to authenticated
  with check (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy patients_editar on public.patients for update to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'))
  with check (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy patients_apagar on public.patients for delete to authenticated
  using (privado.papel_atual() = 'admin');

create policy appointments_ler on public.appointments for select to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy appointments_criar on public.appointments for insert to authenticated
  with check (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy appointments_editar on public.appointments for update to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'))
  with check (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy appointments_apagar on public.appointments for delete to authenticated
  using (privado.papel_atual() = 'admin');

-- Prontuários (dado clínico sensível): só admin e clínico. Recepção não vê.
create policy records_ler on public.medical_records for select to authenticated
  using (privado.papel_atual() in ('admin','clinico'));
create policy records_criar on public.medical_records for insert to authenticated
  with check (privado.papel_atual() in ('admin','clinico'));
create policy records_editar on public.medical_records for update to authenticated
  using (privado.papel_atual() in ('admin','clinico'))
  with check (privado.papel_atual() in ('admin','clinico'));
create policy records_apagar on public.medical_records for delete to authenticated
  using (privado.papel_atual() = 'admin');

-- Unidades e profissionais: todos leem; só admin altera.
create policy units_ler on public.health_units for select to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy units_escrever on public.health_units for all to authenticated
  using (privado.papel_atual() = 'admin') with check (privado.papel_atual() = 'admin');

create policy professionals_ler on public.professionals for select to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy professionals_escrever on public.professionals for all to authenticated
  using (privado.papel_atual() = 'admin') with check (privado.papel_atual() = 'admin');

-- Medicamentos: todos leem; admin e clínico alteram; só admin apaga.
create policy meds_ler on public.medications for select to authenticated
  using (privado.papel_atual() in ('admin','clinico','recepcao'));
create policy meds_criar on public.medications for insert to authenticated
  with check (privado.papel_atual() in ('admin','clinico'));
create policy meds_editar on public.medications for update to authenticated
  using (privado.papel_atual() in ('admin','clinico')) with check (privado.papel_atual() in ('admin','clinico'));
create policy meds_apagar on public.medications for delete to authenticated
  using (privado.papel_atual() = 'admin');

-- Visitante sem login (anon) não toca em nada.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on public.perfis from authenticated;
revoke insert, update, delete on public.auditoria from authenticated;
alter default privileges in schema public revoke all on tables from anon;
