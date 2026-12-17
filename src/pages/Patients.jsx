import React from 'react';
import { Users } from 'lucide-react';
import CrudPage, { Status, dataBR } from '@/components/shared/CrudPage';
import PasswordGate from '@/components/shared/PasswordGate';
import PatientForm from '@/components/patients/PatientForm';
import PatientDetail from '@/components/patients/PatientDetail';

export default function Patients() {
  return (
    <PasswordGate title="Pacientes">
      <CrudPage
        title="Pacientes" subtitle="Cadastro de pacientes" entity="Patient" queryKey="patients" icon={Users}
        newLabel="Novo Paciente" emptyTitle="Nenhum paciente cadastrado" emptyText="Cadastre o primeiro paciente para começar."
        searchFields={['full_name', 'cpf', 'sus_card', 'neighborhood', 'phone']} Form={PatientForm} formProp="patient"
        renderDetail={(p) => <PatientDetail patient={p} />}
        columns={[
          { label: 'Nome', key: 'full_name' }, { label: 'CPF', key: 'cpf' },
          { label: 'Nascimento', render: (r) => dataBR(r.birth_date) }, { label: 'Bairro', key: 'neighborhood' },
          { label: 'Situação', render: (r) => <Status value={r.status} /> },
        ]}
      />
    </PasswordGate>
  );
}
