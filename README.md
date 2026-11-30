# Candidatura Online

Portal profissional para candidaturas a vagas, com autenticação, formulário por fases e upload de documentos.

## Funcionalidades

- Listagem pública de vagas disponíveis
- Registo e login de candidatos
- Candidatura por fases com validação
- Upload de fotografia, documento de identificação, CV e certificados
- Notificação por email em novos registos e candidaturas
- Interface responsiva e profissional

## Requisitos

- Node.js 18+

## Instalação

```bash
npm install
```

## Configuração

Copie `.env.example` para `.env` (opcional) ou defina as variáveis de ambiente:

```bat
set PORT=3010
set NOTIFY_EMAIL=mendesdelfim1998@gmail.com
set SMTP_HOST=seu_smtp
set SMTP_PORT=587
set SMTP_USER=seu_email
set SMTP_PASS=sua_senha
```

## Execução

```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:3010`.

## Estrutura

- `server.js` — API e servidor estático
- `public/index.html` — interface do utilizador
- `data/candidaturas.json` — armazenamento local (criado automaticamente)
