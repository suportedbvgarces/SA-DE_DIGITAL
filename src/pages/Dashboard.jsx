import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
import StatCard from '@/components/shared/StatCard';
import { Users, Calendar, FileText, Pill } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
export default function Dashboard() {
  return (<div><PageHeader title="Dashboard" subtitle="Visão geral da clínica" /><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"><StatCard title="Pacientes" value="0" icon={Users} /><StatCard title="Consultas Hoje" value="0" icon={Calendar} /><StatCard title="Prontuários" value="0" icon={FileText} /><StatCard title="Medicamentos" value="0" icon={Pill} /></div><Card><CardHeader><CardTitle>Bem-vindo ao sistema</CardTitle></CardHeader><CardContent><p className="text-muted-foreground">Selecione um módulo no menu lateral para começar.</p></CardContent></Card></div>);
}
