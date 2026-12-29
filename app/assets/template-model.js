// Bridge Mobile · IMe · GPL-3.0. Portable, declarative workshop templates.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
const FORMAT='bridge-template/1', MAX_BYTES=96*1024, MIN='1.21.130';
const params={
 item:['texture','stack','shiny','art'],
 block:['texture','light','seconds','art'],
 entity:['texture','health','speed'],
 recipe:['mode','grid','result','count'],
 script:['flow']
};
const kinds={item:'Objeto',block:'Bloque',entity:'Gólem',recipe:'Receta',script:'Evento'};
const keys=['format','id','version','kind','name','description','category','level','minVersion','author','license','credits','options','fields'];
const reserved=['__proto__','prototype','constructor'];
const fail=message=>{throw Error(message)};
const malformed=()=>fail(tr('La plantilla contiene campos desconocidos o datos no admitidos.'));
const has=(o,k)=>Object.hasOwn(o,k);

// Accept plain data only. Check descriptors before reading properties, and
// rebuild the document from known fields before serializing or invoking builders.
function record(o,allowed){
 if(!o||typeof o!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(o)))malformed();
 for(const k of Reflect.ownKeys(o)){
  const d=Object.getOwnPropertyDescriptor(o,k);
  if(typeof k!=='string'||!d.enumerable||!has(d,'value')||reserved.includes(k)||(allowed&&!allowed.includes(k)))malformed();
 }
 return o;
}
function list(a,max,map){
 if(!Array.isArray(a)||a.length>max||Reflect.ownKeys(a).length!==a.length+1)malformed();
 const out=[];
 for(let i=0;i<a.length;i++){
  const d=Object.getOwnPropertyDescriptor(a,i);
  if(!d?.enumerable||!has(d,'value'))malformed();
  out.push(map(d.value));
 }
 return out;
}
function text(s,max,required=false){
 if(typeof s!=='string'||s.length>max||required&&!s.trim())fail(tr('Revisa el texto de la plantilla. El límite es de ')+max+' caracteres.');
 // Progress counters such as «3/5» are common in messages.
 const plain=s.replace(/\b(\d+)\/(\d+)\b/g,'$1⁄$2');
 if(/[\x00-\x1f\x7f-\x9f\u2028-\u202e\u2066-\u2069\\]|<\s*[!/a-z]|\b(?:javascript|vbscript|file|content|data)\s*:|\/\S|\S\//i.test(plain))
  fail(tr('Usa texto sencillo sin etiquetas, rutas ni enlaces.'));
 return s;
}
function title(s){
 text(s,56,true);
 if(/[#=]/.test(s))fail(tr('Escribe un nombre sin # ni =.'));
 return s.trim();
}
function checkKind(kind){
 if(typeof kind!=='string'||!has(params,kind))fail(tr('Elige una plantilla de objeto, bloque, gólem, receta o evento.'));
}
function resource(id){
 if(typeof id!=='string'||!/^[a-z0-9_-][a-z0-9_.-]{0,127}:[a-z0-9_-][a-z0-9_.-]{0,127}$/.test(id)||id.includes('..'))
  fail(tr('Usa un identificador de recurso como minecraft:stone, sin rutas.'));
 return id;
}
function step(n,node){
 record(n);
 if(typeof n.type!=='string'||!has(FlowModel.titles,n.type))fail(tr('El evento contiene un paso desconocido.'));
 const allowed=Object.keys(FlowModel.newStep(n.type));
 if(n.type==='call')allowed.push('key');
 const ports=node?MobileFlowEngine.ports(n):[];
 if(node)allowed.push('id','x','y',...ports);
 const copy={};
 for(const [key,value] of Object.entries(n)){
  if(!allowed.includes(key))malformed();
  if(ports.includes(key)&&value===undefined)continue;
  if(value!==null&&typeof value!=='string'&&!Number.isFinite(value))malformed();
  copy[key]=value;
 }
 if(['item','give','block'].includes(n.type))resource(n.value);
 if(has(n,'message'))text(n.message,130,true);
 return copy;
}
function graph(flow){
 record(flow,['v','nodes','functions']);
 if(flow.v!==1)fail(tr('Esta versión de evento no es compatible.'));
 const f={v:1,nodes:list(flow.nodes,40,n=>step(n,true))};
 if(has(flow,'functions'))f.functions=list(flow.functions,8,g=>{
  record(g,['id','name','steps']);
  if(typeof g.id!=='string')malformed();
  return {id:g.id,name:text(g.name,56,true),steps:list(g.steps,8,s=>step(s,false))};
 });
 MobileFlowEngine.validate(f);
 return f;
}
function options(kind,o){
 record(o,['name',...params[kind]]);
 const out={name:title(o.name)};
 for(const key of params[kind]){
  if(key==='art'&&!has(o,key))continue;
  if(key==='flow')out.flow=graph(o.flow);
  else if(key==='grid')out.grid=list(o.grid,9,id=>id===null?null:resource(id));
  else{
   const v=o[key];
   if(!['boolean','string'].includes(typeof v)&&!Number.isFinite(v))malformed();
   out[key]=v;
  }
 }
 // Build in memory to use the same constraints as the editor. No project
 // folders, original card IDs, scripts or local material labels are needed.
 const trial={...out,id:'taller:plantilla'};
 if(kind==='recipe')MobileRecipes.build(trial);
 if(kind==='entity'){
  MobileEntity.build(trial);
  if(![0,0.1,0.2,0.35].includes(out.speed))fail(tr('Elige una de las velocidades del taller para el gólem.'));
 }
 if(kind==='item'||kind==='block'){
  BedrockBasics[kind].build(trial);
  if(kind==='block'&&(out.seconds<0.1||out.seconds>10||!Number.isInteger(out.seconds*10)))
   fail(tr('Elige un tiempo de rotura de 0,1 a 10 segundos, con un decimal como máximo.'));
  if(has(out,'art'))MobileArt.validate(out,kind);
 }
 return out;
}
function checkSize(s){
 if(s.length>MAX_BYTES||new TextEncoder().encode(s).length>MAX_BYTES)
  fail(tr('La plantilla supera el límite de 96 KiB.'));
}
function validate(t){
 record(t,keys);
 if(t.format!==FORMAT)fail(tr('Elige un archivo de plantilla compatible con bridge Mobile.'));
 checkKind(t.kind);
 if(typeof t.id!=='string'||!/^[a-z0-9_-]{1,80}$/.test(t.id)||reserved.includes(t.id))fail(tr('Usa un ID de plantilla con hasta 80 minúsculas, números y guiones.'));
 if(!Number.isSafeInteger(t.version)||t.version<1)fail(tr('La versión de la plantilla debe ser un número entero positivo.'));
 const {description='',category=kinds[t.kind],level='Básico',minVersion=MIN,author='',license='',credits=[],fields=[]}=t;
 if(!['Básico','Intermedio','Avanzado'].includes(level))fail(tr('Elige un nivel de dificultad de la lista.'));
 if(typeof minVersion!=='string'||!/^1\.[1-9]\d{0,3}\.(?:0|[1-9]\d{0,3})$/.test(minVersion))fail(tr('Usa una versión de Minecraft como ')+MIN+'.');
 const [,minor,patch]=minVersion.split('.').map(Number);
 if(minor<21||minor===21&&patch<130)fail(tr('La plantilla necesita Minecraft ')+MIN+tr(' o posterior.'));
 const quick=list(fields,64,f=>{
  if(typeof f!=='string'||!/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(f)||reserved.includes(f))fail(tr('Revisa los nombres de los ajustes rápidos.'));
  return f;
 });
 if(new Set(quick).size!==quick.length)fail(tr('Hay ajustes rápidos repetidos.'));
 const clean={format:FORMAT,id:t.id,version:t.version,kind:t.kind,name:title(t.name),
  description:text(description,280),category:text(category,40,true).trim(),level,minVersion,
  author:text(author,64).trim(),license:text(license,80).trim(),credits:list(credits,16,c=>text(c,220,true).trim()),
  options:options(t.kind,t.options),fields:quick};
 checkSize(JSON.stringify(clean));
 return clean;
}
function parse(raw){
 if(typeof raw!=='string')fail(tr('Elige un archivo de plantilla en formato JSON.'));
 checkSize(raw);
 let doc;
 try{doc=JSON.parse(raw)}catch{fail(tr('No se pudo leer la plantilla. Comprueba el archivo JSON.'))}
 return validate(doc);
}
function create(kind,o,meta={}){
 checkKind(kind);
 record(o);
 record(meta);
 const name=meta.name??o.name??kinds[kind];
 const src={name:o.name??name};
 for(const k of params[kind])if(has(o,k)&&o[k]!==undefined)src[k]=o[k];
 if(kind==='script'&&!src.flow){
  if(!['message','bar','xp'].includes(o.action)||o.action==='xp'&&!['number','string'].includes(typeof o.amount))
   fail(tr('Abre un evento del editor visual para crear tu plantilla.'));
  src.flow=FlowModel.legacy(o);
 }
 if(src.art==null||src.art==='')delete src.art;
 const auto=CreationFiles.slug(title(name))||kind;
 const id=meta.id??(reserved.includes(auto)?kind+'_'+auto:auto);
 const t={format:FORMAT,id,version:meta.version??1,kind,name,options:src};
 for(const k of ['description','category','level','minVersion','author','license','credits','fields'])if(has(meta,k))t[k]=meta[k];
 return validate(t);
}
function resources(kind,o,replace){
 if(kind==='recipe'){
  o.grid=o.grid.map(id=>id===null?null:replace(id,'item'));
  o.result=replace(o.result,'item');
 }
 if(kind==='script'){
  const visit=n=>{
   if(['item','give','block'].includes(n.type))n.value=replace(n.value,n.type==='block'?'block':'item');
  };
  o.flow.nodes.forEach(visit);
  for(const group of o.flow.functions||[])group.steps.forEach(visit);
 }
}
function refs(t){
 const {kind,options:o}=validate(t), types=new Map();
 resources(kind,o,(id,type)=>{
  if(!id.startsWith('minecraft:')&&types.get(id)!=='block')types.set(id,type);
  return id;
 });
 return Array.from(types,([id,kind])=>({id,kind}));
}
function materialize(t,settings={}){
 const {kind,options:o}=validate(t);
 record(settings);
 const {name=o.name,namespace='taller',bindings={}}=settings;
 const cleanName=title(name), auto=CreationFiles.slug(cleanName)||kind;
 const slug=settings.slug??(CreationFiles.valid(auto)?auto:(kind+'_'+auto).slice(0,48));
 if(![namespace,slug].every(s=>typeof s==='string'&&CreationFiles.valid(s)))fail(tr('Revisa el prefijo y el identificador de tu nueva creación.'));
 record(bindings);
 resources(kind,o,id=>{
  if(has(bindings,id))return resource(bindings[id]);
  if(!id.startsWith('minecraft:'))fail(tr('Vincula el recurso ')+id+tr(' antes de usar la plantilla.'));
  return id;
 });
 o.name=cleanName;
 return {...options(kind,o),namespace,slug,...(kind==='recipe'?{labels:{}}:{})};
}
globalThis.MobileTemplateModel={FORMAT,MAX_BYTES,create,validate,parse,refs,materialize};
})();
