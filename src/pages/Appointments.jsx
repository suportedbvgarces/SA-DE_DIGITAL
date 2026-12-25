import React from 'react';
import { Calendar } from 'lucide-react';
import PasswordGate from '@/components/shared/PasswordGate';
import CrudPage, { Status, dataBR } from '@/components/shared/CrudPage';
import AppointmentForm from '@/components/appointments/AppointmentForm';

export default function Appointments() {
  return (
    <PasswordGate title="Agendamentos" timeoutMin={10}>
    <CrudPage
      title="Agendamentos" subtitle="Consultas, exames e vacinação" entity="Appointment" queryKey="appointments" icon={Calendar}
      newLabel="Novo Agendamento" emptyTitle="Nenhum agendamento" emptyText="Agende o primeiro atendimento."
      order="-date" searchFields={['patient_name', 'professional_name', 'type', 'status', 'health_unit_name']}
      Form={AppointmentForm} formProp="appointment" rowTitle={(r) => `${r.patient_name} - ${dataBR(r.date)}`}
      columns={[
        { label: 'Data', render: (r) => `${dataBR(r.date)} ${r.time || ''}` }, { label: 'Paciente', key: 'patient_name' },
        { label: 'Profissional', key: 'professional_name' }, { label: 'Tipo', key: 'type' },
        { label: 'Situação', render: (r) => <Status value={r.status} /> },
      ]}
    />
    </PasswordGate>
  );
}
