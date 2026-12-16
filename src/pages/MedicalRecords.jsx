import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
export default function MedicalRecords() { return (<div><PageHeader title="Prontuários" subtitle="Histórico médico dos pacientes" actionLabel="Novo Prontuário" onAction={() => {}} /><div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum prontuário encontrado.</div></div>); }
