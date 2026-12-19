"""Serve the built game without an SPA fallback, so missing assets stay 404s."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class ReleaseHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        if len(args) > 1 and str(args[1]) not in ("200", "304"):
            super().log_message(format, *args)


ThreadingHTTPServer.request_queue_size = 64
ThreadingHTTPServer(("127.0.0.1", 4173), partial(ReleaseHandler, directory="dist")).serve_forever()
