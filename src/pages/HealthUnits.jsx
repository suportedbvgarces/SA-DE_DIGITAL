import React from 'react';
import { Building2 } from 'lucide-react';
import CrudPage, { Status } from '@/components/shared/CrudPage';
import HealthUnitForm from '@/components/units/HealthUnitForm';
import { useMatriculaAuth, ehAdmin } from '@/lib/MatriculaAuthContext';

export default function HealthUnits() {
  const { currentUser } = useMatriculaAuth();
  const admin = ehAdmin(currentUser);
  return (
    <CrudPage
      title="Unidades de Saúde" subtitle="UBS, UPA, hospitais e farmácias" entity="HealthUnit" queryKey="health_units" icon={Building2}
      newLabel="Nova Unidade" emptyTitle="Nenhuma unidade" emptyText="Cadastre a primeira unidade de saúde."
      canCreate={admin} canEdit={admin} searchFields={['name', 'type', 'cnes', 'neighborhood']} Form={HealthUnitForm} formProp="unit"
      columns={[
        { label: 'Nome', key: 'name' }, { label: 'Tipo', key: 'type' }, { label: 'CNES', key: 'cnes' },
        { label: 'Bairro', key: 'neighborhood' }, { label: 'Horário', key: 'operating_hours' },
        { label: 'Situação', render: (r) => <Status value={r.status} /> },
      ]}
    />
  );
}
