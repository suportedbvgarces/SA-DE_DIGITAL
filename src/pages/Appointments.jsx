import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
export default function Appointments() { return (<div><PageHeader title="Agendamentos" subtitle="Gerencie as consultas" actionLabel="Novo Agendamento" onAction={() => {}} /><div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum agendamento encontrado.</div></div>); }
