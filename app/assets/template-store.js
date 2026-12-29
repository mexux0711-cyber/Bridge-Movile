// Bridge Mobile · IMe · GPL-3.0. Template data is independent of project files.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
const model=MobileTemplateModel;
const repo='https://github.com/mexux0711-cyber/Bridge-Movile';
const source='https://raw.githubusercontent.com/mexux0711-cyber/Bridge-Movile/main/community.json';
const LIST='bridge.templates.v1.', CACHE='bridge.gallery.v1';
const LIMIT=1024*1024;
const problem=text=>{throw Error(text)};
function readLocal(){
 const rows=[];
 let unread=0;
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(!key?.startsWith(LIST))continue;
   try{
    const row=JSON.parse(localStorage.getItem(key));
    rows.push({key,t:model.validate(row.t),origin:row.origin,time:row.time});
   }catch{unread++}
  }
 }catch{unread++}
 rows.sort((a,b)=>b.time-a.time);
 return {rows,unread};
}
function save(raw,origin){
 const t=model.validate(raw);
 const {rows}=readLocal();
 const match=rows.find(x=>x.origin===origin&&JSON.stringify(x.t)===JSON.stringify(t));
 if(match)return {...match,exists:true};
 if(rows.length>=100)problem(tr('Hay 100 plantillas en este dispositivo. Exporta y elimina alguna para guardar otra.'));
 const key=LIST+crypto.randomUUID(),time=Date.now();
 try{localStorage.setItem(key,JSON.stringify({origin,time,t}))}
 catch{problem(tr('No se pudo guardar la plantilla. Revisa el espacio disponible. Tu proyecto sigue intacto.'))}
 return {key,t,origin,time};
}
function remove(row){
 if(!row?.key?.startsWith(LIST))problem(tr('Esta plantilla no se puede eliminar.'));
 localStorage.removeItem(row.key);
}
const supports=model.supports;
function gallery(raw){
 if(!raw||raw.format!=='bridge-gallery/1'||!Number.isSafeInteger(raw.revision)||raw.revision<1||
  !Array.isArray(raw.templates)||raw.templates.length>100||
  Object.keys(raw).some(k=>!['format','revision','templates'].includes(k)))problem(tr('La galería recibida no es compatible.'));
 const ids=new Set();
 const templates=raw.templates.map(x=>{
  const t=model.validate(x);
  if(ids.has(t.id)||!t.author.trim()||!t.license.trim())problem(tr('La galería contiene fichas repetidas o sin créditos.'));
  ids.add(t.id);return t;
 });
 return {format:raw.format,revision:raw.revision,templates};
}
function current(){
 const initial=gallery({format:'bridge-gallery/1',revision:1,templates:MobileTemplateStarters.community()});
 try{
  const saved=localStorage.getItem(CACHE);
  if(saved){const next=gallery(JSON.parse(saved));if(next.revision>=initial.revision)return next}
 }catch{/* Keep offline access even if the cached copy is damaged. */}
 return initial;
}
async function update(){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch(source,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!response.ok||!response.body)problem(tr('No se pudo descargar la galería.'));
  if(Number(response.headers.get('Content-Length'))>LIMIT)problem(tr('La galería supera el límite de 1 MiB.'));
  const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
  let bytes=0,json='';
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   bytes+=value.byteLength;
   if(bytes>LIMIT){controller.abort();problem(tr('La galería supera el límite de 1 MiB.'))}
   json+=decoder.decode(value,{stream:true});
  }
  const incoming=gallery(JSON.parse(json+decoder.decode()));
  const previous=current();
  if(incoming.revision<=previous.revision)return false;
  for(const t of incoming.templates){
   const old=previous.templates.find(x=>x.id===t.id);
   if(old&&(t.version<old.version||t.version===old.version&&JSON.stringify(t)!==JSON.stringify(old)))
    problem(tr('La versión de una plantilla no coincide con su contenido.'));
  }
  localStorage.setItem(CACHE,JSON.stringify(incoming));
  return true;
 }catch(e){
  if(e instanceof TypeError||e?.name==='AbortError')problem(tr('Sin conexión con la galería. Puedes usar la última copia disponible.'));
  if(e?.name==='QuotaExceededError')problem(tr('Falta espacio para actualizar. Se conserva tu galería.'));
  problem(tr('No se pudo validar la actualización. Se conserva la galería anterior.'));
 }finally{clearTimeout(timer)}
}
function credits(t){
 const result=[...t.credits];
 if(t.author)result.push([t.name,t.author,t.license].filter(Boolean).join(' · '));
 return [...new Set(result)];
}
// Avoid disclosing the project prefix and paths on export. A recipient
// explicitly chooses the replacement for each custom resource.
function share(t,author,license){
 author=author.trim();license=license.trim();
 if(!author||!license)problem(tr('Indica el autor y la licencia antes de compartir.'));
 const clean=model.validate(t);
 if(clean.author&&author!==clean.author||clean.license&&license!==clean.license)problem(tr('Conserva la autoría y la licencia de la plantilla original.'));
 const bindings=Object.create(null);
 model.refs(clean).forEach(({id,kind},i)=>bindings[id]='plantilla:'+(kind==='block'?'bloque':'objeto')+'_'+(i+1));
 const packBindings=Object.create(null);
 model.settingRefs(clean).forEach(({id},i)=>packBindings[id]='plantilla:setting_'+(i+1));
 const o=model.materialize(clean,{name:clean.options.name,namespace:'plantilla',slug:'ejemplo',bindings,packBindings});
 if(clean.kind==='settings'){
  let i=0;
  for(const s of o.settings)if(s.name)s.name='plantilla:setting_'+(++i);
 }
 const result=model.create(clean.kind,o,{...clean,author,license});
 const json=JSON.stringify(result);
 model.parse(json);
 return json;
}
globalThis.MobileTemplateStore={repo,readLocal,save,remove,supports,gallery,current,update,credits,share};
})();
