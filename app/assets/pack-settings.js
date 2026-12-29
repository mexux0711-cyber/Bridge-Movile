// IMe · Bridge Mobile · GPL-3.0. The editor works on plain data until review.
(() => {
'use strict';
const F=CreationFiles, tr=globalThis.BridgeLocale?.text||(s=>s);
const copy=o=>JSON.parse(JSON.stringify(o));
const json=o=>JSON.stringify(o,null,2)+'\n';
const bad=()=>{throw Error(tr('Revisa el JSON. No se sobrescriben comentarios, claves repetidas ni números imprecisos.'))};
function parse(raw){
 // Reject ambiguous input instead of losing data during a JSON round trip.
 try{
  const data=JSON.parse(raw,(k,v)=>{if(typeof v==='number'&&(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v)))bad();return v});
  const frames=[];
  for(const [token] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?[ \t]*|[{}]/g)){
   if(token==='{')frames.push(new Set());
   else if(token==='}')frames.pop();
   else if(token.trim().endsWith(':')){
    const key=JSON.parse(token.trim().slice(0,-1));
    if(frames.at(-1).has(key))bad();
    frames.at(-1).add(key);
   }
  }
  return data;
 }catch{bad()}
}
function migrate(data,author){
 if(data.format_version!==2)throw Error(tr('La migración requiere un manifiesto de versión 2.'));
 const m=copy(data);
 function versions(obj,keys){
  if(!obj||typeof obj!=='object')bad();
  for(const k of keys)if(Array.isArray(obj[k])){
   if(obj[k].length!==3||!obj[k].every(n=>Number.isInteger(n)&&n>=0))bad();
   obj[k]=obj[k].join('.');
  }
 }
 m.format_version=3;
 versions(m.header,['version','min_engine_version','base_game_version']);
 for(const row of [...(m.modules||[]),...(m.dependencies||[])])versions(row,['version']);
 for(const sub of m.subpacks||[]){
  if(!Object.hasOwn(sub,'memory_tier'))continue;
  if(!Number.isInteger(sub.memory_tier)||sub.memory_tier<0||sub.memory_tier>5||
    sub.memory_performance_tier!==undefined&&sub.memory_performance_tier!==sub.memory_tier)throw Error(tr('Revisa memory_tier en subpacks antes de migrar.'));
  sub.memory_performance_tier=sub.memory_tier;delete sub.memory_tier;
 }
 if(typeof m.metadata?.authors==='string')m.metadata.authors=[m.metadata.authors];
 if(author?.trim()&&!m.metadata?.authors?.length){
  m.metadata??={};
  if(typeof m.metadata!=='object'||Array.isArray(m.metadata)||m.metadata.authors!=null&&!Array.isArray(m.metadata.authors))bad();
  m.metadata.authors=[author.trim()];
 }
 return m;
}
function id(namespace,label,rows){
 const prefix=F.slug(namespace)||'addon', stem=F.slug(label)||'setting';
 const base=(prefix==='minecraft'?'addon':prefix)+':'+stem;
 let result=base;
 for(let n=2;rows.some(x=>x?.name===result);n++)result=base+'_'+n;
 return result;
}
function history(initial){
 const undo=[],redo=[];
 let state=copy(initial);
 return {
  get state(){return state},get canUndo(){return !!undo.length},get canRedo(){return !!redo.length},
  edit(fn){
   const next=copy(state);fn(next);
   if(JSON.stringify(state)===JSON.stringify(next))return;
   undo.push(state);if(undo.length>32)undo.shift();redo.length=0;state=next;
  },
  undo(){if(undo.length){redo.push(state);state=undo.pop()}},
  redo(){if(redo.length){undo.push(state);state=redo.pop()}}
 };
}
const locale=/^[a-z]{2,3}_[A-Z]{2}$/;
const keyPattern=/^[a-zA-Z0-9_.:-]+$/;
function lang(raw,key,value){
 if(!keyPattern.test(key)||typeof value!=='string'||/[\r\n\t\0]|##/.test(value))throw Error(tr('Usa una clave sencilla y una sola línea por traducción.'));
 const text=raw||'',lines=text.split(/(\r?\n)/),matches=[];
 for(let i=0;i<lines.length;i+=2)if(lines[i].startsWith(key+'='))matches.push(i);
 if(matches.length>1)throw Error(tr('Clave de traducción repetida')+' · '+key);
 const line=key+'='+value;
 if(!matches.length){
  const eol=text.includes('\r\n')?'\r\n':'\n';
  return text+(text&&!text.endsWith('\n')?eol:'')+line+eol;
 }
 const i=matches[0];
 lines[i]=line+(lines[i].match(/\s*##.*$/)?.[0]||'');
 return lines.join('');
}
async function read(pr,path){
 const fs=pr.fileSystem;
 if(!await fs.fileExists(path))return null;
 const file=await fs.readFile(path);
 if(file.size>1048576)throw Error(tr('El archivo es demasiado grande para el taller.')+' '+path);
 return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
}
async function load(pr,pack){
 const root=F.root(pr,pack);
 if(!root||!['BP','RP'].includes(pack))bad();
 const path=root+'/manifest.json',raw=await read(pr,path);
 if(raw===null)throw Error(tr('Falta el manifiesto.')+' '+path);
 const manifest=parse(raw.replace(/^\uFEFF/,''));
 if(!manifest?.header||!Array.isArray(manifest.modules)||manifest.settings!==undefined&&!Array.isArray(manifest.settings))bad();
 const backup='bridge-mobile-'+pack+'-v2-backup.json';
 const available=await pr.fileSystem.fileExists(backup);
 return {pr,root,pack,path,raw,manifest,backup,available};
}
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
async function plan(session,next,translations){
 const {pr,raw,path,manifest,backup,available,root}=session;
 const ops=[];
 const add=(file,before,after)=>{
  if(after!==before){
   if(new TextEncoder().encode(after).length>1048576)throw Error(tr('El archivo es demasiado grande para el taller.')+' '+file);
   ops.push({path:file,before,after});
  }
 };
 const locales=Object.keys(translations).filter(k=>Object.keys(translations[k]).length);
 if(locales.length){
  const list=root+'/texts/languages.json',old=await read(pr,list);
  const langs=old===null?[]:parse(old.replace(/^\uFEFF/,''));
  if(!Array.isArray(langs)||!langs.every(x=>typeof x==='string'))bad();
  const count=langs.length;
  for(const code of locales){
   if(!locale.test(code))bad();
   const file=root+'/texts/'+code+'.lang',before=await read(pr,file);
   let after=before||'';
   const bom=after.startsWith('\uFEFF')?'\uFEFF':'';
   after=after.slice(bom.length);
   for(const [key,value] of Object.entries(translations[code]))after=lang(after,key,value);
   add(file,before,bom+after);
   if(!langs.includes(code))langs.push(code);
  }
  if(langs.length!==count)add(list,old,json(langs));
 }
 if(JSON.stringify(next)!==JSON.stringify(manifest))add(path,raw,(raw.startsWith('\uFEFF')?'\uFEFF':'')+json(next));
 if(manifest.format_version===2&&next.format_version===3){
  if(available)throw Error(tr('Ya existe una copia de migración.')+' '+backup);
  const restore=[];
  for(const op of ops)restore.push({file:op.path.slice(root.length+1),before:op.before,hash:await digest(op.after)});
  const data=json({format:'bridge-mobile/migration-1',uuid:manifest.header.uuid,restore});
  add(backup,null,data);
  ops.unshift(ops.pop());
 }
 return ops;
}
async function revert(session){
 const {pr,backup,root,manifest}=session;
 const raw=await read(pr,backup),data=parse(raw||'');
 if(data?.format!=='bridge-mobile/migration-1'||data.uuid!==manifest.header.uuid||!Array.isArray(data.restore))bad();
 const seen=new Set(),ops=[];
 for(const {file,before,hash} of data.restore){
  if(typeof file!=='string'||! /^(?:manifest\.json|texts\/(?:languages\.json|[a-z]{2,3}_[A-Z]{2}\.lang))$/.test(file)||
    seen.has(file)||before!==null&&typeof before!=='string')bad();
  seen.add(file);
  if(file==='manifest.json'){
   const old=parse((before||'').replace(/^\uFEFF/,''));
   if(old?.format_version!==2||old.header?.uuid!==data.uuid)bad();
  }
  const path=root+'/'+file,now=await read(pr,path);
  if(now===null||await digest(now)!==hash)throw Error(tr('El archivo cambió después de migrar. Revisa la copia antes de restaurar.')+' '+path);
  ops.push({path,before:now,after:before});
 }
 if(!seen.has('manifest.json'))bad();
 ops.push({path:backup,before:raw,after:null});
 return ops;
}
globalThis.PackSettings={parse,migrate,id,history,lang,read,load,plan,revert,copy,locale,keyPattern};
})();
