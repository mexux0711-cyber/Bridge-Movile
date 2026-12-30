"""Test Android startup scripts on an isolated local profile. No connected device needed."""
from base64 import b64decode
from io import BytesIO
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlparse
from zipfile import ZipFile
import json, mimetypes, sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from transfer9 import SITE, ANDROID, CHROME, NEW, sync_playwright

MODULE = 'assets/main-eeb31a7b.js'
RAW = '// Recovery fixture é\r\nexport const n = 15\r\n'


def packaged(apk):
    labels = json.loads((ROOT/'v3/recovery-settings-i18n.json').read_text(encoding='utf8'))
    toolbar = json.loads(apk.read('assets/assets/toolbar.json'))['strings']
    dex = apk.read('classes.dex')
    for key, row in labels.items():
        assert key.encode('utf8') in dex, key
        assert set(row) == set(toolbar)-{'es'}
        for language, message in row.items():
            assert toolbar[language][key] == message, (language, key)
    for marker in ['RENDERER_CRASH', 'WEBVIEW_INIT', 'Lapp/ime/bridgemobile/Recovery;',
                   'STARTUP_TIMEOUT', 'PREVIOUS_NATIVE_CRASH', 'WEBVIEW_FEATURES', 'import(location.origin+', '__sbBoot', 'bridge.startup', 'Superior Bridge ✓']:
        assert marker.encode('utf8') in dex, marker
    print('Recovery labels and DEX markers passed')


def check(tmp, asset):
    (tmp/'main.js').write_bytes(asset(MODULE))
    original = asset('assets/mobile.js')
    (tmp/'mobile.js').write_bytes(original)

    def unpack(raw):
        assert raw.startswith(b'globalThis.MobileLanguages=') and raw.strip().endswith(b';')
        return json.loads(raw.strip()[:-1].split(b'=', 1)[1])

    bundle = unpack(original)
    options = bundle['languages']
    ui_codes = {entry['ui'] for entry in options.values()}
    assert set(bundle['strings']) == ui_codes
    run(['javac', '-encoding', 'UTF-8', '-d', tmp, ROOT/'app/Recovery.java',
         ROOT/'android-recovery/RecoveryTest.java'], check=True)
    run(['java', '-cp', tmp, 'app.ime.bridgemobile.RecoveryTest', tmp, *sorted(ui_codes)], check=True)
    for code in sorted(ui_codes):
        selected = (tmp/f'mobile-{code}.js').read_bytes()
        assert unpack(selected) == dict(languages=options, strings={code: bundle['strings'][code]})
        assert len(selected) < len(original)
        print(f'Android {code} dictionary {len(original)} -> {len(selected)} bytes')

    def js(name):
        return (tmp/(name+'.js')).read_text(encoding='utf8')

    def route(request):
        url = request.request.url
        path = unquote(urlparse(url).path).lstrip('/') or 'index.html'
        if not url.startswith(SITE) or '..' in Path(path).parts:
            return request.abort()
        try:
            if path == MODULE and mode == 'broken':
                return request.fulfill(status=404)
            data = (tmp/'safe.js').read_bytes() if path == MODULE and mode == 'safe' else asset(path)
            if path == 'assets/mobile.js':
                data = (tmp/'mobile-es.js').read_bytes()
        except (KeyError, FileNotFoundError, IsADirectoryError):
            return request.fulfill(status=404)
        mime = {'js': 'application/javascript', 'wasm': 'application/wasm'}.get(
            path.split('.')[-1], mimetypes.guess_type(path)[0] or 'application/octet-stream')
        request.fulfill(body=data, content_type=mime)

    with sync_playwright() as pw:
        ctx = pw.chromium.launch_persistent_context(
            user_data_dir=tmp/'profile', executable_path=str(CHROME), is_mobile=True, has_touch=True,
            viewport={'width': 360, 'height': 720}, locale='es-ES', service_workers='block')
        try:
            p = ctx.pages[0]
            p.add_init_script(ANDROID)
            p.route('**/*', route)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.on('dialog', lambda d: d.accept() if d.type == 'beforeunload' else d.dismiss())

            def load(code=1):
                print('Loading',mode,flush=True)
                p.goto(SITE+'index.html',timeout=90000)
                try:
                    p.wait_for_function('()=>('+js('probe')+')==='+str(code), timeout=60000)
                except Exception:
                    print('Probe',p.evaluate(js('probe')),errors, flush=True)
                    raise
                print('Startup probe',mode,code,flush=True)

            mode = 'normal'
            load()
            assert not p.evaluate(js('projects'))
            p.evaluate("""async data=>{
             const app=__sbBoot.app;
             await CreationFiles.quick(app,{name:'Recuperación',namespace:'check',author:'Tester',scripts:true});
             await app.project.fileSystem.writeFile('BP/scripts/recovery.js',data);
             localStorage.setItem('android-test','keep');
            }""",RAW)
            assert p.evaluate(js('projects')) == ['Recuperación']
            mode = 'safe'
            load()
            assert p.evaluate('__sbBoot.app.isNoProjectSelected')
            assert p.evaluate(js('projects')) == ['Recuperación']
            assert p.evaluate(js('backup'))
            p.wait_for_function('()=>window.transfer?.complete===true')
            archive = p.evaluate('window.transfer')
            data = b''.join(map(b64decode,archive['parts']))
            assert archive['size'] == len(data)
            assert archive['name'] == 'Recuperación.brproject'
            with ZipFile(BytesIO(data)) as backup:
                assert backup.testzip() is None
                assert backup.read('BP/scripts/recovery.js') == RAW.encode('utf8')
            assert p.evaluate('__sbBoot.app.isNoProjectSelected')
            for _ in range(2):
                p.evaluate(js('reduce'))
            assert p.locator('#sb-low').count() == 1
            p.evaluate(js('restore'))
            assert not p.locator('#sb-low').count()
            p.evaluate(js('trim'))
            mode = 'normal'
            load()
            assert p.evaluate('__sbBoot.app.project.name') == 'Recuperación'
            assert p.evaluate("localStorage.getItem('android-test')") == 'keep'
            assert not errors, errors
            mode = 'broken'
            load(-1)
            print('Normal startup, safe mode, backup without activation, normal restore, reduced effects, missing module passed')
        finally:
            ctx.close()


if __name__ == '__main__':
    with TemporaryDirectory() as name:
        if NEW.is_file():
            with ZipFile(NEW) as apk:
                packaged(apk)
                check(Path(name), lambda path: apk.read('assets/'+path))
        else:
            check(Path(name), lambda path: (NEW/path).read_bytes())
