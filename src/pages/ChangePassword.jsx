import React from 'react';
import { KeyRound } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import ChangePasswordForm from '@/components/settings/ChangePasswordForm';

export default function ChangePassword() {
  return (
    <div className="max-w-xl">
      <PageHeader title="Alterar Senha" subtitle="Troque a senha da sua matrícula" />
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><KeyRound className="w-5 h-5 text-primary" /></div>
          <p className="text-sm text-muted-foreground">Use pelo menos 10 caracteres, com letras e números, e não reutilize a senha atual.</p>
        </div>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
