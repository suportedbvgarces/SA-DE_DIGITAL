import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMatriculaAuth } from '@/lib/MatriculaAuthContext';
const IDLE_TIMEOUT_MS = 2 * 60 * 1000;
export default function PasswordGate({ title, children }) {
  const { verifyPassword } = useMatriculaAuth();
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const idleTimerRef = useRef(null);
  const lock = useCallback(() => { setUnlocked(false); setPassword(''); setError(''); }, []);
  const resetIdleTimer = useCallback(() => { clearTimeout(idleTimerRef.current); idleTimerRef.current = setTimeout(lock, IDLE_TIMEOUT_MS); }, [lock]);
  useEffect(() => {
    if (!unlocked) return;
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach(e => window.addEventListener(e, resetIdleTimer, { passive: true }));
    resetIdleTimer();
    return () => { events.forEach(e => window.removeEventListener(e, resetIdleTimer)); clearTimeout(idleTimerRef.current); };
  }, [unlocked, resetIdleTimer]);
    const handleSubmit = async (e) => {
    e.preventDefault();
    if (await verifyPassword(password)) { setUnlocked(true); setError(''); setPassword(''); } else { setError('Senha incorreta. Tente novamente.'); setPassword(''); }
  };
  if (unlocked) return <>{children}</>;
  return (<div className="flex items-center justify-center min-h-[60vh]"><Card className="w-full max-w-sm p-8 space-y-6 text-center shadow-lg"><div className="flex flex-col items-center gap-3"><div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center"><Lock className="w-7 h-7 text-primary" /></div><div><h2 className="text-lg font-bold text-foreground">Acesso Restrito</h2><p className="text-sm text-muted-foreground mt-1">Digite a senha para acessar <span className="font-medium text-foreground">{title}</span></p></div></div><form onSubmit={handleSubmit} className="space-y-4"><div className="relative"><Input type={showPassword ? 'text' : 'password'} placeholder="Digite a senha..." value={password} onChange={e => { setPassword(e.target.value); setError(''); }} className="pr-10 text-center tracking-widest" autoFocus /><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>{error && <p className="text-xs text-destructive font-medium">{error}</p>}<Button type="submit" className="w-full">Desbloquear</Button></form></Card></div>);
}
