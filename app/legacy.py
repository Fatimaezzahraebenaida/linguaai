"""Passerelle entre FastAPI et le serveur LinguaAI d'origine (server.py).

Les routes /api/* sont exécutées par le gestionnaire existant, sans le réécrire.
"""

from email.message import Message
from io import BytesIO

from fastapi import Response

from server import LinguaRequestHandler


class _Bridge(LinguaRequestHandler):
    """Exécute une requête en mémoire au lieu de la lire sur une socket."""

    def __init__(self, path: str, headers: dict[str, str], body: bytes):
        self.path = path
        self.headers = Message()
        for name, value in headers.items():
            self.headers[name] = value
        self.rfile = BytesIO(body)
        self.wfile = BytesIO()
        self.status = 500
        self.response_headers: dict[str, str] = {}

    def send_response(self, code, message=None):
        self.status = int(code)

    def send_header(self, keyword, value):
        self.response_headers[keyword] = value

    def end_headers(self):
        """Les en-têtes sont renvoyés par FastAPI."""


def handle(method: str, path: str, headers: dict[str, str], body: bytes) -> Response:
    headers = {k: v for k, v in headers.items() if k.lower() != "content-length"}
    headers["Content-Length"] = str(len(body))
    bridge = _Bridge(path, headers, body)
    if method == "POST":
        bridge.do_POST()
    else:
        bridge.do_GET()
    bridge.response_headers.pop("Content-Length", None)
    return Response(
        bridge.wfile.getvalue(),
        status_code=bridge.status,
        headers=bridge.response_headers,
    )
