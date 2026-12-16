import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Calendar, FileText, Pill, Stethoscope, Building2, AlertTriangle, ChevronRight, CalendarPlus, UserPlus, FilePlus } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatCard from '@/components/shared/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge, formatDate, hojeISO } from '@/components/shared/CrudParts';
import { useEntityList } from '@/lib/useEntityCrud';
import { useMatriculaAuth } from '@/lib/MatriculaAuthContext';
import { situacaoEstoque } from '@/lib/estoque';

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useMatriculaAuth();
  const { data: patients = [] } = useEntityList('Patient');
  const { data: appointments = [] } = useEntityList('Appointment');
  const { data: records = [] } = useEntityList('MedicalRecord');
  const { data: medications = [] } = useEntityList('Medication');
  const { data: professionals = [] } = useEntityList('Professional');
  const { data: units = [] } = useEntityList('HealthUnit');

  const hoje = hojeISO();
  const consultasHoje = appointments.filter(a => a.date === hoje).sort((a, b) => String(a.time).localeCompare(String(b.time)));
  const proximas = appointments.filter(a => a.date > hoje && !['cancelado', 'concluído'].includes(a.status)).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)).slice(0, 5);
  const alertasEstoque = medications.filter(m => situacaoEstoque(m, hoje) !== 'disponível');
  const retornos = records.filter(r => r.return_date && r.return_date >= hoje).sort((a, b) => a.return_date.localeCompare(b.return_date)).slice(0, 5);

  const cards = [
    { title: 'Pacientes', value: patients.filter(p => (p.status || 'ativo') === 'ativo').length, icon: Users, to: '/patients', label: `${patients.length} cadastrados` },
    { title: 'Consultas Hoje', value: consultasHoje.length, icon: Calendar, to: '/appointments', label: `${consultasHoje.filter(a => a.status === 'concluído').length} concluídas` },
    { title: 'Prontuários', value: records.length, icon: FileText, to: '/medical-records', label: `${records.filter(r => r.date === hoje).length} hoje` },
    { title: 'Medicamentos', value: medications.length, icon: Pill, to: '/medications', label: alertasEstoque.length ? `${alertasEstoque.length} com alerta` : 'Estoque em dia', trend: alertasEstoque.length ? 'down' : 'up' },
  ];

  return (
    <div>
      <PageHeader title="Painel" subtitle={`Olá, ${currentUser?.name || ''}. Visão geral da clínica em ${formatDate(hoje)}.`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map(c => (
          <Link key={c.title} to={c.to} className="block rounded-xl focus:outline-none focus:ring-2 focus:ring-ring">
            <StatCard title={c.title} value={c.value} icon={c.icon} trendLabel={c.label} trend={c.trend} className="h-full cursor-pointer" />
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <Button onClick={() => navigate('/patients')} variant="outline"><UserPlus className="w-4 h-4" />Pacientes</Button>
        <Button onClick={() => navigate('/appointments')} variant="outline"><CalendarPlus className="w-4 h-4" />Agendamentos</Button>
        <Button onClick={() => navigate('/medical-records')} variant="outline"><FilePlus className="w-4 h-4" />Prontuários</Button>
        <Button onClick={() => navigate('/professionals')} variant="outline"><Stethoscope className="w-4 h-4" />Profissionais ({professionals.length})</Button>
        <Button onClick={() => navigate('/health-units')} variant="outline"><Building2 className="w-4 h-4" />Unidades ({units.length})</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0"><CardTitle>Consultas de Hoje</CardTitle><Link to="/appointments" className="text-sm text-primary flex items-center hover:underline">Ver todas<ChevronRight className="w-4 h-4" /></Link></CardHeader>
          <CardContent className="space-y-2">
            {consultasHoje.length ? consultasHoje.map(a => (
              <Link key={a.id} to="/appointments" className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/40 hover:bg-muted text-sm">
                <span className="min-w-0"><span className="font-semibold">{a.time}</span> · {a.patient_name} <span className="text-muted-foreground">· {a.type}</span></span><StatusBadge status={a.status || 'agendado'} />
              </Link>
            )) : <p className="text-sm text-muted-foreground">Nenhuma consulta para hoje.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0"><CardTitle>Próximas Consultas</CardTitle><Link to="/appointments" className="text-sm text-primary flex items-center hover:underline">Agenda<ChevronRight className="w-4 h-4" /></Link></CardHeader>
          <CardContent className="space-y-2">
            {proximas.length ? proximas.map(a => (
              <Link key={a.id} to="/appointments" className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/40 hover:bg-muted text-sm">
                <span className="min-w-0"><span className="font-semibold">{formatDate(a.date)} {a.time}</span> · {a.patient_name}</span><StatusBadge status={a.status || 'agendado'} />
              </Link>
            )) : <p className="text-sm text-muted-foreground">Nenhuma consulta futura agendada.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0"><CardTitle className="flex items-center gap-2">{alertasEstoque.length > 0 && <AlertTriangle className="w-4 h-4 text-amber-500" />}Alertas de Estoque</CardTitle><Link to="/medications" className="text-sm text-primary flex items-center hover:underline">Estoque<ChevronRight className="w-4 h-4" /></Link></CardHeader>
          <CardContent className="space-y-2">
            {alertasEstoque.length ? alertasEstoque.slice(0, 6).map(m => (
              <Link key={m.id} to="/medications" className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/40 hover:bg-muted text-sm">
                <span>{m.name} {m.dosage} <span className="text-muted-foreground">· {Number(m.quantity_in_stock) || 0} un.</span></span><StatusBadge status={situacaoEstoque(m, hoje)} />
              </Link>
            )) : <p className="text-sm text-muted-foreground">Nenhum medicamento em falta, vencido ou com estoque baixo.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0"><CardTitle>Retornos Marcados</CardTitle><Link to="/medical-records" className="text-sm text-primary flex items-center hover:underline">Prontuários<ChevronRight className="w-4 h-4" /></Link></CardHeader>
          <CardContent className="space-y-2">
            {retornos.length ? retornos.map(r => (
              <div key={r.id} className="p-3 rounded-lg bg-muted/40 text-sm"><span className="font-semibold">{formatDate(r.return_date)}</span> · {r.patient_name}{r.diagnosis ? <span className="text-muted-foreground"> · {r.diagnosis}</span> : null}</div>
            )) : <p className="text-sm text-muted-foreground">Nenhum retorno previsto.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
