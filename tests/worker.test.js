import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import worker from "../worker/index.js";

const BASE = "https://nova-era.test";
const STATUS_URL = "https://status.nova-era.test/status";

const assets = {
  fetch: async (request) =>
    new Response(`asset:${new URL(request.url).pathname}`, {
      status: 200,
      headers: { "content-type": "text/plain" }
    })
};

const originalFetch = globalThis.fetch;

function request(path = "/api/status", init = {}) {
  return new Request(`${BASE}${path}`, init);
}

function envWith(overrides = {}) {
  return { ASSETS: assets, ...overrides };
}

function mockFetch(handler) {
  globalThis.fetch = async (url, init) => handler(url, init);
}

function upstreamJson(data, init = {}) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "content-type": "application/json" },
    ...init
  });
}

const PENDING_BODY = {
  configured: false,
  online: null,
  players: null,
  maxPlayers: null,
  version: null,
  ip: null
};

const UNAVAILABLE_BODY = {
  configured: true,
  online: null,
  players: null,
  maxPlayers: null,
  version: null,
  ip: null,
  error: "status_unavailable"
};

beforeEach(() => {
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("GET /api/status", () => {
  test("sem configuração devolve estado pendente e não chama a fonte", async () => {
    let called = false;
    mockFetch(() => {
      called = true;
      return upstreamJson({});
    });

    const response = await worker.fetch(request(), envWith());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), PENDING_BODY);
    assert.equal(called, false);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  });

  test("URL da fonte com protocolo inválido fica pendente sem buscar", async () => {
    let called = false;
    mockFetch(() => {
      called = true;
      return upstreamJson({});
    });

    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: "http://status.nova-era.test/status" })
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ...PENDING_BODY, unavailable: true });
    assert.equal(called, false);
  });

  test("servidor online devolve dados validados", async () => {
    mockFetch(() =>
      upstreamJson({
        online: true,
        players: 42,
        maxPlayers: 100,
        version: " Java 1.21.x ",
        ip: "jogar.novaera.test",
        extra: "ignorado"
      })
    );

    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      configured: true,
      online: true,
      players: 42,
      maxPlayers: 100,
      version: "Java 1.21.x",
      ip: "jogar.novaera.test"
    });
  });

  test("servidor offline é preservado", async () => {
    mockFetch(() => upstreamJson({ online: false, players: 0, maxPlayers: 100 }));

    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.online, false);
    assert.equal(body.players, 0);
    assert.equal(body.maxPlayers, 100);
  });

  test("jogadores com zero real são aceitos como 0", async () => {
    mockFetch(() => upstreamJson({ online: true, players: 0, maxPlayers: "100" }));

    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    const body = await response.json();
    assert.equal(body.players, 0);
    assert.equal(body.maxPlayers, 100);
  });

  test("string numérica zero e fracionária são convertidas", async () => {
    mockFetch(() => upstreamJson({ online: true, players: "0", maxPlayers: " 64.9 " }));

    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    const body = await response.json();
    assert.equal(body.players, 0);
    assert.equal(body.maxPlayers, 64);
  });

  test("jogadores null, ausente ou inválidos resultam em null", async () => {
    const invalidCases = [
      { online: true, players: null, maxPlayers: undefined },
      { online: true },
      { online: true, players: "", maxPlayers: "   " },
      { online: true, players: "   ", maxPlayers: "abc" },
      { online: true, players: "12abc", maxPlayers: "0x10" },
      { online: true, players: -5, maxPlayers: -1 },
      { online: true, players: Number.NaN, maxPlayers: Infinity },
      { online: true, players: true, maxPlayers: false },
      { online: true, players: {}, maxPlayers: [] }
    ];

    for (const payload of invalidCases) {
      mockFetch(() => upstreamJson(payload));
      const response = await worker.fetch(
        request(),
        envWith({ SERVER_STATUS_URL: STATUS_URL })
      );
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.players, null, `players inválido: ${JSON.stringify(payload)}`);
      assert.equal(body.maxPlayers, null, `maxPlayers inválido: ${JSON.stringify(payload)}`);
      assert.equal(body.online, true);
    }
  });

  test("online não booleano vira null", async () => {
    mockFetch(() => upstreamJson({ online: "true", players: 1, maxPlayers: 2 }));
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    const body = await response.json();
    assert.equal(body.online, null);
  });

  test("SERVER_IP tem prioridade sobre o ip da fonte", async () => {
    mockFetch(() => upstreamJson({ online: true, ip: "fonte.test" }));
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL, SERVER_IP: "oficial.test" })
    );
    const body = await response.json();
    assert.equal(body.ip, "oficial.test");
  });

  test("JSON inválido ou não objeto devolve 502 sem detalhes internos", async () => {
    const invalidBodies = [
      "<!doctype html><title>Erro</title>",
      "",
      "null",
      "[]",
      "\"texto\"",
      "42",
      "{quebrado"
    ];

    for (const raw of invalidBodies) {
      mockFetch(
        () =>
          new Response(raw, {
            status: 200,
            headers: { "content-type": "application/json" }
          })
      );
      const response = await worker.fetch(
        request(),
        envWith({ SERVER_STATUS_URL: STATUS_URL })
      );
      assert.equal(response.status, 502, `corpo inválido: ${raw}`);
      const body = await response.json();
      assert.deepEqual(body, UNAVAILABLE_BODY);
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
  });

  test("resposta muito grande é rejeitada pelo tamanho declarado", async () => {
    mockFetch(
      () =>
        new Response("{}", {
          status: 200,
          headers: {
            "content-type": "application/json",
            "content-length": String(10 * 1024 * 1024)
          }
        })
    );
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), UNAVAILABLE_BODY);
  });

  test("resposta em streaming acima do limite é interrompida", async () => {
    let pulled = 0;
    let cancelled = false;
    const chunk = new TextEncoder().encode("a".repeat(16 * 1024));

    mockFetch(
      () =>
        new Response(
          new ReadableStream({
            pull(controller) {
              pulled += 1;
              if (pulled > 100) {
                controller.close();
                return;
              }
              controller.enqueue(chunk);
            },
            cancel() {
              cancelled = true;
            }
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        )
    );

    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), UNAVAILABLE_BODY);
    assert.ok(pulled < 10, `leu ${pulled} blocos antes de parar`);
    assert.equal(cancelled, true);
  });

  test("resposta JSON dentro do limite funciona", async () => {
    mockFetch(() =>
      upstreamJson({
        online: true,
        players: 3,
        maxPlayers: 20,
        version: "x".repeat(200),
        ip: "y".repeat(300)
      })
    );
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.version.length, 60);
    assert.equal(body.ip.length, 253);
  });

  test("status HTTP de erro da fonte devolve 502", async () => {
    mockFetch(
      () =>
        new Response("erro interno do servidor upstream", {
          status: 500,
          headers: { "content-type": "text/plain" }
        })
    );
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 502);
    const raw = await response.text();
    assert.equal(raw.includes("upstream"), false);
    assert.deepEqual(JSON.parse(raw), UNAVAILABLE_BODY);
  });

  test("falha de rede da fonte devolve 502", async () => {
    mockFetch(() => {
      throw new TypeError("network error detail");
    });
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), UNAVAILABLE_BODY);
  });

  test("timeout da fonte externa devolve 502 e usa sinal de cancelamento", async () => {
    let sawSignal = false;
    let aborted = false;
    mockFetch(
      (url, init) =>
        new Promise((resolve, reject) => {
          sawSignal = init?.signal instanceof AbortSignal;
          init.signal.addEventListener("abort", () => {
            aborted = true;
            reject(init.signal.reason);
          });
        })
    );

    const started = Date.now();
    const response = await worker.fetch(
      request(),
      envWith({ SERVER_STATUS_URL: STATUS_URL })
    );
    const elapsed = Date.now() - started;

    assert.equal(sawSignal, true);
    assert.equal(aborted, true);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), UNAVAILABLE_BODY);
    assert.ok(elapsed >= 3000 && elapsed < 6000, `timeout em ${elapsed} ms`);
  });

  test("métodos não permitidos devolvem 405 com Allow", async () => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      const response = await worker.fetch(
        request("/api/status", { method }),
        envWith()
      );
      assert.equal(response.status, 405, method);
      assert.equal(response.headers.get("allow"), "GET, HEAD");
      assert.deepEqual(await response.json(), { error: "method_not_allowed" });
    }
  });

  test("HEAD em /api/status responde 200 sem erro", async () => {
    const response = await worker.fetch(
      request("/api/status", { method: "HEAD" }),
      envWith()
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
  });
});

describe("rotas", () => {
  test("rotas /api desconhecidas devolvem 404 JSON", async () => {
    for (const path of ["/api", "/api/", "/api/status/extra", "/api/outra"]) {
      const response = await worker.fetch(request(path), envWith());
      assert.equal(response.status, 404, path);
      assert.deepEqual(await response.json(), { error: "not_found" });
    }
  });

  test("rotas fora de /api são entregues aos Static Assets", async () => {
    const response = await worker.fetch(request("/index.html"), envWith());
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "asset:/index.html");
  });
});
