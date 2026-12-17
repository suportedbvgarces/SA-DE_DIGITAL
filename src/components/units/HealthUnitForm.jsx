import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

const TIPOS = ['UBS', 'UPA', 'Hospital', 'CAPS', 'Centro de Especialidades', 'Laboratório', 'Farmácia Popular'];

export default function HealthUnitForm({ unit, onSubmit, isLoading }) {
  const [form, setForm] = useState({
    name: unit?.name || '', type: unit?.type || 'UBS', cnes: unit?.cnes || '', address: unit?.address || '',
    neighborhood: unit?.neighborhood || '', phone: unit?.phone || '', operating_hours: unit?.operating_hours || '',
    services: unit?.services || '', status: unit?.status || 'ativa',
  });
  const up = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><Label>Nome *</Label><Input value={form.name} onChange={(e) => up('name', e.target.value)} required /></div>
        <div><Label>Tipo *</Label>
          <Select value={form.type} onValueChange={(v) => up('type', v)}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TIPOS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>CNES</Label><Input value={form.cnes} onChange={(e) => up('cnes', e.target.value)} /></div>
        <div className="md:col-span-2"><Label>Endereço</Label><Input value={form.address} onChange={(e) => up('address', e.target.value)} /></div>
        <div><Label>Bairro</Label><Input value={form.neighborhood} onChange={(e) => up('neighborhood', e.target.value)} /></div>
        <div><Label>Telefone</Label><Input value={form.phone} onChange={(e) => up('phone', e.target.value)} /></div>
        <div><Label>Horário de funcionamento</Label><Input value={form.operating_hours} onChange={(e) => up('operating_hours', e.target.value)} /></div>
        <div><Label>Situação</Label>
          <Select value={form.status} onValueChange={(v) => up('status', v)}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="ativa">Ativa</SelectItem><SelectItem value="inativa">Inativa</SelectItem><SelectItem value="em_reforma">Em reforma</SelectItem></SelectContent></Select></div>
        <div className="md:col-span-2"><Label>Serviços oferecidos</Label><Textarea rows={2} value={form.services} onChange={(e) => up('services', e.target.value)} /></div>
      </div>
      <div className="flex justify-end pt-4"><Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{unit ? 'Salvar Alterações' : 'Cadastrar Unidade'}</Button></div>
    </form>
  );
}
