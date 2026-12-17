-- Testes de segurança do banco (RLS por papel). Tudo é desfeito no fim; o relatório vem na mensagem de erro.
-- Cada linha termina em true (passou) ou false (falhou).
do $$
declare
  ad uuid := '00000000-0000-0000-0000-0000000000a1';
  cl uuid := '00000000-0000-0000-0000-0000000000c1';
  rc uuid := '00000000-0000-0000-0000-0000000000e1';
  sp uuid := '00000000-0000-0000-0000-0000000000f1';  -- sem perfil
  tr uuid := '00000000-0000-0000-0000-0000000000f2';  -- ainda não trocou a senha
  ina uuid := '00000000-0000-0000-0000-0000000000f3'; -- inativo
  r text[] := '{}'; n int; pid uuid; rid uuid; uid_ uuid;
begin
  insert into auth.users (id, aud, role, email) values
   (ad,'authenticated','authenticated','ad@t.com'),(cl,'authenticated','authenticated','cl@t.com'),
   (rc,'authenticated','authenticated','rc@t.com'),(sp,'authenticated','authenticated','sp@t.com'),
   (tr,'authenticated','authenticated','tr@t.com'),(ina,'authenticated','authenticated','ina@t.com');
  insert into perfis (id, matricula, nome, papel, trocar_senha, ativo) values
   (ad,'ADM001','Admin','admin',false,true),(cl,'CLI001','Clinico','clinico',false,true),
   (rc,'REC001','Recepcao','recepcao',false,true),(tr,'TRC001','Trocar','admin',true,true),
   (ina,'INA001','Inativo','admin',false,false);
  insert into patients (full_name,cpf,birth_date,gender) values ('Paciente Seed','000.000.000-00','1990-01-01','feminino') returning id into pid;
  insert into medical_records (patient_name,professional_name,date,chief_complaint) values ('Paciente Seed','Dr X','2026-01-01','dor') returning id into rid;

  -- anônimo
  execute 'set local role anon';
  begin perform 1 from patients; r := array_append(r,'anonimo NAO le pacientes: false');
  exception when others then r := array_append(r,'anonimo NAO le pacientes: true'); end;
  begin insert into patients (full_name,cpf,birth_date,gender) values ('Hack','1','1990-01-01','outro'); r := array_append(r,'anonimo NAO cria paciente: false');
  exception when others then r := array_append(r,'anonimo NAO cria paciente: true'); end;
  begin perform 1 from perfis; r := array_append(r,'anonimo NAO le perfis: false');
  exception when others then r := array_append(r,'anonimo NAO le perfis: true'); end;
  execute 'reset role';

  -- logado sem perfil / senha não trocada / inativo
  foreach uid_ in array array[sp, tr, ina] loop
    perform set_config('request.jwt.claims', json_build_object('sub',uid_,'role','authenticated')::text, true);
    execute 'set local role authenticated';
    select count(*) into n from patients;
    r := array_append(r, 'usuario '||right(uid_::text,2)||' (sem perfil/senha inicial/inativo) ve 0 pacientes: '||(n=0)::text);
    begin insert into patients (full_name,cpf,birth_date,gender) values ('Hack','1','1990-01-01','outro'); r := array_append(r,'usuario '||right(uid_::text,2)||' NAO cria paciente: false');
    exception when others then r := array_append(r,'usuario '||right(uid_::text,2)||' NAO cria paciente: true'); end;
    execute 'reset role';
  end loop;

  -- recepção
  perform set_config('request.jwt.claims', json_build_object('sub',rc,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  insert into patients (full_name,cpf,birth_date,gender) values ('Maria Teste','111.111.111-11','1985-05-05','feminino');
  select count(*) into n from patients; r := array_append(r,'recepcao cria e ve pacientes: '||(n=2)::text);
  select count(*) into n from medical_records; r := array_append(r,'recepcao NAO ve prontuarios: '||(n=0)::text);
  begin insert into medical_records (patient_name,professional_name,date,chief_complaint) values ('x','y','2026-01-01','z'); r := array_append(r,'recepcao NAO cria prontuario: false');
  exception when others then r := array_append(r,'recepcao NAO cria prontuario: true'); end;
  delete from patients where id = pid; get diagnostics n = row_count;
  r := array_append(r,'recepcao NAO apaga paciente: '||(n=0)::text);
  begin insert into health_units (name,type) values ('U','UBS'); r := array_append(r,'recepcao NAO cria unidade: false');
  exception when others then r := array_append(r,'recepcao NAO cria unidade: true'); end;
  select count(*) into n from auditoria; r := array_append(r,'recepcao NAO le auditoria: '||(n=0)::text);
  begin update perfis set papel='admin' where id=rc; get diagnostics n = row_count; r := array_append(r,'recepcao NAO vira admin: '||(n=0)::text);
  exception when others then r := array_append(r,'recepcao NAO vira admin: true'); end;
  execute 'reset role';

  -- clínico
  perform set_config('request.jwt.claims', json_build_object('sub',cl,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from medical_records; r := array_append(r,'clinico ve prontuarios: '||(n=1)::text);
  insert into medical_records (patient_name,professional_name,date,chief_complaint) values ('Maria Teste','Dr Y','2026-02-02','tosse');
  insert into medications (name,category) values ('Dipirona','Analgésico');
  r := array_append(r,'clinico cria prontuario e medicamento: true');
  delete from medical_records where id = rid; get diagnostics n = row_count; r := array_append(r,'clinico NAO apaga prontuario: '||(n=0)::text);
  begin insert into professionals (full_name,role) values ('P','Médico(a)'); r := array_append(r,'clinico NAO cria profissional: false');
  exception when others then r := array_append(r,'clinico NAO cria profissional: true'); end;
  execute 'reset role';

  -- limites e validações
  perform set_config('request.jwt.claims', json_build_object('sub',ad,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  begin insert into patients (full_name,cpf,birth_date,gender) values (repeat('a',400),'1','1990-01-01','outro'); r := array_append(r,'texto acima do limite recusado: false');
  exception when others then r := array_append(r,'texto acima do limite recusado: true'); end;
  begin insert into appointments (patient_name,professional_name,date,time,type,status) values ('a','b','2026-01-01','09:00','Exame','qualquer'); r := array_append(r,'status invalido recusado: false');
  exception when others then r := array_append(r,'status invalido recusado: true'); end;
  begin insert into medical_records (patient_name,professional_name,date,chief_complaint,bp_systolic) values ('a','b','2026-01-01','c',9999); r := array_append(r,'pressao absurda recusada: false');
  exception when others then r := array_append(r,'pressao absurda recusada: true'); end;

  -- admin
  select count(*) into n from perfis; r := array_append(r,'admin le todos os perfis: '||(n=5)::text);
  delete from patients where id = pid; get diagnostics n = row_count; r := array_append(r,'admin apaga paciente: '||(n=1)::text);
  select count(*) into n from auditoria where tabela='patients' and acao='DELETE' and usuario_id=ad;
  r := array_append(r,'exclusao ficou na auditoria com o autor: '||(n=1)::text);
  select count(*) into n from auditoria where tabela='medical_records' and acao='INSERT' and usuario_id=cl;
  r := array_append(r,'criacao do clinico ficou na auditoria: '||(n=1)::text);
  begin delete from auditoria; get diagnostics n = row_count; r := array_append(r,'auditoria NAO pode ser apagada: '||(n=0)::text);
  exception when others then r := array_append(r,'auditoria NAO pode ser apagada: true'); end;
  begin update perfis set papel='recepcao' where id=ad; get diagnostics n = row_count; r := array_append(r,'ninguem altera perfis pelo app: '||(n=0)::text);
  exception when others then r := array_append(r,'ninguem altera perfis pelo app: true'); end;
  execute 'reset role';

  raise exception E'RESULTADO\n%', array_to_string(r, E'\n');
end $$;
