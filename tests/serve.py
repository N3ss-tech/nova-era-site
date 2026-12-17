#!/usr/bin/env python3
"""Servidor local de pré-visualização da Nova Era (somente stdlib).

Uso:
    python3 tests/serve.py
    PORT=3001 python3 tests/serve.py

Serve public/ e responde /api/status com o mesmo estado pendente do Worker.
"""

from __future__ import annotations

import json
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
PENDING = {
    "configured": False,
    "online": None,
    "players": None,
    "maxPlayers": None,
    "version": None,
    "ip": None,
}


class Handler(SimpleHTTPRequestHandler):
    server_version = "NovaEraPreview/1.0"

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path.split("?", 1)[0] == "/api/status":
            body = json.dumps(PENDING).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_HEAD(self) -> None:  # noqa: N802
        if self.path.split("?", 1)[0] == "/api/status":
            body = json.dumps(PENDING).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            return
        super().do_HEAD()

    def log_message(self, fmt: str, *args) -> None:
        sys.stderr.write("[preview] " + fmt % args + "\n")


def main() -> None:
    port = int(os.environ.get("PORT", "3001"))
    handler = partial(Handler, directory=str(PUBLIC))
    server = ThreadingHTTPServer(("0.0.0.0", port), handler)
    print(f"Nova Era preview: http://localhost:{port} (public/)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
