from pathlib import Path
import argparse, functools, hashlib, json, os, re, secrets, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[1])) / "web"
from salas import action
LOCK = threading.Lock()
PUBLIC = {p.name for p in ROOT.iterdir() if p.is_file()}

class ArenaServer(ThreadingHTTPServer):
    request_queue_size = 128

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".css": "text/css", ".js": "text/javascript", ".mp3": "audio/mpeg",
    }

    def log_message(self, fmt, *args):
        # Um terminal encerrado não pode interromper o envio das respostas.
        try:
            if sys.stderr is not None:
                super().log_message(fmt, *args)
        except (OSError, ValueError):
            pass

    def end_headers(self):
        if urlsplit(self.path).path.endswith(("/", ".html", ".js", ".css")):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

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

def run_desktop(server, url):
    import subprocess
    app = Path(sys._MEIPASS) / "desktop" / "Janela.exe"
    worker = threading.Thread(target=server.serve_forever, daemon=True)
    worker.start()
    try:
        return subprocess.call([str(app), url, str(os.getpid())], cwd=app.parent)
    finally:
        server.shutdown()
        worker.join()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int)
    parser.add_argument("--no-browser", action="store_true", help="Executar somente o servidor")
    args = parser.parse_args()
    desktop = sys.platform == "win32" and getattr(sys, "frozen", False) and not args.no_browser
    port = 4188 if args.port is None else args.port
    if not 0 <= port <= 65535:
        raise ValueError("Porta inválida.")
    handler = functools.partial(Handler, directory=str(ROOT))
    try:
        server = ArenaServer(("127.0.0.1", port), handler)
    except OSError as err:
        if not desktop or args.port is not None or err.winerror != 10048:
            raise RuntimeError("Não foi possível iniciar o servidor na porta " + str(port) + ".") from err
        # Evita carregar conteúdo de outro programa que já esteja usando a porta.
        server = ArenaServer(("127.0.0.1", 0), handler)
    with server:
        url = "http://127.0.0.1:" + str(server.server_port) + "/"
        if desktop:
            return run_desktop(server, url)
        if sys.stdout:
            print("Marvel tatics | " + url + " | Ctrl+C para encerrar.", flush=True)
        if not args.no_browser:
            import webbrowser
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as error:
        if sys.stderr:
            raise
        if "--no-browser" not in sys.argv:
            import ctypes
            ctypes.windll.user32.MessageBoxW(None, str(error), "Marvel Tatics", 16)
        sys.exit(1)

