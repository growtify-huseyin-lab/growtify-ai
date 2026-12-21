# Kullanım: python3 raw-receive.py <çıktı klasörü>
# Yalnız bu bilgisayardan (127.0.0.1) erişilir; CRM sekmesinden arayüz metni kataloglarını alır.
import http.server,re,sys,time,os
OUT=sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def _h(s,c=200):
        s.send_response(c)
        s.send_header("Access-Control-Allow-Origin","https://admin.growtify.app")
        s.send_header("Access-Control-Allow-Headers","content-type")
        s.send_header("Access-Control-Allow-Private-Network","true")
        s.end_headers()
    def do_OPTIONS(s): s._h()
    def do_POST(s):
        n=int(s.headers.get("content-length",0))
        if n>60_000_000 or s.headers.get("Origin")!="https://admin.growtify.app": return s._h(403)
        b=s.rfile.read(n); nm=re.sub(r"[^a-z0-9-]","",s.path[1:])[:40]
        open(os.path.join(OUT,f"{nm}-{time.time_ns()}.json"),"wb").write(b); s._h(); s.wfile.write(b"ok")
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(("127.0.0.1",8799),H).serve_forever()
