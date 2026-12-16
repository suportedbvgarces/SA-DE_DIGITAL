import React from 'react';
import { Badge } from '@/components/ui/badge';
export default function MedicalRecordDetail({ record }) {
  const Field = ({ label, value }) => value ? (<div><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</p><p className="text-sm mt-0.5 whitespace-pre-wrap">{value}</p></div>) : null;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3"><h3 className="text-lg font-bold">{record.patient_name}</h3><Badge variant="outline">{record.record_type || 'consulta'}</Badge></div>
      <p className="text-sm text-muted-foreground">Dr(a). {record.professional_name} · {record.date}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <Field label="Queixa Principal" value={record.chief_complaint} /><Field label="Sinais Vitais" value={record.vital_signs} /><Field label="Sintomas" value={record.symptoms} />
        <div><Field label="Diagnóstico" value={record.diagnosis} />{record.icd_code && <p className="text-xs text-muted-foreground mt-1">CID: {record.icd_code}</p>}</div>
        <div className="md:col-span-2"><Field label="Prescrição" value={record.prescription} /></div><div className="md:col-span-2"><Field label="Exames Solicitados" value={record.exams_requested} /></div><div className="md:col-span-2"><Field label="Observações" value={record.notes} /></div>
      </div>
    </div>
  );
}
