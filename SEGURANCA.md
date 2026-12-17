# Segurança do Saúde Digital

## O que já está protegido
- Login real (Supabase Auth). Nada de senha escrita no código.
- Banco com RLS em todas as tabelas; visitante sem login não lê nem escreve nada.
- Três papéis. Recepção não lê prontuários (o banco recusa, não só a tela).
- Quem ainda não trocou a senha inicial, ou foi desativado, não acessa dado nenhum.
- Senhas temporárias aleatórias, mostradas uma vez. Troca obrigatória no primeiro acesso (mín. 10 caracteres, letras e números).
- Usuários só são criados por administradores, por uma função de servidor. A chave de serviço nunca sai do Supabase.
- Auditoria: quem criou, alterou ou apagou pacientes, prontuários e agendamentos (sem gravar o conteúdo). Ninguém apaga a auditoria pelo app.
- Limites de tamanho de texto e de valores clínicos; status só aceitam valores válidos.
- Sessão fica só na aba e expira após 15 minutos sem uso. Telas de Pacientes e Prontuários pedem a senha de novo (cadeado).
- 29 verificações automáticas do banco (`supabase/teste/seguranca_banco.sql`), todas passando no projeto real.

## O que você precisa fazer no painel do Supabase
- Desligar "Allow new users to sign up" (Authentication → Sign In / Providers).
- Exigir senha forte e ligar proteção contra senhas vazadas, se o plano permitir (Authentication → Policies).
- Ligar a verificação em duas etapas na conta do Supabase e do GitHub.
- Ativar backups antes de qualquer dado real.
- Mover o projeto para uma organização sua (hoje está na UFMA).

## O que ainda falta (não faz parte desta versão)
- Revisão de segurança por profissional e adequação à LGPD (base legal, consentimento, política de privacidade, DPO, plano de incidentes).
- Registro de leitura de prontuário na auditoria (hoje registra criação, alteração e exclusão).
- Exclusão/anonimização a pedido do titular e exportação dos dados.
- Limite de tentativas de login além do que o Supabase já aplica; alertas de acesso suspeito.
- Hospedagem com cabeçalhos de segurança (CSP, HSTS) e HTTPS.
- Dados de exemplo: apague antes de usar com dados reais.
