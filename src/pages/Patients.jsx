import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
export default function Patients() { return (<div><PageHeader title="Pacientes" subtitle="Gerencie os pacientes da clínica" actionLabel="Novo Paciente" onAction={() => {}} /><div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum paciente cadastrado.</div></div>); }
