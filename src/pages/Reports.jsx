import React, { useEffect, useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const contar = (lista, campo) => {
  const m = {};
  lista.forEach((r) => { const k = r[campo] || 'Não informado'; m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).map(([nome, total]) => ({ nome: String(nome).replace(/_/g, ' '), total })).sort((a, b) => b.total - a.total);
};

const CORES = {
  disponivel: '#16a34a', concluido: '#16a34a', ativo: '#16a34a',
  agendado: '#2563eb', confirmado: '#2563eb', masculino: '#2563eb', feminino: '#db2777',
  'baixo estoque': '#eab308', aguardando: '#eab308', pendente: '#eab308',
  'em falta': '#dc2626', vencido: '#dc2626', cancelado: '#dc2626', faltou: '#dc2626',
};
const PALETA = ['#2563eb', '#16a34a', '#eab308', '#dc2626', '#9333ea', '#0891b2', '#ea580c', '#db2777'];
const corDe = (nome, i) => CORES[String(nome).toLowerCase()] || PALETA[i % PALETA.length];

// Grafico circular fluido: o circulo enche como nivel de agua,
// subindo suavemente ate a porcentagem da categoria.
function CirculoFluido({ nome, total, percentual, cor }) {
  const id = useId().replace(/[:]/g, '');
  const [nivel, setNivel] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setNivel(percentual), 80);
    return () => clearTimeout(t);
  }, [percentual]);
  const R = 44;
  const alturaAgua = (nivel / 100) * R * 2;
  const yAgua = 50 + R - alturaAgua;
  return (
    <div className="flex flex-col items-center gap-1 w-[104px]">
      <svg viewBox="0 0 100 100" className="w-24 h-24" role="img" aria-label={`${nome}: ${total} (${percentual.toFixed(0)}%)`}>
        <defs>
          <clipPath id={`circulo-${id}`}><circle cx="50" cy="50" r={R} /></clipPath>
        </defs>
        <circle cx="50" cy="50" r={R} fill={cor} opacity="0.12" />
        <g clipPath={`url(#circulo-${id})`}>
          <g style={{ transform: `translateY(${yAgua}px)`, transition: 'transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)' }}>
            <path d="M-100 4 Q -75 -4 -50 4 T 0 4 T 50 4 T 100 4 T 150 4 T 200 4 L200 120 L-100 120 Z" fill={cor} opacity="0.55">
              <animateTransform attributeName="transform" type="translate" from="0 0" to="-100 0" dur="3.2s" repeatCount="indefinite" />
            </path>
            <path d="M-100 6 Q -75 0 -50 6 T 0 6 T 50 6 T 100 6 T 150 6 T 200 6 L200 120 L-100 120 Z" fill={cor} opacity="0.85">
              <animateTransform attributeName="transform" type="translate" from="-100 0" to="0 0" dur="4.6s" repeatCount="indefinite" />
            </path>
          </g>
        </g>
        <circle cx="50" cy="50" r={R} fill="none" stroke={cor} strokeWidth="3" />
        <text x="50" y="48" textAnchor="middle" fontSize="17" fontWeight="700" fill="currentColor">{percentual.toFixed(0)}%</text>
        <text x="50" y="62" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.7">{total}</text>
      </svg>
      <p className="text-xs font-medium text-center leading-tight capitalize">{nome}</p>
    </div>
  );
}

function Secao({ titulo, dados }) {
  const soma = dados.reduce((s, d) => s + d.total, 0);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{titulo}</CardTitle></CardHeader>
      <CardContent>
        {dados.length === 0 || soma === 0 ? <p className="text-sm text-muted-foreground">Sem dados.</p> : (
          <div className="flex flex-wrap gap-4 justify-center">
            {dados.map((d, i) => (
              <CirculoFluido key={d.nome} nome={d.nome} total={d.total} percentual={(d.total / soma) * 100} cor={corDe(d.nome, i)} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const faixaEtaria = (pacientes) => {
  const faixas = [
    { nome: '0 a 12 anos', min: 0, max: 12 },
    { nome: '13 a 17 anos', min: 13, max: 17 },
    { nome: '18 a 29 anos', min: 18, max: 29 },
    { nome: '30 a 44 anos', min: 30, max: 44 },
    { nome: '45 a 59 anos', min: 45, max: 59 },
    { nome: '60 anos ou mais', min: 60, max: 999 },
  ];
  const hoje = new Date();
  const contagem = faixas.map((f) => ({ nome: f.nome, total: 0 }));
  let semData = 0;
  pacientes.forEach((p) => {
    if (!p.birth_date) { semData += 1; return; }
    const nasc = new Date(p.birth_date);
    if (Number.isNaN(nasc.getTime())) { semData += 1; return; }
    let idade = hoje.getFullYear() - nasc.getFullYear();
    const m = hoje.getMonth() - nasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade -= 1;
    const idx = faixas.findIndex((f) => idade >= f.min && idade <= f.max);
    if (idx >= 0) contagem[idx].total += 1; else semData += 1;
  });
  const dados = contagem.filter((c) => c.total > 0);
  if (semData > 0) dados.push({ nome: 'Não informado', total: semData });
  return dados;
};

const porDoenca = (pacientes) => {
  const m = {};
  pacientes.forEach((p) => {
    const texto = String(p.chronic_conditions || '').trim();
    if (!texto) { m['Sem doença crônica'] = (m['Sem doença crônica'] || 0) + 1; return; }
    texto.split(/[,;/]/).map((s) => s.trim()).filter(Boolean).forEach((doenca) => {
      const nome = doenca.charAt(0).toUpperCase() + doenca.slice(1);
      m[nome] = (m[nome] || 0) + 1;
    });
  });
  return Object.entries(m).map(([nome, total]) => ({ nome, total })).sort((a, b) => b.total - a.total);
};

export default function Reports() {
  const lista = (entity) => useQuery({ queryKey: [entity], queryFn: () => base44.entities[entity].list('-created_date', 1000) }); // eslint-disable-line react-hooks/rules-of-hooks
  const { data: consultas = [] } = useQuery({ queryKey: ['appointments'], queryFn: () => base44.entities.Appointment.list('-date', 1000) });
  const { data: pacientes = [] } = lista('Patient');
  const { data: remedios = [] } = lista('Medication');
  return (
    <div>
      <PageHeader title="Relatórios" subtitle="Números gerais do sistema" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Secao titulo="Pacientes por sexo" dados={contar(pacientes, 'gender')} />
        <Secao titulo="Pacientes por faixa etária" dados={faixaEtaria(pacientes)} />
        <Secao titulo="Pacientes por doença crônica" dados={porDoenca(pacientes)} />
        <Secao titulo="Pacientes por bairro" dados={contar(pacientes, 'neighborhood')} />
        <Secao titulo="Agendamentos por tipo" dados={contar(consultas, 'type')} />
        <Secao titulo="Agendamentos por situação" dados={contar(consultas, 'status')} />
        <Secao titulo="Medicamentos por situação" dados={contar(remedios, 'status')} />
      </div>
    </div>
  );
}
