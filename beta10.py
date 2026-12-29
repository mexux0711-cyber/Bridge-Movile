"""Offline workshop integration. Run from the checkout, with CHROME pointing to Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import os

from playwright.sync_api import sync_playwright

class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def check(browser, url):
    errors = []
    page = browser.new_page(viewport={'width':340,'height':696}, is_mobile=True,
                            has_touch=True, color_scheme='light', locale='es-ES')
    page.on('pageerror', lambda e: (print(str(e)[:180]), errors.append(str(e))))
    page.on('requestfailed',lambda r: print('Failed',r.url,r.failure) if r.url.startswith(url) and r.resource_type=='script' else None)
    page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    page.on('dialog',lambda d:d.accept() if d.type=='beforeunload' else d.dismiss())
    page.set_default_timeout(9500)
    page.goto(url)
    page.get_by_text('Nuevo proyecto', exact=True).first.wait_for(timeout=20000)
    page.wait_for_function("typeof openWorkshop==='function'")
    page.evaluate("openWorkshop('Crear')")
    click=lambda name:page.get_by_role('button',name=name,exact=True).first.click()
    fill=lambda name,value:page.get_by_role('textbox',name=name,exact=True).first.fill(value)
    text=lambda name:page.get_by_text(name,exact=True).first.wait_for()
    def capture(name):
        if folder:=os.getenv('BRIDGE_SCREENSHOTS'):
            page.screenshot(path=str(Path(folder)/(name+'.png')))
        assert page.locator('dialog main').evaluate('p=>p.scrollWidth<=p.clientWidth+1'),name
    def data():
        return page.evaluate("async()=>await pr.fileSystem.readJSON('BP/manifest.json')")
    def new(kind,title):
        click('Añadir control')
        click(kind)
        fill('Nombre visible',title)
        click('Aplicar al borrador')
    try:
        click('Inicio rápido')
        fill('Nombre del proyecto','Isla')
        click('Crear proyecto')
        click('Configuración del addon')
        page.evaluate("async()=>{window.pr=(await import('/assets/main-eeb31a7b.js')).A.instance.project}")
        original=data()
        assert original['format_version']==2
        new('Interruptor','Activar habilidades')
        new('Texto informativo','Opciones')
        click('Añadir control')
        click('Deslizador')
        fill('Nombre visible','Intensidad')
        page.get_by_label('Máximo',exact=True).fill('0')
        click('Aplicar al borrador')
        page.locator('footer:not(:empty)').wait_for()
        page.get_by_label('Máximo',exact=True).fill('10')
        click('Aplicar al borrador')
        new('Lista desplegable','Dificultad')
        new('Selección múltiple','Efectos')
        capture('settings-list')
        click('Deshacer')
        assert page.locator('.ps-line').count()==4
        click('Rehacer')
        # A touch gesture and the accessible controls must both reorder real rows.
        grip=page.locator('.ps-grip')
        a,b=(grip.nth(i).bounding_box() for i in (0,1))
        session=page.context.new_cdp_session(page)
        def touch(kind,box=None):
            points=[] if box is None else [{'id':1,'x':box['x']+16,'y':box['y']+box['height']/2}]
            session.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':points})
        touch('Start',a)
        touch('Move',b)
        touch('End')
        page.locator('.ps-open').first.get_by_text('Opciones',exact=True).wait_for()
        assert page.locator('.ps-open').first.inner_text().startswith('Opciones')
        click('Deshacer')
        click('Mover 2')
        click('Subir')
        assert page.locator('.ps-open').first.inner_text().startswith('Opciones')
        click('Traducciones del addon')
        page.get_by_label('Idioma del juego',exact=True).select_option('es_ES')
        fill('Activar habilidades','Permitir poderes')
        click('Aplicar al borrador')
        click('Vista previa')
        page.get_by_label('Idioma del juego',exact=True).select_option('es_ES')
        active=page.get_by_role('checkbox',name='Permitir poderes')
        active.uncheck()
        page.get_by_role('slider').fill('8')
        page.get_by_label('Dificultad',exact=True).select_option('high')
        page.locator('.ps-test summary').first.click()
        page.get_by_role('checkbox',name='Alto').first.check()
        capture('settings-preview')
        click('Restaurar valores iniciales')
        assert active.is_checked()
        assert page.get_by_role('slider').input_value()=='5'
        click('‹ Volver')
        assert data()==original
        click('Revisar migración')
        click('Ver cambios')
        text('Migrar y guardar')
        capture('settings-review')
        assert data()==original
        click('Migrar y guardar')
        text('Cambios guardados')
        current=data()
        assert len(current['settings'])==5
        assert current['format_version']==3
        assert current['header']['uuid']==original['header']['uuid']
        assert current['settings'][1]['name']=='isla:activar_habilidades'
        assert current['settings'][1]['default'] is True
        assert current['settings'][4]['defaults']==[]
        assert 'Permitir poderes' in page.evaluate("async()=>await (await pr.fileSystem.readFile('BP/texts/es_ES.lang')).text()")
        page.reload(timeout=25000)
        page.wait_for_function("typeof openWorkshop==='function'")
        page.evaluate("openWorkshop('Crear')")
        click('Configuración del addon')
        page.evaluate("async()=>{window.pr=(await import('/assets/main-eeb31a7b.js')).A.instance.project}")
        assert data()==current
        click('Vista previa')
        page.get_by_label('Idioma del juego',exact=True).select_option('es_ES')
        page.get_by_role('checkbox',name='Permitir poderes').wait_for()
        click('‹ Volver')
        click('Recursos')
        new('Interruptor','Sombras')
        page.get_by_text('Molang ·',exact=False).first.click()
        text("query.is_pack_setting_enabled('isla:sombras')")
        click('Revisar migración')
        click('Ver cambios')
        click('Migrar y guardar')
        text('Cambios guardados')
        click('Volver a editar')
        click('Comportamiento')
        page.get_by_text('Importar y restaurar',exact=True).click()
        click('Revertir migración')
        click('Revertir migración')
        text('Cambios guardados')
        assert data()==original
        assert page.evaluate("async()=> (await pr.fileSystem.readJSON('RP/manifest.json')).settings[0].name")=='isla:sombras'
        click('Volver a editar')
        page.get_by_text('Importar y restaurar',exact=True).click()
        raw=[{'type':'toggle','name':'isla:test','text':'Test','default':True,'custom':17}]
        page.locator('main input[type=file]').last.set_input_files({'name':'manifest.json','mimeType':'application/json','buffer':json.dumps({'settings':raw}).encode()})
        click('Añadir controles')
        page.locator('.ps-open').first.click()
        fill('Nombre visible','Prueba')
        click('Aplicar al borrador')
        page.emulate_media(color_scheme='dark')
        page.set_viewport_size({'width':320,'height':540})
        capture('settings-narrow')
        click('Revisar migración')
        click('Ver cambios')
        click('Migrar y guardar')
        text('Cambios guardados')
        assert data()['settings'][0]['custom']==17
        click('Deshacer este guardado')
        text('Deshacer')
        assert data()==original
        metrics=page.evaluate("""()=>{
          const rows=Array.from({length:50},(_,i)=>({type:'toggle',name:'x:item_'+i,text:'A',default:true}));
          const t=performance.now();
          for(let i=0;i<100;i++)if(PackRules.validate(rows).length)throw Error('validation');
          return {elapsedMs:performance.now()-t,jsHeap:performance.memory?.usedJSHeapSize};
        }""")
        print('50 controls x 100 checks, current browser JS heap:',metrics)
        assert not errors, errors
        print('Offline BP/RP settings, typed input, translations, preview, migration, import, reload and revert passed')
    except Exception:
        print('Browser errors:',errors)
        print(page.locator('dialog[open]').first.inner_text(timeout=1500)[-720:])
        capture('settings-failure')
        raise
    finally:
        page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=64
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory='app/assets')) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME',str(Path('chrome').resolve())))
        try:
            check(browser,'http://127.0.0.1:%d/' % server.server_port)
        finally:
            browser.close()
            server.shutdown()
