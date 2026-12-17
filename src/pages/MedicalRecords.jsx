import React from 'react';
import { FileText, Lock } from 'lucide-react';
import CrudPage, { Status, dataBR } from '@/components/shared/CrudPage';
import PasswordGate from '@/components/shared/PasswordGate';
import MedicalRecordForm from '@/components/records/MedicalRecordForm';
import MedicalRecordDetail from '@/components/records/MedicalRecordDetail';
import { useMatriculaAuth, podeVerProntuarios } from '@/lib/MatriculaAuthContext';

export default function MedicalRecords() {
  const { currentUser } = useMatriculaAuth();
  if (!podeVerProntuarios(currentUser)) {
    return (
      <div className="max-w-md mx-auto mt-24 text-center space-y-3">
        <Lock className="w-10 h-10 mx-auto text-muted-foreground" />
        <h1 className="text-lg font-bold">Acesso restrito</h1>
        <p className="text-sm text-muted-foreground">Prontuários só podem ser vistos por médicos, enfermagem e administradores.</p>
      </div>
    );
  }
  return (
    <PasswordGate title="Prontuários">
      <CrudPage
        title="Prontuários" subtitle="Registro clínico dos atendimentos" entity="MedicalRecord" queryKey="medical_records" icon={FileText}
        newLabel="Novo Prontuário" emptyTitle="Nenhum prontuário" emptyText="Registre o primeiro atendimento."
        order="-date" searchFields={['patient_name', 'professional_name', 'diagnosis', 'chief_complaint', 'icd_code']}
        Form={MedicalRecordForm} formProp="record" formWidth="max-w-4xl" rowTitle={(r) => `${r.patient_name} - ${dataBR(r.date)}`}
        renderDetail={(r) => <MedicalRecordDetail record={r} />}
        columns={[
          { label: 'Data', render: (r) => dataBR(r.date) }, { label: 'Paciente', key: 'patient_name' },
          { label: 'Profissional', key: 'professional_name' }, { label: 'Queixa', key: 'chief_complaint' },
          { label: 'Situação', render: (r) => <Status value={r.status} /> },
        ]}
      />
    </PasswordGate>
  );
}
