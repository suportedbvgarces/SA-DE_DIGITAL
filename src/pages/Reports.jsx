import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const contar = (lista, campo) => {
  const m = {};
  lista.forEach((r) => { const k = r[campo] || 'Não informado'; m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).map(([nome, total]) => ({ nome: String(nome).replace(/_/g, ' '), total })).sort((a, b) => b.total - a.total);
};

// Cores com significado: verde = ok/concluído, azul = normal/agendado,
// amarelo = atenção (quase abaixo do estoque, aguardando),
// vermelho = problema (abaixo do estoque/em falta, vencido, cancelado).
const CORES = {
  disponivel: '#16a34a', concluido: '#16a34a', ativo: '#16a34a',
  agendado: '#2563eb', confirmado: '#2563eb',
  'baixo estoque': '#eab308', aguardando: '#eab308', pendente: '#eab308',
  'em falta': '#dc2626', vencido: '#dc2626', cancelado: '#dc2626', faltou: '#dc2626',
};
const PALETA = ['#2563eb', '#16a34a', '#eab308', '#dc2626', '#9333ea', '#0891b2', '#ea580c', '#db2777'];
const corDaBarra = (nome, i) => CORES[String(nome).toLowerCase()] || PALETA[i % PALETA.length];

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
                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                  {dados.map((d, i) => <Cell key={d.nome} fill={corDaBarra(d.nome, i)} />)}
                </Bar>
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
