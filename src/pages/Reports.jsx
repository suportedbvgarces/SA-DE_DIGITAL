import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Table2, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { hojeISO, idade, statusLabel } from '@/components/shared/CrudParts';
import { useEntityList } from '@/lib/useEntityCrud';
import { situacaoEstoque } from '@/lib/estoque';

const COR = 'hsl(221.2 83.2% 53.3%)';

const PERIODOS = [
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
  { value: 'ano', label: 'Este ano' },
  { value: '', label: 'Tudo' },
];

function inicioPeriodo(p) {
  const h = new Date();
  if (p === 'ano') return `${h.getFullYear()}-01-01`;
  if (!p) return '';
  const d = new Date(h.getFullYear(), h.getMonth(), h.getDate() - Number(p));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function contar(lista, chave, ordem) {
  const m = new Map();
  lista.forEach(item => { const k = (typeof chave === 'function' ? chave(item) : item[chave]) || 'Não informado'; m.set(k, (m.get(k) || 0) + 1); });
  let out = [...m.entries()].map(([nome, total]) => ({ nome, total }));
  if (ordem) out.sort((a, b) => ordem.indexOf(a.nome) - ordem.indexOf(b.nome));
  else out.sort((a, b) => b.total - a.total);
  return out;
}

function Dica({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return <div className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-md"><p className="font-semibold">{d.nome}</p><p className="text-muted-foreground">{d.total} registro(s)</p></div>;
}

function Grafico({ titulo, dados, vazio = 'Sem dados no período.' }) {
  const [tabela, setTabela] = useState(false);
  const altura = Math.max(120, dados.length * 36 + 24);
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base">{titulo}</CardTitle>
        {dados.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setTabela(v => !v)} title={tabela ? 'Ver gráfico' : 'Ver tabela'}>
            {tabela ? <BarChart3 className="w-4 h-4" /> : <Table2 className="w-4 h-4" />}{tabela ? 'Gráfico' : 'Tabela'}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {!dados.length ? <p className="text-sm text-muted-foreground py-6 text-center">{vazio}</p> : tabela ? (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-muted-foreground"><th className="text-left py-2 font-medium">Categoria</th><th className="text-right py-2 font-medium">Total</th></tr></thead>
            <tbody>{dados.map(d => <tr key={d.nome} className="border-b border-border last:border-0"><td className="py-2">{d.nome}</td><td className="py-2 text-right font-semibold tabular-nums">{d.total}</td></tr>)}</tbody>
          </table>
        ) : (
          <ResponsiveContainer width="100%" height={altura}>
            <BarChart data={dados} layout="vertical" margin={{ top: 0, right: 36, left: 0, bottom: 0 }} barCategoryGap={8}>
              <CartesianGrid horizontal={false} stroke="var(--border)" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="nome" width={130} tick={{ fontSize: 12, fill: 'var(--foreground)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<Dica />} cursor={{ fill: 'var(--muted)' }} />
              <Bar dataKey="total" fill={COR} radius={[0, 4, 4, 0]} maxBarSize={22}>
                <LabelList dataKey="total" position="right" style={{ fontSize: 12, fill: 'var(--foreground)', fontWeight: 600 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

function baixarCSV(nome, lista) {
  if (!lista.length) { toast.error('Não há registros para exportar.'); return; }
  const colunas = [...new Set(lista.flatMap(Object.keys))];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\ufeff' + [colunas.join(';'), ...lista.map(l => colunas.map(c => esc(l[c])).join(';'))].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = `${nome}-${hojeISO()}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.success(`${lista.length} registro(s) exportado(s).`);
}

function faixaEtaria(p) {
  const a = idade(p.birth_date);
  if (a === null) return 'Não informado';
  if (a < 12) return '0 a 11 anos';
  if (a < 18) return '12 a 17 anos';
  if (a < 30) return '18 a 29 anos';
  if (a < 60) return '30 a 59 anos';
  return '60 anos ou mais';
}
const FAIXAS = ['0 a 11 anos', '12 a 17 anos', '18 a 29 anos', '30 a 59 anos', '60 anos ou mais', 'Não informado'];

export default function Reports() {
  const [periodo, setPeriodo] = useState('30');
  const { data: patients = [] } = useEntityList('Patient');
  const { data: appointments = [] } = useEntityList('Appointment');
  const { data: records = [] } = useEntityList('MedicalRecord');
  const { data: medications = [] } = useEntityList('Medication');
  const { data: professionals = [] } = useEntityList('Professional');
  const { data: units = [] } = useEntityList('HealthUnit');

  const desde = inicioPeriodo(periodo);
  const consultas = useMemo(() => appointments.filter(a => !desde || (a.date && a.date >= desde)), [appointments, desde]);
  const prontuarios = useMemo(() => records.filter(r => !desde || (r.date && r.date >= desde)), [records, desde]);

  const realizadas = consultas.filter(a => a.status === 'concluído').length;
  const faltas = consultas.filter(a => a.status === 'falta').length;
  const taxaFalta = consultas.length ? Math.round((faltas / consultas.length) * 100) : 0;

  const resumo = [
    { rotulo: 'Consultas no período', valor: consultas.length },
    { rotulo: 'Consultas realizadas', valor: realizadas },
    { rotulo: 'Taxa de faltas', valor: `${taxaFalta}%` },
    { rotulo: 'Atendimentos (prontuários)', valor: prontuarios.length },
  ];

  return (
    <div>
      <PageHeader title="Relatórios" subtitle="Análises e métricas" />

      <div className="flex flex-wrap gap-2 mb-6">
        {PERIODOS.map(p => <Button key={p.value} size="sm" variant={periodo === p.value ? 'default' : 'outline'} onClick={() => setPeriodo(p.value)}>{p.label}</Button>)}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {resumo.map(r => (
          <Card key={r.rotulo} className="p-5"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{r.rotulo}</p><p className="text-3xl font-bold mt-2 tabular-nums">{r.valor}</p></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Grafico titulo="Consultas por status" dados={contar(consultas, a => statusLabel(a.status || 'agendado'))} />
        <Grafico titulo="Consultas por tipo de atendimento" dados={contar(consultas, 'type')} />
        <Grafico titulo="Consultas por profissional" dados={contar(consultas, 'professional_name').slice(0, 10)} />
        <Grafico titulo="Diagnósticos mais frequentes" dados={contar(prontuarios.filter(r => r.diagnosis), r => r.icd_code ? `${r.diagnosis} (${r.icd_code})` : r.diagnosis).slice(0, 10)} vazio="Nenhum diagnóstico registrado no período." />
        <Grafico titulo="Pacientes por faixa etária" dados={contar(patients, faixaEtaria, FAIXAS)} vazio="Nenhum paciente cadastrado." />
        <Grafico titulo="Situação do estoque de medicamentos" dados={contar(medications, m => statusLabel(situacaoEstoque(m)))} vazio="Nenhum medicamento cadastrado." />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Exportar dados (planilha CSV)</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => baixarCSV('pacientes', patients)}><Download className="w-4 h-4" />Pacientes</Button>
          <Button variant="outline" onClick={() => baixarCSV('agendamentos', consultas)}><Download className="w-4 h-4" />Agendamentos do período</Button>
          <Button variant="outline" onClick={() => baixarCSV('prontuarios', prontuarios)}><Download className="w-4 h-4" />Prontuários do período</Button>
          <Button variant="outline" onClick={() => baixarCSV('profissionais', professionals)}><Download className="w-4 h-4" />Profissionais</Button>
          <Button variant="outline" onClick={() => baixarCSV('unidades', units)}><Download className="w-4 h-4" />Unidades</Button>
          <Button variant="outline" onClick={() => baixarCSV('medicamentos', medications)}><Download className="w-4 h-4" />Medicamentos</Button>
        </CardContent>
      </Card>
    </div>
  );
}
