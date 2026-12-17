import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMatriculaAuth } from '@/lib/MatriculaAuthContext';

export default function ChangePasswordForm({ onDone }) {
  const { changePassword } = useMatriculaAuth();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirma, setConfirma] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(''); setOk(false);
    if (nova !== confirma) { setErro('A confirmação não confere com a nova senha.'); return; }
    setSalvando(true);
    const msg = await changePassword(atual, nova);
    setSalvando(false);
    if (msg) { setErro(msg); return; }
    setAtual(''); setNova(''); setConfirma(''); setOk(true);
    onDone?.();
  };

  const tipo = mostrar ? 'text' : 'password';
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Senha atual</label>
        <Input type={tipo} value={atual} onChange={e => setAtual(e.target.value)} autoComplete="current-password" required />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Nova senha</label>
        <Input type={tipo} value={nova} onChange={e => setNova(e.target.value)} autoComplete="new-password" placeholder="Mínimo de 10, com letras e números" required />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Confirmar nova senha</label>
        <Input type={tipo} value={confirma} onChange={e => setConfirma(e.target.value)} autoComplete="new-password" required />
      </div>
      <button type="button" onClick={() => setMostrar(v => !v)} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
        {mostrar ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}{mostrar ? 'Ocultar senhas' : 'Mostrar senhas'}
      </button>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {ok && <p className="text-sm text-emerald-600">Senha alterada com sucesso.</p>}
      <Button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar nova senha'}</Button>
    </form>
  );
}
