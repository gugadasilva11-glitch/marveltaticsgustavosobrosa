from pathlib import Path
import argparse, functools, hashlib, json, os, re, secrets, sys, threading, time, webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[1])) / "web"
from salas import action
LOCK = threading.Lock()
COSTS = json.loads((ROOT / "precos.json").read_text("utf-8"))
PUBLIC = {p.name for p in ROOT.iterdir() if p.is_file()}

class ArenaServer(ThreadingHTTPServer):
    request_queue_size = 128

class Handler(SimpleHTTPRequestHandler):
    def reply(self, status, obj):
        data = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        name = urlsplit(self.path).path
        if name == "/api/info":
            return self.reply(200, {"game":"marvel-tatics-sete"})
        if name == "/":
            self.path = "/index.html"
        elif name[1:] not in PUBLIC:
            return self.reply(404, {})
        super().do_GET()

    def do_HEAD(self):
        self.send_error(405)

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 4096:
                return self.reply(400, {})
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                return self.reply(400, {})
            with LOCK:
                status, result = action(self.path, data)
            self.reply(status, result)
        except (ValueError, TypeError, UnicodeError):
            self.reply(400, {"error":"Pedido inválido."})

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--port",type=int,default=4188)
    parser.add_argument("--no-browser",action="store_true")
    args=parser.parse_args()
    try:
        server=ArenaServer(("127.0.0.1",args.port),functools.partial(Handler,directory=str(ROOT)))
    except OSError:
        sys.exit("Porta ocupada. Feche o servidor anterior ou use --port.")
    url="http://127.0.0.1:"+str(server.server_port)
    print("Marvel tatics | "+url+" | Ctrl+C para encerrar.",flush=True)
    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
