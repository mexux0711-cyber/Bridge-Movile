from pathlib import Path
import base64,io,zipfile,json
source=Path('trial.py').read_text().split(' p.evaluate("window.openWorkshop()")')[0]
source+="""
 p.set_default_timeout(18000)
 print(p.evaluate('''async()=>{
 const app=(await import('/assets/main-eeb31a7b.js')).A.instance;
 const F=CreationFiles;
 await F.quick(app,{name:'Cueva',namespace:'cueva',author:'',scripts:true});
 const pr=app.project;window.pr=pr;
 return [pr.name,pr.bpUuid,pr.config.get(),await pr.fileSystem.readJSON('BP/manifest.json'),await pr.fileSystem.readdir('BP')]
 }'''))
 for k in ['block','item','entity','script']:
  print(k,p.evaluate('''async kind=>{
   const F=CreationFiles;
   const o={slug:'test_'+kind,namespace:'cueva',name:'Prueba',texture:kind==='item'?'diamond':kind==='block'?'amethyst_block':'copper_block',health:20,speed:.25,light:7,seconds:1,stack:16,shiny:true,event:'break',action:'xp',amount:1};
   const {ops}=await F.plan(pr,kind,o,null);
   return [ops.map(x=>x.path),await F.commit(pr,ops)]
  }''',k))
 data=p.evaluate('''async()=>{
 const m=await import('/assets/main-eeb31a7b.js');
 const z=await m.mobileCompile(pr);
 return btoa(Array.from(z,c=>String.fromCharCode(c)).join(''));
 }''')
 z=zipfile.ZipFile(io.BytesIO(base64.b64decode(data)))
 print(z.namelist())
 for k in z.namelist():
  if k.endswith(('.json','.js')):print(k,z.read(k)[:96])
 b.close()
"""
exec(source)
