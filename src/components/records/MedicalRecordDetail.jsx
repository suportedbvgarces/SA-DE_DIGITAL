import React from 'react';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';
import { StatusBadge, formatDate, idade } from '@/components/shared/CrudParts';

const Field = ({ label, value, wide }) => (value || value === 0) ? (
  <div className={wide ? 'md:col-span-2' : undefined}>
    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</p>
    <p className="text-sm mt-0.5 whitespace-pre-wrap">{value}</p>
  </div>
) : null;

const Section = ({ title, children }) => (
  <div className="space-y-3">
    <h4 className="text-xs font-bold text-primary uppercase tracking-wider border-b border-border pb-1.5">{title}</h4>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
  </div>
);

export default function MedicalRecordDetail({ record: r }) {
  const anos = idade(r.patient_birth_date);
  const imc = r.weight && r.height ? (Number(r.weight) / ((Number(r.height) / 100) ** 2)).toFixed(1) : null;
  const vitais = [
    r.bp_systolic && r.bp_diastolic && ['PA', `${r.bp_systolic}/${r.bp_diastolic} mmHg`],
    r.heart_rate && ['FC', `${r.heart_rate} bpm`],
    r.temperature && ['Temp.', `${r.temperature} °C`],
    r.spo2 && ['SpO₂', `${r.spo2}%`],
    r.weight && ['Peso', `${r.weight} kg`],
    r.height && ['Altura', `${r.height} cm`],
    imc && ['IMC', imc],
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 flex-wrap"><h3 className="text-lg font-bold">{r.patient_name}</h3><Badge variant="outline">{r.record_type || 'consulta'}</Badge><StatusBadge status={r.status || 'em_atendimento'} /></div>
        <p className="text-sm text-muted-foreground mt-1">{r.professional_name ? `Atendido por ${r.professional_name} · ` : ''}{formatDate(r.date)}{r.return_date ? ` · Retorno em ${formatDate(r.return_date)}` : ''}</p>
      </div>

      {(r.allergies || r.chronic_conditions) && (
        <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/15 text-sm space-y-1">
          <div className="flex items-center gap-2 font-semibold"><AlertTriangle className="w-4 h-4 text-destructive" />Atenção</div>
          {r.allergies && <p><span className="font-medium">Alergias:</span> {r.allergies}</p>}
          {r.chronic_conditions && <p><span className="font-medium">Condições crônicas:</span> {r.chronic_conditions}</p>}
        </div>
      )}

      <Section title="Dados do Paciente">
        <Field label="CPF" value={r.patient_cpf} />
        <Field label="Cartão SUS" value={r.patient_sus_card} />
        <Field label="Nascimento" value={r.patient_birth_date && `${formatDate(r.patient_birth_date)}${anos !== null ? ` (${anos} anos)` : ''}`} />
        <Field label="Gênero" value={r.patient_gender} />
        <Field label="Raça/Cor" value={r.patient_race} />
        <Field label="Telefone" value={r.patient_phone} />
        <Field label="Endereço" value={[r.patient_address, r.patient_neighborhood].filter(Boolean).join(' - ')} />
        <Field label="Unidade de Referência" value={r.patient_reference_unit} />
        <Field label="Tipo Sanguíneo" value={r.blood_type} />
        <Field label="Medicamentos em Uso Contínuo" value={r.continuous_medications} />
      </Section>

      {vitais.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-primary uppercase tracking-wider border-b border-border pb-1.5">Sinais Vitais</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {vitais.map(([l, v]) => <div key={l} className="rounded-lg bg-muted/50 p-2 text-center"><p className="text-[10px] uppercase font-semibold text-muted-foreground">{l}</p><p className="text-sm font-bold">{v}</p></div>)}
          </div>
        </div>
      )}

      <Section title="Atendimento">
        <Field label="Queixa Principal" value={r.chief_complaint} wide />
        <Field label="Anamnese / História Clínica" value={r.anamnesis} wide />
        <Field label="Exame Físico" value={r.physical_exam} wide />
        <Field label="Diagnóstico" value={r.diagnosis} />
        <Field label="CID-10" value={r.icd_code} />
        <Field label="Conduta Médica" value={r.conduct} wide />
        <Field label="Prescrição" value={r.prescription} wide />
        <Field label="Encaminhamento" value={r.referral} wide />
        <Field label="Exames Solicitados" value={r.exams_requested} wide />
        <Field label="Observações" value={r.notes} wide />
      </Section>
    </div>
  );
}
