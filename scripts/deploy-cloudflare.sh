#!/usr/bin/env bash
# Publica o site no Cloudflare Pages (Direct Upload).
# Requer a variável de ambiente CLOUDFLARE_API_TOKEN com permissão
# "Cloudflare Pages: Edit". Nunca grave o token em arquivos do repositório.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "ERRO: CLOUDFLARE_API_TOKEN não está definido." >&2
  echo "Salve o token em Settings → Project settings → Secrets (Freebuff) ou nos segredos do GitHub Actions." >&2
  exit 1
fi

PROJECT="nova-era-site"
BRANCH="reconstrucao/nova-era-2026"

echo "→ Compilando o site..."
npm run build

echo "→ Verificando o projeto no Cloudflare Pages..."
if ! npx --yes wrangler@4 pages project list 2>/dev/null | grep -q "$PROJECT"; then
  echo "→ Criando o projeto $PROJECT..."
  npx --yes wrangler@4 pages project create "$PROJECT" --production-branch="$BRANCH"
fi

echo "→ Enviando dist/ para o Cloudflare Pages..."
npx --yes wrangler@4 pages deploy dist \
  --project-name="$PROJECT" \
  --branch="$BRANCH" \
  --commit-dirty=true

echo "→ Concluído. Verifique https://nova-era-site.pages.dev"
