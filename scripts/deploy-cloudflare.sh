#!/usr/bin/env bash
# Publica o site no Cloudflare Pages (Direct Upload).
# Requer a variável de ambiente CLOUDFLARE_API_TOKEN com permissão
# "Cloudflare Pages: Edit". Nunca grave o token em arquivos do repositório.
# CLOUDFLARE_ACCOUNT_ID é opcional: use quando o token tiver acesso a mais de
# uma conta Cloudflare. O Wrangler lê as duas variáveis do ambiente.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "ERRO: CLOUDFLARE_API_TOKEN não está definido." >&2
  echo "Salve o token em Settings → Project settings → Secrets (Freebuff) ou nos segredos do GitHub Actions." >&2
  exit 1
fi

PROJECT="nova-era-site"
BRANCH="reconstrucao/nova-era-2026"
# Versão fixa do Wrangler para o deploy ser reproduzível.
WRANGLER="wrangler@4.176.0"

if [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  export CLOUDFLARE_ACCOUNT_ID
  echo "→ Conta Cloudflare: CLOUDFLARE_ACCOUNT_ID definido."
else
  echo "→ CLOUDFLARE_ACCOUNT_ID não definido; o Wrangler usará a conta associada ao token (precisa ser só uma)."
fi

echo "→ Compilando o site..."
npm run build

echo "→ Verificando o projeto no Cloudflare Pages..."
if ! npx --yes "$WRANGLER" pages project list 2>/dev/null | grep -q "$PROJECT"; then
  echo "→ Criando o projeto $PROJECT..."
  npx --yes "$WRANGLER" pages project create "$PROJECT" --production-branch="$BRANCH"
fi

echo "→ Enviando dist/ para o Cloudflare Pages..."
npx --yes "$WRANGLER" pages deploy dist \
  --project-name="$PROJECT" \
  --branch="$BRANCH" \
  --commit-dirty=true

echo "→ Concluído. Verifique https://nova-era-site.pages.dev"
