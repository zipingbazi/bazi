"""静态服务：给 JS/CSS/HTML 加 gzip，降低隧道传输量。
用法: python serve.py [port]
"""
import gzip
import io
import mimetypes
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
COMPRESS_EXT = {'.html', '.js', '.css', '.json', '.md', '.txt'}


class GzipHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            index = os.path.join(path, 'index.html')
            if os.path.isfile(index):
                path = index
        if not os.path.isfile(path):
            return super().send_head()

        ext = os.path.splitext(path)[1].lower()
        ctype = mimetypes.guess_type(path)[0] or 'application/octet-stream'
        if ctype.startswith('text/') or ctype in ('application/javascript', 'application/json'):
            ctype += '; charset=utf-8'

        with open(path, 'rb') as fh:
            data = fh.read()

        use_gzip = ext in COMPRESS_EXT and 'gzip' in self.headers.get('Accept-Encoding', '')
        if use_gzip:
            data = gzip.compress(data, 6)

        self.send_response(200)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(data)))
        if use_gzip:
            self.send_header('Content-Encoding', 'gzip')
            self.send_header('Vary', 'Accept-Encoding')
        self.send_header('Cache-Control', 'no-cache')
        self.end_headers()
        return io.BytesIO(data)

    def log_message(self, fmt, *args):
        sys.stderr.write('%s - %s\n' % (self.address_string(), fmt % args))


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(('0.0.0.0', port), GzipHandler)
    print('serving %s on 0.0.0.0:%d' % (ROOT, port), flush=True)
    server.serve_forever()
