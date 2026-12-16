import React, { useEffect, useRef, useState } from 'react';
import { UserPlus, Users, LogOut, KeyRound, Trash2, DatabaseBackup, Download, Upload } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { exportarBackup, importarBackup } from '@/api/base44Client';
import { toast } from 'sonner';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMatriculaAuth, SENHA_INICIAL } from '@/lib/MatriculaAuthContext';

function Section({ icon: Icon, iconClass, title, subtitle, children }) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-5">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconClass}`}><Icon className="w-5 h-5" /></div>
        <div>
          <h2 className="font-semibold text-foreground">{title}</h2>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { currentUser, users, addUser, resetPassword, removeUser, logout, ensureUsers } = useMatriculaAuth();
  const isAdmin = currentUser?.role === 'admin';
  const [form, setForm] = useState({ matricula: '', name: '', role: 'user' });
  const [erro, setErro] = useState('');

  const queryClient = useQueryClient();
  const arquivoRef = useRef(null);

  useEffect(() => { ensureUsers(); }, [currentUser?.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAdd = async (e) => {
    e.preventDefault();
    setErro('');
    const msg = await addUser(form);
    if (msg) { setErro(msg); return; }
    toast.success(`Usuário ${form.matricula.trim().toUpperCase()} cadastrado. Senha inicial: ${SENHA_INICIAL}`);
    setForm({ matricula: '', name: '', role: 'user' });
  };

  const handleReset = async (u) => {
    if (!window.confirm(`Redefinir a senha de ${u.name} (${u.matricula}) para a senha inicial?`)) return;
    const msg = await resetPassword(u.matricula);
    msg ? toast.error(msg) : toast.success(`Senha de ${u.matricula} redefinida para ${SENHA_INICIAL}.`);
  };

  const handleRemove = async (u) => {
    if (!window.confirm(`Remover o usuário ${u.name} (${u.matricula})?\n\nEsta ação não pode ser desfeita.`)) return;
    const msg = await removeUser(u.matricula);
    msg ? toast.error(msg) : toast.success(`Usuário ${u.matricula} removido.`);
  };

  const handleExport = async () => {
    let backup;
    try { backup = await exportarBackup(); } catch (err) { toast.error(err.message || 'Não foi possível gerar o backup.'); return; }
    const total = Object.values(backup.dados).reduce((n, l) => n + l.length, 0);
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `backup-saude-digital-${backup.gerado_em.slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success(`Backup gerado com ${total} registro(s).`);
  };

  const handleImport = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (!window.confirm('Importar este backup?\n\nOs cadastros atuais do sistema (pacientes, agendamentos, prontuários, profissionais, unidades e medicamentos) serão substituídos pelos do arquivo.')) return;
    try {
      const total = await importarBackup(JSON.parse(await arquivo.text()));
      await queryClient.invalidateQueries();
      toast.success(`Backup importado: ${total} registro(s).`);
    } catch (err) {
      toast.error(err?.message?.includes('JSON') ? 'Arquivo de backup inválido.' : (err?.message || 'Não foi possível importar.'));
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Configurações" subtitle="Gerencie usuários e preferências do sistema" />

      {isAdmin && (
        <Section icon={UserPlus} iconClass="bg-emerald-50 text-emerald-600" title="Adicionar Usuário"
          subtitle={<>Senha inicial: <span className="font-mono">{SENHA_INICIAL}</span> (usuário deverá alterar no primeiro acesso)</>}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Matrícula</label>
                <Input value={form.matricula} onChange={e => setForm({ ...form, matricula: e.target.value })} placeholder="Ex: ENF002" autoCapitalize="characters" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nome</label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nome do profissional" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Perfil</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring">
                  <option value="user">Usuário</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
            </div>
            {erro && <p className="text-sm text-destructive">{erro}</p>}
            <Button type="submit">Cadastrar usuário</Button>
          </form>
        </Section>
      )}

      {isAdmin && (
        <Section icon={Users} iconClass="bg-muted text-muted-foreground" title="Usuários Cadastrados" subtitle={`${users.length} usuário(s)`}>
          <div className="space-y-2">
            {users.map(u => (
              <div key={u.matricula} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{u.name}{u.matricula === currentUser.matricula && <span className="text-muted-foreground font-normal"> (você)</span>}</p>
                  <p className="text-xs font-mono text-muted-foreground">{u.matricula}{u.mustChangePassword && ' · aguardando 1º acesso'}</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                  {u.role === 'admin' ? 'admin' : 'usuário'}
                </span>
                {u.matricula !== currentUser.matricula && (
                  <>
                    <button title="Redefinir senha" onClick={() => handleReset(u)} className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"><KeyRound className="w-4 h-4" /></button>
                    <button title="Remover usuário" onClick={() => handleRemove(u)} className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {isAdmin && (
        <Section icon={DatabaseBackup} iconClass="bg-sky-50 text-sky-600" title="Backup dos Dados"
          subtitle="Os cadastros ficam salvos no servidor (Supabase). O backup gera uma cópia extra em arquivo.">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Baixar backup</Button>
            <Button variant="outline" onClick={() => arquivoRef.current?.click()}><Upload className="w-4 h-4 mr-2" />Importar backup</Button>
            <input ref={arquivoRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
          </div>
        </Section>
      )}

      {!isAdmin && (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm text-sm text-muted-foreground">
          Você está conectado como <span className="font-medium text-foreground">{currentUser?.name}</span> ({currentUser?.matricula}).
          O cadastro de usuários é feito por um administrador.
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-foreground">Sair do sistema</h2>
          <p className="text-xs text-muted-foreground">Encerrar a sessão atual</p>
        </div>
        <Button variant="destructive" onClick={logout}><LogOut className="w-4 h-4 mr-2" />Sair</Button>
      </div>
    </div>
  );
}
