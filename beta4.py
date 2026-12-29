"""End-to-end mobile workshop checks, including a .brproject on a fresh profile."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from base64 import b64decode
import io, json, os, zipfile

URL='http://localhost:8311/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.path.abspath("chrome"),args=['--no-sandbox'])
 errors=[]
 def launch(mode,width):
  p=b.new_page(viewport={'width':width,'height':735},is_mobile=True,has_touch=True,locale='es-ES',color_scheme=mode)
  p.set_default_timeout(9500)
  p.on("pageerror",lambda e:errors.append(str(e)))
  p.on("dialog",lambda d:d.accept() if d.type=='beforeunload' else d.dismiss())
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(URL) else r.abort())
  p.add_init_script("""window.AndroidExport={theme(dark){window.nativeDark=dark},begin(name){window.out=[];window.finished=null;window.outName=name;return true},write(s){out.push(s);return true},finish(){window.finished=outName},cancel(){}}""")
  p.goto(URL)
  p.get_by_text("Nuevo proyecto",exact=True).first.wait_for()
  p.evaluate("window.openWorkshop('Crear')")
  p.get_by_text("Tu primer add-on",exact=True).wait_for()
  assert p.evaluate('nativeDark')==(mode=='dark')
  return p
 def tap(label): p.get_by_role('button',name=label,exact=True).click()
 def shot(name):
  p.wait_for_timeout(150)
  assert p.locator('dialog main').evaluate('m=>m.scrollWidth<=m.clientWidth+1'),name
  p.screenshot(path=name+'.png')
 def save(edit=False):
  tap('Revisar cambios')
  tap('Guardar cambios' if edit else 'Añadir al proyecto')
  p.get_by_text('GUARDADO EN',exact=False).first.wait_for()
 def getzip(ext):
  p.wait_for_function('ext=>window.finished?.endsWith(ext)',arg=ext,timeout=27000)
  return b''.join(b64decode(i) for i in p.evaluate('out'))
 p=launch('dark',390)
 try:
  shot('tutorial4')
  tap('Seguir un ejemplo · Gema lunar')
  tap('Crear proyecto')
  p.get_by_label('Dibujar textura').check()
  tap('Coral')
  canvas=p.locator('.art-stage canvas')
  canvas.scroll_into_view_if_needed()
  canvas.tap(position={'x':20,'y':20})
  tap('Deshacer')
  tap('Rehacer')
  shot('art4')
  save()
  tap('Crear receta para Gema lunar')
  tap('Aumentar cantidad')
  shot('recipe4')
  assert p.locator('.craftPick .craftThumb canvas').count()==1
  save()
  tap('Crear otra cosa')
  p.locator('.option').filter(has_text='Bloque').click()
  p.get_by_label('Nombre en el juego').fill('Mosaico')
  p.get_by_label('Dibujar textura').check()
  tap('Mosaico')
  save()
  tap('Deshacer este guardado')
  p.get_by_text('Se deshizo el guardado',exact=False).wait_for()
  save()
  tap('Crear otra cosa')
  shot('home4')
  tap('Exportar .mcaddon')
  z=zipfile.ZipFile(io.BytesIO(getzip('.mcaddon')))
  print('Output:',z.namelist())
  assert z.testzip() is None
  assert all('bridge-mobile-cards' not in k for k in z.namelist())
  def read(suffix):
   return json.loads(z.read(next(k for k in z.namelist() if k.endswith(suffix))))
  item=read('items/gema_lunar.json')['minecraft:item']
  block=read('blocks/mosaico.json')['minecraft:block']
  recipe=read('recipes/fabricar_gema_lunar.json')['minecraft:recipe_shaped']
  assert recipe['result']=={'item':item['description']['identifier'],'count':2}
  for kind,key in [('item',item['components']['minecraft:icon']['textures']['default']),('terrain',block['components']['minecraft:material_instances']['*']['texture'])]:
   path=read('textures/'+kind+'_texture.json')['texture_data'][key]['textures']+'.png'
   png=z.read(next(k for k in z.namelist() if k.endswith(path)))
   assert png.startswith(b'\x89PNG') and png[16:24]==(16).to_bytes(4,'big')*2
  tap('Proyectos')
  tap('Guardar copia .brproject')
  copy=getzip('.brproject')
  backup=zipfile.ZipFile(io.BytesIO(copy))
  assert len(json.loads(backup.read('bridge-mobile-cards.json'))['rows'])==3
  print('PNG, recipe, undo, backup OK')
  storage_key=p.evaluate("Object.keys(localStorage).find(k=>k.startsWith('workshop.v3.'))")
  assert storage_key
  p.close()
  p=launch('light',340)
  # Stale cards may still exist after a previous copy of this project was deleted.
  p.evaluate("k=>localStorage.setItem(k,'[]')",storage_key)
  with p.expect_file_chooser() as picker:tap('Abrir copia .brproject')
  picker.value.set_files({'name':'Mi primer add-on.brproject','mimeType':'application/octet-stream','buffer':copy})
  p.get_by_text('Mis creaciones',exact=True).wait_for(timeout=16000)
  shot('restored4')
  assert p.locator('.rowTitle').count()==3
  assert all(0<w<=32 for w in p.locator('.rowTitle canvas').evaluate_all('xs=>xs.map(x=>x.clientWidth)'))
  p.locator('.rowTitle').filter(has_text="Fabricar").click()
  tap('Sin patrón')
  tap('Vaciar mesa')
  tap('Cambiar ingrediente')
  p.get_by_role('searchbox',name='Buscar material').fill('diamante')
  tap('Elegir Diamante')
  p.locator('.craftGrid button').first.click()
  save(True)
  tap('Crear otra cosa')
  p.locator('.rowTitle').filter(has_text='Objeto').click()
  tap('Brote')
  save(True)
  tap('Exportar .mcaddon')
  z=zipfile.ZipFile(io.BytesIO(getzip('.mcaddon')))
  plain=read('recipes/fabricar_gema_lunar.json')['minecraft:recipe_shapeless']
  assert plain['ingredients']==[{'item':'minecraft:diamond','count':1}]
  print('Restored both themes and edited cards successfully')
  assert not errors,errors
 finally:
  if not p.is_closed():
   p.screenshot(path='last4.png')
   print('Last page',p.locator('dialog[open]').first.inner_text(timeout=1200)[-390:] if p.locator('dialog[open]').count() else '')
  print('Runtime errors', errors[:4])
  b.close()
