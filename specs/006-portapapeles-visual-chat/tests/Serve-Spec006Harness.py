#!/usr/bin/env python3
"""Serve a previously built SPEC006 Angular harness on loopback only."""

from __future__ import annotations

import argparse
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class HarnessHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, directory: str, **kwargs):
        self.root = Path(directory).resolve()
        super().__init__(*args, directory=str(self.root), **kwargs)

    def translate_path(self, path: str) -> str:
        relative = path.split("?", 1)[0].split("#", 1)[0].lstrip("/")
        if relative in ("", "administracion-accesos"):
            return str(self.root / "index.html")
        candidate = (self.root / relative).resolve()
        if self.root not in candidate.parents and candidate != self.root:
            return str(self.root / "__forbidden__")
        if candidate.is_dir():
            return str(candidate / "index.html")
        if candidate.exists():
            return str(candidate)
        # Angular routes use the app shell; static asset misses remain 404.
        if Path(relative).suffix:
            return str(self.root / "__missing__")
        return str(self.root / "index.html")

    def log_message(self, format: str, *args) -> None:
        # Keep a local, minimal server log; never print query strings.
        path = self.path.split("?", 1)[0]
        print(f"{self.client_address[0]} {self.command} {path}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True, type=Path)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", default=4306, type=int)
    args = parser.parse_args()
    root = args.root.resolve(strict=True)
    if args.host != "127.0.0.1":
        raise SystemExit("The harness server may bind only to 127.0.0.1.")
    if not (root / "index.html").is_file():
        raise SystemExit(f"Angular index.html not found under candidate root: {root}")

    handler = lambda *a, **kw: HarnessHandler(*a, directory=str(root), **kw)
    server = ThreadingHTTPServer((args.host, args.port), handler)
    server.daemon_threads = True
    print(f"SPEC006 harness: http://{args.host}:{args.port}/administracion-accesos", flush=True)
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
