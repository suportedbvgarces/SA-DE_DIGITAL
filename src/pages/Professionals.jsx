import React, { useMemo, useState } from 'react';
import { Stethoscope, Pencil } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import AdvancedFilters from '@/components/shared/AdvancedFilters';
import ProfessionalForm from '@/components/professionals/ProfessionalForm';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, DataList, FilterSelect, FormDialog, RowActions, SearchInput, StatusBadge, normaliza, statusLabel } from '@/components/shared/CrudParts';
import { useEntityCrud, useEntityList } from '@/lib/useEntityCrud';

const OBRIGATORIOS = { full_name: 'Nome Completo', role: 'Função' };
const ROLES = ['Médico(a)', 'Enfermeiro(a)', 'Dentista', 'Técnico(a) de Enfermagem', 'Agente Comunitário', 'Farmacêutico(a)', 'Fisioterapeuta', 'Psicólogo(a)', 'Nutricionista', 'Assistente Social', 'Recepcionista'];
const STATUS = ['ativo', 'inativo', 'licença', 'férias'];

export default function Professionals() {
  const { items, isLoading, save, remove, saving, removing } = useEntityCrud('Professional', { nome: 'Profissional', obrigatorios: OBRIGATORIOS });
  const { data: units = [] } = useEntityList('HealthUnit');
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState({ role: '', status: '', health_unit_id: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const ativos = Object.values(filtros).filter(Boolean).length;
  const lista = useMemo(() => {
    const b = normaliza(busca);
    return items.filter(p =>
      (!b || [p.full_name, p.specialty, p.council_number, p.cpf].some(v => normaliza(v).includes(b))) &&
      (!filtros.role || p.role === filtros.role) &&
      (!filtros.status || p.status === filtros.status) &&
      (!filtros.health_unit_id || p.health_unit_id === filtros.health_unit_id));
  }, [items, busca, filtros]);

  const abrirNovo = () => { setEditing(null); setFormOpen(true); };
  const abrirEdicao = (p) => { setViewing(null); setEditing(p); setFormOpen(true); };
  const enviar = async (dados) => { if (await save(dados, editing?.id)) { setFormOpen(false); setEditing(null); } };
  const confirmarExclusao = async () => { if (await remove(deleting.id)) setDeleting(null); };

  return (
    <div>
      <PageHeader title="Profissionais" subtitle="Equipe de saúde" actionLabel="Novo Profissional" onAction={abrirNovo} />

      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-3"><SearchInput value={busca} onChange={setBusca} placeholder="Buscar por nome, especialidade ou nº do conselho..." /></div>
        <AdvancedFilters activeCount={ativos} onClear={() => setFiltros({ role: '', status: '', health_unit_id: '' })}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FilterSelect label="Função" value={filtros.role} onChange={v => setFiltros(f => ({ ...f, role: v }))} options={ROLES} allLabel="Todas" />
            <FilterSelect label="Status" value={filtros.status} onChange={v => setFiltros(f => ({ ...f, status: v }))} options={STATUS.map(s => ({ value: s, label: statusLabel(s) }))} />
            <FilterSelect label="Unidade" value={filtros.health_unit_id} onChange={v => setFiltros(f => ({ ...f, health_unit_id: v }))} options={units.map(u => ({ value: u.id, label: u.name }))} allLabel="Todas" />
          </div>
        </AdvancedFilters>
      </div>

      {isLoading ? <p className="text-muted-foreground">Carregando...</p> : (
        <DataList
          items={lista}
          onRowClick={setViewing}
          columns={[
            { key: 'full_name', label: 'Nome' },
            { key: 'role', label: 'Função' },
            { key: 'specialty', label: 'Especialidade' },
            { key: 'health_unit_name', label: 'Unidade' },
            { key: 'status', label: 'Status', render: p => <StatusBadge status={p.status || 'ativo'} /> },
          ]}
          actions={p => <RowActions onView={() => setViewing(p)} onEdit={() => abrirEdicao(p)} onDelete={() => setDeleting(p)} />}
          empty={items.length
            ? <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum profissional encontrado com esses filtros.</div>
            : <div className="bg-card border border-border rounded-xl"><EmptyState icon={Stethoscope} title="Nenhum profissional cadastrado" description="Cadastre a equipe para poder agendar consultas e registrar prontuários." actionLabel="Novo Profissional" onAction={abrirNovo} /></div>}
        />
      )}

      <FormDialog open={formOpen} onOpenChange={o => { setFormOpen(o); if (!o) setEditing(null); }} title={editing ? 'Editar Profissional' : 'Novo Profissional'}>
        <ProfessionalForm key={editing?.id || 'novo'} professional={editing} onSubmit={enviar} isLoading={saving} />
      </FormDialog>

      <FormDialog open={!!viewing} onOpenChange={o => !o && setViewing(null)} title="Profissional">
        {viewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 flex-wrap"><h3 className="text-lg font-bold">{viewing.full_name}</h3><StatusBadge status={viewing.status || 'ativo'} /></div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[['Função', viewing.role], ['Especialidade', viewing.specialty], ['Nº do Conselho', viewing.council_number], ['CPF', viewing.cpf], ['Telefone', viewing.phone], ['Email', viewing.email], ['Unidade', viewing.health_unit_name]].map(([l, v]) => (
                <div key={l}><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{l}</p><p className="font-medium mt-0.5 break-words">{v || '—'}</p></div>
              ))}
            </div>
            <div className="flex justify-end"><Button onClick={() => abrirEdicao(viewing)}><Pencil className="w-4 h-4" />Editar profissional</Button></div>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog open={!!deleting} onOpenChange={o => !o && setDeleting(null)} loading={removing} onConfirm={confirmarExclusao}
        description={deleting && `Excluir o profissional ${deleting.full_name}? Esta ação não pode ser desfeita.`} />
    </div>
  );
}
