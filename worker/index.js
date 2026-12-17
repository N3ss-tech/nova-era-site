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
 * Sem SERVER_STATUS_URL, a resposta é sempre { configured: false }.
 */

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
};

const UPSTREAM_TIMEOUT_MS = 3500;
const MAX_RESPONSE_BYTES = 64 * 1024;
const NUMERIC_STRING = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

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
  let number;
  if (typeof value === "number") {
    number = value;
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "" || !NUMERIC_STRING.test(trimmed)) return null;
    number = Number(trimmed);
  } else {
    return null;
  }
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

function unavailable() {
  return json({ ...pending({ configured: true }), error: "status_unavailable" }, 502);
}

async function readJsonLimited(response, maxBytes) {
  const declared = response.headers.get("content-length");
  if (declared !== null && Number(declared) > maxBytes) {
    throw new Error("too_large");
  }
  if (!response.body) throw new Error("empty_body");

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try {
          await reader.cancel();
        } catch {
          /* ignora falha ao cancelar */
        }
        throw new Error("too_large");
      }
      chunks.push(value);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* ignora */
    }
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: false }).decode(merged));
  } catch {
    throw new Error("invalid_json");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("invalid_json");
  }
  return parsed;
}

async function readStatus(env) {
  const source = text(env.SERVER_STATUS_URL, 500);
  if (!source) return pending();

  try {
    const url = new URL(source);
    if (url.protocol !== "https:") return pending({ unavailable: true });
  } catch {
    return pending({ unavailable: true });
  }

  try {
    const response = await fetch(source, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      cf: { cacheTtl: 60, cacheEverything: true }
    });

    if (!response.ok) {
      try {
        await response.body?.cancel();
      } catch {
        /* ignora */
      }
      return unavailable();
    }

    const data = await readJsonLimited(response, MAX_RESPONSE_BYTES);
    const ip = text(env.SERVER_IP, 253) || text(data.ip, 253);
    const version = text(data.version, 60);

    return {
      configured: true,
      online: typeof data.online === "boolean" ? data.online : null,
      players: count(data.players),
      maxPlayers: count(data.maxPlayers),
      version: version || null,
      ip: ip || null
    };
  } catch {
    return unavailable();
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
