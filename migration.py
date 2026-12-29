"""Upgrade test using the five APK asset sets and one persistent Chromium profile."""
import os
import zipfile
from playwright.sync_api import expect, sync_playwright

SITE = 'https://appassets.androidplatform.net/'
MIME = {'wasm':'application/wasm', 'js':'application/javascript', 'html':'text/html',
        'css':'text/css', 'woff2':'font/woff2', 'svg':'image/svg+xml', 'json':'application/json'}
CHECK = """async () => {
  const a = (await import('/assets/main-eeb31a7b.js')).A.instance;
  const project = a.project;
  const read = async path => (await project.fileSystem.readFile(path)).text();
  return {
    name:project.name, target:project.config.get().targetVersion,
    stable:(await a.dataLoader.readJSON('data/packages/minecraftBedrock/formatVersions.json')).currentStable,
    bp:await read('BP/manifest.json'), rp:await read('RP/manifest.json'),
    item:await read('BP/items/amuleto.json'), main:await read('BP/scripts/main.js'),
    script:await read('BP/scripts/taller_saludo.js'), cards:CreationFiles.records(project)
  };
}"""

with sync_playwright() as pw, zipfile.ZipFile('BridgeMobile-beta4.apk') as old, \
        zipfile.ZipFile('BridgeMobile-beta5.apk') as middle, \
        zipfile.ZipFile('BridgeMobile-beta6.apk') as new, \
        zipfile.ZipFile('BridgeMobile-beta7.apk') as latest, \
        zipfile.ZipFile('BridgeMobile-beta8.apk') as localized:
    browser = pw.chromium.launch(executable_path=os.path.abspath('chrome'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390, 'height':808}, is_mobile=True,
                            has_touch=True, locale='es-ES')
    page.set_default_timeout(17000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda d: d.accept() if d.type == 'beforeunload' else d.dismiss())
    apk = old

    def route(request):
        url = request.request.url
        if not url.startswith(SITE):
            return request.abort()
        path = 'assets/' + (url[len(SITE):].split('?')[0] or 'index.html')
        if path not in apk.namelist():
            return request.fulfill(status=404)
        return request.fulfill(body=apk.read(path),
                               content_type=MIME.get(path.split('.')[-1], 'application/octet-stream'))

    def tap(label):
        page.get_by_role('button', name=label, exact=True).click()

    def save(edit=False):
        tap('Revisar cambios')
        tap('Guardar cambios' if edit else 'Añadir al proyecto')
        page.get_by_text('GUARDADO EN', exact=False).first.wait_for()

    def reopen():
        page.reload()
        page.wait_for_function("typeof window.openWorkshop === 'function'")
        page.evaluate("window.openWorkshop('Crear')")
        page.get_by_text('Mis creaciones', exact=True).wait_for()
        return page.evaluate(CHECK)

    page.route('**/*', route)
    page.goto(SITE+'index.html')
    page.get_by_text('Nuevo proyecto', exact=True).first.wait_for()
    page.evaluate("window.openWorkshop('Crear')")
    tap('Inicio rápido')
    page.get_by_label('Nombre del proyecto').fill('Anterior')
    tap('Crear proyecto')
    page.locator('.option').filter(has_text='Objeto').click()
    page.get_by_label('Nombre en el juego').fill('Amuleto')
    save()
    tap('Crear otra cosa')
    page.locator('.option').filter(has_text='Evento').click()
    page.get_by_label('Nombre del evento').fill('Saludo')
    page.get_by_label('Texto para el jugador').fill('Hola desde la beta 4')
    save()
    before = page.evaluate(CHECK)
    assert before['name']=='Anterior' and before['target']==before['stable']=='1.26.70'
    assert before['main'].count('import "./taller_saludo.js";')==1
    assert 'Hola desde la beta 4' in before['script']
    assert len(before['cards'])==2 and all('flow' not in r['options'] for r in before['cards'])

    # Only the APK changes. The origin, project files and local storage stay the same.
    apk = middle
    assert reopen()==before, 'Opening the project must leave both packs and old cards untouched.'
    print('Beta 4 -> 5 preserved both manifests, target, item, event, imports and cards.')
    tap('Revisar')
    page.get_by_text('Sin problemas en las comprobaciones', exact=False).wait_for()
    tap('Crear')
    page.locator('.rowTitle').filter(has_text='Amuleto').click()
    assert page.get_by_label('Nombre en el juego').input_value()=='Amuleto'
    tap('Crear')
    page.locator('.rowTitle').filter(has_text='Saludo').click()
    assert page.get_by_label('Texto para el jugador').input_value()=='Hola desde la beta 4'
    tap('Nodos')
    expect(page.locator('.fc-node')).to_have_count(2)
    tap('Añadir después de Enviar mensaje')
    page.locator('.flow-option').filter(has_text='Dar experiencia').click()
    page.get_by_label('Puntos por activación').select_option('7')
    tap('Listo')
    expect(page.locator('.fc-node')).to_have_count(3)
    save(edit=True)

    after = page.evaluate(CHECK)
    for key in ['name','target','stable','bp','rp','item','main']:
        assert after[key]==before[key], key
    assert after['main'].count('taller_saludo.js')==1
    assert 'Hola desde la beta 4' in after['script'] and 'player.addExperience(7)' in after['script']
    assert len(after['cards'])==2
    script = next(r['options'] for r in after['cards'] if r['kind']=='script')
    assert script['slug']=='saludo' and len(script['flow']['nodes'])==3
    assert reopen()==after
    page.locator('.rowTitle').filter(has_text='Saludo').click()
    tap('Nodos')
    expect(page.locator('.fc-node')).to_have_count(3)
    assert not errors, errors
    print('Old event upgraded to three nodes, saved and reopened with one import.')
    tap('Volver')
    tap('Editor de nodos')
    page.locator('.flow-template').filter(has_text='Habilidad con recarga').click()
    expect(page.locator('.fc-node')).to_have_count(5)
    save()
    power = 'taller_habilidad_con_recarga.js'
    fetch_power = "async name=>await (await (await import('/assets/main-eeb31a7b.js')).A.instance.project.fileSystem.readFile('BP/scripts/'+name)).text()"
    original = page.evaluate(fetch_power,power)
    assert 'night_vision' in original
    five = page.evaluate(CHECK)
    assert len(five['cards'])==3 and five['main'].count(power)==1
    apk = new
    assert reopen()==five
    assert page.evaluate(fetch_power,power)==original
    tap('Editor de nodos')
    page.locator('.flow-template').filter(has_text='Habilidad con recarga').first.click()
    expect(page.locator('.fc-node')).to_have_count(5)
    page.locator('.fc-edit').filter(has_text='Aplicar efecto').click()
    page.get_by_label('Efecto',exact=True).select_option('speed')
    tap('Listo')
    assert reopen()==five
    assert page.evaluate(fetch_power,power)==original
    tap('Editor de nodos')
    page.locator('.flow-draft').filter(has_text='Habilidad con recarga').click()
    page.get_by_text('Velocidad 1 · 30 s',exact=True).wait_for()
    save(edit=True)
    six = reopen()
    for key in ['name','target','stable','bp','rp','item','main','script']:
        assert six[key]==five[key],key
    updated = page.evaluate(fetch_power,power)
    assert updated==original.replace('night_vision','speed')
    assert len(six['cards'])==3 and six['main'].count(power)==1
    assert page.evaluate("Object.keys(localStorage).every(k=>!k.startsWith('bridge.events.v1.'))")
    assert not errors, errors
    print('Beta 5 -> 6 preserved the entire project and restored an edit after reload. Only the selected effect changed.')
    apk = latest
    assert reopen()==six
    tap('Plantillas')
    tap('Mis plantillas')
    tap('Guardar como plantilla')
    page.locator('.rowTitle').filter(has_text='Habilidad con recarga').first.click()
    tap('Guardar plantilla')
    page.locator('.tpl-row').filter(has_text='Habilidad con recarga').first.wait_for()
    assert reopen()==six
    assert page.evaluate(fetch_power,power)==updated
    assert page.evaluate('MobileTemplateStore.readLocal().rows.length')==1
    assert not errors,errors
    print('Beta 6 -> 7 preserved the complete project, including the script after saving it as a template.')
    apk = localized
    assert reopen()==six
    previous=page.evaluate('MobileTemplateStore.readLocal().rows')
    assert len(previous)==1
    page.evaluate("localStorage.setItem('bridge.mobile.language','pt')")
    page.reload()
    page.get_by_text("manifest.json",exact=True).first.wait_for()
    page.evaluate("window.openWorkshop('Crear')")
    page.get_by_role('button',name='Editor de nós',exact=True).wait_for()
    assert page.evaluate(CHECK)==six
    assert page.evaluate(fetch_power,power)==updated
    assert page.evaluate('MobileTemplateStore.readLocal().rows')==previous
    assert not errors,errors
    print('Beta 7 -> 8 preserved files, cards, scripts and the local template after switching languages.')
    browser.close()
