import json
import threading
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ALLOWED = (
    "https://www.aparat.com/api/fa/v1/video/playlist/one/playlist_id/",
    "https://www.aparat.com/etc/api/video/videohash/",
)
PORT = 8765
ROOT = Path(__file__).resolve().parent


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == "/":
            self.reply(200, (ROOT / "index.html").read_bytes(), "text/html; charset=utf-8")
            return
        if u.path == "/api":
            target = urllib.parse.parse_qs(u.query).get("url", [""])[0]
            if not target.startswith(ALLOWED):
                self.reply(400, b'{"error":"bad url"}', "application/json")
                return
            try:
                with urllib.request.urlopen(target, timeout=25) as r:
                    self.reply(200, r.read(), "application/json")
            except Exception as e:
                self.reply(502, json.dumps({"error": str(e)}).encode(), "application/json")
            return
        self.reply(404, b"not found", "text/plain")

    def reply(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    url = f"http://127.0.0.1:{PORT}/"
    print(f"Open {url}  (Ctrl+C to stop)")
    threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
