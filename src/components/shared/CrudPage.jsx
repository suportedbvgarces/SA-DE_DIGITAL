import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Pencil, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useMatriculaAuth, ehAdmin } from '@/lib/MatriculaAuthContext';

const normaliza = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const Status = ({ value }) => {
  const v = String(value || '');
  const verde = ['ativo', 'ativa', 'disponível', 'confirmado', 'concluído'].includes(v);
  const vermelho = ['cancelado', 'falta', 'em_falta', 'vencido', 'inativo', 'inativa', 'falecido'].includes(v);
  const cls = verde ? 'bg-green-100 text-green-700 border-transparent' : vermelho ? 'bg-red-100 text-red-700 border-transparent' : 'bg-amber-100 text-amber-700 border-transparent';
  return <Badge className={cls}>{v.replace(/_/g, ' ') || '—'}</Badge>;
};

export const dataBR = (d) => (d ? d.split('-').reverse().join('/') : '—');

/**
 * Tela de lista com busca, cadastro, edição, detalhe e exclusão.
 * Os botões só escondem o que o papel não pode fazer; quem recusa de verdade é o banco.
 */
export default function CrudPage({
  title, subtitle, entity, queryKey, columns, searchFields, Form, formProp,
  newLabel, icon, emptyTitle, emptyText, renderDetail, canCreate = true, canEdit = true, canDelete,
  formWidth, order = '-created_date', rowTitle = (r) => r.full_name || r.name || r.patient_name,
}) {
  const { currentUser } = useMatriculaAuth();
  const qc = useQueryClient();
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState(null); // { modo: 'novo'|'editar'|'ver', row }
  const podeApagar = canDelete ?? ehAdmin(currentUser);

  const { data = [], isLoading, error } = useQuery({ queryKey: [queryKey], queryFn: () => base44.entities[entity].list(order, 1000) });

  const filtrados = useMemo(() => {
    const t = normaliza(busca);
    if (!t) return data;
    return data.filter((r) => searchFields.some((f) => normaliza(r[f]).includes(t)));
  }, [data, busca, searchFields]);

  const aoSalvar = useMutation({
    mutationFn: (dados) => (aberto?.modo === 'editar' ? base44.entities[entity].update(aberto.row.id, dados) : base44.entities[entity].create(dados)),
    onSuccess: () => { qc.invalidateQueries(); setAberto(null); toast.success('Salvo com sucesso.'); },
    onError: (e) => toast.error(e.message),
  });
  const aoApagar = useMutation({
    mutationFn: (id) => base44.entities[entity].delete(id),
    onSuccess: () => { qc.invalidateQueries(); setAberto(null); toast.success('Registro excluído.'); },
    onError: (e) => toast.error(e.message),
  });

  const apagar = (row) => {
    if (!window.confirm(`Excluir "${rowTitle(row)}"?\n\nEsta ação não pode ser desfeita.`)) return;
    aoApagar.mutate(row.id);
  };

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} actionLabel={canCreate ? newLabel : undefined} onAction={() => setAberto({ modo: 'novo' })} />
      <div className="relative mb-4 max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {error && <p className="text-sm text-destructive mb-4">{error.message}</p>}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {isLoading ? (
          <p className="p-8 text-center text-muted-foreground text-sm">Carregando...</p>
        ) : filtrados.length === 0 ? (
          <EmptyState icon={icon} title={data.length ? 'Nada encontrado' : emptyTitle} description={data.length ? 'Tente outra busca.' : emptyText}
            actionLabel={!data.length && canCreate ? newLabel : undefined} onAction={() => setAberto({ modo: 'novo' })} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => <TableHead key={c.label}>{c.label}</TableHead>)}
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((r) => (
                <TableRow key={r.id}>
                  {columns.map((c) => <TableCell key={c.label}>{c.render ? c.render(r) : (r[c.key] || '—')}</TableCell>)}
                  <TableCell className="text-right whitespace-nowrap">
                    {renderDetail && <Button variant="ghost" size="icon" title="Ver" onClick={() => setAberto({ modo: 'ver', row: r })}><Eye className="w-4 h-4" /></Button>}
                    {canEdit && <Button variant="ghost" size="icon" title="Editar" onClick={() => setAberto({ modo: 'editar', row: r })}><Pencil className="w-4 h-4" /></Button>}
                    {podeApagar && <Button variant="ghost" size="icon" title="Excluir" onClick={() => apagar(r)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={!!aberto} onOpenChange={(o) => !o && setAberto(null)}>
        <DialogContent className={formWidth || 'max-w-3xl'}>
          <DialogHeader>
            <DialogTitle>{aberto?.modo === 'novo' ? newLabel : aberto?.modo === 'editar' ? 'Editar' : 'Detalhes'}</DialogTitle>
          </DialogHeader>
          {aberto?.modo === 'ver' && renderDetail(aberto.row)}
          {aberto && aberto.modo !== 'ver' && (
            <Form {...{ [formProp]: aberto.row }} onSubmit={(d) => aoSalvar.mutate(d)} isLoading={aoSalvar.isPending} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
