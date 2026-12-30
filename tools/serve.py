# A local server that keeps up with the game's 1,800 scripts (2026-12-28). `python -m http.server` only lets five connections
# wait, so a browser opening the page is refused some of them and the game says part of it didn't load.
#   python tools/serve.py [port=8765]
import http.server, os, sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'          # one connection carries many files
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
S(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8765))), H).serve_forever()
