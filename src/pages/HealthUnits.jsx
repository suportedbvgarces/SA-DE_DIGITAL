import React, { useMemo, useState } from 'react';
import { Building2, Pencil } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import AdvancedFilters from '@/components/shared/AdvancedFilters';
import HealthUnitForm, { UNIT_TYPES } from '@/components/units/HealthUnitForm';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, DataList, FilterSelect, FormDialog, RowActions, SearchInput, StatusBadge, normaliza } from '@/components/shared/CrudParts';
import { useEntityCrud, useEntityList } from '@/lib/useEntityCrud';

const OBRIGATORIOS = { name: 'Nome da Unidade', type: 'Tipo' };

export default function HealthUnits() {
  const { items, isLoading, save, remove, saving, removing } = useEntityCrud('HealthUnit', { nome: 'Unidade', obrigatorios: OBRIGATORIOS });
  const { data: professionals = [] } = useEntityList('Professional');
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState({ type: '', status: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const ativos = Object.values(filtros).filter(Boolean).length;
  const lista = useMemo(() => {
    const b = normaliza(busca);
    return items.filter(u =>
      (!b || [u.name, u.neighborhood, u.cnes, u.address].some(v => normaliza(v).includes(b))) &&
      (!filtros.type || u.type === filtros.type) &&
      (!filtros.status || u.status === filtros.status));
  }, [items, busca, filtros]);

  const abrirNovo = () => { setEditing(null); setFormOpen(true); };
  const abrirEdicao = (u) => { setViewing(null); setEditing(u); setFormOpen(true); };
  const enviar = async (dados) => { if (await save(dados, editing?.id)) { setFormOpen(false); setEditing(null); } };
  const confirmarExclusao = async () => { if (await remove(deleting.id)) setDeleting(null); };
  const equipe = viewing ? professionals.filter(p => p.health_unit_id === viewing.id) : [];

  return (
    <div>
      <PageHeader title="Unidades de Saúde" subtitle="Gerencie as unidades" actionLabel="Nova Unidade" onAction={abrirNovo} />

      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-3"><SearchInput value={busca} onChange={setBusca} placeholder="Buscar por nome, bairro, endereço ou CNES..." /></div>
        <AdvancedFilters activeCount={ativos} onClear={() => setFiltros({ type: '', status: '' })}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FilterSelect label="Tipo" value={filtros.type} onChange={v => setFiltros(f => ({ ...f, type: v }))} options={UNIT_TYPES} />
            <FilterSelect label="Status" value={filtros.status} onChange={v => setFiltros(f => ({ ...f, status: v }))} options={[{ value: 'ativa', label: 'Ativa' }, { value: 'inativa', label: 'Inativa' }, { value: 'em_reforma', label: 'Em Reforma' }]} />
          </div>
        </AdvancedFilters>
      </div>

      {isLoading ? <p className="text-muted-foreground">Carregando...</p> : (
        <DataList
          items={lista}
          onRowClick={setViewing}
          columns={[
            { key: 'name', label: 'Nome' },
            { key: 'type', label: 'Tipo' },
            { key: 'neighborhood', label: 'Bairro' },
            { key: 'phone', label: 'Telefone' },
            { key: 'status', label: 'Status', render: u => <StatusBadge status={u.status || 'ativa'} /> },
          ]}
          actions={u => <RowActions onView={() => setViewing(u)} onEdit={() => abrirEdicao(u)} onDelete={() => setDeleting(u)} />}
          empty={items.length
            ? <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhuma unidade encontrada com esses filtros.</div>
            : <div className="bg-card border border-border rounded-xl"><EmptyState icon={Building2} title="Nenhuma unidade cadastrada" description="Cadastre as UBS, UPAs e demais unidades de saúde." actionLabel="Nova Unidade" onAction={abrirNovo} /></div>}
        />
      )}

      <FormDialog open={formOpen} onOpenChange={o => { setFormOpen(o); if (!o) setEditing(null); }} title={editing ? 'Editar Unidade' : 'Nova Unidade'}>
        <HealthUnitForm key={editing?.id || 'nova'} unit={editing} onSubmit={enviar} isLoading={saving} />
      </FormDialog>

      <FormDialog open={!!viewing} onOpenChange={o => !o && setViewing(null)} title="Unidade de Saúde">
        {viewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 flex-wrap"><h3 className="text-lg font-bold">{viewing.name}</h3><StatusBadge status={viewing.status || 'ativa'} /></div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[['Tipo', viewing.type], ['CNES', viewing.cnes], ['Endereço', viewing.address], ['Bairro', viewing.neighborhood], ['Telefone', viewing.phone], ['Funcionamento', viewing.operating_hours]].map(([l, v]) => (
                <div key={l}><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{l}</p><p className="font-medium mt-0.5">{v || '—'}</p></div>
              ))}
            </div>
            {viewing.services && <div className="text-sm"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Serviços</p><p className="mt-0.5 whitespace-pre-wrap">{viewing.services}</p></div>}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Equipe ({equipe.length})</h4>
              {equipe.length ? equipe.map(p => <div key={p.id} className="text-sm p-2 rounded-lg bg-muted/40">{p.full_name} · {p.role}</div>) : <p className="text-sm text-muted-foreground">Nenhum profissional vinculado.</p>}
            </div>
            <div className="flex justify-end"><Button onClick={() => abrirEdicao(viewing)}><Pencil className="w-4 h-4" />Editar unidade</Button></div>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog open={!!deleting} onOpenChange={o => !o && setDeleting(null)} loading={removing} onConfirm={confirmarExclusao}
        description={deleting && `Excluir a unidade ${deleting.name}? Esta ação não pode ser desfeita.`} />
    </div>
  );
}
