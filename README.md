# Connected City

Sistema de gestão de saúde (pacientes, agenda, prontuários, medicamentos, profissionais, unidades) com login por matrícula,
papéis de acesso e banco protegido (Supabase + RLS).

> **Aviso:** os dados de exemplo são fictícios. Antes de usar com pacientes reais é obrigatório: revisão de segurança por
> profissional, adequação à LGPD (dados de saúde são dados sensíveis), política de backup e termo de responsabilidade.
> Eu (Claude) não sou advogado nem auditor de segurança.

## Papéis

| Papel | Pode |
|---|---|
| **admin** | Tudo: usuários, unidades, profissionais, excluir registros, ver a auditoria |
| **clinico** | Pacientes, agenda, **prontuários**, medicamentos |
| **recepcao** | Pacientes e agenda. **Não vê prontuários** |

As regras ficam no banco (RLS). Esconder botão na tela é só conforto; o banco recusa de qualquer jeito.

## Rodar no seu computador

```powershell
npm install
copy .env.example .env      # e preencha com a URL e a chave publishable do seu projeto Supabase
npm run dev
```

Abra http://localhost:5173 e entre com a matrícula e a senha.

## Montar um projeto Supabase novo

1. Crie o projeto no Supabase.
2. No **SQL Editor**, rode `supabase/01_schema.sql` e depois `supabase/02_dados_ficticios.sql` (opcional, só demonstração).
3. Publique a função `supabase/functions/gerir-usuarios/index.ts` (Edge Functions, com "Verify JWT" ligado).
4. Em Authentication → Users, crie o primeiro usuário com e-mail `adm001@usuarios.saudedigital.app`, senha sua e *Auto Confirm User*.
5. No SQL Editor, ligue-o ao perfil de administrador:
   ```sql
   insert into perfis (id, matricula, nome, papel, trocar_senha)
   select id, 'ADM001', 'Administrador', 'admin', false from auth.users
   where email = 'adm001@usuarios.saudedigital.app';
   ```
6. Em Authentication → Sign In / Providers, desligue **Allow new users to sign up**.
7. Novos usuários são criados dentro do sistema (Configurações), que gera uma senha temporária mostrada uma vez.

A chave `service_role` **nunca** vai para o app nem para o GitHub. A função de servidor a usa dentro do próprio Supabase.

## Testes de segurança do banco

`supabase/teste/seguranca_banco.sql` roda dentro de uma transação que é desfeita no fim. O resultado aparece na mensagem de erro,
uma linha por verificação, terminando em `true` (passou) ou `false` (falhou).
