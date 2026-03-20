# VPS Setup Guide — Responsyva CRM

## 1. Servidor (Ubuntu 22.04)

```bash
# Atualizar sistema
apt update && apt upgrade -y

# Instalar Nginx
apt install nginx certbot python3-certbot-nginx -y

# Criar pasta do app
mkdir -p /var/www/responsyva-crm/dist
```

## 2. SSL com Let's Encrypt

```bash
certbot --nginx -d crm.responsyva-ai.com.br
```

## 3. Configurar Nginx

```bash
cp nginx.conf /etc/nginx/sites-available/responsyva-crm
ln -s /etc/nginx/sites-available/responsyva-crm /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

## 4. Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um projeto
2. Vá em **SQL Editor** e execute o conteúdo de `supabase/schema.sql`
3. Copie a **URL** e **anon key** em Settings → API
4. Configure em `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-anon-key
   ```
5. Em **Authentication → Users**, crie o usuário admin

## 5. GitHub Secrets (para CI/CD automático)

Adicione em GitHub → Settings → Secrets:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VPS_HOST` — IP do servidor
- `VPS_USER` — usuário SSH (ex: root)
- `VPS_SSH_KEY` — chave SSH privada

## 6. Primeiro deploy manual

```bash
# No seu computador
VPS_USER=root VPS_HOST=SEU_IP bash deploy.sh
```

Depois todo push para `main` faz deploy automático via GitHub Actions.

## 7. Criar usuário admin no Supabase

Authentication → Add User → Email + Senha
O perfil é criado automaticamente via trigger SQL.
Para definir como admin, execute no SQL Editor:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'admin@responsyva-ai.com.br';
```
