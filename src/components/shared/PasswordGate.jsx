import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMatriculaAuth } from '@/lib/MatriculaAuthContext';

// Cadeado por função: pede a mesma senha do usuário logado.
// Fica aberto enquanto houver uso; fecha sozinho após o tempo de
// inatividade da função (padrão 2 min; Agendamentos usa 10 min),
// inclusive se a pessoa trocar de função ou deixar a aba em segundo plano.
// O estado de desbloqueio vive fora do componente para sobreviver à
// troca de tela dentro do prazo.
const desbloqueios = new Map(); // title -> timestamp da última atividade

export default function PasswordGate({ title, timeoutMin = 2, children }) {
  const { verifyPassword } = useMatriculaAuth();
  const timeoutMs = timeoutMin * 60 * 1000;
  const aindaAberto = () => {
    const ultima = desbloqueios.get(title);
    return ultima != null && Date.now() - ultima < timeoutMs;
  };
  const [unlocked, setUnlocked] = useState(aindaAberto);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const idleTimerRef = useRef(null);

  const lock = useCallback(() => {
    desbloqueios.delete(title);
    setUnlocked(false);
    setPassword('');
    setError('');
  }, [title]);

  const registrarAtividade = useCallback(() => {
    desbloqueios.set(title, Date.now());
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(lock, timeoutMs);
  }, [title, timeoutMs, lock]);

  useEffect(() => {
    if (!unlocked) return undefined;
    // Ao voltar para esta função/aba, confere se o prazo já venceu
    // enquanto estava em segundo plano (timers são pausados pelo navegador).
    if (!aindaAberto()) { lock(); return undefined; }
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((e) => window.addEventListener(e, registrarAtividade, { passive: true }));
    const aoVoltar = () => { if (!document.hidden && !aindaAberto()) lock(); };
    document.addEventListener('visibilitychange', aoVoltar);
    registrarAtividade();
    return () => {
      events.forEach((e) => window.removeEventListener(e, registrarAtividade));
      document.removeEventListener('visibilitychange', aoVoltar);
      clearTimeout(idleTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, registrarAtividade, lock]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await verifyPassword(password)) {
      desbloqueios.set(title, Date.now());
      setUnlocked(true);
      setError('');
      setPassword('');
    } else {
      setError('Senha incorreta. Tente novamente.');
      setPassword('');
    }
  };

  if (unlocked) return <>{children}</>;
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-sm p-8 space-y-6 text-center shadow-lg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Acesso Restrito</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Digite a senha para acessar <span className="font-medium text-foreground">{title}</span>
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Digite a senha..."
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              className="pr-10 text-center tracking-widest"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && <p className="text-xs text-destructive font-medium">{error}</p>}
          <Button type="submit" className="w-full">Desbloquear</Button>
        </form>
      </Card>
    </div>
  );
}
