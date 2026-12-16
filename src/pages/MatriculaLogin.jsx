import React, { useState } from 'react';
import { Heart, Eye, EyeOff } from 'lucide-react';
import { useMatriculaAuth } from '@/lib/MatriculaAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function MatriculaLogin() {
  const { login } = useMatriculaAuth();
  const [matricula, setMatricula] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const ok = await login(matricula, password);
      if (!ok) setError('Matrícula ou senha incorretos.');
    } catch (err) {
      setError(err.message || 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6 gap-2">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg"><Heart className="w-7 h-7 text-primary-foreground" /></div>
          <h1 className="text-2xl font-bold">Connected City</h1>
          <p className="text-sm text-muted-foreground">Sistema de Saúde Digital</p>
        </div>
        <div className="p-8 bg-card rounded-xl border border-border shadow-sm">
          <h2 className="text-lg font-semibold mb-1">Entrar no sistema</h2>
          <p className="text-sm text-muted-foreground mb-6">Use sua matrícula e senha</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Matrícula</label>
              <Input value={matricula} onChange={e => { setMatricula(e.target.value); setError(''); }} placeholder="Ex: ADM001" autoCapitalize="characters" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Senha</label>
              <div className="relative">
                <Input type={show ? 'text' : 'password'} value={password} onChange={e => { setPassword(e.target.value); setError(''); }} placeholder="Digite sua senha" className="pr-10" />
                <button type="button" onClick={() => setShow(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">{show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
              </div>
            </div>
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
