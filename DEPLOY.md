# Deploy no VPS (Hostinger, Ubuntu)

Guia para publicar o `form_doacao` em um VPS Linux, com nginx na frente,
backend rodando como serviço systemd (gunicorn + workers uvicorn) e HTTPS via
Let's Encrypt. Assume Ubuntu 22.04+ e que o domínio (ou subdomínio) já está
apontando (registro DNS tipo A) para o IP do VPS.

Como já existem outros apps rodando nesse VPS, este guia usa a porta **8010**
para o backend (em vez de 8000) e um **domínio/subdomínio próprio** para o
frontend — nginx serve várias aplicações na mesma porta 80/443 diferenciando
por `server_name`, então não há conflito com os outros sites já publicados.
O frontend não precisa de porta própria em produção (a porta 5173 é só do
servidor de desenvolvimento do Vite); em produção o nginx serve os arquivos
estáticos diretamente.

## 0. Escolher domínio e porta

- Defina o domínio/subdomínio deste app (ex: `doacao.seudominio.com`) e crie o
  registro DNS tipo A apontando para o IP do VPS, se ainda não existir.
- Confirme que a porta 8010 está livre no servidor:

```bash
ssh root@SEU_IP
ss -tlnp | grep 8010   # não deve retornar nada
```

Se já estiver em uso por outro app, escolha outra porta livre (ex: 8011,
8012...) e ajuste nos três lugares que a referenciam:
`deploy/systemd/form-doacao-backend.service`, `deploy/nginx/form-doacao.conf`
e no comando de teste manual do passo 3.

## 1. Preparar o servidor

```bash
apt update && apt upgrade -y
apt install -y git nginx certbot python3-certbot-nginx curl

# Node.js (para buildar o frontend) — pule se já estiver instalado por outro app
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt install -y nodejs

# usuário dedicado para rodar o backend (sem shell de login)
useradd --system --home /var/www/form_doacao --shell /usr/sbin/nologin formdoacao
mkdir -p /var/www/form_doacao
chown $USER:$USER /var/www/form_doacao
```

Instale o `uv` (gerencia o Python e as dependências do backend):

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
source $HOME/.local/bin/env
```

## 2. Levar o código para o servidor

Se o repositório estiver em algum git remoto (GitHub, GitLab, etc.):

```bash
git clone <url-do-repositorio> /var/www/form_doacao
```

Sem repositório remoto ainda, dá para enviar os arquivos direto da sua máquina
(rode isto no seu computador, não no servidor):

```bash
rsync -avz --exclude .venv --exclude node_modules --exclude dist --exclude .env \
  ./ root@SEU_IP:/var/www/form_doacao/
```

## 3. Backend

```bash
cd /var/www/form_doacao/backend
uv sync --no-dev

cp .env.example .env
```

Edite `.env` com valores de produção — **não deixe os padrões de exemplo**:

- `APP_ADMIN_USERNAME` / `APP_ADMIN_PASSWORD` — credenciais reais do painel admin.
- `APP_JWT_SECRET` — gere com `openssl rand -hex 32` e cole o resultado.
- `APP_CORS_ORIGINS` — `["https://SEU_DOMINIO"]`.

Teste manualmente antes de configurar o serviço:

```bash
uv run gunicorn form_doacao_backend.main:app -k uvicorn.workers.UvicornWorker --bind 127.0.0.1:8010
# Ctrl+C depois de confirmar que sobe sem erro
```

Instale o serviço systemd (o arquivo já está em `deploy/systemd/`, configurado
para a porta 8010):

```bash
cp /var/www/form_doacao/deploy/systemd/form-doacao-backend.service /etc/systemd/system/
# ajuste WorkingDirectory/ExecStart no arquivo se o caminho ou a porta forem diferentes

chown -R formdoacao:formdoacao /var/www/form_doacao

systemctl daemon-reload
systemctl enable --now form-doacao-backend
systemctl status form-doacao-backend   # deve mostrar "active (running)"
journalctl -u form-doacao-backend -f   # logs em tempo real
```

## 4. Frontend

```bash
cd /var/www/form_doacao/frontend
npm ci
npm run build   # gera frontend/dist
```

## 5. nginx

```bash
cp /var/www/form_doacao/deploy/nginx/form-doacao.conf /etc/nginx/sites-available/form-doacao.conf
```

Edite `server_name` no arquivo para o seu domínio/subdomínio (já vem
configurado para repassar `/api` para `127.0.0.1:8010`), depois:

```bash
ln -s /etc/nginx/sites-available/form-doacao.conf /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

`nginx -t` valida a configuração de **todos** os sites, incluindo os outros
apps já publicados — se der erro, confira se não há outro `server_name`
duplicado antes de prosseguir.

## 6. HTTPS

```bash
certbot --nginx -d SEU_DOMINIO
```

O certbot edita o `server_name`/certificados automaticamente e configura o
redirecionamento HTTP → HTTPS, sem afetar os certificados dos outros domínios
já configurados no mesmo servidor. Renovação é automática (timer do certbot).

## 7. Firewall

Só é necessário se o firewall ainda não estiver configurado (outros apps no
mesmo VPS já devem ter feito isso — rodar de novo não tem efeito colateral):

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

## 8. Conferir

Abra `https://SEU_DOMINIO` e teste: agendar um horário, cancelar pelo CPF, e
logar em `/admin/login` com as credenciais definidas no `.env`.

## Backup do banco

O banco é um único arquivo SQLite (`backend/form_doacao.db`). Um cron simples
já resolve:

```bash
mkdir -p /var/backups/form_doacao
crontab -e
# adicionar:
0 2 * * * cp /var/www/form_doacao/backend/form_doacao.db /var/backups/form_doacao/form_doacao-$(date +\%F).db
```

## Atualizando após mudanças no código

```bash
cd /var/www/form_doacao
git pull   # ou reenviar via rsync

cd backend && uv sync --no-dev && systemctl restart form-doacao-backend

cd ../frontend && npm ci && npm run build
# nginx serve o dist/ direto, não precisa reiniciar nginx a menos que o
# arquivo form-doacao.conf tenha mudado (nesse caso: nginx -t && systemctl reload nginx)
```
