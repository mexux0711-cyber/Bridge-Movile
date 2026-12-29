"""Exercise the offline pack template library in an isolated mobile Chromium profile."""
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

assets = Path(__file__).resolve().parents[1] / 'app/assets'


class Server(ThreadingHTTPServer):
    request_queue_size = 64


class LocalAssets(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass  # Closing a profile can cancel an unfinished worker request.


def exercise(browser, url, theme, width):
    page = browser.new_page(viewport={'width': width, 'height': 700}, is_mobile=True,
                            has_touch=True, locale='es-ES', color_scheme=theme)
    page.set_default_timeout(9000)
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
    page.on('dialog', lambda d: d.accept() if d.type == 'beforeunload' else d.dismiss())
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda req: print(req.url, req.failure)
            if req.url.startswith(url) and req.failure != 'net::ERR_ABORTED' else None)
    page.add_init_script('window.AndroidExport={theme(dark){window.nativeDark=dark}}')
    main = page.locator('dialog main')

    def tap(label):
        main.get_by_role('button', name=label, exact=True).click()

    def back():
        main.locator('.crumb').first.click()

    def fits():
        assert main.evaluate('m=>m.scrollWidth<=m.clientWidth+1'), main.inner_text()

    def pick(name):
        main.locator('.tpl-row').filter(has_text=name).first.click()

    def open_workshop():
        page.evaluate("window.openWorkshop('Crear')")
        main.get_by_role('button', name='Plantillas', exact=True).wait_for()
        assert page.evaluate('nativeDark') == (theme == 'dark')

    def private():
        return page.evaluate('MobileTemplateStore.readLocal().rows.map(r=>r.t)')

    try:
        page.goto(url)
        page.get_by_text('Nuevo proyecto', exact=True).first.wait_for(timeout=30000)
        open_workshop()
        tap('Inicio rápido')
        main.get_by_label('Nombre del proyecto', exact=True).fill('Aster')
        tap('Crear proyecto')
        tap('Plantillas')
        assert main.locator('.tpl-row').count() == 14
        tap('Configuración del addon')
        assert main.locator('.tpl-row').count() == 9
        fits()
        pick('Habilidades especiales')
        main.locator('summary').filter(has_text='Activar habilidades').click()
        main.get_by_label('Activado al empezar').uncheck()
        fits()
        tap('Usar plantilla')
        main.locator('.ps-line').filter(has_text='aster:abilities').wait_for()
        tap('Plantillas')
        pick('Habilidades especiales')
        tap('Usar plantilla')
        assert main.locator('.ps-line').count() == 2
        assert 'aster:abilities_2' in main.locator('.ps-line').last.inner_text()
        tap('Deshacer')
        tap('Guardar como plantilla')
        main.get_by_label('Nombre de la plantilla', exact=True).fill('Prueba portátil')
        tap('Guardar plantilla')
        assert main.locator('.ps-line').count() == 1
        (saved,) = private()
        assert saved['options']['settings'][0]['default'] is False
        assert saved['options']['pack'] == 'BP'
        tap('Recursos')
        tap('Plantillas')
        tap('Mis plantillas')
        pick('Prueba portátil')
        tap('Usar plantilla')
        assert main.locator('.ps-line').count() == 1
        tap('Plantillas')
        pick('Efectos visuales')
        main.locator('summary').filter(has_text='Efectos visibles').click()
        main.get_by_label('trails', exact=True).fill('Rastros')
        assert main.get_by_label('Rastros', exact=True).is_checked()
        tap('Usar plantilla')
        tap('Vista previa')
        fits()
        main.locator('.ps-preview summary').click()
        main.get_by_label('Humo', exact=True).check()
        tap('Restaurar valores iniciales')
        assert not main.get_by_label('Humo', exact=True).is_checked()
        back()
        tap('Plantillas')
        tap('Mis plantillas')
        pick('Prueba portátil')
        tap('Compartir plantilla')
        main.get_by_label('Autor o alias', exact=True).fill('Example')
        main.get_by_label('Licencia', exact=True).fill('CC0')
        tap('Revisar contenido')
        data = json.loads(main.locator('pre').first.text_content())
        assert 'aster:' not in json.dumps(data)
        assert data['options']['pack'] == 'BP'
        assert data['credits'] and data['kind'] == 'settings'
        fits()
        page.reload()
        page.wait_for_function('()=>!!window.MobileTemplateStore')
        assert private() == [saved]
        assert not errors, errors
        print('Template library, settings editor, preview, sharing and reload passed', theme, width)
    except Exception:
        print(main.all_inner_texts(), page.locator('dialog footer').all_inner_texts(), errors)
        raise
    finally:
        page.context.close()


if __name__ == '__main__':
    with Server(('127.0.0.1', 0), partial(LocalAssets, directory=assets)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROME', os.path.abspath('chrome')))
        try:
            for theme, width in [('dark', 340), ('light', 390)]:
                exercise(browser, f'http://127.0.0.1:{server.server_port}/', theme, width)
        finally:
            browser.close()
            server.shutdown()
