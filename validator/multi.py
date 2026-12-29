"""Patch bridge 2.7.54 main bundle. Usage: python multi.py path/to/main-eeb31a7b.js"""
import sys
from pathlib import Path
p=Path(sys.argv[1])
s=p.read_text()
def sub(a,b,n=1):
    global s
    if s.count(a)!=n: raise ValueError(f"Unexpected bundle for {a[:50]}, found {s.count(a)}")
    s=s.replace(a,b)
def section(start,end,replacement):
    pos=s.index(start)
    sub(s[pos:s.index(end,pos)],replacement)
helpers=r"""
let mobileWritingProject=false;
async function mobileExclusive(work){
 if(mobileWritingProject){alert(globalThis.BridgeLocale.text("Espera a que termine la operación anterior."));return false}
 mobileWritingProject=true;
 try{return await work()}finally{mobileWritingProject=false}
}
async function mobileCheckName(app,name,display){
 const key=v=>String(v).trim().normalize("NFC").toLowerCase();
 const used=new Set(["bridge-temp-project", ...Object.getOwnPropertyNames(Object.prototype).map(key), "__ob__", "__v_skip"]);
 for(const item of await app.fileSystem.readdir("projects"))used.add(key(item));
 for(const project of app.projects){used.add(key(project.name));used.add(key(project.displayName))}
 if(typeof name!=="string"||!name.trim()||name.trim()!==name||/[\\/:*?"<>|~\u0000-\u001f]|\.$/.test(name)){
  alert(globalThis.BridgeLocale.text("Usa un nombre de proyecto válido, sin espacios al principio o al final."));return false
 }
 if(used.has(key(name))||(display&&used.has(key(display)))){
  alert(globalThis.BridgeLocale.text("Ya existe un proyecto con ese nombre o está reservado. Elige otro nombre para conservar ambos."));return false
 }
 return true
}
"""
# Serialize imports including the shared staging area and project creation.
sub('i.isCreatingProject=!0,await e.window.createProject(),i.isCreatingProject=!1,e.window.close()', 'if(i.isCreatingProject)return;i.isCreatingProject=!0;try{if(await e.window.createProject()!==false)e.window.close()}finally{i.isCreatingProject=!1}')
section('async createProject(){const t=await d.getApp(),i=j.value&&!t.hasNoProjects;', 'const r=await t.fileSystem.getDirectoryHandle(', 'async createProject(){return mobileExclusive(()=>this.mobileCreateProject())}async mobileCreateProject(){const t=await d.getApp();if(!await mobileCheckName(t,this.createOptions.name))return false;')
sub('i&&await t.projectManager.removeProject(n),','')
sub('!{}.VITE_IS_TAURI_APP&&j.value?ys():','',3)
sub('!{}.VITE_IS_TAURI_APP&&j.value&&!t.hasNoProjects&&await new N({description:"windows.projectChooser.openNewProject.saveCurrentProject",cancelText:"general.no",confirmText:"general.yes"}).fired&&await ht();','',3)
sub('!{}.VITE_IS_TAURI_APP&&j.value&&!t.hasNoProjects&&await t.projectManager.removeProject(t.project),','',2)
# Skip legacy global settings/extensions; preserve the currently installed environment.
section('if(!{}.VITE_IS_TAURI_APP&&j.value){try{await i.move("import/data","data")','try{const[u]=await i.readdir("import/projects")','')
section('const r=await sn(se(s.name,".brproject"),','await t.projectManager.addProject(await i.getDirectoryHandle(o)',r'''const r=a==="import"?s.name.replace(/\.(?:brproject|zip)$/i,""):a.slice("import/projects/".length),o="projects/"+r;
if(!await i.fileExists(a+"/config.json"))return alert(globalThis.BridgeLocale.text("No se encontró config.json en el proyecto."));
const cfg=await i.readJSON(a+"/config.json");
if(!await mobileCheckName(t,r,cfg?.name))return;
await i.move(a,o);''')
sub('async function hs(s,e=!0){const t=await d.getApp(),i=t.fileSystem;await i.unlink("import");',helpers+'async function hs(s,e=!0){if(e)return mobileExclusive(()=>mobileBr(s,e));return mobileBr(s,e)}async function mobileBr(s,e){const t=await d.getApp(),i=t.fileSystem;if(e)await i.unlink("import");')
sub('class Hb extends Nt{constructor(e){super([".zip"],e)}async onImport(e){','class Hb extends Nt{constructor(e){super([".zip"],e)}async onImport(e){return mobileExclusive(()=>this.mobileZip(e))}async mobileZip(e){')
for fn,ext in [('gs','mcaddon'),('Ub','mcpack')]:
    sub('async function '+fn+'(s,e=!0){var p,h;const t=await d.getApp(),i=t.fileSystem,n=await i.getDirectoryHandle("import",{create:!0});','async function '+fn+'(s,e=!0){if(e)return mobileExclusive(()=>mobile'+fn+'(s,e));return mobile'+fn+'(s,e)}async function mobile'+fn+'(s,e){var p,h;const t=await d.getApp(),i=t.fileSystem;if(e)await i.unlink("import");const n=await i.getDirectoryHandle("import",{create:!0});')
    sub('const a=await sn(s.name.replace(".'+ext+'","").replace(".zip",""),await i.getDirectoryHandle("projects"));',r'const a=s.name.replace(/\.(?:'+ext+'|zip)$/i,"");if(!await mobileCheckName(t,a))return;')
sub('e.endsWith(".mcaddon")?await gs(s):new z','e.endsWith(".mcaddon")?await gs(s):e.endsWith(".mcpack")?await Ub(s):new z')
sub('l.length===1&&new z({description:"fileDropper.mcaddon.missingManifests"});','if(l.length===1)return new z({description:"fileDropper.mcaddon.missingManifests"});')
sub('}else new z({description:"fileDropper.mcaddon.missingManifests"});','}else return new z({description:"fileDropper.mcaddon.missingManifests"});')
sub('v.update(w)}(y=this.task)==null||y.complete(),u()}),await Kt(100)','v.update(w)}await Promise.all(g.map(F=>F.task));(y=this.task)==null||y.complete(),u()}),await Kt(100)')
p.write_text(s)
