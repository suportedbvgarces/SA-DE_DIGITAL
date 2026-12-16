import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
const ROLES = ['Médico(a)', 'Enfermeiro(a)', 'Dentista', 'Técnico(a) de Enfermagem', 'Agente Comunitário', 'Farmacêutico(a)', 'Fisioterapeuta', 'Psicólogo(a)', 'Nutricionista', 'Assistente Social', 'Recepcionista'];
export default function ProfessionalForm({ professional, onSubmit, isLoading }) {
  const { data: units = [] } = useQuery({ queryKey: ['units'], queryFn: () => base44.entities.HealthUnit.list() });
  const [form, setForm] = useState({ full_name: professional?.full_name || '', cpf: professional?.cpf || '', role: professional?.role || '', specialty: professional?.specialty || '', council_number: professional?.council_number || '', phone: professional?.phone || '', email: professional?.email || '', health_unit_id: professional?.health_unit_id || '', health_unit_name: professional?.health_unit_name || '', status: professional?.status || 'ativo' });
  const update = (f, v) => setForm(prev => ({ ...prev, [f]: v }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div><Label>Nome Completo *</Label><Input value={form.full_name} onChange={e => update('full_name', e.target.value)} required /></div>
      <div><Label>CPF</Label><Input value={form.cpf} onChange={e => update('cpf', e.target.value)} /></div>
      <div><Label>Função *</Label><Select value={form.role} onValueChange={v => update('role', v)}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select></div>
      <div><Label>Especialidade</Label><Input value={form.specialty} onChange={e => update('specialty', e.target.value)} placeholder="Ex: Cardiologia" /></div>
      <div><Label>Nº do Conselho</Label><Input value={form.council_number} onChange={e => update('council_number', e.target.value)} placeholder="CRM, COREN..." /></div>
      <div className="grid grid-cols-2 gap-4"><div><Label>Telefone</Label><Input value={form.phone} onChange={e => update('phone', e.target.value)} /></div><div><Label>Email</Label><Input type="email" value={form.email} onChange={e => update('email', e.target.value)} /></div></div>
      <div><Label>Unidade de Saúde</Label><Select value={form.health_unit_id} onValueChange={v => { const u = units.find(x => x.id === v); update('health_unit_id', v); update('health_unit_name', u?.name || ''); }}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent></Select></div>
      <div><Label>Status</Label><Select value={form.status} onValueChange={v => update('status', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ativo">Ativo</SelectItem><SelectItem value="inativo">Inativo</SelectItem><SelectItem value="licença">Licença</SelectItem><SelectItem value="férias">Férias</SelectItem></SelectContent></Select></div>
      <div className="flex justify-end pt-4"><Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{professional ? 'Salvar' : 'Cadastrar'}</Button></div>
    </form>
  );
}
