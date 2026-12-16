import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
const TYPES = ['Consulta Médica', 'Consulta Odontológica', 'Exame', 'Vacinação', 'Retorno', 'Urgência', 'Pré-natal', 'Puericultura'];
const TIMES = ['07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
export default function AppointmentForm({ appointment, onSubmit, isLoading }) {
  const { data: patients = [] } = useQuery({ queryKey: ['patients'], queryFn: () => base44.entities.Patient.list() });
  const { data: professionals = [] } = useQuery({ queryKey: ['professionals'], queryFn: () => base44.entities.Professional.list() });
  const { data: units = [] } = useQuery({ queryKey: ['units'], queryFn: () => base44.entities.HealthUnit.list() });
  const [form, setForm] = useState({ patient_id: appointment?.patient_id || '', patient_name: appointment?.patient_name || '', professional_id: appointment?.professional_id || '', professional_name: appointment?.professional_name || '', health_unit_id: appointment?.health_unit_id || '', health_unit_name: appointment?.health_unit_name || '', date: appointment?.date || '', time: appointment?.time || '', type: appointment?.type || 'Consulta Médica', status: appointment?.status || 'agendado', notes: appointment?.notes || '' });
  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><Label>Paciente *</Label><Select value={form.patient_id} onValueChange={v => { const p = patients.find(x => x.id === v); update('patient_id', v); update('patient_name', p?.full_name || ''); }}><SelectTrigger><SelectValue placeholder="Selecione o paciente" /></SelectTrigger><SelectContent>{patients.map(p => <SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Profissional *</Label><Select value={form.professional_id} onValueChange={v => { const p = professionals.find(x => x.id === v); update('professional_id', v); update('professional_name', p?.full_name || ''); }}><SelectTrigger><SelectValue placeholder="Selecione o profissional" /></SelectTrigger><SelectContent>{professionals.map(p => <SelectItem key={p.id} value={p.id}>{p.full_name} - {p.role}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Unidade de Saúde</Label><Select value={form.health_unit_id} onValueChange={v => { const u = units.find(x => x.id === v); update('health_unit_id', v); update('health_unit_name', u?.name || ''); }}><SelectTrigger><SelectValue placeholder="Selecione a unidade" /></SelectTrigger><SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Tipo *</Label><Select value={form.type} onValueChange={v => update('type', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Data *</Label><Input type="date" value={form.date} onChange={e => update('date', e.target.value)} required /></div>
        <div><Label>Horário *</Label><Select value={form.time} onValueChange={v => update('time', v)}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{TIMES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Status</Label><Select value={form.status} onValueChange={v => update('status', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="agendado">Agendado</SelectItem><SelectItem value="confirmado">Confirmado</SelectItem><SelectItem value="em_atendimento">Em Atendimento</SelectItem><SelectItem value="concluído">Concluído</SelectItem><SelectItem value="cancelado">Cancelado</SelectItem><SelectItem value="falta">Falta</SelectItem></SelectContent></Select></div>
      </div>
      <div><Label>Observações</Label><Textarea value={form.notes} onChange={e => update('notes', e.target.value)} rows={3} /></div>
      <div className="flex justify-end pt-4"><Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{appointment ? 'Salvar' : 'Agendar'}</Button></div>
    </form>
  );
}
