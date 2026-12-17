/*
 * Nova Era — Worker somente para /api/*.
 *
 * Os arquivos de public/ são servidos diretamente pelos Static Assets.
 * run_worker_first em wrangler.jsonc envia apenas /api e /api/* para cá.
 *
 * Variáveis de ambiente opcionais (configure no painel da Cloudflare):
 * - SERVER_STATUS_URL: fonte oficial que devolve JSON no formato
 *   { online, players, maxPlayers, version, ip }.
 * - SERVER_IP: endereço público, usado quando a fonte não devolve "ip".
 *
 * Sem SERVER_STATUS_URL, a resposta é always { configured: false }.
 */

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders }
  });
}

function text(value, max = 120) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function count(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : null;
}

function pending(extra = {}) {
  return {
    configured: false,
    online: null,
    players: null,
    maxPlayers: null,
    version: null,
    ip: null,
    ...extra
  };
}

async function readStatus(env) {
  const source = text(env.SERVER_STATUS_URL, 500);
  if (!source) return pending();

  let upstream;
  try {
    const url = new URL(source);
    if (url.protocol !== "https:") throw new Error("invalid_protocol");
  } catch {
    return pending({ unavailable: true });
  }

  try {
    const response = await fetch(source, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(3500),
      cf: { cacheTtl: 60, cacheEverything: true }
    });
    if (!response.ok) return json({ ...pending({ configured: true }), error: "status_unavailable" }, 502);

    const data = await response.json();
    const ip = text(env.SERVER_IP, 253) || text(data?.ip, 253);
    const version = text(data?.version, 60);

    return {
      configured: true,
      online: typeof data?.online === "boolean" ? data.online : null,
      players: count(data?.players),
      maxPlayers: count(data?.maxPlayers),
      version: version || null,
      ip: ip || null
    };
  } catch {
    return json({ ...pending({ configured: true }), error: "status_unavailable" }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/status") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return json({ error: "method_not_allowed" }, 405, { allow: "GET, HEAD" });
      }
      const result = await readStatus(env);
      if (result instanceof Response) return result;
      return json(result, 200);
    }

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return json({ error: "not_found" }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
