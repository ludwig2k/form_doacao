# form_doacao

Sistema de agendamento para campanha de doação de sangue. FastAPI no backend, React (Vite/TypeScript) + Tailwind CSS no frontend.

## Estrutura

- `backend/` — FastAPI + SQLAlchemy (SQLite), gerenciado com [uv](https://docs.astral.sh/uv/).
- `frontend/` — React + TypeScript + Tailwind CSS, com Vite.

## Funcionalidades

- Formulário público de agendamento (nome, CPF, e-mail institucional, telefone, unidade de lotação, local da unidade, se já doou sangue) com seleção de horário.
- 120 vagas de 08h00 às 15h56, uma a cada 4 minutos — cada horário é ocupado por apenas uma pessoa.
- CPF é validado (dígitos verificadores) e não pode ter mais de um agendamento ativo por vez.
- Página de cancelamento (`/cancelar`): informando CPF + horário, a vaga é liberada para outra pessoa.
- Painel administrativo (`/admin`, login em `/admin/login`) para acompanhar quantas vagas das 120 estão ocupadas e em quais horários, com os dados de quem agendou.

## Backend

```
cd backend
uv run form-doacao-backend   # inicia o uvicorn com reload em http://127.0.0.1:8000
```

Documentação interativa da API em `http://127.0.0.1:8000/docs`.

Rodar os testes:

```
cd backend
uv run pytest
```

Copie `backend/.env.example` para `backend/.env` para configurar:

- `APP_DATABASE_URL` — URL do banco de dados.
- `APP_CORS_ORIGINS` — origens permitidas para o frontend.
- `APP_ADMIN_USERNAME` / `APP_ADMIN_PASSWORD` — credenciais do painel administrativo (**altere os valores padrão antes de usar em produção**).
- `APP_JWT_SECRET` — segredo usado para assinar o token de sessão do admin (**use um valor longo e aleatório em produção**).

## Frontend

```
cd frontend
npm run dev   # inicia o Vite em http://localhost:5173
```

Requisições para `/api/*` são redirecionadas para o backend em `http://127.0.0.1:8000` (ver `frontend/vite.config.ts`).

## Rodando os dois juntos

Inicie o backend e o frontend em terminais separados e abra `http://localhost:5173`.

## Deploy em produção

Ver [DEPLOY.md](DEPLOY.md) — guia para publicar em um VPS Linux (nginx + systemd + HTTPS via certbot). Os arquivos de configuração ficam em `deploy/`.
