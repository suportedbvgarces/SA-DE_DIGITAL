import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
export default function PatientForm({ patient, onSubmit, isLoading }) {
  const [form, setForm] = useState({ full_name: patient?.full_name || '', cpf: patient?.cpf || '', sus_card: patient?.sus_card || '', birth_date: patient?.birth_date || '', gender: patient?.gender || 'masculino', phone: patient?.phone || '', email: patient?.email || '', address: patient?.address || '', neighborhood: patient?.neighborhood || '', blood_type: patient?.blood_type || '', allergies: patient?.allergies || '', chronic_conditions: patient?.chronic_conditions || '', emergency_contact: patient?.emergency_contact || '', emergency_phone: patient?.emergency_phone || '', status: patient?.status || 'ativo' });
  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><Label>Nome Completo *</Label><Input value={form.full_name} onChange={e => update('full_name', e.target.value)} required /></div>
        <div><Label>CPF *</Label><Input value={form.cpf} onChange={e => update('cpf', e.target.value)} required /></div>
        <div><Label>Cartão SUS</Label><Input value={form.sus_card} onChange={e => update('sus_card', e.target.value)} /></div>
        <div><Label>Data de Nascimento *</Label><Input type="date" value={form.birth_date} onChange={e => update('birth_date', e.target.value)} required /></div>
        <div><Label>Sexo *</Label><Select value={form.gender} onValueChange={v => update('gender', v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="masculino">Masculino</SelectItem><SelectItem value="feminino">Feminino</SelectItem><SelectItem value="outro">Outro</SelectItem></SelectContent></Select></div>
        <div><Label>Telefone</Label><Input value={form.phone} onChange={e => update('phone', e.target.value)} /></div>
        <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => update('email', e.target.value)} /></div>
        <div className="md:col-span-2"><Label>Endereço</Label><Input value={form.address} onChange={e => update('address', e.target.value)} /></div>
        <div><Label>Bairro</Label><Input value={form.neighborhood} onChange={e => update('neighborhood', e.target.value)} /></div>
        <div><Label>Tipo Sanguíneo</Label><Select value={form.blood_type} onValueChange={v => update('blood_type', v)}><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div className="md:col-span-2"><Label>Alergias</Label><Textarea value={form.allergies} onChange={e => update('allergies', e.target.value)} rows={2} /></div>
        <div className="md:col-span-2"><Label>Condições Crônicas</Label><Textarea value={form.chronic_conditions} onChange={e => update('chronic_conditions', e.target.value)} rows={2} /></div>
        <div><Label>Contato de Emergência</Label><Input value={form.emergency_contact} onChange={e => update('emergency_contact', e.target.value)} /></div>
        <div><Label>Telefone de Emergência</Label><Input value={form.emergency_phone} onChange={e => update('emergency_phone', e.target.value)} /></div>
      </div>
      <div className="flex justify-end pt-4"><Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{patient ? 'Salvar Alterações' : 'Cadastrar Paciente'}</Button></div>
    </form>
  );
}
