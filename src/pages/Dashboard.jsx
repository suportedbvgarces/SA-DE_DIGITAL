import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Calendar, FileText, Pill, AlertTriangle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import StatCard from '@/components/shared/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Status, dataBR } from '@/components/shared/CrudPage';
import { useMatriculaAuth, podeVerProntuarios } from '@/lib/MatriculaAuthContext';

const hojeISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

export default function Dashboard() {
  const { currentUser } = useMatriculaAuth();
  const verProntuarios = podeVerProntuarios(currentUser);
  const q = (entity, key, enabled = true) => useQuery({ queryKey: [key], queryFn: () => base44.entities[entity].list('-created_date', 1000), enabled }); // eslint-disable-line react-hooks/rules-of-hooks
  const { data: pacientes = [] } = q('Patient', 'patients');
  const { data: consultas = [] } = q('Appointment', 'appointments');
  const { data: prontuarios = [] } = q('MedicalRecord', 'medical_records', verProntuarios);
  const { data: remedios = [] } = q('Medication', 'medications');

  const hoje = hojeISO();
  const deHoje = consultas.filter((c) => c.date === hoje).sort((a, b) => a.time.localeCompare(b.time));
  const baixos = remedios.filter((m) => ['baixo_estoque', 'em_falta', 'vencido'].includes(m.status));

  return (
    <div>
      <PageHeader title="Painel" subtitle={`Olá, ${currentUser?.name}. Visão geral de hoje.`} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Pacientes" value={pacientes.length} icon={Users} />
        <StatCard title="Consultas hoje" value={deHoje.length} icon={Calendar} />
        <StatCard title="Prontuários" value={verProntuarios ? prontuarios.length : '—'} icon={FileText} />
        <StatCard title="Medicamentos em alerta" value={baixos.length} icon={Pill} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Agenda de hoje</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {deHoje.length === 0 && <p className="text-sm text-muted-foreground">Nenhum atendimento agendado para hoje.</p>}
            {deHoje.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
                <div className="min-w-0"><p className="text-sm font-medium truncate">{c.time} · {c.patient_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.type} · {c.professional_name}</p></div>
                <Status value={c.status} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-600" />Estoque em alerta</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {baixos.length === 0 && <p className="text-sm text-muted-foreground">Nenhum medicamento em alerta.</p>}
            {baixos.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
                <div className="min-w-0"><p className="text-sm font-medium truncate">{m.name} {m.dosage}</p>
                  <p className="text-xs text-muted-foreground">Estoque {m.quantity_in_stock ?? 0} · validade {dataBR(m.expiry_date)}</p></div>
                <Status value={m.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
