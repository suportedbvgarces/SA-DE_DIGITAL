import React, { useMemo, useState } from 'react';
import { Pill, Pencil, AlertTriangle } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import AdvancedFilters from '@/components/shared/AdvancedFilters';
import MedicationForm from '@/components/medications/MedicationForm';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, DataList, FilterSelect, FormDialog, RowActions, SearchInput, StatusBadge, formatDate, hojeISO, normaliza, statusLabel } from '@/components/shared/CrudParts';
import { useEntityCrud, useEntityList } from '@/lib/useEntityCrud';
import { cn } from '@/lib/utils';
import { situacaoEstoque } from '@/lib/estoque';

const OBRIGATORIOS = { name: 'Nome do Medicamento', category: 'Categoria' };
const CATEGORIES = ['Analgésico', 'Antibiótico', 'Anti-inflamatório', 'Anti-hipertensivo', 'Antidiabético', 'Antidepressivo', 'Vacina', 'Insulina', 'Anticoagulante', 'Vitamina', 'Outro'];
const STATUS = ['disponível', 'em_falta', 'vencido', 'baixo_estoque'];

export default function Medications() {
  const { items, isLoading, save, remove, saving, removing } = useEntityCrud('Medication', { nome: 'Medicamento', obrigatorios: OBRIGATORIOS });
  const { data: units = [] } = useEntityList('HealthUnit');
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState({ category: '', status: '', health_unit_id: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const ativos = Object.values(filtros).filter(Boolean).length;
  const lista = useMemo(() => {
    const b = normaliza(busca);
    return items.filter(m =>
      (!b || [m.name, m.generic_name, m.batch_number].some(v => normaliza(v).includes(b))) &&
      (!filtros.category || m.category === filtros.category) &&
      (!filtros.status || situacaoEstoque(m) === filtros.status) &&
      (!filtros.health_unit_id || m.health_unit_id === filtros.health_unit_id));
  }, [items, busca, filtros]);
  const alertas = items.filter(m => situacaoEstoque(m) !== 'disponível').length;

  const abrirNovo = () => { setEditing(null); setFormOpen(true); };
  const abrirEdicao = (m) => { setViewing(null); setEditing(m); setFormOpen(true); };
  // O status gravado acompanha a quantidade e a validade informadas.
  const enviar = async (dados) => { if (await save({ ...dados, status: situacaoEstoque(dados) }, editing?.id)) { setFormOpen(false); setEditing(null); } };
  const confirmarExclusao = async () => { if (await remove(deleting.id)) setDeleting(null); };

  return (
    <div>
      <PageHeader title="Medicamentos" subtitle="Controle de estoque" actionLabel="Novo Medicamento" onAction={abrirNovo} />

      {alertas > 0 && (
        <button type="button" onClick={() => setFiltros(f => ({ ...f, status: f.status ? '' : 'baixo_estoque' }))} className="w-full mb-4 flex items-center gap-3 p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-sm text-left">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span><strong>{alertas}</strong> medicamento(s) com estoque baixo, em falta ou vencido. {filtros.status ? 'Toque para ver todos.' : 'Toque para ver os de estoque baixo.'}</span>
        </button>
      )}

      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-3"><SearchInput value={busca} onChange={setBusca} placeholder="Buscar por nome, genérico ou lote..." /></div>
        <AdvancedFilters activeCount={ativos} onClear={() => setFiltros({ category: '', status: '', health_unit_id: '' })}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FilterSelect label="Categoria" value={filtros.category} onChange={v => setFiltros(f => ({ ...f, category: v }))} options={CATEGORIES} allLabel="Todas" />
            <FilterSelect label="Situação" value={filtros.status} onChange={v => setFiltros(f => ({ ...f, status: v }))} options={STATUS.map(s => ({ value: s, label: statusLabel(s) }))} />
            <FilterSelect label="Unidade" value={filtros.health_unit_id} onChange={v => setFiltros(f => ({ ...f, health_unit_id: v }))} options={units.map(u => ({ value: u.id, label: u.name }))} allLabel="Todas" />
          </div>
        </AdvancedFilters>
      </div>

      {isLoading ? <p className="text-muted-foreground">Carregando...</p> : (
        <DataList
          items={lista}
          onRowClick={setViewing}
          columns={[
            { key: 'name', label: 'Medicamento', render: m => `${m.name}${m.dosage ? ` ${m.dosage}` : ''}` },
            { key: 'category', label: 'Categoria' },
            { key: 'quantity_in_stock', label: 'Estoque', render: m => <span className={cn(situacaoEstoque(m) !== 'disponível' && 'font-semibold text-destructive')}>{Number(m.quantity_in_stock) || 0} (mín. {Number(m.minimum_stock) || 0})</span> },
            { key: 'expiry_date', label: 'Validade', render: m => formatDate(m.expiry_date) },
            { key: 'status', label: 'Situação', render: m => <StatusBadge status={situacaoEstoque(m)} /> },
          ]}
          actions={m => <RowActions onView={() => setViewing(m)} onEdit={() => abrirEdicao(m)} onDelete={() => setDeleting(m)} />}
          empty={items.length
            ? <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum medicamento encontrado com esses filtros.</div>
            : <div className="bg-card border border-border rounded-xl"><EmptyState icon={Pill} title="Nenhum medicamento cadastrado" description="Cadastre os medicamentos para controlar o estoque." actionLabel="Novo Medicamento" onAction={abrirNovo} /></div>}
        />
      )}

      <FormDialog open={formOpen} onOpenChange={o => { setFormOpen(o); if (!o) setEditing(null); }} title={editing ? 'Editar Medicamento' : 'Novo Medicamento'}>
        <MedicationForm key={editing?.id || 'novo'} medication={editing} onSubmit={enviar} isLoading={saving} />
      </FormDialog>

      <FormDialog open={!!viewing} onOpenChange={o => !o && setViewing(null)} title="Medicamento">
        {viewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 flex-wrap"><h3 className="text-lg font-bold">{viewing.name} {viewing.dosage}</h3><StatusBadge status={situacaoEstoque(viewing)} /></div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[['Nome Genérico', viewing.generic_name], ['Categoria', viewing.category], ['Em Estoque', String(Number(viewing.quantity_in_stock) || 0)], ['Estoque Mínimo', String(Number(viewing.minimum_stock) || 0)], ['Validade', formatDate(viewing.expiry_date)], ['Lote', viewing.batch_number], ['Unidade', viewing.health_unit_name]].map(([l, v]) => (
                <div key={l}><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{l}</p><p className="font-medium mt-0.5">{v || '—'}</p></div>
              ))}
            </div>
            <div className="flex justify-end"><Button onClick={() => abrirEdicao(viewing)}><Pencil className="w-4 h-4" />Editar medicamento</Button></div>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog open={!!deleting} onOpenChange={o => !o && setDeleting(null)} loading={removing} onConfirm={confirmarExclusao}
        description={deleting && `Excluir o medicamento ${deleting.name}? Esta ação não pode ser desfeita.`} />
    </div>
  );
}
