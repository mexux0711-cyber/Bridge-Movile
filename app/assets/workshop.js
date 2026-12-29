// Android creator workshop for bridge. 2.7.54 — GPL-3.0, Bundle Dev Studios
(() => {
'use strict';
const labels={blocks:'Bloques',items:'Objetos',entities:'Entidades',biomes:'Biomas',effects:'Efectos',enchantments:'Encantamientos',dimensions:'Dimensiones'};
const groups=Object.keys(labels);
const storageKey='bridge.mobile.catalog.2';
const host=document.createElement('div');
document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box}
dialog{background:#101b2b;color:#ecf4ff;border:1px solid #31465e;border-radius:18px;padding:0;width:min(96vw,560px);height:min(94vh,740px);max-height:96vh;max-width:96vw;overflow:hidden;margin:auto;font:15px/1.45 system-ui,sans-serif;color-scheme:dark}
dialog[open]{display:flex;flex-direction:column}
dialog::backdrop{background:#030914ad}
header,nav,.line{display:flex;align-items:center;gap:7px}
header{padding:13px 14px 9px}header div{flex:1}strong{font-size:19px}small{display:block;color:#90bddc;font-size:12px;letter-spacing:.04em}
button,select,input{font:inherit;min-height:42px;border-radius:10px;border:1px solid #364c67;background:#1b2c43;color:inherit;padding:8px 11px;max-width:100%;text-align:left}
button{cursor:pointer}button:disabled{opacity:.65}button:active{background:#305376}button:focus-visible,select:focus,input:focus{outline:2px solid #58d5de}
nav{padding:2px 12px 10px;border-bottom:1px solid #31465e;gap:4px}
nav button{flex:1;font-size:14px;text-align:center;padding:7px 3px;border:0;background:none;color:#adc2dc}
nav .active,.primary{background:#8ae2e0;color:#062429;font-weight:650}
main{padding:14px;overflow:auto;overscroll-behavior:contain;min-height:0;flex:1}
h3{margin:15px 0 8px;font-size:15px}h3:first-child{margin-top:0}
p{margin:6px 0 12px;color:#c1cfe2;font-size:14px}
.block{display:block;width:100%;margin-bottom:7px;overflow-wrap:anywhere}
.meta{color:#92abc6;font:12px/1.5 system-ui,sans-serif;display:block}
.card{padding:11px;background:#192a40;border-radius:12px;margin-bottom:8px;overflow-wrap:anywhere}
input,select{width:100%;margin-bottom:8px;background:#071626}
.id{font:13px/1.5 monospace}.error{color:#ffadad}.warning{color:#ffda91}.info{color:#91cfff}
footer{background:#204052;padding:9px 16px;font-size:13px}footer:empty{display:none}
@media(max-height:440px){header{padding:4px 12px}header small{display:none}nav{padding-bottom:4px}main{padding:8px 12px}}
</style>
<dialog aria-label="Taller de creación"><header><div><small>BRIDGE MOBILE  /  BETA 3</small><strong>Taller de creación</strong></div><button id="close">Cerrar</button></header>
<nav></nav><main></main><footer role="status"></footer></dialog>`;
const $=s=>root.querySelector(s), dialog=$('dialog'), main=$('main'), footer=$('footer');
let app, currentTab, generation=0;
function el(parent,tag,text,cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
}
const status=text=>{footer.textContent=text};
const h=text=>el(main,'h3',text), p=text=>el(main,'p',text);
function button(parent,text,fn,cls='block'){
 const b=el(parent,'button',text,cls);
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){status(e.message||'No se pudo completar la acción.')}finally{b.disabled=false}};
 return b;
}
function close(){dialog.close()}
$('#close').onclick=close;
function project(){return app.isNoProjectSelected?null:app.project}
function requireSaved(){
 const pr=project();
 if(!pr)throw Error('Abre un proyecto primero.');
 return pr;
}
async function backup(){
 const pr=requireSaved();
 status('Preparando una copia de los archivos guardados…');
 const {mobileBackup}=await import('/assets/main-eeb31a7b.js');
 const bytes=await mobileBackup(pr);
 const a=document.createElement('a');a.download=pr.name+'.brproject';a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
 a.click();URL.revokeObjectURL(a.href);
 status('Elige dónde guardar la copia en Android.');
}
function projects(){
 button(main,"Inicio rápido",()=>{show('Crear').then(()=>creator.quick())},'primary block');
 button(main,'+  Nuevo proyecto',()=>{close();app.windows.createProject.open()},'block');
 const active=project();
 if(active){
  h('Proyecto abierto');
  const card=el(main,'div',active.displayName,'card');
  el(card,'div','Objetivo '+(active.config.get().targetVersion||'sin definir'),'meta');
  button(main,'Exportar .mcaddon',()=>creator.exportAddon(active));
  button(main,'Guardar copia .brproject',backup);
  p('Guarda tus cambios antes de hacer una copia o cambiar de proyecto.');
 }
 h('Mis proyectos · '+app.projects.length);
 if(!app.projects.length)p('Crea un proyecto con un paquete de comportamiento o de recursos. Los proyectos quedan en este dispositivo.');
 for(const pr of app.projects){
  const b=button(main,pr.displayName,async()=>{
    if(pr!==project())await app.projectManager.selectProject(pr.name);
    close();
  });
  el(b,'span',pr===active?'Abierto':pr.name,'meta');
 }
}
async function review(token){
 const pr=project();
 if(!pr){p('Abre un proyecto para revisar sus manifiestos.');return}
 h(pr.displayName);
 p('Se revisan los archivos guardados. Toca una ruta para abrirla en el editor.');
 const packs=[],issues=[],files=[];
 for(const folder of new Set(Object.values(pr.config.getAvailablePacks()))){
  if(typeof folder!=='string'||!folder.startsWith(pr.projectPath+'/'))continue;
  const base=folder.slice(pr.projectPath.length+1).replace(/\/$/,'');
  if(base.split('/').some(x=>!x||x==='..'||x==='.'))continue;
  const path=base+'/manifest.json', fs=pr.fileSystem;
  if(!await fs.fileExists(path)){issues.push({path,level:'error',message:'No se encontró el manifiesto en esta carpeta.'});continue}
  files.push(path);
  try{
   const data=await fs.readJSON(path);
   packs.push({path,data,exists:f=>fs.fileExists(base+'/'+f)});
   if(Array.isArray(data?.dependencies)&&data.dependencies.some(d=>d?.version==='1.0.0-beta'&&d.module_name==='@minecraft/server')){
     issues.push({path,level:'info',message:'Este proyecto usa la API antigua 1.0.0-beta. Revisa los scripts antes de cambiar su versión.'});
   }
  }catch{issues.push({path,level:'error',message:'No se pudo leer el JSON. Revisa comillas, comas y llaves.'})}
 }
 issues.push(...await validatePacks(packs));
 if(token!==generation)return;
 if(!issues.length&&packs.length)el(main,'div','Sin problemas en las comprobaciones de manifiestos.','card');
 if(!issues.length&&!packs.length)p('No hay paquetes configurados que se puedan revisar.');
 for(const item of issues){
  const card=el(main,'div','','card');
  el(card,'b',({error:'Error',warning:'Aviso',info:'Nota'})[item.level]+' · '+item.path,item.level);
  el(card,'div',item.message);
 }
 for(const path of files){
  button(main,path,async()=>{
   if(project()!==pr)throw Error('El proyecto cambió. Vuelve a revisar.');
   await pr.openFile(await pr.fileSystem.getFileHandle(path),{isTemporary:false});close()
  });
 }
 button(main,'Volver a revisar',()=>show('Revisar'));
 h('Bloques y objetos');
 p('Busca componentes antiguos, ID repetidos y archivos que no se pueden leer. Las versiones antiguas pueden seguir funcionando.');
 const findings=el(main,'div','');
 button(main,'Comprobar compatibilidad',async()=>{
  const active=()=>generation===token&&dialog.open&&project()===pr;
  findings.replaceChildren();
  status('Revisando…');
  const result=await MobileChecks.scan(pr,active,n=>status(n+' archivos revisados…'));
  if(!active()||!result)return;
  status('');let visible=0;
  const {total,findings:problems}=result;
  el(findings,'p',total?total+' archivos revisados · '+problems.length+' con avisos':'No hay archivos de bloque u objeto.');
  function more(){
   for(const issue of problems.slice(visible,visible+12)){
    const card=el(findings,'div','','card');
    button(card,issue.path,async()=>{await pr.openFile(await pr.fileSystem.getFileHandle(issue.path),{isTemporary:false});close()});
    for(const text of issue.notes)el(card,'p',text,'long');
   }
   visible+=12;
   if(problems.length>visible){const b=button(findings,'Mostrar más',()=>{b.remove();more()})}
  }
  more();findings.scrollIntoView({block:'nearest'});
 });
 p('Comprueba UUID, versiones, dependencias y rutas de scripts. No ejecuta ni modifica archivos.');
}
let builtin;
function tagParts(tag){
 if(typeof tag!=='string'||!/^v1\.\d{1,3}\.\d{1,3}\.\d{1,4}$/.test(tag))throw Error('Versión no reconocida.');
 return tag.slice(1).split('.').map(Number);
}
function cmp(a,b){
 const aa=tagParts(a),bb=tagParts(b);
 for(let i=0;i<4;i++)if(aa[i]!==bb[i])return aa[i]-bb[i];
 return 0;
}
function validate(c){
 tagParts(c.tag);
 for(const k of groups){
  const ids=c.groups[k];
  if(!Array.isArray(ids)||ids.length<Math.ceil(builtin.groups[k].length*.8)||ids.length>16000||!ids.every(id=>typeof id==='string'&&/^minecraft:[a-z0-9_]{1,120}$/.test(id)))throw Error('Catálogo incompleto o incompatible. Se conserva la copia local.');
 }
 return c;
}
async function catalog(){
 if(!builtin)builtin=await (await fetch('/catalog.json')).json();
 try{const cached=validate(JSON.parse(localStorage.getItem(storageKey)));if(cmp(cached.tag,builtin.tag)>0)return cached}catch{}
 return builtin;
}
async function copy(id){
 try{await navigator.clipboard.writeText(id)}
 catch{
  const a=el(main,'textarea',id);a.select();
  const success=document.execCommand('copy');a.remove();
  if(!success)throw Error('No se pudo copiar. Mantén pulsado el texto.');
 }
 status('Copiado · '+id);
}
async function lookup(token){
 const c=await catalog();if(token!==generation)return;
 const input=el(main,'input','');input.type='search';input.placeholder='Buscar por ID, ej. cherry o minecraft:oak';input.setAttribute('aria-label','Buscar identificador');
 const select=el(main,'select','');select.setAttribute('aria-label','Categoría');
 select.add(new Option('Todas las categorías',''));for(const k of groups)select.add(new Option(labels[k],k));
 const count=p(''),list=el(main,'div','');
 let shown=40;
 function render(){
  const q=input.value.toLowerCase().trim().replaceAll(' ','_');
  const rows=[];
  for(const k of select.value?[select.value]:groups)for(const id of c.groups[k])if(id.includes(q))rows.push([k,id]);
  count.textContent=rows.length+' resultados · '+c.tag+' · Toca para copiar';
  list.replaceChildren();
  for(const [key,id] of rows.slice(0,shown)){
   const b=button(list,id,()=>copy(id),'block id');
   el(b,'span',labels[key],'meta');
  }
  if(rows.length>shown)button(list,'Mostrar más',()=>{shown+=40;render()});
 }
 input.oninput=select.onchange=()=>{shown=40;render()};render()
}
async function remote(url){
 const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),15000);
 try{
  const r=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'});
  if(!r.ok||Number(r.headers.get('content-length'))>4000000)throw Error();
  const text=await r.text();if(text.length>4000000)throw Error();
  return JSON.parse(text);
 }catch{throw Error('No se pudo consultar GitHub. Se conserva el catálogo local.')}finally{clearTimeout(timer)}
}
async function dataPage(token){
 const c=await catalog();if(token!==generation)return;
 h('Catálogo de Minecraft');
 const card=el(main,'div','Mojang · '+c.tag,'card');
 el(card,'span',groups.reduce((n,g)=>n+c.groups[g].length,0)+' entradas en 7 categorías','meta');
 p('Busca una publicación estable en GitHub. Solo se descargan datos para el buscador de IDs. No se envían archivos del proyecto.');
 button(main,'Buscar actualización',async()=>{
   status('Consultando bedrock-samples…');
   const r=await remote('https://api.github.com/repos/Mojang/bedrock-samples/releases/latest');
   if(token!==generation)return;
   if(r.draft!==false||r.prerelease!==false)throw Error('La versión no es estable.');
   if(cmp(r.tag_name,c.tag)<=0){status('Ya tienes el catálogo más reciente publicado.');return}
   const tag=r.tag_name;status('Leyendo identificadores de '+tag+'…');
   const next={tag,groups:{}};
   await Promise.all(groups.map(async k=>{
    const file=await remote('https://raw.githubusercontent.com/Mojang/bedrock-samples/'+tag+'/metadata/vanilladata_modules/mojang-'+k+'.json');
    if(!Array.isArray(file.data_items))throw Error('Formato de datos desconocido.');
    next.groups[k]=[...new Set(file.data_items.map(x=>x.name))].sort();
   }));
   validate(next);
   if(token!==generation)return;
   localStorage.setItem(storageKey,JSON.stringify(next));await show('Datos');status('Catálogo actualizado.');
 },'primary block');
 if(c!==builtin)button(main,'Restaurar catálogo incluido',()=>{localStorage.removeItem(storageKey);return show('Datos')});
 h('Idioma de bridge');
 p('Se detecta el español del dispositivo. Para elegir otro idioma abre Ajustes en bridge.');
 button(main,'Usar bridge en español',async()=>{const {editorSpanish}=await import('/assets/main-eeb31a7b.js');await editorSpanish();status('Guarda tus cambios y cierra la app por completo. El idioma cambiará cuando vuelvas a abrirla.')});
 h('Datos del editor');
 p('Objetivos hasta 1.26.70. Esquemas base de bridge hasta 1.26.20, ampliados con identificadores de 1.26.70. Las reglas de componentes nuevos pueden faltar.');
 p('Para nuevos proyectos con Behavior Pack y objetivo 1.26.70, elige Script API estable. Desactiva GameTest experimental para mostrar la opción.');
 p('El catálogo se actualiza por separado. Los esquemas, tipos de scripts y plantillas forman parte de la APK.');
}
const creator=installCreator({main,dialog,root,el,button,status,copy,project,show,close,getApp:()=>app});
const tabs={'Crear':creator.start,'Proyectos':projects,'Revisar':review,'IDs':lookup,'Datos':dataPage};
async function show(tab){
 if(creator.locked())return;
 creator.reset();currentTab=tab;
 const token=++generation;
 status('');main.replaceChildren();main.scrollTop=0;
 for(const b of $('nav').children)b.className=b.textContent===tab?'active':'';
 try{await tabs[tab](token)}catch(e){if(token===generation)status(e.message)}
}
for(const tab of Object.keys(tabs))button($('nav'),tab,()=>show(tab),'');
dialog.onclose=()=>{creator.reset();generation++};
window.closeWorkshop=()=>{if(!dialog.open)return false;if(creator.onBack())return true;close();return true};
window.openWorkshop=async preferred=>{
 if(dialog.open){if(!creator.locked())close();return}
 dialog.showModal();main.replaceChildren();status('Abriendo el taller…');
 try{
  const {A}=await import('/assets/main-eeb31a7b.js');app=await A.getApp();
  await app.projectManager.projectReady.fired;
  if(dialog.open)await show(preferred||currentTab||'Proyectos');
 }catch{status('Espera a que termine de cargar bridge y vuelve a abrir el taller.')}
};
})();
