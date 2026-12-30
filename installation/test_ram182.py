"""Run the actual recovery reader against projects created by the prior APK.

Playwright simulates the WebView boundary. Use ram182.py for Android/SAF.
"""
from io import BytesIO
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlparse
from zipfile import ZipFile
import hashlib
import json
import mimetypes
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

SHIM = r"""
window.Archive={
 projects(value){ window.names=JSON.parse(value) },
 begin(name){ window.result={name,lines:[]}; return true },
 entry(name,size){ result.lines.push(name+'\t'+size);return true },
 write(chunk){ result.lines.push(chunk);return !window.cancelled },
 finish(){ result.complete=true;return true },
 failed(){ window.failed=true }
}
"""


def candidate(path):
    with ZipFile(path) as apk:
        labels = json.loads((ROOT/'v3/ram-settings-i18n.json').read_text('utf8'))
        strings = json.loads(apk.read('assets/assets/toolbar.json'))['strings']
        dex = apk.read('classes.dex')
        for key, translations in labels.items():
            assert key.encode('utf8') in dex
            assert set(translations) == set(strings)-{'es'}
            for lang,text in translations.items():
                assert strings[lang][key] == text, (key,lang)
        for marker in ['Superior Bridge · Memory','Superior Bridge · Backup','advertisedMem',
                       'bridgeFolder/projects','superior-library-backup/1','app/ime/bridgemobile/RescueArchive']:
            assert marker.encode('utf8') in dex, marker
        print('Packaged RAM labels, backup reader and native writer verified')


def check(browser, apk, java, html, legacy):
    def route(request):
        url = request.request.url
        if not url.startswith(SITE):
            return request.abort()
        name = unquote(urlparse(url).path).lstrip('/')
        if name == 'rescue.html':
            return request.fulfill(body=html, content_type='text/html;charset=utf-8')
        try:
            data = apk.read('assets/'+name)
        except KeyError:
            return request.fulfill(status=404)
        mime = {'js': 'application/javascript', 'wasm': 'application/wasm'}.get(
            name.split('.')[-1], mimetypes.guess_type(name)[0] or 'application/octet-stream')
        request.fulfill(body=data, content_type=mime)

    ctx = browser.new_context(is_mobile=True, has_touch=True, service_workers='block')
    try:
        p = ctx.new_page()
        p.route('**/*', route)
        p.add_init_script(ANDROID+SHIM)
        if legacy:
            p.add_init_script("Object.defineProperty(navigator.storage,'getDirectory',{value:undefined});")
        p.on('dialog', lambda d: d.accept() if d.type == 'beforeunload' else d.dismiss())
        p.on('pageerror', lambda error: print('Page error', str(error)[:240]))
        p.goto(SITE+'index.html')
        p.wait_for_function("()=>typeof CreationFiles==='object'", timeout=60000)
        p.evaluate("""async ()=>{
            const {A}=await import('/assets/main-eeb31a7b.js');
            const app=await A.getApp();
            await app.projectManager.projectReady.fired;
            await CreationFiles.quick(app,{name:'Recuperación',namespace:'check',author:'Tester',scripts:true});
            const project=app.project;
            await project.fileSystem.writeFile('BP/scripts/backup.js','// RAM test\\r\\n');
            await project.fileSystem.writeFile('RP/test.bin',new Uint8Array(100001).fill(77));
            localStorage.setItem('workshop.v3.'+project.name+'.'+(project.bpUuid||'local'),'[]');
            localStorage.setItem('unrelated','preserve');
        }""")
        p.goto(SITE+'rescue.html')
        p.wait_for_function("()=>window.names||window.failed")
        assert p.evaluate('names') == ['Recuperación'], p.evaluate('names')
        assert p.evaluate('typeof CreationFiles') == 'undefined'
        p.evaluate('async()=>{window.cancelled=true; await saveProject(0)}')
        assert p.evaluate('window.failed&&!result.complete')
        p.evaluate('async()=>{window.cancelled=window.failed=false; await saveProject(0)}')
        result = p.evaluate('window.result')
        assert result.get('complete') and result['name'] == 'Recuperación.brproject', result.keys()
        assert p.evaluate("localStorage.unrelated") == 'preserve'
        payload = ('\n'.join(result['lines'])+'\n').encode('utf8')
        output = run([*java, 'zip'], input=payload, capture_output=True, check=True).stdout
        with ZipFile(BytesIO(output)) as backup:
            assert backup.testzip() is None
            assert backup.read('BP/scripts/backup.js') == b'// RAM test\r\n'
            assert backup.read('RP/test.bin') == bytes([77])*100001
            assert 'config.json' in backup.namelist()
            assert not any(path.startswith('builds/') for path in backup.namelist())
            assert json.loads(backup.read('bridge-mobile-cards.json')) == dict(format='bridge-mobile/1',rows=[])
            print('IndexedDB' if legacy else 'OPFS', len(backup.namelist()), 'entries', len(output), 'bytes')
        ctx.close()
        ctx = browser.new_context(is_mobile=True, has_touch=True, service_workers='block')
        p = ctx.new_page()
        p.route('**/*', route)
        p.add_init_script(ANDROID)
        p.goto(SITE+'index.html')
        p.wait_for_function("()=>typeof CreationFiles==='object'", timeout=60000)
        p.evaluate("""async()=>{
            const {A}=await import('/assets/main-eeb31a7b.js');
            const app=await A.getApp();
            await app.projectManager.projectReady.fired;
            const input=document.createElement('input');input.type='file';input.id='backup-test';
            document.body.appendChild(input);
        }""")
        p.locator('#backup-test').set_input_files(dict(name='Recovered.brproject',
                mimeType='application/octet-stream',buffer=output))
        restored = p.evaluate("""async()=>{
            const {A,mobileOpenCopy}=await import('/assets/main-eeb31a7b.js');
            await mobileOpenCopy(document.querySelector('#backup-test').files[0]);
            const app=await A.getApp();
            const file=await app.project.fileSystem.readFile('RP/test.bin');
            const bytes=new Uint8Array(await file.arrayBuffer());
            return [bytes.length,bytes.every(byte=>byte===77)];
        }""")
        assert restored == [100001,True], restored
        print('Restored in a fresh profile')
    finally:
        ctx.close()


if __name__ == '__main__':
    with TemporaryDirectory() as directory:
        tmp = Path(directory)
        run(['javac','-encoding','UTF-8','-d',tmp, ROOT/'installation/RamCheck.java',
            *(ROOT/'app'/(name+'.java') for name in ('MemoryPolicy','RescuePage','RescueArchive'))], check=True)
        java = ['java','-cp',tmp,'app.ime.bridgemobile.RamCheck']
        html = run(java, capture_output=True, check=True).stdout
        print('RAM policy and ZIP constraints passed')
        if len(sys.argv) == 3 and sys.argv[1] == '--candidate':
            candidate(Path(sys.argv[2]))
        elif len(sys.argv) > 1:
            from transfer9 import SITE, ANDROID, CHROME, NEW, sync_playwright
            print('Fixture APK',hashlib.sha256(NEW.read_bytes()).hexdigest())
            with ZipFile(NEW) as apk, sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=str(CHROME))
                for legacy in [False, True]:
                    check(browser,apk,java,html,legacy)
                browser.close()
