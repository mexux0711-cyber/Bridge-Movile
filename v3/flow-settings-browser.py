"""Exercise workshop settings in the actual editor. Offline, simulated Android picker."""
import io
import json
import os
import threading
import zipfile
from base64 import b64decode
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class Assets(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def copyfile(self, source, output):
        try:
            super().copyfile(source, output)
        except (ConnectionResetError, BrokenPipeError):
            pass  # Chromium cancelled an outstanding worker request on reload.


URL = 'http://127.0.0.1:8320/'
SETTINGS = [
    {'type': 'toggle', 'name': 'isla:abilities', 'text': 'Activar habilidades', 'default': True},
    {'type': 'slider', 'name': 'isla:cost', 'text': 'Coste', 'min': 0, 'max': 4, 'step': 0.5, 'default': 2.5},
    {'type': 'dropdown', 'name': 'isla:mode', 'text': 'Modo', 'default': 'one', 'options': [
        {'name': 'one', 'text': 'Uno'}, {'name': 'two', 'text': 'Dos'}]},
    {'type': 'multiselect', 'name': 'isla:fx', 'text': 'Efectos', 'defaults': ['light'], 'options': [
        {'name': 'light', 'text': 'Luz'}, {'name': 'sound', 'text': 'Sonido'}]},
]


def run(browser):
    errors = []

    def launch(mode):
        p = browser.new_page(viewport={'width': 320, 'height': 660}, is_mobile=True,
                             has_touch=True, locale='es-ES', color_scheme=mode)
        p.set_default_timeout(14000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('dialog', lambda d: d.accept() if d.type == 'beforeunload' else d.dismiss())
        p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(URL) else r.abort())
        p.add_init_script("""window.AndroidExport={
            theme(dark){window.nativeDark=dark},
            begin(name){window.out=[];window.finished=null;window.outName=name;return true},
            write(s){out.push(s);return true},finish(){window.finished=outName},cancel(){}
        }""")
        p.goto(URL)
        p.get_by_text('Nuevo proyecto', exact=True).first.wait_for()
        assert not errors, errors
        p.wait_for_function("typeof openWorkshop==='function'")
        p.evaluate("openWorkshop('Crear')")
        p.get_by_text('Tu primer add-on', exact=True).wait_for()
        assert p.evaluate('nativeDark') == (mode == 'dark')
        return p

    def tap(name):
        page.get_by_role('button', name=name, exact=True).first.click()

    def option(selector, name):
        page.locator(selector).filter(has_text=name).first.click()

    def visible(name):
        page.get_by_text(name, exact=True).first.wait_for()

    def view(name):
        assert page.locator('dialog main').evaluate('m=>m.scrollWidth<=m.clientWidth+1')
        assert page.locator('.flow-panel-content,.flow-scroller').evaluate_all(
            'els=>els.every(m=>m.scrollWidth<=m.clientWidth+1)')
        if os.getenv('BRIDGE_FLOW_SCREENSHOTS'):
            page.screenshot(path=str(Path(os.environ['BRIDGE_FLOW_SCREENSHOTS']) / (name + '.png')))

    def archive(ext):
        page.wait_for_function('ext=>window.finished?.endsWith(ext)', arg=ext, timeout=30000)
        return b''.join(b64decode(i) for i in page.evaluate('out'))

    page = launch('dark')
    try:
        page.evaluate("""async settings=>{
            const app=(await import('/assets/main-eeb31a7b.js')).A.instance;
            await CreationFiles.quick(app,{name:'Isla',namespace:'isla',author:'Tester',scripts:true});
            const pr=app.project, fs=pr.fileSystem;
            const manifest=PackSettings.migrate(await fs.readJSON('BP/manifest.json'),'Tester');
            manifest.settings=settings;
            await fs.writeFile('BP/manifest.json',JSON.stringify(manifest,null,2));
            await openWorkshop('Nodos');
        }""", SETTINGS)
        page.evaluate("openWorkshop('Nodos')")
        option('.flow-template', 'Habilidad con interruptor')
        page.locator('.fc-node').nth(2).wait_for()
        option('.fc-edit', 'Comprobar configuración')
        page.locator('.flow-setting select').first.wait_for()
        assert page.locator('.flow-setting select').first.input_value() == 'isla:abilities'
        assert page.locator('.flow-setting select').first.locator('option').count() == 4
        view('setting-condition')
        tap('Listo')
        tap('Guiado')
        tap('+ Insertar condición o acción')
        option('.flow-option', 'Comprobar configuración')
        page.locator('.flow-setting select').first.select_option('isla:cost')
        page.locator('.flow-setting input[type=number]').fill('2.5')
        tap('Listo')
        for setting in ['isla:mode', 'isla:fx']:
            tap('+ Insertar condición o acción')
            option('.flow-option', 'Comprobar configuración')
            page.locator('.flow-setting select').first.select_option(setting)
            tap('Listo')
        view('setting-guide')
        tap('Probar')
        visible('1 acción · 0 s de espera')
        view('setting-preview')
        field = page.locator('.fpSettings')
        field.get_by_text('Activar habilidades', exact=True).click()
        visible('0 acciones · 0 s de espera')
        field.get_by_text('Activar habilidades', exact=True).click()
        visible('1 acción · 0 s de espera')
        field.locator('select').select_option('two')
        visible('0 acciones · 0 s de espera')
        field.locator('select').select_option('one')
        field.get_by_text('Luz', exact=True).click()
        visible('0 acciones · 0 s de espera')
        field.get_by_text('Luz', exact=True).click()
        visible('1 acción · 0 s de espera')
        field.locator('input[type=range]').press('ArrowLeft')
        visible('0 acciones · 0 s de espera')
        tap('Volver al editor')
        page.reload()
        page.wait_for_function("typeof openWorkshop==='function'")
        page.evaluate("openWorkshop('Nodos')")
        option('.flow-draft .flow-template', 'Habilidad con interruptor')
        tap('Revisar cambios')
        tap('Probar recorrido')
        visible('1 acción · 0 s de espera')
        tap('Volver al editor')
        tap('Añadir al proyecto')
        page.get_by_text('GUARDADO EN', exact=False).first.wait_for()
        tap('Exportar .mcaddon')
        pack = zipfile.ZipFile(io.BytesIO(archive('.mcaddon')))
        script = pack.read(next(k for k in pack.namelist() if k.endswith('taller_habilidad_con_interruptor.js')))
        assert script.count(b'world.getPackSettings()') == 1 and b'runInterval' not in script
        assert all(s['name'].encode() in script for s in SETTINGS)
        assert any(json.loads(pack.read(k)).get('settings') == SETTINGS for k in pack.namelist() if k.endswith('manifest.json'))
        tap('Proyectos')
        tap('Guardar copia .brproject')
        backup = archive('.brproject')
        page.close()
        page = launch('light')
        with page.expect_file_chooser() as chooser:
            tap('Abrir copia .brproject')
        chooser.value.set_files({'name': 'Isla.brproject', 'mimeType': 'application/octet-stream', 'buffer': backup})
        visible('Mis creaciones')
        tap('Editor de nodos')
        option('.flow-template', 'Habilidad con interruptor')
        page.locator('.fc-node').nth(5).wait_for()
        tap('Probar')
        visible('1 acción · 0 s de espera')
        view('setting-restored')
        tap('Volver al editor')
        tap('Guiado')
        trigger = page.locator('.flow-section select').first
        trigger.select_option('packSettingChange')
        page.locator('.flow-setting select').first.select_option('isla:mode')
        tap('Listo')
        tap('Revisar cambios')
        page.locator('dialog footer').filter(has_text='API beta').wait_for()
        trigger.select_option('use')
        tap('+ Insertar condición o acción')
        option('.flow-option', 'Obtener configuración')
        page.locator('.flow-setting select').first.select_option('isla:cost')
        tap('Listo')
        tap('Probar')
        visible('2 acciones · 0 s de espera')
        visible('ajuste vale 2.5.')
        tap('Volver al editor')
        tap('Volver')
        await_name = 'Habilidad con interruptor'
        page.evaluate("""async()=>{
            const app=(await import('/assets/main-eeb31a7b.js')).A.instance;
            const pr=app.project, fs=pr.fileSystem, path='BP/manifest.json';
            const manifest=await fs.readJSON(path);
            manifest.settings[0].name='isla:renamed';
            await fs.writeFile(path,JSON.stringify(manifest));
        }""")
        option('.flow-draft .flow-template', await_name)
        tap('Revisar cambios')
        page.locator('dialog footer').filter(has_text='isla:abilities').wait_for()
        tap('Editar paso')
        page.locator('.flow-setting select').first.select_option('isla:renamed')
        tap('Listo')
        tap('Revisar cambios')
        tap('Guardar cambios')
        page.get_by_text('GUARDADO EN', exact=False).first.wait_for()
        assert page.evaluate("""async()=>{
            const app=(await import('/assets/main-eeb31a7b.js')).A.instance;
            const pr=app.project;
            const script=await pr.fileSystem.readFile('BP/scripts/taller_habilidad_con_interruptor.js');
            const text=await script.text();
            return text.includes('isla:renamed')&&!text.includes('isla:abilities')&&
              !text.includes('packSettingChange')&&text.includes('setDynamicProperty');
        }""")
        assert not errors, errors
        print('Settings passed in both views, simulator, draft reload, .mcaddon and .brproject transfer at 320 px.')
    except Exception:
        print(errors)
        if not page.is_closed():
            print(page.locator('dialog[open]').all_text_contents()[0][-1200:] if page.locator('dialog[open]').count() else '')
        raise


if __name__ == '__main__':
    ThreadingHTTPServer.request_queue_size = 64
    assets = Path(__file__).resolve().parents[1] / 'app' / 'assets'
    with ThreadingHTTPServer(('127.0.0.1', 8320), partial(Assets, directory=str(assets))) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv('CHROME', str(Path('chrome').resolve())))
                try:
                    run(browser)
                finally:
                    browser.close()
        finally:
            server.shutdown()
