import React from 'react';
import { Pill } from 'lucide-react';
import PasswordGate from '@/components/shared/PasswordGate';
import CrudPage, { Status, dataBR } from '@/components/shared/CrudPage';
import MedicationForm from '@/components/medications/MedicationForm';
import { useMatriculaAuth, podeVerProntuarios } from '@/lib/MatriculaAuthContext';

export default function Medications() {
  const { currentUser } = useMatriculaAuth();
  const pode = podeVerProntuarios(currentUser);
  return (
    <PasswordGate title="Medicamentos">
    <CrudPage
      title="Medicamentos" subtitle="Estoque por unidade" entity="Medication" queryKey="medications" icon={Pill}
      newLabel="Novo Medicamento" emptyTitle="Nenhum medicamento" emptyText="Cadastre o primeiro item do estoque."
      canCreate={pode} canEdit={pode} searchFields={['name', 'generic_name', 'category', 'health_unit_name', 'batch_number']}
      Form={MedicationForm} formProp="medication"
      columns={[
        { label: 'Nome', key: 'name' }, { label: 'Categoria', key: 'category' }, { label: 'Dosagem', key: 'dosage' },
        { label: 'Estoque', render: (r) => `${r.quantity_in_stock ?? 0} (mín. ${r.minimum_stock ?? 0})` },
        { label: 'Validade', render: (r) => dataBR(r.expiry_date) },
        { label: 'Situação', render: (r) => <Status value={r.status} /> },
      ]}
    />
    </PasswordGate>
  );
}
