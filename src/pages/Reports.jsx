import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const contar = (lista, campo) => {
  const m = {};
  lista.forEach((r) => { const k = r[campo] || 'Não informado'; m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).map(([nome, total]) => ({ nome: String(nome).replace(/_/g, ' '), total })).sort((a, b) => b.total - a.total);
};

function Grafico({ titulo, dados }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{titulo}</CardTitle></CardHeader>
      <CardContent>
        {dados.length === 0 ? <p className="text-sm text-muted-foreground">Sem dados.</p> : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={dados} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="nome" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Reports() {
  const lista = (entity) => useQuery({ queryKey: [entity], queryFn: () => base44.entities[entity].list('-created_date', 1000) }); // eslint-disable-line react-hooks/rules-of-hooks
  const { data: consultas = [] } = useQuery({ queryKey: ['appointments'], queryFn: () => base44.entities.Appointment.list('-date', 1000) });
  const { data: pacientes = [] } = lista('Patient');
  const { data: remedios = [] } = lista('Medication');
  return (
    <div>
      <PageHeader title="Relatórios" subtitle="Números gerais do sistema" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Grafico titulo="Agendamentos por tipo" dados={contar(consultas, 'type')} />
        <Grafico titulo="Agendamentos por situação" dados={contar(consultas, 'status')} />
        <Grafico titulo="Pacientes por bairro" dados={contar(pacientes, 'neighborhood')} />
        <Grafico titulo="Medicamentos por situação" dados={contar(remedios, 'status')} />
      </div>
    </div>
  );
}
