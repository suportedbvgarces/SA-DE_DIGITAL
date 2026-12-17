-- DADOS FICTÍCIOS para demonstração. Nenhum paciente é real. Apague antes de usar com dados reais.
insert into public.health_units (name, type, cnes, address, neighborhood, phone, operating_hours, services) values
 ('UBS Exemplo Centro','UBS','0000001','Rua das Flores, 100','Centro','(00) 0000-0001','Seg a Sex, 7h às 17h','Consulta médica, enfermagem, vacinação'),
 ('UPA Exemplo Norte','UPA','0000002','Av. Principal, 500','Bairro Norte','(00) 0000-0002','24 horas','Urgência e emergência'),
 ('Farmácia Popular Exemplo','Farmácia Popular','0000003','Rua do Comércio, 20','Centro','(00) 0000-0003','Seg a Sáb, 8h às 18h','Dispensação de medicamentos');

insert into public.professionals (full_name, cpf, role, specialty, council_number, phone, health_unit_id, health_unit_name)
select v.n, v.c, v.r, v.s, v.k, '(00) 90000-000'||v.i, u.id, u.name
from (values
 (1,'Dra. Ana Exemplo','000.000.101-00','Médico(a)','Clínica Geral','CRM 0001'),
 (2,'Dr. Bruno Exemplo','000.000.102-00','Médico(a)','Pediatria','CRM 0002'),
 (3,'Enf. Carla Exemplo','000.000.103-00','Enfermeiro(a)','Atenção Básica','COREN 0003'),
 (4,'Dr. Diego Exemplo','000.000.104-00','Dentista','Odontologia','CRO 0004'),
 (5,'Farm. Elisa Exemplo','000.000.105-00','Farmacêutico(a)','Farmácia','CRF 0005')
) as v(i,n,c,r,s,k)
join public.health_units u on u.name = case when v.i = 5 then 'Farmácia Popular Exemplo' else 'UBS Exemplo Centro' end;

insert into public.patients (full_name, cpf, sus_card, birth_date, gender, phone, address, neighborhood, blood_type, allergies, chronic_conditions, emergency_contact, emergency_phone) values
 ('Maria Exemplo da Silva','000.000.201-00','000000000000201','1980-03-12','feminino','(00) 91000-0201','Rua A, 1','Centro','O+','Dipirona','Hipertensão','João Exemplo','(00) 91000-0301'),
 ('José Exemplo Santos','000.000.202-00','000000000000202','1955-07-30','masculino','(00) 91000-0202','Rua B, 2','Centro','A+',null,'Diabetes tipo 2','Ana Exemplo','(00) 91000-0302'),
 ('Luiza Exemplo Costa','000.000.203-00','000000000000203','2015-11-05','feminino','(00) 91000-0203','Rua C, 3','Bairro Norte','B+','Penicilina',null,'Paula Exemplo','(00) 91000-0303'),
 ('Pedro Exemplo Lima','000.000.204-00','000000000000204','1992-01-22','masculino','(00) 91000-0204','Rua D, 4','Bairro Norte','AB+',null,null,'Rita Exemplo','(00) 91000-0304'),
 ('Sônia Exemplo Alves','000.000.205-00','000000000000205','1948-09-09','feminino','(00) 91000-0205','Rua E, 5','Centro','O-','Látex','Hipertensão, artrose','Carlos Exemplo','(00) 91000-0305'),
 ('Tiago Exemplo Rocha','000.000.206-00','000000000000206','2001-05-18','masculino','(00) 91000-0206','Rua F, 6','Centro','A-',null,null,'Marta Exemplo','(00) 91000-0306');

insert into public.appointments (patient_id, patient_name, professional_id, professional_name, health_unit_id, health_unit_name, date, time, type, status, notes)
select p.id, p.full_name, pr.id, pr.full_name, u.id, u.name, current_date + v.d, v.t, v.ty, v.st, 'Dado fictício'
from (values
 ('Maria Exemplo da Silva','Dra. Ana Exemplo',0,'08:00','Consulta Médica','confirmado'),
 ('José Exemplo Santos','Dra. Ana Exemplo',0,'09:00','Retorno','agendado'),
 ('Luiza Exemplo Costa','Dr. Bruno Exemplo',0,'10:00','Puericultura','agendado'),
 ('Pedro Exemplo Lima','Dr. Diego Exemplo',1,'08:30','Consulta Odontológica','agendado'),
 ('Sônia Exemplo Alves','Enf. Carla Exemplo',2,'14:00','Vacinação','agendado'),
 ('Tiago Exemplo Rocha','Dra. Ana Exemplo',-3,'15:00','Exame','concluído')
) as v(pn, prn, d, t, ty, st)
join public.patients p on p.full_name = v.pn
join public.professionals pr on pr.full_name = v.prn
join public.health_units u on u.id = pr.health_unit_id;

insert into public.medications (name, generic_name, dosage, category, quantity_in_stock, minimum_stock, health_unit_id, health_unit_name, expiry_date, batch_number, status)
select v.n, v.g, v.d, v.c, v.q, v.m, u.id, u.name, current_date + v.e, v.b, v.s
from (values
 ('Paracetamol','Paracetamol','500 mg','Analgésico',300,100,400,'L001','disponível'),
 ('Amoxicilina','Amoxicilina','500 mg','Antibiótico',40,50,200,'L002','baixo_estoque'),
 ('Losartana','Losartana potássica','50 mg','Anti-hipertensivo',120,60,500,'L003','disponível'),
 ('Metformina','Cloridrato de metformina','850 mg','Antidiabético',0,60,300,'L004','em_falta'),
 ('Insulina NPH','Insulina humana NPH','100 UI/mL','Insulina',25,20,-10,'L005','vencido'),
 ('Vitamina D','Colecalciferol','2000 UI','Vitamina',80,30,600,'L006','disponível')
) as v(n,g,d,c,q,m,e,b,s)
join public.health_units u on u.name = 'Farmácia Popular Exemplo';

insert into public.medical_records (patient_id, patient_name, patient_cpf, patient_birth_date, patient_gender, professional_id, professional_name, date, record_type, status, chief_complaint, anamnesis, diagnosis, icd_code, conduct, bp_systolic, bp_diastolic, heart_rate, temperature, weight, height, spo2, notes)
select p.id, p.full_name, p.cpf, p.birth_date, p.gender, pr.id, pr.full_name, current_date - 3, 'consulta', 'concluído',
 'Cefaleia há 2 dias', 'Paciente refere dor de cabeça leve, sem febre.', 'Cefaleia tensional', 'G44.2', 'Hidratação, repouso, analgésico se necessário.',
 120, 80, 72, 36.5, 70, 170, 98, 'Registro fictício de demonstração'
from public.patients p, public.professionals pr
where p.full_name = 'Tiago Exemplo Rocha' and pr.full_name = 'Dra. Ana Exemplo';
