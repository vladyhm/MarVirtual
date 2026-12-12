from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

root = Path(sys.argv[1]).resolve()
port = int(sys.argv[2]) if len(sys.argv) > 2 else 4305


class SpaHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        requested = root / unquote(urlsplit(path).path).lstrip("/")
        if requested.is_file() and requested.resolve().is_relative_to(root):
            return str(requested)
        return str(root / "index.html")



ThreadingHTTPServer(("127.0.0.1", port), lambda *args, **kwargs: SpaHandler(*args, directory=str(root), **kwargs)).serve_forever()
