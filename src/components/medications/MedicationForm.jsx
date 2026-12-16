import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
const CATEGORIES = ['Analgésico', 'Antibiótico', 'Anti-inflamatório', 'Anti-hipertensivo', 'Antidiabético', 'Antidepressivo', 'Vacina', 'Insulina', 'Anticoagulante', 'Vitamina', 'Outro'];
export default function MedicationForm({ medication, onSubmit, isLoading }) {
  const { data: units = [] } = useQuery({ queryKey: ['units'], queryFn: () => base44.entities.HealthUnit.list() });
  const [form, setForm] = useState({ name: medication?.name || '', generic_name: medication?.generic_name || '', dosage: medication?.dosage || '', category: medication?.category || '', quantity_in_stock: medication?.quantity_in_stock || 0, minimum_stock: medication?.minimum_stock || 0, health_unit_id: medication?.health_unit_id || '', health_unit_name: medication?.health_unit_name || '', expiry_date: medication?.expiry_date || '', batch_number: medication?.batch_number || '', status: medication?.status || 'disponível' });
  const update = (f, v) => setForm(prev => ({ ...prev, [f]: v }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div><Label>Nome do Medicamento *</Label><Input value={form.name} onChange={e => update('name', e.target.value)} required /></div>
      <div><Label>Nome Genérico</Label><Input value={form.generic_name} onChange={e => update('generic_name', e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-4"><div><Label>Categoria *</Label><Select value={form.category} onValueChange={v => update('category', v)}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div><div><Label>Dosagem</Label><Input value={form.dosage} onChange={e => update('dosage', e.target.value)} placeholder="Ex: 500mg" /></div></div>
      <div className="grid grid-cols-2 gap-4"><div><Label>Qtd. em Estoque</Label><Input type="number" min={0} value={form.quantity_in_stock} onChange={e => update('quantity_in_stock', Number(e.target.value))} /></div><div><Label>Estoque Mínimo</Label><Input type="number" min={0} value={form.minimum_stock} onChange={e => update('minimum_stock', Number(e.target.value))} /></div></div>
      <div><Label>Unidade de Saúde</Label><Select value={form.health_unit_id} onValueChange={v => { const u = units.find(x => x.id === v); update('health_unit_id', v); update('health_unit_name', u?.name || ''); }}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent></Select></div>
      <div className="grid grid-cols-2 gap-4"><div><Label>Data de Validade</Label><Input type="date" value={form.expiry_date} onChange={e => update('expiry_date', e.target.value)} /></div><div><Label>Nº do Lote</Label><Input value={form.batch_number} onChange={e => update('batch_number', e.target.value)} /></div></div>
      <div><Label>Status</Label><Select value={form.status} onValueChange={v => update('status', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="disponível">Disponível</SelectItem><SelectItem value="em_falta">Em Falta</SelectItem><SelectItem value="vencido">Vencido</SelectItem><SelectItem value="baixo_estoque">Baixo Estoque</SelectItem></SelectContent></Select></div>
      <div className="flex justify-end pt-4"><Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{medication ? 'Salvar' : 'Cadastrar'}</Button></div>
    </form>
  );
}
