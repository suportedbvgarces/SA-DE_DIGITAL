import React from 'react';
import { Stethoscope } from 'lucide-react';
import PasswordGate from '@/components/shared/PasswordGate';
import CrudPage, { Status } from '@/components/shared/CrudPage';
import ProfessionalForm from '@/components/professionals/ProfessionalForm';
import { useMatriculaAuth, ehAdmin } from '@/lib/MatriculaAuthContext';

export default function Professionals() {
  const { currentUser } = useMatriculaAuth();
  const admin = ehAdmin(currentUser);
  return (
    <PasswordGate title="Profissionais">
    <CrudPage
      title="Profissionais" subtitle="Equipe de saúde" entity="Professional" queryKey="professionals" icon={Stethoscope}
      newLabel="Novo Profissional" emptyTitle="Nenhum profissional" emptyText="Cadastre os profissionais da equipe."
      canCreate={admin} canEdit={admin} searchFields={['full_name', 'role', 'specialty', 'council_number', 'health_unit_name']}
      Form={ProfessionalForm} formProp="professional"
      columns={[
        { label: 'Nome', key: 'full_name' }, { label: 'Função', key: 'role' }, { label: 'Especialidade', key: 'specialty' },
        { label: 'Conselho', key: 'council_number' }, { label: 'Unidade', key: 'health_unit_name' },
        { label: 'Situação', render: (r) => <Status value={r.status} /> },
      ]}
    />
    </PasswordGate>
  );
}
