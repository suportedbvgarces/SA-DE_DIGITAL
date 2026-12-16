import React, { useMemo, useState } from 'react';
import { Users, Pencil } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import AdvancedFilters from '@/components/shared/AdvancedFilters';
import PatientForm from '@/components/patients/PatientForm';
import PatientDetail from '@/components/patients/PatientDetail';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, DataList, FilterSelect, FormDialog, RowActions, SearchInput, StatusBadge, formatDate, idade, normaliza } from '@/components/shared/CrudParts';
import { useEntityCrud, useEntityList } from '@/lib/useEntityCrud';

const OBRIGATORIOS = { full_name: 'Nome Completo', cpf: 'CPF', birth_date: 'Data de Nascimento', gender: 'Sexo' };

export default function Patients() {
  const { items, isLoading, save, remove, saving, removing } = useEntityCrud('Patient', { nome: 'Paciente', obrigatorios: OBRIGATORIOS });
  const { data: appointments = [] } = useEntityList('Appointment');
  const { data: records = [] } = useEntityList('MedicalRecord');
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState({ status: '', gender: '', blood_type: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const ativos = Object.values(filtros).filter(Boolean).length;
  const lista = useMemo(() => {
    const b = normaliza(busca);
    return items.filter(p =>
      (!b || [p.full_name, p.cpf, p.sus_card, p.phone].some(v => normaliza(v).includes(b))) &&
      (!filtros.status || p.status === filtros.status) &&
      (!filtros.gender || p.gender === filtros.gender) &&
      (!filtros.blood_type || p.blood_type === filtros.blood_type));
  }, [items, busca, filtros]);

  const abrirNovo = () => { setEditing(null); setFormOpen(true); };
  const abrirEdicao = (p) => { setViewing(null); setEditing(p); setFormOpen(true); };
  const enviar = async (dados) => { if (await save(dados, editing?.id)) { setFormOpen(false); setEditing(null); } };
  const confirmarExclusao = async () => { if (await remove(deleting.id)) setDeleting(null); };

  const historicoConsultas = viewing ? appointments.filter(a => a.patient_id === viewing.id) : [];
  const historicoProntuarios = viewing ? records.filter(r => r.patient_id === viewing.id) : [];

  return (
    <div>
      <PageHeader title="Pacientes" subtitle="Gerencie os pacientes da clínica" actionLabel="Novo Paciente" onAction={abrirNovo} />

      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-3"><SearchInput value={busca} onChange={setBusca} placeholder="Buscar por nome, CPF, Cartão SUS ou telefone..." /></div>
        <AdvancedFilters activeCount={ativos} onClear={() => setFiltros({ status: '', gender: '', blood_type: '' })}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FilterSelect label="Status" value={filtros.status} onChange={v => setFiltros(f => ({ ...f, status: v }))} options={[{ value: 'ativo', label: 'Ativo' }, { value: 'inativo', label: 'Inativo' }, { value: 'falecido', label: 'Falecido' }]} />
            <FilterSelect label="Sexo" value={filtros.gender} onChange={v => setFiltros(f => ({ ...f, gender: v }))} options={[{ value: 'masculino', label: 'Masculino' }, { value: 'feminino', label: 'Feminino' }, { value: 'outro', label: 'Outro' }]} />
            <FilterSelect label="Tipo Sanguíneo" value={filtros.blood_type} onChange={v => setFiltros(f => ({ ...f, blood_type: v }))} options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']} />
          </div>
        </AdvancedFilters>
      </div>

      {isLoading ? <p className="text-muted-foreground">Carregando...</p> : (
        <DataList
          items={lista}
          onRowClick={setViewing}
          columns={[
            { key: 'full_name', label: 'Nome' },
            { key: 'cpf', label: 'CPF' },
            { key: 'birth_date', label: 'Nascimento', render: p => `${formatDate(p.birth_date)}${idade(p.birth_date) !== null ? ` (${idade(p.birth_date)} anos)` : ''}` },
            { key: 'phone', label: 'Telefone' },
            { key: 'status', label: 'Status', render: p => <StatusBadge status={p.status || 'ativo'} /> },
          ]}
          actions={p => <RowActions onView={() => setViewing(p)} onEdit={() => abrirEdicao(p)} onDelete={() => setDeleting(p)} />}
          empty={items.length
            ? <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum paciente encontrado com esses filtros.</div>
            : <div className="bg-card border border-border rounded-xl"><EmptyState icon={Users} title="Nenhum paciente cadastrado" description="Cadastre o primeiro paciente para começar." actionLabel="Novo Paciente" onAction={abrirNovo} /></div>}
        />
      )}

      <FormDialog open={formOpen} onOpenChange={o => { setFormOpen(o); if (!o) setEditing(null); }} title={editing ? 'Editar Paciente' : 'Novo Paciente'}>
        <PatientForm key={editing?.id || 'novo'} patient={editing} onSubmit={enviar} isLoading={saving} />
      </FormDialog>

      <FormDialog open={!!viewing} onOpenChange={o => !o && setViewing(null)} title="Ficha do Paciente">
        {viewing && (
          <div className="space-y-6">
            <PatientDetail patient={viewing} />
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Consultas ({historicoConsultas.length})</h4>
              {historicoConsultas.length ? historicoConsultas.map(a => (
                <div key={a.id} className="flex items-center justify-between gap-2 text-sm p-2 rounded-lg bg-muted/40">
                  <span>{formatDate(a.date)} {a.time} · {a.type} · {a.professional_name}</span><StatusBadge status={a.status} />
                </div>
              )) : <p className="text-sm text-muted-foreground">Nenhuma consulta registrada.</p>}
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Prontuários ({historicoProntuarios.length})</h4>
              {historicoProntuarios.length ? historicoProntuarios.map(r => (
                <div key={r.id} className="text-sm p-2 rounded-lg bg-muted/40">{formatDate(r.date)} · {r.record_type} · {r.chief_complaint}{r.diagnosis ? ` → ${r.diagnosis}` : ''}</div>
              )) : <p className="text-sm text-muted-foreground">Nenhum prontuário registrado.</p>}
            </div>
            <div className="flex justify-end"><Button onClick={() => abrirEdicao(viewing)}><Pencil className="w-4 h-4" />Editar paciente</Button></div>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog open={!!deleting} onOpenChange={o => !o && setDeleting(null)} loading={removing} onConfirm={confirmarExclusao}
        description={deleting && `Excluir o paciente ${deleting.full_name}? Consultas e prontuários já registrados continuam guardados. Esta ação não pode ser desfeita.`} />
    </div>
  );
}
