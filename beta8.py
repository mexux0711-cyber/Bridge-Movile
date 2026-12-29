"""Offline mobile locale matrix and switching in one persistent browser profile."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright

URL='http://localhost:8311/'
languages=json.loads(Path('v3/languages.json').read_text())
rows=json.loads(Path('v3/mobile.json').read_text())
toolbar=json.loads(Path('app/assets/assets/toolbar.json').read_text())
assert toolbar['languages']==languages
errors=[]

def launch(tag,width=320,native=False):
 page=browser.new_page(viewport={'width':width,'height':645},is_mobile=True,has_touch=True,
                       locale=tag,color_scheme='dark' if width==320 else 'light')
 page.set_default_timeout(9000)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept() if d.type=='beforeunload' else d.dismiss())
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(URL) else r.abort())
 if native:
  page.add_init_script("""window.AndroidExport={
    systemLanguage:()=>'es',preferredLanguage:()=>localStorage.getItem('test.saved')||'',
    saveLanguage(code){localStorage.setItem('test.saved',code);return true}
  }""")
 page.goto(URL)
 return page

def workshop(code):
 expected=languages[code]
 p.wait_for_function("typeof window.openWorkshop==='function'")
 assert p.evaluate('BridgeLocale.code')==code
 assert p.evaluate('BridgeLocale.editor')==expected['id']
 assert p.evaluate('document.documentElement.lang')==expected.get('tag',code)
 labels={'en':'New Project','es':'Nuevo proyecto','pt':'Novo projeto','de':'Neues Projekt','fr':'Nouveau projet',
         'ru':'Новый проект','zh':'新建项目','zh-TW':'新增專案','ja':'新規プロジェクト','ko':'프로젝트 생성','nl':'Nieuw Project'}
 p.get_by_text(labels[code],exact=True).first.wait_for()
 p.evaluate("openWorkshop('Crear')")
 p.locator("nav [data-tab=Crear]").wait_for()
 ui=expected['ui']
 t=lambda k:k if ui=='es' else rows[k][ui]
 p.get_by_text(t('Tu primer add-on'),exact=True).wait_for()
 for key in ('Crear','Archivo','Idioma','Buscar','Guardar como','Código original'):
  assert toolbar['strings'][ui].get(key,key)==t(key)
 assert p.locator('nav button').all_text_contents()==[t(k) for k in ['Crear','Nodos','Proyectos','Revisar']]+['IDs',t('Datos')]
 assert p.locator('dialog[open] main').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
 assert p.evaluate("""()=>MobileTemplateStarters.list().every(t=>MobileTemplateModel.validate(t).id===t.id)
  &&MobileTemplateStore.current().templates.length===4
  &&MobileTemplateStore.current().templates.every(t=>MobileTemplateModel.validate(MobileTemplateStarters.present(t)).id===t.id)""")
 p.locator("nav [data-tab=Datos]").click()
 p.get_by_role('button',name=t('Cambiar idioma')+' · '+expected['name'],exact=True).click()
 p.locator('dialog.language-picker[open]').wait_for()
 assert p.locator('.language-list input').count()==len(languages)+1
 assert p.locator('.language-picker').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
 assert p.locator('.language-actions .primary').is_disabled()
 return t

def choose(key,native=False):
 p.locator('.language-list input[value="'+key+'"]').check()
 assert p.locator('.language-warning').inner_text().strip()
 if native:
  p.locator('.language-actions .primary').click()
  p.reload()
 else:
  with p.expect_navigation(wait_until='load'):
   p.locator('.language-actions .primary').click()

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.path.abspath('chrome'),args=['--no-sandbox'])
 tags={'en':'en-AU','es':'es-CU','pt':'pt-PT','fr':'fr-CA','de':'de-AT','ru':'ru-KZ',
       'zh':'zh-Hans-SG','zh-TW':'zh-HK','nl':'nl-BE','ja':'ja-JP','ko':'ko-KR'}
 for code in languages:
  p=launch(tags[code])
  t=workshop(code)
  assert p.locator('.language-list input:checked').input_value()==''
  assert p.evaluate("BridgeLocale.detect(['xx','pt-BR','de'])")=='pt'
  assert p.evaluate("BridgeLocale.detect(['zh-Hant-CN'])")=='zh-TW'
  assert p.evaluate("BridgeLocale.detect(['zh-Hans-TW'])")=='zh'
  assert p.evaluate("BridgeLocale.detect(['xx'])")=='en'
  p.get_by_role('button',name=t('Cancelar'),exact=True).click()
  p.locator("nav [data-tab=Crear]").click()
  p.get_by_role('button',name=t('Plantillas'),exact=True).click()
  p.locator('.tpl-row').first.wait_for()
  assert p.locator('.tpl-row').count()==14
  p.locator('.tpl-row').first.click()
  p.get_by_text(t('Anillo solar'),exact=True).first.wait_for()
  assert not errors,(code,errors)
  print(tags[code],t('Tu primer add-on'),t('Anillo solar'))
  p.close()

 p=launch('it-IT',390)
 workshop('en')
 p.locator('.language-list input[value="pt"]').check()
 p.screenshot(path='language8.png')
 p.locator('.language-actions .flat').click()
 assert p.evaluate('BridgeLocale.code')=='en'
 p.evaluate('BridgeLocale.open()')
 choose('pt')
 workshop('pt')
 assert p.locator('.language-list input:checked').input_value()=='pt'
 p.locator('.language-actions .flat').click()
 p.locator("nav [data-tab=Crear]").click()
 p.screenshot(path='portuguese8.png')
 p.reload()
 workshop('pt')
 choose('')
 workshop('en')
 assert p.evaluate("['月光','Русский','123','Amuleto'].every(v=>CreationFiles.slug(v).length>0)")
 p.close()
 # A real item and a title that also occurs in the UI must survive a switch.
 p=launch('zh-CN')
 workshop('zh')
 p.locator('.language-actions .flat').click()
 p.locator('nav [data-tab=Crear]').click()
 def tap(key):p.get_by_role('button',name=rows[key]['zh'],exact=True).click()
 tap('Seguir un ejemplo · Gema lunar')
 p.get_by_label(rows['Nombre del proyecto']['zh'],exact=True).fill('月光')
 tap('Crear proyecto')
 p.get_by_label(rows['Nombre en el juego']['zh'],exact=True).fill('Crear')
 tap('Revisar cambios')
 tap('Añadir al proyecto')
 p.get_by_text(rows['GUARDADO EN']['zh'],exact=False).first.wait_for()
 get_cards="async()=>CreationFiles.records((await import('/assets/main-eeb31a7b.js')).A.instance.project)"
 before=p.evaluate(get_cards)
 assert before[0]['options']['name']=='Crear'
 p.evaluate("BridgeLocale.open()")
 choose('en')
 p.get_by_text('manifest.json',exact=True).first.wait_for()
 p.evaluate("openWorkshop('Crear')")
 p.get_by_text('My creations',exact=True).wait_for()
 assert p.evaluate(get_cards)==before
 p.locator('nav [data-tab=Nodos]').click()
 p.locator('.flow-template').filter(has_text=rows['Habilidad con recarga']['en']).first.click()
 p.locator('.fc-node').first.wait_for()
 assert p.locator('.fc-node').count()==5
 p.screenshot(path='nodes8.png')
 p.close()
 p=launch('en-GB',native=True)
 workshop('es')
 choose('en',True)
 workshop('en')
 choose('',True)
 workshop('es')
 p.close()
 assert not errors,errors
 print('Cancel, persistence, native override, reset, regional variants and fallback passed.')
 browser.close()
