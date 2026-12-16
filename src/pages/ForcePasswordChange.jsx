import React from 'react';
import { KeyRound } from 'lucide-react';
import ChangePasswordForm from '@/components/settings/ChangePasswordForm';
import { useMatriculaAuth } from '@/lib/MatriculaAuthContext';

export default function ForcePasswordChange() {
  const { currentUser, logout } = useMatriculaAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm p-8 bg-card rounded-xl border border-border shadow-sm">
        <div className="flex flex-col items-center text-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><KeyRound className="w-6 h-6 text-primary" /></div>
          <h1 className="text-xl font-bold">Primeiro acesso</h1>
          <p className="text-sm text-muted-foreground">Olá, {currentUser?.name}. Antes de continuar, troque a senha inicial por uma senha só sua.</p>
        </div>
        <ChangePasswordForm />
        <button onClick={logout} className="w-full mt-4 text-xs text-muted-foreground hover:text-foreground">Sair</button>
      </div>
    </div>
  );
}
