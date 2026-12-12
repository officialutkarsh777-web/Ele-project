#!/usr/bin/env python3
"""Serve the AquaDose project website locally (deterministic execution layer).

Usage:
    python execution/serve_website.py [--port 8000] [--no-open]

Reads PORT from .env when present. Opens the default browser unless --no-open.
"""

import argparse
import http.server
import socketserver
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read_port_from_env(default: int = 8000) -> int:
    """Read PORT from the project .env file, falling back to `default`."""
    env_file = ROOT / ".env"
    if not env_file.exists():
        return default
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("PORT="):
            try:
                return int(line.split("=", 1)[1])
            except ValueError:
                pass
    return default


class Handler(http.server.SimpleHTTPRequestHandler):
    """Serve files from the project root instead of the process cwd."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print(f"[serve] {fmt % args}")


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve the project website locally.")
    parser.add_argument("--port", type=int, default=read_port_from_env())
    parser.add_argument("--no-open", action="store_true", help="Do not open the browser.")
    args = parser.parse_args()

    with Server(("127.0.0.1", args.port), Handler) as httpd:
        url = f"http://127.0.0.1:{args.port}/index.html"
        print(f"[serve] Serving {ROOT}")
        print(f"[serve] Open {url} (Ctrl+C to stop)")
        if not args.no_open:
            # Small delay so the server is ready before the browser connects.
            threading.Timer(0.5, webbrowser.open, args=(url,)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[serve] stopped")


if __name__ == "__main__":
    main()
