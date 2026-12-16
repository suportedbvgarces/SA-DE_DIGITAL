import React from 'react';
import { Badge } from '@/components/ui/badge';
import { User, AlertTriangle } from 'lucide-react';
import { formatDate, idade } from '@/components/shared/CrudParts';
export default function PatientDetail({ patient }) {
  const Field = ({ label, value }) => (<div><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</p><p className="text-sm font-medium mt-0.5">{value || '—'}</p></div>);
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4"><div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center"><User className="w-7 h-7 text-primary" /></div><div><h3 className="text-lg font-bold">{patient.full_name}</h3><div className="flex items-center gap-2 mt-1"><Badge className={patient.status === 'ativo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}>{patient.status || 'ativo'}</Badge>{patient.blood_type && <Badge variant="outline">{patient.blood_type}</Badge>}</div></div></div>
      <div className="grid grid-cols-2 gap-4"><Field label="CPF" value={patient.cpf} /><Field label="Cartão SUS" value={patient.sus_card} /><Field label="Data de Nascimento" value={patient.birth_date && `${formatDate(patient.birth_date)}${idade(patient.birth_date) !== null ? ` (${idade(patient.birth_date)} anos)` : ''}`} /><Field label="Sexo" value={patient.gender} /><Field label="Telefone" value={patient.phone} /><Field label="Email" value={patient.email} /><Field label="Endereço" value={patient.address} /><Field label="Bairro" value={patient.neighborhood} /></div>
      {(patient.allergies || patient.chronic_conditions) && (<div className="space-y-3 p-4 rounded-lg bg-destructive/5 border border-destructive/10"><div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-destructive" /><h4 className="text-sm font-semibold">Informações Importantes</h4></div>{patient.allergies && <Field label="Alergias" value={patient.allergies} />}{patient.chronic_conditions && <Field label="Condições Crônicas" value={patient.chronic_conditions} />}</div>)}
      {(patient.emergency_contact || patient.emergency_phone) && (<div className="space-y-2"><h4 className="text-sm font-semibold">Contato de Emergência</h4><div className="grid grid-cols-2 gap-4"><Field label="Nome" value={patient.emergency_contact} /><Field label="Telefone" value={patient.emergency_phone} /></div></div>)}
    </div>
  );
}
