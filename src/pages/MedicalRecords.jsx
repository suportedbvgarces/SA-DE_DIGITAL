import React, { useMemo, useState } from 'react';
import { FileText, Pencil, Printer } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import AdvancedFilters from '@/components/shared/AdvancedFilters';
import PasswordGate from '@/components/shared/PasswordGate';
import MedicalRecordForm from '@/components/records/MedicalRecordForm';
import MedicalRecordDetail from '@/components/records/MedicalRecordDetail';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, DataList, FilterSelect, FormDialog, RowActions, SearchInput, StatusBadge, formatDate, normaliza, statusLabel } from '@/components/shared/CrudParts';
import { useEntityCrud } from '@/lib/useEntityCrud';

const OBRIGATORIOS = { patient_name: 'Paciente', professional_name: 'Profissional que atendeu', date: 'Data do Atendimento', chief_complaint: 'Queixa Principal' };
const NUMERICOS = ['bp_systolic', 'bp_diastolic', 'heart_rate', 'temperature', 'weight', 'height', 'spo2'];
const TIPOS = ['consulta', 'retorno', 'urgência', 'procedimento', 'vacinação'];
const STATUS = ['em_atendimento', 'concluído', 'aguardando'];

// Sinais vitais são números no esquema; campo vazio vira "não informado".
const preparar = (d) => {
  const out = { ...d };
  NUMERICOS.forEach(k => {
    if (out[k] === '' || out[k] === null || out[k] === undefined) delete out[k];
    else out[k] = Number(String(out[k]).replace(',', '.'));
  });
  return out;
};

function imprimir(record) {
  const conteudo = document.getElementById('prontuario-impressao');
  if (!conteudo) return;
  const janela = window.open('', '_blank');
  if (!janela) { window.print(); return; }
  janela.document.write(`<html><head><title>Prontuário - ${record.patient_name}</title>${[...document.querySelectorAll('style, link[rel=stylesheet]')].map(n => n.outerHTML).join('')}</head><body style="padding:24px">${conteudo.innerHTML}</body></html>`);
  janela.document.close();
  janela.focus();
  setTimeout(() => janela.print(), 300);
}

function MedicalRecordsContent() {
  const { items, isLoading, save, remove, saving, removing } = useEntityCrud('MedicalRecord', { nome: 'Prontuário', obrigatorios: OBRIGATORIOS, preparar });
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState({ record_type: '', status: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const ativos = Object.values(filtros).filter(Boolean).length;
  const lista = useMemo(() => {
    const b = normaliza(busca);
    return items
      .filter(r =>
        (!b || [r.patient_name, r.patient_cpf, r.professional_name, r.diagnosis, r.icd_code, r.chief_complaint].some(v => normaliza(v).includes(b))) &&
        (!filtros.record_type || r.record_type === filtros.record_type) &&
        (!filtros.status || r.status === filtros.status))
      .sort((x, y) => String(y.date).localeCompare(String(x.date)));
  }, [items, busca, filtros]);

  const abrirNovo = () => { setEditing(null); setFormOpen(true); };
  const abrirEdicao = (r) => { setViewing(null); setEditing(r); setFormOpen(true); };
  const enviar = async (dados) => { if (await save(dados, editing?.id)) { setFormOpen(false); setEditing(null); } };
  const confirmarExclusao = async () => { if (await remove(deleting.id)) setDeleting(null); };

  return (
    <div>
      <PageHeader title="Prontuários" subtitle="Histórico médico dos pacientes" actionLabel="Novo Prontuário" onAction={abrirNovo} />

      <div className="space-y-3 mb-6">
        <div className="flex flex-wrap gap-3"><SearchInput value={busca} onChange={setBusca} placeholder="Buscar por paciente, CPF, profissional, diagnóstico ou CID..." /></div>
        <AdvancedFilters activeCount={ativos} onClear={() => setFiltros({ record_type: '', status: '' })}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FilterSelect label="Tipo de Registro" value={filtros.record_type} onChange={v => setFiltros(f => ({ ...f, record_type: v }))} options={TIPOS.map(t => ({ value: t, label: statusLabel(t) }))} />
            <FilterSelect label="Status" value={filtros.status} onChange={v => setFiltros(f => ({ ...f, status: v }))} options={STATUS.map(s => ({ value: s, label: statusLabel(s) }))} />
          </div>
        </AdvancedFilters>
      </div>

      {isLoading ? <p className="text-muted-foreground">Carregando...</p> : (
        <DataList
          items={lista}
          onRowClick={setViewing}
          columns={[
            { key: 'patient_name', label: 'Paciente' },
            { key: 'date', label: 'Data', render: r => formatDate(r.date) },
            { key: 'record_type', label: 'Tipo', render: r => statusLabel(r.record_type || 'consulta') },
            { key: 'diagnosis', label: 'Diagnóstico', render: r => r.diagnosis ? `${r.diagnosis}${r.icd_code ? ` (${r.icd_code})` : ''}` : '—' },
            { key: 'professional_name', label: 'Profissional' },
            { key: 'status', label: 'Status', render: r => <StatusBadge status={r.status || 'em_atendimento'} /> },
          ]}
          actions={r => <RowActions onView={() => setViewing(r)} onEdit={() => abrirEdicao(r)} onDelete={() => setDeleting(r)} />}
          empty={items.length
            ? <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum prontuário encontrado com esses filtros.</div>
            : <div className="bg-card border border-border rounded-xl"><EmptyState icon={FileText} title="Nenhum prontuário" description="Registre o primeiro atendimento. Os dados do paciente são preenchidos ao selecioná-lo." actionLabel="Novo Prontuário" onAction={abrirNovo} /></div>}
        />
      )}

      <FormDialog wide open={formOpen} onOpenChange={o => { setFormOpen(o); if (!o) setEditing(null); }} title={editing ? 'Editar Prontuário' : 'Novo Prontuário'}>
        <MedicalRecordForm key={editing?.id || 'novo'} record={editing} onSubmit={enviar} isLoading={saving} />
      </FormDialog>

      <FormDialog wide open={!!viewing} onOpenChange={o => !o && setViewing(null)} title="Prontuário">
        {viewing && (
          <div className="space-y-6">
            <div id="prontuario-impressao"><MedicalRecordDetail record={viewing} /></div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => imprimir(viewing)}><Printer className="w-4 h-4" />Imprimir</Button>
              <Button onClick={() => abrirEdicao(viewing)}><Pencil className="w-4 h-4" />Editar prontuário</Button>
            </div>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog open={!!deleting} onOpenChange={o => !o && setDeleting(null)} loading={removing} onConfirm={confirmarExclusao}
        description={deleting && `Excluir o prontuário de ${deleting.patient_name} de ${formatDate(deleting.date)}? Esta ação não pode ser desfeita.`} />
    </div>
  );
}

export default function MedicalRecords() {
  return <PasswordGate title="Prontuários"><MedicalRecordsContent /></PasswordGate>;
}
