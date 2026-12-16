import React from 'react';
import { Eye, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// Janela com o formulário de cadastro/edição.
export function FormDialog({ open, onOpenChange, title, wide, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={wide ? 'max-w-4xl' : 'max-w-2xl'}>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

// Janela de confirmação para excluir.
export function ConfirmDialog({ open, onOpenChange, title = 'Confirmar exclusão', description, confirmLabel = 'Excluir', onConfirm, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}{confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Botões de ação de cada linha: ver, editar, excluir.
export function RowActions({ onView, onEdit, onDelete }) {
  const base = 'p-2 rounded-md text-muted-foreground transition-colors';
  return (
    <div className="flex items-center justify-end gap-1">
      {onView && <button type="button" title="Ver detalhes" aria-label="Ver detalhes" onClick={onView} className={cn(base, 'hover:bg-accent hover:text-foreground')}><Eye className="w-4 h-4" /></button>}
      {onEdit && <button type="button" title="Editar" aria-label="Editar" onClick={onEdit} className={cn(base, 'hover:bg-accent hover:text-foreground')}><Pencil className="w-4 h-4" /></button>}
      {onDelete && <button type="button" title="Excluir" aria-label="Excluir" onClick={onDelete} className={cn(base, 'hover:bg-destructive/10 hover:text-destructive')}><Trash2 className="w-4 h-4" /></button>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Buscar...' }) {
  return (
    <div className="relative flex-1 min-w-[200px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="pl-9 bg-card" />
    </div>
  );
}

// Seletor simples (nativo) para filtros: funciona bem no celular.
export function FilterSelect({ label, value, onChange, options, allLabel = 'Todos' }) {
  return (
    <label className="space-y-1.5 block">
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring">
        <option value="">{allLabel}</option>
        {options.map(o => typeof o === 'string'
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

const STATUS_CORES = {
  ativo: 'bg-emerald-100 text-emerald-700', ativa: 'bg-emerald-100 text-emerald-700', disponível: 'bg-emerald-100 text-emerald-700',
  concluído: 'bg-emerald-100 text-emerald-700', confirmado: 'bg-sky-100 text-sky-700', agendado: 'bg-blue-100 text-blue-700',
  em_atendimento: 'bg-amber-100 text-amber-700', aguardando: 'bg-amber-100 text-amber-700', baixo_estoque: 'bg-amber-100 text-amber-700',
  licença: 'bg-amber-100 text-amber-700', férias: 'bg-sky-100 text-sky-700', em_reforma: 'bg-amber-100 text-amber-700',
  cancelado: 'bg-gray-100 text-gray-600', inativo: 'bg-gray-100 text-gray-600', inativa: 'bg-gray-100 text-gray-600',
  falta: 'bg-red-100 text-red-700', em_falta: 'bg-red-100 text-red-700', vencido: 'bg-red-100 text-red-700', falecido: 'bg-gray-200 text-gray-700',
};

export const statusLabel = (s) => (s ? String(s).replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()) : '—');

export function StatusBadge({ status }) {
  return <Badge className={cn('border-transparent shadow-none font-medium', STATUS_CORES[status] || 'bg-muted text-muted-foreground')}>{statusLabel(status)}</Badge>;
}

// Data AAAA-MM-DD -> DD/MM/AAAA, sem erro de fuso horário.
export function formatDate(d) {
  if (!d) return '—';
  const [a, m, dia] = String(d).slice(0, 10).split('-');
  return a && m && dia ? `${dia}/${m}/${a}` : d;
}

export function hojeISO() {
  const h = new Date();
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
}

export function idade(nascimento) {
  if (!nascimento) return null;
  const [a, m, d] = nascimento.split('-').map(Number);
  const h = new Date();
  let anos = h.getFullYear() - a;
  if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) anos--;
  return anos >= 0 ? anos : null;
}

export function normaliza(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Lista em tabela (computador) e em cartões (celular).
export function DataList({ items, columns, rowKey = 'id', onRowClick, actions, empty }) {
  if (!items.length) return empty;
  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              {columns.map(c => <th key={c.key} className="text-left font-semibold text-muted-foreground px-4 py-3 whitespace-nowrap">{c.label}</th>)}
              {actions && <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Ações</th>}
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item[rowKey]} className={cn('border-b border-border last:border-0 hover:bg-muted/40', onRowClick && 'cursor-pointer')} onClick={() => onRowClick?.(item)}>
                {columns.map(c => <td key={c.key} className="px-4 py-3 align-middle">{c.render ? c.render(item) : (item[c.key] || '—')}</td>)}
                {actions && <td className="px-4 py-2 align-middle" onClick={e => e.stopPropagation()}>{actions(item)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="md:hidden divide-y divide-border">
        {items.map(item => (
          <div key={item[rowKey]} className="p-4 flex gap-3">
            <button type="button" className="flex-1 min-w-0 text-left space-y-1" onClick={() => onRowClick?.(item)}>
              {columns.map((c, i) => (
                <div key={c.key} className={i === 0 ? 'font-semibold text-foreground' : 'text-sm text-muted-foreground flex gap-1.5'}>
                  {i > 0 && <span className="text-xs uppercase tracking-wider pt-0.5">{c.label}:</span>}
                  <span className="min-w-0">{c.render ? c.render(item) : (item[c.key] || '—')}</span>
                </div>
              ))}
            </button>
            {actions && <div className="flex-shrink-0">{actions(item)}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
