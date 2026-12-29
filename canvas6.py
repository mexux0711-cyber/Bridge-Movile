"""Mobile gestures and keyboard navigation using the shipped modules in a shadow root."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
assets = root / 'app' / 'assets'
style = ''.join((assets / (name + '.css')).read_text(encoding='utf-8')
                for name in ('workshop', 'flow-editor', 'flow-canvas'))
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME', str(root/'chrome')),
                                 args=['--no-sandbox'])
    page = browser.new_page(viewport=dict(width=320, height=570), has_touch=True, is_mobile=True)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(3500)
    page.set_content('<meta name="viewport" content="width=device-width,initial-scale=1">'
                     '<style>body{margin:0}</style><div id="host" data-dark></div>')
    for name in ('flow-engine', 'flow-model', 'flow-canvas'):
        page.add_script_tag(path=str(assets/(name+'.js')))
    page.evaluate("""css=>{
      const shadow = host.attachShadow({mode:'open'});
      shadow.innerHTML='<style>'+css+'</style><div style="font:15px/1.4 Roboto,sans-serif;height:calc(100vh - 144px)"></div>';
      window.show = template => {
        window.canvas?.destroy();
        window.log=[];
        window.flow=FlowModel.template(template).flow;
        if(template==='empty'){
          for(let i=1;i<40;i++)FlowModel.insert(flow,'n'+i,'next',FlowModel.newStep('xp'));
        }
        window.view={};
        window.canvas=MobileFlowCanvas.mount({
          parent:shadow.querySelector('div'), flow, view,
          describe:n=>FlowModel.describe(flow,n),ports:FlowModel.ports,
          edit:id=>log.push('edit '+id), add:id=>log.push('add '+id),
          move:(id,x,y)=>{Object.assign(FlowModel.get(flow,id),{x,y});log.push('move '+id)},
          connect:(id,p,to)=>{FlowModel.link(flow,id,p,to);log.push('wire '+id+' '+p+' '+to)},
          notify:s=>log.push(s)
        });
      };
      show('power')
    }""", style)

    def tap(name):
        page.get_by_role('button', name=name, exact=True).tap()

    def center(selector):
        box = page.locator(selector).bounding_box()
        return box['x'] + box['width']/2, box['y'] + box['height']/2

    def control_clear():
        stage = page.locator('.fc-stage').bounding_box()
        bar = page.locator('.fc-tools:visible').bounding_box()
        assert stage['width'] <= bar['x'] or stage['height'] <= bar['y'], (stage, bar)

    cdp = page.context.new_cdp_session(page)

    def finger(event, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+event, touchPoints=[
            dict(id=i, x=x, y=y) for i, (x, y) in enumerate(points)]))

    # Narrow screen, high zoom, and an intentionally distant destination.
    control_clear()
    tap('Buscar nodo')
    search = page.locator('.fc-menu input')
    assert page.locator('.fc-menu').evaluate('el=>el.scrollWidth<=el.clientWidth')
    search.fill('vision nocturna')
    assert page.locator('.fc-result').count() == 1
    search.press('Enter')
    assert page.locator('.fc-located').get_attribute('data-node') == 'n4'
    tap('Entrada de Aplicar efecto')
    control_clear()
    tap('Elegir salida')
    assert page.locator('.fc-result').filter(has_text='Aplicar efecto').count() == 0
    assert page.evaluate('canvas.cancel()') and page.locator('.fc-prompt').is_visible()
    assert page.evaluate('canvas.cancel()') and page.locator('.fc-prompt').is_hidden()
    page.evaluate("canvas.focus('n3')")
    tap('Salida Sí de Tiempo de recarga')
    tap('Desconectar')
    assert page.locator('.fc-loose').get_attribute('data-node') == 'n4'
    tap('Salida Sí de Tiempo de recarga')
    tap('Elegir destino')
    assert page.locator('.fc-result').count() == 2
    assert 'Sin conectar' in page.locator('.fc-result').first.inner_text()
    page.locator('.fc-result').first.tap()
    assert page.evaluate("FlowModel.get(flow,'n3').next") == 'n4'
    assert not page.locator('.fc-loose').count()
    tap('Entrada de Aplicar efecto')
    tap('Elegir salida')
    search.fill('2')
    page.locator('.fc-result').filter(has_text=' · No').tap()
    assert page.evaluate("FlowModel.get(flow,'n2').otherwise") == 'n4'
    # The end of a loop cannot be wired into its own body.
    page.evaluate("show('sparks');canvas.focus('n2')")
    assert page.locator('[data-node=n2] .fc-output[data-port=next]').get_attribute('data-action') == 'add'

    # A forty-step graph must still be usable at fit zoom.
    page.evaluate("show('empty')")
    tap('Encuadrar todos')
    assert page.evaluate('view.scale') < .1
    page.touchscreen.tap(*center('[data-node=n26] .fc-edit'))
    assert page.evaluate('view.scale>=1 && log.length===0')
    tap('Buscar nodo')
    search.fill('40')
    search.press('ArrowDown')
    page.keyboard.press('Enter')
    assert page.locator('.fc-located').get_attribute('data-node') == 'n40'
    page.locator('[data-node=n40] .fc-output').tap()
    assert page.evaluate('log') == ['add n40']

    # Interrupted connections never mutate the graph or leave sticky modes.
    page.set_viewport_size(dict(width=390, height=735))
    page.evaluate("host.removeAttribute('data-dark');show('gem')")
    control_clear()
    start = center('[data-node=n1] .fc-output')
    finger('Start', start)
    finger('Move', (90, 270))
    page.locator('.fc-preview').wait_for(state='attached')
    finger('Cancel')
    assert page.locator('.fc-prompt').is_hidden() and not page.locator('.fc-preview').count()
    assert page.evaluate('log.length===0 && flow.nodes[0].next==="n2"')
    tap('Salida Continuar de Cuando')
    tap('Desconectar')
    finger('Start', start)
    finger('Move', center('[data-node=n2] .fc-edit'))
    finger('End')
    assert page.evaluate('log.at(-1)') == 'wire n1 next n2'
    x,y = center('[data-node=n2] .fc-edit')
    finger('Start', (x,y))
    finger('Move', (x-50,y))
    finger('End')
    assert page.evaluate("log.at(-1)==='move n2' && flow.nodes[1].x<0")
    before = page.evaluate('view.scale')
    finger('Start', (110,240), (200,240))
    finger('Move', (75,240), (235,240))
    finger('End')
    assert page.evaluate('view.scale') > 1.5*before
    page.set_viewport_size(dict(width=570,height=320))
    page.wait_for_selector('.fc-compact')
    control_clear()
    tap('Buscar nodo')
    search.fill('999')
    assert 'No hay coincidencias' in page.locator('.fc-results').inner_text()
    search.press('Escape')
    assert page.locator('.fc-menu').count() == 0
    page.evaluate('canvas.destroy()')
    assert not page.locator('.fc-board').count()
    assert not errors, errors
    print('Canvas OK. Touch, cancellation, zoom, keyboard, reconnection, search and 40 nodes.')
    browser.close()
