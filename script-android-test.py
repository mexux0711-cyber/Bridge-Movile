"""Exercise the Android channel and the real editor in offline Chromium.

Run after preparing assets. Set CHROME to a Chromium executable or use the
Playwright default. An optional argument selects a packaged APK. The web message
peer is simulated; this test does not invoke DocumentsUI or grant permissions.
"""
from base64 import b64encode
from contextlib import nullcontext
import json
import os
from pathlib import Path, PurePosixPath
import re
import sys
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
ORIGIN = 'https://appassets.androidplatform.net'
PAGE = ORIGIN + '/index.html'


def editor_channel():
    android = '{http://schemas.android.com/apk/res/android}'
    manifest = ElementTree.parse(ROOT / 'app/AndroidManifest.xml')
    main = next(a for a in manifest.findall('.//activity') if a.get(android + 'name') == '.Main')
    assert main.get(android + 'launchMode') == 'singleTop'
    view = next(f for f in main.findall('intent-filter')
                if any(a.get(android + 'name') == 'android.intent.action.VIEW' for a in f.findall('action')))
    data = view.findall('data')
    assert {d.get(android + 'scheme') for d in data if d.get(android + 'scheme')} == {'content'}
    types = {d.get(android + 'mimeType') for d in data if d.get(android + 'mimeType')}
    assert {'application/javascript', 'text/javascript', 'application/typescript', 'text/typescript'} <= types
    assert any('mcfunction' in t for t in types) and not any('*' in t for t in types)

    # Exercise the actual JS literals sent by Main, without maintaining a second
    # copy of either side of the browser receiver.
    source = (ROOT / 'app/ScriptDocuments.java').read_text(encoding='utf-8')
    body = source.split('private static final String CHANNEL=', 1)[1].split('void attach(', 1)[0]
    literals = re.findall(r'"(?:[^"\\]|\\.)*"', body.replace('"+PAGE+"', PAGE))
    return ''.join(json.loads(part) for part in literals)


def check(browser, assets):
    channel = editor_channel()
    page = browser.new_page(locale='es-ES', is_mobile=True, has_touch=True,
                            viewport={'width': 360, 'height': 740}, service_workers='block')
    page.set_default_timeout(30000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda dialog: dialog.accept() if dialog.type == 'beforeunload' else dialog.dismiss())

    def serve(route):
        url = route.request.url
        if not url.startswith(ORIGIN + '/'):
            route.abort()
            return
        name = unquote(urlsplit(url).path[1:])
        if '..' in PurePosixPath(name).parts or '\\' in name or ':' in name or name.startswith('/'):
            route.abort()
            return
        mime = {'.js': 'application/javascript', '.json': 'application/json',
                '.css': 'text/css', '.html': 'text/html', '.wasm': 'application/wasm',
                '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'}
        kind = mime.get(PurePosixPath(name).suffix, 'application/octet-stream')
        try:
            if assets is None:
                path = ROOT / 'app/assets' / name
                if not path.is_file():
                    raise FileNotFoundError(name)
                route.fulfill(path=path, content_type=kind)
                return
            raw = assets.read('assets/' + name)
        except (KeyError, OSError):
            route.fulfill(status=404, body='Missing')
            return
        route.fulfill(body=raw, content_type=kind)

    def send(parts):
        # Java sends only one packet at a time and waits for the matching ACK.
        page.evaluate("""async parts => {
          for (const item of parts) {
            const index = feed.length;
            native.postMessage(item);
            const end = performance.now() + 5000;
            while(feed.length === index && performance.now() < end)
              await new Promise(r => setTimeout(r, 5));
            const expected = ['end','cancel','error'].includes(item) ? 'received' : 'next';
            if(feed[index] !== expected) throw Error('Missing ACK: ' + expected);
          }
        }""", parts)

    page.context.route('**/*', serve)
    page.add_init_script('window.AndroidExport={}')
    page.goto(PAGE, timeout=60000)
    page.wait_for_function('!!window.ScriptImport && !!window.openWorkshop')
    page.evaluate("""() => {
      window.queue = new MessageChannel();
      window.native = queue.port1;
      window.feed = [];
      native.onmessage = event => feed.push(event.data);
      window.receiver = window.ScriptImport;
      delete window.ScriptImport;
      const frame = document.createElement('iframe');
      frame.id = 'channel-check';
      document.body.append(frame);
    }""")
    child = page.locator('#channel-check').element_handle().content_frame()
    assert child.evaluate(channel) is False
    page.locator('#channel-check').evaluate('frame=>frame.remove()')
    assert page.evaluate(channel) is True
    page.evaluate("window.postMessage('BRIDGE_TOKEN',location.origin,[queue.port2])")
    page.wait_for_function("typeof AndroidExport.pickScriptFolder==='function'")
    assert page.evaluate("feed.length") == 0
    page.evaluate('window.ScriptImport = receiver')
    page.wait_for_function("feed.includes('ready')")
    page.evaluate("native.postMessage('check')")
    page.wait_for_function("feed.includes('view')")
    js = 'import "@minecraft/server";window.scriptWasExecuted=true;'
    send(['view', ':external.js', '+' + b64encode(js.encode()).decode(), 'end'])
    panel = page.locator('dialog[aria-labelledby=script-title][open]')
    panel.wait_for()
    panel.get_by_role('button', name='Abrir sin importar').wait_for()
    page.evaluate("native.postMessage('check')")
    page.wait_for_function("feed.includes('busy')")
    panel.get_by_role('button', name='Cancelar').click()
    assert not page.evaluate('!!window.scriptWasExecuted')

    page.evaluate("""async () => {
      const {A} = await import('/assets/main-eeb31a7b.js');
      window.editor = await A.getApp();
      await editor.projectManager.projectReady.fired;
      await CreationFiles.quick(editor,{name:'Android',namespace:'qa',author:'Test',scripts:true});
      await openWorkshop('Proyectos');
    }""")
    pick = page.get_by_role('button', name='Importar carpeta', exact=True).first
    pick.click()
    page.wait_for_function("feed.includes('pick')")
    send(['folder', 'cancel'])
    assert not panel.count()
    pick.click()
    page.wait_for_function("feed.filter(k=>k==='pick').length===2")
    text = js + '\n/*' + ('niño 🙂 ' * 7000) + '*/\n'
    encoded = b64encode(text.encode()).decode()
    chunks = ['+' + encoded[i:i + 61440] for i in range(0, len(encoded), 61440)]
    assert len(chunks) > 1
    send(['folder', ':scripts/sub/main.js', *chunks, 'end'])
    path = 'BP/scripts/sub/main.js'
    panel.get_by_text(path, exact=True).first.wait_for()
    assert not page.evaluate('path=>editor.project.fileSystem.fileExists(path)', path)
    panel.get_by_role('button', name='Importar archivos').click()
    panel.get_by_text('Operación completada', exact=True).last.wait_for()
    actual = page.evaluate('async path=>(await editor.project.fileSystem.readFile(path)).text()', path)
    assert actual == text
    assert not page.evaluate('!!window.scriptWasExecuted')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    archive = ZipFile(sys.argv[1]) if len(sys.argv) > 1 else nullcontext()
    with archive as apk, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None)
        try:
            check(browser, apk)
        finally:
            browser.close()
    print('Android channel simulation passed: receiver startup, iframe isolation, external preview, '
          'busy state, cancellation, picker gesture, chunks and inert import in the real editor.')
