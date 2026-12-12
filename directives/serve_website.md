# Directive: Serve / open the project website

## Goal
Show the AquaDose website to the user, either straight from disk or over a local HTTP server.

## Inputs
- Entry point: `index.html` (standalone brag reel: `brag.html`)
- Optional port from `.env` (`PORT=8000`)

## Tools
- `execution/serve_website.py` - starts a local HTTP server and opens the browser.

## Steps
1. For a plain look at the site, open `index.html` directly - no server or internet needed.
2. If the page needs real HTTP (downloads, fetch, recording), run:
   `python execution/serve_website.py --port 8000`
   then open `http://127.0.0.1:8000/index.html`.
3. Stop the server with Ctrl+C.

## Edge cases
- Port already in use: pass another port (`--port 8080`).
- Python missing from PATH: fall back to opening `index.html` directly.
- `--no-open` starts the server without launching a browser.
