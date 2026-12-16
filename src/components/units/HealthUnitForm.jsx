import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

export const UNIT_TYPES = ['UBS', 'UPA', 'Hospital', 'CAPS', 'Centro de Especialidades', 'Laboratório', 'Farmácia Popular'];

export default function HealthUnitForm({ unit, onSubmit, isLoading }) {
  const [form, setForm] = useState({
    name: unit?.name || '', type: unit?.type || '', cnes: unit?.cnes || '', address: unit?.address || '',
    neighborhood: unit?.neighborhood || '', phone: unit?.phone || '', operating_hours: unit?.operating_hours || '',
    services: unit?.services || '', status: unit?.status || 'ativa',
  });
  const update = (f, v) => setForm(prev => ({ ...prev, [f]: v }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><Label>Nome da Unidade *</Label><Input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Ex: UBS Centro" required /></div>
        <div><Label>Tipo *</Label><Select value={form.type} onValueChange={v => update('type', v)}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{UNIT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Código CNES</Label><Input value={form.cnes} onChange={e => update('cnes', e.target.value)} placeholder="0000000" /></div>
        <div className="md:col-span-2"><Label>Endereço</Label><Input value={form.address} onChange={e => update('address', e.target.value)} placeholder="Rua, número" /></div>
        <div><Label>Bairro</Label><Input value={form.neighborhood} onChange={e => update('neighborhood', e.target.value)} /></div>
        <div><Label>Telefone</Label><Input value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="(98) 0000-0000" /></div>
        <div><Label>Horário de Funcionamento</Label><Input value={form.operating_hours} onChange={e => update('operating_hours', e.target.value)} placeholder="Seg a Sex, 07h às 17h" /></div>
        <div><Label>Status</Label><Select value={form.status} onValueChange={v => update('status', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ativa">Ativa</SelectItem><SelectItem value="inativa">Inativa</SelectItem><SelectItem value="em_reforma">Em Reforma</SelectItem></SelectContent></Select></div>
        <div className="md:col-span-2"><Label>Serviços Oferecidos</Label><Textarea value={form.services} onChange={e => update('services', e.target.value)} rows={3} placeholder="Clínica geral, vacinação, curativos..." /></div>
      </div>
      <div className="flex justify-end pt-4"><Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{unit ? 'Salvar' : 'Cadastrar'}</Button></div>
    </form>
  );
}
