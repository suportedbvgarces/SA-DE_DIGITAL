import React, { useMemo, useState } from 'react';
import { Calendar, Pencil } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import AdvancedFilters from '@/components/shared/AdvancedFilters';
import AppointmentForm from '@/components/appointments/AppointmentForm';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, DataList, FilterSelect, FormDialog, RowActions, SearchInput, StatusBadge, formatDate, hojeISO, normaliza, statusLabel } from '@/components/shared/CrudParts';
import { useEntityCrud } from '@/lib/useEntityCrud';
import { cn } from '@/lib/utils';

const OBRIGATORIOS = { patient_name: 'Paciente', professional_name: 'Profissional', date: 'Data', time: 'Horário', type: 'Tipo' };
const STATUS = ['agendado', 'confirmado', 'em_atendimento', 'concluído', 'cancelado', 'falta'];
const TYPES = ['Consulta Médica', 'Consulta Odontológica', 'Exame', 'Vacinação', 'Retorno', 'Urgência', 'Pré-natal', 'Puericultura'];
const PERIODOS = [{ value: 'hoje', label: 'Hoje' }, { value: 'proximos', label: 'Próximos' }, { value: 'passados', label: 'Anteriores' }, { value: '', label: 'Todos' }];

export default function Appointments() {
  const { items, isLoading, save, remove, saving, removing } = useEntityCrud('Appointment', { nome: 'Agendamento', obrigatorios: OBRIGATORIOS });
  const [busca, setBusca] = useState('');
  const [periodo, setPeriodo] = useState('');
  const [filtros, setFiltros] = useState({ status: '', type: '', date: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const hoje = hojeISO();
  const ativos = Object.values(filtros).filter(Boolean).length;
  const lista = useMemo(() => {
    const b = normaliza(busca);
    return items
      .filter(a =>
        (!b || [a.patient_name, a.professional_name, a.health_unit_name].some(v => normaliza(v).includes(b))) &&
        (periodo !== 'hoje' || a.date === hoje) &&
        (periodo !== 'proximos' || a.date >= hoje) &&
        (periodo !== 'passados' || a.date < hoje) &&
        (!filtros.status || a.status === filtros.status) &&
        (!filtros.type || a.type === filtros.type) &&
        (!filtros.date || a.date === filtros.date))
      .sort((x, y) => `${x.date} ${x.time}`.localeCompare(`${y.date} ${y.time}`) * (periodo === 'passados' ? -1 : 1));
  }, [items, busca, periodo, filtros, hoje]);

  const abrirNovo = () => { setEditing(null); setFormOpen(true); };
  const abrirEdicao = (a) => { setViewing(null); setEditing(a); setFormOpen(true); };
  const enviar = async (dados) => { if (await save(dados, editing?.id)) { setFormOpen(false); setEditing(null); } };
  const mudarStatus = async (a, status) => { if (await save({ ...a, status }, a.id)) setViewing({ ...a, status }); };
  const confirmarExclusao = async () => { if (await remove(deleting.id)) setDeleting(null); };

  return (
    <div>
      <PageHeader title="Agendamentos" subtitle="Gerencie as consultas" actionLabel="Novo Agendamento" onAction={abrirNovo} />

      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-2">
          {PERIODOS.map(p => (
            <Button key={p.value} size="sm" variant={periodo === p.value ? 'default' : 'outline'} onClick={() => setPeriodo(p.value)}>{p.label}</Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3"><SearchInput value={busca} onChange={setBusca} placeholder="Buscar por paciente, profissional ou unidade..." /></div>
        <AdvancedFilters activeCount={ativos} onClear={() => setFiltros({ status: '', type: '', date: '' })}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FilterSelect label="Status" value={filtros.status} onChange={v => setFiltros(f => ({ ...f, status: v }))} options={STATUS.map(s => ({ value: s, label: statusLabel(s) }))} />
            <FilterSelect label="Tipo" value={filtros.type} onChange={v => setFiltros(f => ({ ...f, type: v }))} options={TYPES} />
            <label className="space-y-1.5 block"><span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Data</span>
              <input type="date" value={filtros.date} onChange={e => setFiltros(f => ({ ...f, date: e.target.value }))} className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-sm" /></label>
          </div>
        </AdvancedFilters>
      </div>

      {isLoading ? <p className="text-muted-foreground">Carregando...</p> : (
        <DataList
          items={lista}
          onRowClick={setViewing}
          columns={[
            { key: 'patient_name', label: 'Paciente' },
            { key: 'date', label: 'Data', render: a => <span className={cn(a.date === hoje && 'font-semibold text-primary')}>{formatDate(a.date)} às {a.time || '—'}</span> },
            { key: 'type', label: 'Tipo' },
            { key: 'professional_name', label: 'Profissional' },
            { key: 'status', label: 'Status', render: a => <StatusBadge status={a.status || 'agendado'} /> },
          ]}
          actions={a => <RowActions onView={() => setViewing(a)} onEdit={() => abrirEdicao(a)} onDelete={() => setDeleting(a)} />}
          empty={items.length
            ? <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum agendamento encontrado com esses filtros.</div>
            : <div className="bg-card border border-border rounded-xl"><EmptyState icon={Calendar} title="Nenhum agendamento" description="Cadastre pacientes e profissionais e depois agende a primeira consulta." actionLabel="Novo Agendamento" onAction={abrirNovo} /></div>}
        />
      )}

      <FormDialog open={formOpen} onOpenChange={o => { setFormOpen(o); if (!o) setEditing(null); }} title={editing ? 'Editar Agendamento' : 'Novo Agendamento'}>
        <AppointmentForm key={editing?.id || 'novo'} appointment={editing} onSubmit={enviar} isLoading={saving} />
      </FormDialog>

      <FormDialog open={!!viewing} onOpenChange={o => !o && setViewing(null)} title="Detalhes do Agendamento">
        {viewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 flex-wrap"><h3 className="text-lg font-bold">{viewing.patient_name}</h3><StatusBadge status={viewing.status || 'agendado'} /></div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[['Data', formatDate(viewing.date)], ['Horário', viewing.time], ['Tipo', viewing.type], ['Profissional', viewing.professional_name], ['Unidade', viewing.health_unit_name]].map(([l, v]) => (
                <div key={l}><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{l}</p><p className="font-medium mt-0.5">{v || '—'}</p></div>
              ))}
            </div>
            {viewing.notes && <div className="text-sm"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Observações</p><p className="mt-0.5 whitespace-pre-wrap">{viewing.notes}</p></div>}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alterar status</p>
              <div className="flex flex-wrap gap-2">
                {STATUS.map(s => (
                  <Button key={s} size="sm" variant={viewing.status === s ? 'default' : 'outline'} disabled={saving || viewing.status === s} onClick={() => mudarStatus(viewing, s)}>{statusLabel(s)}</Button>
                ))}
              </div>
            </div>
            <div className="flex justify-end"><Button onClick={() => abrirEdicao(viewing)}><Pencil className="w-4 h-4" />Editar agendamento</Button></div>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog open={!!deleting} onOpenChange={o => !o && setDeleting(null)} loading={removing} onConfirm={confirmarExclusao}
        description={deleting && `Excluir o agendamento de ${deleting.patient_name} em ${formatDate(deleting.date)} às ${deleting.time}?`} />
    </div>
  );
}
