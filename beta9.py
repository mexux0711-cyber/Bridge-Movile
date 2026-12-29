"""Run from this workspace with python3 beta9.py [path to app/assets] [--manifest]"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
import os, sys, json

repository = Path(__file__).resolve().parent
assets = Path(sys.argv[1]).resolve() if len(sys.argv)>1 and not sys.argv[1].startswith("--") else repository/'app/assets'
chrome = Path(os.environ.get('CHROME',repository/'chrome')).resolve()
class TestServer(ThreadingHTTPServer):
    # Chromium may connect to dozens of deferred workshop scripts at startup.
    request_queue_size = 64

class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if self.path == '/assets/main-eeb31a7b.js':
            body = (assets/self.path[1:]).read_bytes() + b'\nwindow.__tree = {De,pe,op,d,Ti,pi,Et};\n'
            self.send_response(200)
            self.send_header("Content-Type","text/javascript")
            self.send_header("Content-Length",str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

with TestServer(("127.0.0.1",0), partial(Local,directory=str(assets))) as server,sync_playwright() as pw:
    url = f"http://127.0.0.1:{server.server_port}/"
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=str(chrome),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':730},is_mobile=True,has_touch=True,locale='es-CU')
    p.set_default_timeout(16000)
    errors = []
    p.on('pageerror',lambda e: errors.append(str(e)[:260]))
    p.on('requestfailed', lambda r: errors.append(r.url + ' ' + str(r.failure))
         if r.url.startswith(url) and r.resource_type=='script' else None)
    p.on('dialog',lambda d: d.accept() if d.type=="beforeunload" else d.dismiss())
    p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    p.goto(url)
    p.get_by_text("Nuevo proyecto",exact=True).first.click()
    p.locator("input[type=text]").first.fill("TreeCheck")
    p.get_by_role("button",name="Crear",exact=True).last.click()
    p.get_by_text('manifest.json',exact=True).first.wait_for()
    p.wait_for_function("Object.keys(__tree.De.lib).length>100")
    result = p.evaluate((repository/'beta9-tree.js').read_text())
    if '--manifest' in sys.argv:
        manifests = p.evaluate((repository/'changes/manifest-tree.js').read_text(encoding='utf-8'))
        result['manifestTabs'] = manifests['tabs']
        result['failures'].extend(manifests['failures'])
    result["failures"].extend(errors)
    print(json.dumps(result, ensure_ascii=False,indent=2))
    b.close()
    server.shutdown()

if result["failures"]: sys.exit(1)
