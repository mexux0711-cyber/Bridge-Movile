import os, zipfile
from playwright.sync_api import sync_playwright
with sync_playwright() as pw, zipfile.ZipFile('BridgeMobile-beta3.apk') as old,zipfile.ZipFile('BridgeMobile-beta4.apk') as new:
 b=pw.chromium.launch(executable_path=os.path.abspath("chrome"),args=["--no-sandbox"])
 p=b.new_page(viewport={"width":390,"height":808},is_mobile=True,has_touch=True)
 p.set_default_timeout(17000)
 apk=old
 site="https://appassets.androidplatform.net/"
 def route(r):
  u=r.request.url
  if not u.startswith(site):return r.abort()
  f='assets/'+(u[len(site):].split('?')[0] or 'index.html')
  mime={'wasm':'application/wasm','js':'application/javascript','html':'text/html','css':'text/css','woff2':'font/woff2','svg':'image/svg+xml','json':'application/json'}.get(f.split('.')[-1],'application/octet-stream')
  if f not in apk.namelist():return r.fulfill(status=404)
  r.fulfill(body=apk.read(f),content_type=mime)
 p.route("**/*",route)
 p.goto(site+'index.html')
 p.get_by_text("New Project",exact=True).first.click()
 p.locator("input[type=text]").first.fill("Anterior")
 p.get_by_text("Create",exact=True).last.click()
 p.get_by_text('manifest.json',exact=True).first.wait_for()
 check="""async()=>{let a=(await import('/assets/main-eeb31a7b.js')).A.instance;return [a.project.name,a.project.config.get().targetVersion,await (await a.project.fileSystem.readFile('BP/manifest.json')).text(),(await a.dataLoader.readJSON('data/packages/minecraftBedrock/formatVersions.json')).currentStable]}"""
 p.evaluate("window.openWorkshop('Crear')")
 p.locator('.option').filter(has_text='Objeto').click()
 p.get_by_label('Nombre en el juego').fill('Amuleto')
 p.get_by_role('button',name='Revisar cambios',exact=True).click()
 p.get_by_role('button',name='Añadir al proyecto',exact=True).click()
 p.get_by_text('GUARDADO EN',exact=False).first.wait_for()
 before=p.evaluate(check)
 apk=new
 p.reload()
 p.get_by_text('manifest.json',exact=True).first.wait_for()
 after=p.evaluate(check)
 assert before[:3]==after[:3] and after[3]=='1.26.70'
 print('Beta 3 -> 4',before[:2],after[:2],before[3],after[3],'manifest unchanged')
 p.evaluate('window.openWorkshop()')
 p.get_by_text('Mis proyectos · 1',exact=True).wait_for()
 p.get_by_text('Revisar',exact=True).click()
 p.get_by_text('Sin problemas en las comprobaciones',exact=False).wait_for()
 print('Review in upgraded project OK')
 p.get_by_role('button',name='Crear',exact=True).click()
 p.locator('.rowTitle').filter(has_text='Amuleto').click()
 assert p.get_by_label('Nombre en el juego').input_value()=='Amuleto'
 p.get_by_label('Dibujar textura').check()
 p.get_by_role('button',name='Revisar cambios',exact=True).click()
 p.get_by_role('button',name='Guardar cambios',exact=True).click()
 p.get_by_text('GUARDADO EN',exact=False).first.wait_for()
 print('Beta 3 item reopened and updated with a custom beta 4 texture')
 b.close()
