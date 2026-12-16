import React from 'react';
import PageHeader from '@/components/shared/PageHeader';
export default function Medications() { return (<div><PageHeader title="Medicamentos" subtitle="Controle de estoque" actionLabel="Novo Medicamento" onAction={() => {}} /><div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">Nenhum medicamento encontrado.</div></div>); }
