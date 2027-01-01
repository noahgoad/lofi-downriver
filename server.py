import http.server
import os
import sys
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))

MIME_OVERRIDES = {
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".glb": "model/gltf-binary",
    ".gltf": "model/gltf+json",
    ".webp": "image/webp",
    ".png": "image/png",
    ".mp3": "audio/mpeg",
    ".json": "application/json; charset=utf-8",
    ".html": "text/html; charset=utf-8",
}


class LofiHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        return MIME_OVERRIDES.get(ext, super().guess_type(path))

    def do_POST(self):
        if self.path=="/river-work":
            from river_work import handle
            return handle(self)
        if self.path=="/market-demo":
            from river_exchange import handle
            return handle(self)
        from river_party import Handler
        return Handler.do_POST(self)

    def list_directory(self, path):
        self.send_error(403)

    def send_head(self):
        path=os.path.realpath(self.translate_path(self.path))
        if not path.startswith(os.path.realpath(ROOT)+os.sep) or any(x.startswith('.') for x in os.path.relpath(path,ROOT).split(os.sep)) or os.path.splitext(path)[1].lower() in {'.py','.bat','.cmd','.md','.ps1','.log','.cjs','.pyc'}:
            self.send_error(403)
            return
        return super().send_head()

    def do_GET(self):
        clean = self.path.split("?", 1)[0]
        if clean in ("/direitos", "/gemas", "/temporada/estado", "/conta", "/guildas/estado"):
            body = b"{}"
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()


def main():
    import river_party
    # Serve /river and game from a single origin and a single room store.

    http.server.ThreadingHTTPServer.request_queue_size = 512
    host=os.environ.get("LOFI_BIND","127.0.0.1")
    port = int(os.environ.get("LOFI_PORT","8196"))
    while port < 8210:
        try:
            httpd = http.server.ThreadingHTTPServer((host, port), LofiHandler)
            break
        except OSError:
            port += 1
    else:
        raise RuntimeError("No free port in 8196..8209")

    url = f"http://127.0.0.1:{port}/index.html"
    print(f"Serving Lofi the Yeti at {url} (Ctrl+C to stop)", flush=True)
    if "--open" in sys.argv:
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()

