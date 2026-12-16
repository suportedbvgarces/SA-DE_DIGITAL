$files = @{}

$files["entities\Appointment.json"] = @'
{
  "name": "Appointment",
  "type": "object",
  "properties": {
    "patient_id": { "type": "string", "description": "ID do paciente" },
    "patient_name": { "type": "string", "description": "Nome do paciente" },
    "professional_id": { "type": "string", "description": "ID do profissional" },
    "professional_name": { "type": "string", "description": "Nome do profissional" },
    "health_unit_id": { "type": "string", "description": "ID da unidade" },
    "health_unit_name": { "type": "string", "description": "Nome da unidade" },
    "date": { "type": "string", "format": "date", "description": "Data da consulta" },
    "time": { "type": "string", "description": "Horário da consulta" },
    "type": { "type": "string", "enum": ["Consulta Médica","Consulta Odontológica","Exame","Vacinação","Retorno","Urgência","Pré-natal","Puericultura"], "description": "Tipo de atendimento" },
    "status": { "type": "string", "enum": ["agendado","confirmado","em_atendimento","concluído","cancelado","falta"], "default": "agendado", "description": "Status" },
    "notes": { "type": "string", "description": "Observações" }
  },
  "required": ["patient_name","professional_name","date","time","type"]
}
'@

$files["entities\HealthUnit.json"] = @'
{
  "name": "HealthUnit",
  "type": "object",
  "properties": {
    "name": { "type": "string", "description": "Nome da unidade de saúde" },
    "type": { "type": "string", "enum": ["UBS","UPA","Hospital","CAPS","Centro de Especialidades","Laboratório","Farmácia Popular"], "description": "Tipo da unidade" },
    "cnes": { "type": "string", "description": "Código CNES" },
    "address": { "type": "string", "description": "Endereço" },
    "neighborhood": { "type": "string", "description": "Bairro" },
    "phone": { "type": "string", "description": "Telefone" },
    "operating_hours": { "type": "string", "description": "Horário de funcionamento" },
    "services": { "type": "string", "description": "Serviços oferecidos" },
    "status": { "type": "string", "enum": ["ativa","inativa","em_reforma"], "default": "ativa", "description": "Status" }
  },
  "required": ["name","type"]
}
'@

$files["entities\MedicalRecord.json"] = @'
{
  "name": "MedicalRecord",
  "type": "object",
  "properties": {
    "patient_id": { "type": "string", "description": "ID do paciente" },
    "patient_name": { "type": "string", "description": "Nome do paciente" },
    "patient_cpf": { "type": "string", "description": "CPF do paciente" },
    "patient_birth_date": { "type": "string", "format": "date", "description": "Data de nascimento" },
    "patient_gender": { "type": "string", "description": "Gênero" },
    "patient_race": { "type": "string", "description": "Raça/Cor" },
    "patient_phone": { "type": "string", "description": "Telefone" },
    "patient_address": { "type": "string", "description": "Endereço" },
    "patient_neighborhood": { "type": "string", "description": "Bairro" },
    "patient_sus_card": { "type": "string", "description": "Cartão SUS (CNS)" },
    "patient_reference_unit": { "type": "string", "description": "Unidade de Referência" },
    "blood_type": { "type": "string", "description": "Tipo Sanguíneo" },
    "allergies": { "type": "string", "description": "Alergias conhecidas" },
    "chronic_conditions": { "type": "string", "description": "Condições crônicas" },
    "continuous_medications": { "type": "string", "description": "Medicamentos em uso contínuo" },
    "bp_systolic": { "type": "number", "description": "Pressão Sistólica (mmHg)" },
    "bp_diastolic": { "type": "number", "description": "Pressão Diastólica (mmHg)" },
    "heart_rate": { "type": "number", "description": "Freq. Cardíaca (bpm)" },
    "temperature": { "type": "number", "description": "Temperatura (°C)" },
    "weight": { "type": "number", "description": "Peso (kg)" },
    "height": { "type": "number", "description": "Altura (cm)" },
    "spo2": { "type": "number", "description": "Saturação O₂ (%)" },
    "professional_id": { "type": "string", "description": "ID do profissional" },
    "professional_name": { "type": "string", "description": "Nome do profissional" },
    "appointment_id": { "type": "string", "description": "ID da consulta" },
    "date": { "type": "string", "format": "date", "description": "Data do atendimento" },
    "return_date": { "type": "string", "format": "date", "description": "Data de retorno" },
    "record_type": { "type": "string", "enum": ["consulta","retorno","urgência","procedimento","vacinação"], "default": "consulta", "description": "Tipo do registro" },
    "status": { "type": "string", "enum": ["em_atendimento","concluído","aguardando"], "default": "em_atendimento", "description": "Status do atendimento" },
    "chief_complaint": { "type": "string", "description": "Queixa principal" },
    "anamnesis": { "type": "string", "description": "Anamnese / História Clínica" },
    "physical_exam": { "type": "string", "description": "Exame Físico" },
    "diagnosis": { "type": "string", "description": "Diagnóstico" },
    "icd_code": { "type": "string", "description": "Código CID-10" },
    "conduct": { "type": "string", "description": "Conduta Médica" },
    "prescription": { "type": "string", "description": "Prescrição Médica" },
    "referral": { "type": "string", "description": "Encaminhamento" },
    "exams_requested": { "type": "string", "description": "Exames solicitados" },
    "notes": { "type": "string", "description": "Observações adicionais" }
  },
  "required": ["patient_name","professional_name","date","chief_complaint"]
}
'@

$files["entities\Medication.json"] = @'
{
  "name": "Medication",
  "type": "object",
  "properties": {
    "name": { "type": "string", "description": "Nome do medicamento" },
    "generic_name": { "type": "string", "description": "Nome genérico" },
    "dosage": { "type": "string", "description": "Dosagem" },
    "category": { "type": "string", "enum": ["Analgésico","Antibiótico","Anti-inflamatório","Anti-hipertensivo","Antidiabético","Antidepressivo","Vacina","Insulina","Anticoagulante","Vitamina","Outro"], "description": "Categoria" },
    "quantity_in_stock": { "type": "number", "description": "Quantidade em estoque" },
    "minimum_stock": { "type": "number", "description": "Estoque mínimo" },
    "health_unit_id": { "type": "string", "description": "ID da unidade de saúde" },
    "health_unit_name": { "type": "string", "description": "Nome da unidade de saúde" },
    "expiry_date": { "type": "string", "format": "date", "description": "Data de validade" },
    "batch_number": { "type": "string", "description": "Número do lote" },
    "status": { "type": "string", "enum": ["disponível","em_falta","vencido","baixo_estoque"], "default": "disponível", "description": "Status" }
  },
  "required": ["name","category"]
}
'@

$files["entities\Patient.json"] = @'
{
  "name": "Patient",
  "type": "object",
  "properties": {
    "full_name": { "type": "string", "description": "Nome completo do paciente" },
    "cpf": { "type": "string", "description": "CPF do paciente" },
    "sus_card": { "type": "string", "description": "Número do Cartão SUS" },
    "birth_date": { "type": "string", "format": "date", "description": "Data de nascimento" },
    "gender": { "type": "string", "enum": ["masculino","feminino","outro"], "description": "Sexo" },
    "phone": { "type": "string", "description": "Telefone" },
    "email": { "type": "string", "description": "Email" },
    "address": { "type": "string", "description": "Endereço completo" },
    "neighborhood": { "type": "string", "description": "Bairro" },
    "blood_type": { "type": "string", "enum": ["A+","A-","B+","B-","AB+","AB-","O+","O-"], "description": "Tipo sanguíneo" },
    "allergies": { "type": "string", "description": "Alergias conhecidas" },
    "chronic_conditions": { "type": "string", "description": "Condições crônicas" },
    "emergency_contact": { "type": "string", "description": "Contato de emergência" },
    "emergency_phone": { "type": "string", "description": "Telefone de emergência" },
    "status": { "type": "string", "enum": ["ativo","inativo","falecido"], "default": "ativo", "description": "Status do cadastro" },
    "photo_url": { "type": "string", "description": "Foto do paciente" }
  },
  "required": ["full_name","cpf","birth_date","gender"]
}
'@

$files["entities\Professional.json"] = @'
{
  "name": "Professional",
  "type": "object",
  "properties": {
    "full_name": { "type": "string", "description": "Nome completo" },
    "cpf": { "type": "string", "description": "CPF" },
    "role": { "type": "string", "enum": ["Médico(a)","Enfermeiro(a)","Dentista","Técnico(a) de Enfermagem","Agente Comunitário","Farmacêutico(a)","Fisioterapeuta","Psicólogo(a)","Nutricionista","Assistente Social","Recepcionista"], "description": "Função/Cargo" },
    "specialty": { "type": "string", "description": "Especialidade" },
    "council_number": { "type": "string", "description": "Número do conselho (CRM, COREN, etc)" },
    "phone": { "type": "string", "description": "Telefone" },
    "email": { "type": "string", "description": "Email" },
    "health_unit_id": { "type": "string", "description": "ID da unidade de saúde vinculada" },
    "health_unit_name": { "type": "string", "description": "Nome da unidade de saúde" },
    "status": { "type": "string", "enum": ["ativo","inativo","licença","férias"], "default": "ativo", "description": "Status" }
  },
  "required": ["full_name","role"]
}
'@

$files["entities\User.json"] = @'
{
  "properties": {
    "role": { "type": "string", "description": "The role of the user in the app", "enum": ["admin","user"] }
  },
  "required": ["role"],
  "name": "User",
  "type": "object"
}
'@

$files["entities\config.json"] = @'
{
  "name": "untitled",
  "site": {
    "installCommand": "npm install",
    "buildCommand": "npm run build",
    "serveCommand": "npm run dev",
    "outputDirectory": "./dist"
  }
}
'@

foreach ($path in $files.Keys) {
    Set-Content -Path $path -Value $files[$path] -Encoding UTF8
    Write-Host "Criado: $path"
}