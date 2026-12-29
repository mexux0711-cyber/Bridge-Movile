from playwright.sync_api import sync_playwright
import os, json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.path.abspath('chrome'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':730},is_mobile=True,has_touch=True,locale='es-CU')
 p.on('pageerror',lambda e: print('ERR',str(e)[:240]))
 p.on('dialog',lambda d: (print("dialog",d.message),d.accept() if d.type=="beforeunload" else d.dismiss()))
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://localhost:8311') else r.abort())
 p.goto('http://localhost:8311/')
 p.set_default_timeout(8500)
 p.get_by_text("Nuevo proyecto",exact=True).first.wait_for()
 p.evaluate("window.openWorkshop()")
 p.get_by_text("Mis proyectos · 0").wait_for()
 p.get_by_role("button",name="Cerrar",exact=True).click()
 p.get_by_text("Nuevo proyecto",exact=True).first.click()
 p.locator("input[type=text]").first.fill("Horizonte")
 print(p.locator('body').inner_text()[-440:])
 p.get_by_text('Script API estable',exact=False).first.click()
 p.get_by_role("button",name="Crear",exact=True).last.click()
 p.get_by_text('manifest.json',exact=True).first.wait_for()
 print(p.evaluate("""async()=>{
 const a=(await import('/assets/main-eeb31a7b.js')).A.instance;
 const p=a.project;
 const data=await p.fileSystem.readJSON("BP/manifest.json");
 return [p.config.getAvailablePacks(),p.name,p.config.get().targetVersion,data.header.min_engine_version,data.modules,data.dependencies,await (await p.fileSystem.readFile('BP/scripts/main.js')).text()]
 }"""))
 b.close()
