import React, { useCallback, useEffect, useState } from 'react';
import { UserPlus, Users, LogOut, KeyRound, Trash2, Copy, Ban, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useMatriculaAuth, ehAdmin, NOMES_PAPEL } from '@/lib/MatriculaAuthContext';
import { supabase, chamarFuncao } from '@/lib/supabase';

function Section({ icon: Icon, iconClass, title, subtitle, children }) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-5">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconClass}`}><Icon className="w-5 h-5" /></div>
        <div><h2 className="font-semibold text-foreground">{title}</h2>{subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}</div>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { currentUser, logout } = useMatriculaAuth();
  const admin = ehAdmin(currentUser);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ matricula: '', nome: '', papel: 'recepcao' });
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [senhaGerada, setSenhaGerada] = useState(null); // { matricula, senha }

  const carregar = useCallback(async () => {
    const { data } = await supabase.from('perfis').select('id, matricula, nome, papel, ativo, trocar_senha').order('matricula');
    setUsers(data || []);
  }, []);
  useEffect(() => { if (admin) carregar(); }, [admin, carregar]);

  const executar = async (corpo, aoOk) => {
    setOcupado(true);
    const r = await chamarFuncao(corpo);
    setOcupado(false);
    if (r.erro) { toast.error(r.erro); return false; }
    aoOk?.(r);
    await carregar();
    return true;
  };

  const adicionar = async (e) => {
    e.preventDefault();
    setErro('');
    setOcupado(true);
    const r = await chamarFuncao({ acao: 'criar', ...form });
    setOcupado(false);
    if (r.erro) { setErro(r.erro); return; }
    setSenhaGerada({ matricula: r.matricula, senha: r.senha_temporaria });
    setForm({ matricula: '', nome: '', papel: 'recepcao' });
    carregar();
  };

  const redefinir = (u) => {
    if (!window.confirm(`Gerar uma nova senha temporária para ${u.nome} (${u.matricula})?`)) return;
    executar({ acao: 'redefinir', id: u.id }, (r) => setSenhaGerada({ matricula: r.matricula, senha: r.senha_temporaria }));
  };
  const alternar = (u) => executar({ acao: u.ativo ? 'desativar' : 'ativar', id: u.id }, () => toast.success(u.ativo ? 'Usuário desativado.' : 'Usuário reativado.'));
  const remover = (u) => {
    if (!window.confirm(`Remover o usuário ${u.nome} (${u.matricula})?\n\nEsta ação não pode ser desfeita. Para apenas bloquear o acesso, use Desativar.`)) return;
    executar({ acao: 'remover', id: u.id }, () => toast.success('Usuário removido.'));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Configurações" subtitle="Usuários e acesso ao sistema" />

      {admin && (
        <Section icon={UserPlus} iconClass="bg-emerald-50 text-emerald-600" title="Adicionar Usuário"
          subtitle="O sistema gera uma senha temporária, mostrada uma única vez. A pessoa troca no primeiro acesso.">
          <form onSubmit={adicionar} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5"><label className="text-sm font-medium">Matrícula</label>
                <Input value={form.matricula} onChange={(e) => setForm({ ...form, matricula: e.target.value })} placeholder="Ex: ENF002" autoCapitalize="characters" required /></div>
              <div className="space-y-1.5"><label className="text-sm font-medium">Nome</label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome da pessoa" required /></div>
              <div className="space-y-1.5"><label className="text-sm font-medium">Perfil</label>
                <select value={form.papel} onChange={(e) => setForm({ ...form, papel: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring">
                  <option value="recepcao">Recepção (cadastros e agenda)</option>
                  <option value="clinico">Clínico (inclui prontuários)</option>
                  <option value="admin">Administrador</option>
                </select></div>
            </div>
            {erro && <p className="text-sm text-destructive">{erro}</p>}
            <Button type="submit" disabled={ocupado}>Cadastrar usuário</Button>
          </form>
        </Section>
      )}

      {admin && (
        <Section icon={Users} iconClass="bg-muted text-muted-foreground" title="Usuários Cadastrados" subtitle={`${users.length} usuário(s)`}>
          <div className="space-y-2">
            {users.map((u) => {
              const eu = u.id === currentUser.id;
              return (
                <div key={u.id} className={`flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 ${u.ativo ? '' : 'opacity-60'}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{u.nome}{eu && <span className="text-muted-foreground font-normal"> (você)</span>}</p>
                    <p className="text-xs font-mono text-muted-foreground">{u.matricula}{u.trocar_senha && ' · aguardando 1º acesso'}{!u.ativo && ' · desativado'}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground">{NOMES_PAPEL[u.papel]}</span>
                  {!eu && (<>
                    <button title="Nova senha temporária" onClick={() => redefinir(u)} className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"><KeyRound className="w-4 h-4" /></button>
                    <button title={u.ativo ? 'Desativar acesso' : 'Reativar acesso'} onClick={() => alternar(u)} className="p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">{u.ativo ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}</button>
                    <button title="Remover usuário" onClick={() => remover(u)} className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </>)}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {!admin && (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm text-sm text-muted-foreground">
          Você está conectado como <span className="font-medium text-foreground">{currentUser?.name}</span> ({currentUser?.matricula}) — {NOMES_PAPEL[currentUser?.role]}.
          O cadastro de usuários é feito por um administrador.
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex items-center justify-between gap-4">
        <div><h2 className="font-semibold text-foreground">Sair do sistema</h2><p className="text-xs text-muted-foreground">Encerrar a sessão atual</p></div>
        <Button variant="destructive" onClick={logout}><LogOut className="w-4 h-4 mr-2" />Sair</Button>
      </div>

      <Dialog open={!!senhaGerada} onOpenChange={(o) => !o && setSenhaGerada(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Senha temporária</DialogTitle>
            <DialogDescription>Anote e entregue em mão para {senhaGerada?.matricula}. Ela não será mostrada de novo e deve ser trocada no primeiro acesso.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-lg font-mono tracking-wider bg-muted rounded-md px-3 py-2 select-all">{senhaGerada?.senha}</code>
            <Button variant="outline" size="icon" title="Copiar" onClick={() => { navigator.clipboard?.writeText(senhaGerada.senha); toast.success('Copiada.'); }}><Copy className="w-4 h-4" /></Button>
          </div>
          <Button onClick={() => setSenhaGerada(null)}>Já anotei</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
