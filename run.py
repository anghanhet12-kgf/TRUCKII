import http.server, os, webbrowser
from functools import partial

folder = os.path.dirname(os.path.abspath(__file__))
handler = partial(http.server.SimpleHTTPRequestHandler, directory=folder)
server = http.server.ThreadingHTTPServer(("127.0.0.1", 8123), handler)
webbrowser.open("http://127.0.0.1:8123/")
server.serve_forever()