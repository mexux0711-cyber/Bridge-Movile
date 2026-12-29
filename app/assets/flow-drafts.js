// Bridge Mobile · IMe · GPL-3.0. Local workspace only. Drafts never enter a pack.
(() => {
'use strict';
const books=new WeakMap();
const idOK=id=>typeof id==='string'&&/^n\d{1,5}$/.test(id);
const current=old=>JSON.stringify(old||null);
function readable(o){
 // Unfinished branches, disconnected steps and empty text are legitimate drafts.
 if(!o||!['name','slug','namespace'].every(k=>typeof o[k]==='string'))return false;
 const f=o.flow;
 if(f?.v!==1||!Array.isArray(f.nodes)||!f.nodes.length||f.nodes.length>40)return false;
 const ids=new Set(f.nodes.map(n=>n?.id));
 if(ids.size!==f.nodes.length||f.nodes.filter(n=>n?.type==='event').length!==1)return false;
 const groups=f.functions||[];
 if(!Array.isArray(groups)||groups.length>8)return false;
 for(const g of groups){
  if(!idOK(g?.id)||!Array.isArray(g.steps)||g.steps.length>8||!g.steps.length)return false;
  for(const step of g.steps)MobileFlowEngine.checkFields(step);
 }
 for(const n of f.nodes){
  if(!idOK(n?.id)||!Number.isFinite(n.x)||!Number.isFinite(n.y))return false;
  if(!['message','bar'].includes(n.type)||typeof n.message!=='string'||n.message.length>130)MobileFlowEngine.checkFields(n);
  if(n.type==='call'&&!groups.some(g=>g.id===n.key))return false;
  for(const port of FlowModel.ports(n))if(n[port]!=null&&!ids.has(n[port]))return false;
 }
 return true;
}
function book(pr){
 if(books.has(pr))return books.get(pr);
 const prefix='bridge.events.v1.'+JSON.stringify([pr.name,pr.bpUuid||pr.projectPath])+'.';
 const rows=new Map();
 let unread=0;
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(!key?.startsWith(prefix))continue;
   try{
    const row=JSON.parse(localStorage.getItem(key));
    if(!readable(row.o)||typeof row.origin!=='string'||!['guide','canvas'].includes(row.mode))throw Error();
    const base=JSON.parse(row.origin);
    if(base!==null&&typeof base?.slug!=='string')throw Error();
    rows.set(key,{...row,key,local:true});
   }catch{unread++}
  }
 }catch{unread++}
 function list(){return [...rows.values()].sort((a,b)=>b.time-a.time)}
 function find(old){if(old){const origin=current(old);return list().find(d=>d.origin===origin)}}
 function source(d){
  return CreationFiles.records(pr).find(r=>r.kind==='script'&&current(r.options)===d.origin)?.options;
 }
 function begin(o,old){
  const existing=list().find(d=>d.o===o);
  if(existing)return existing;
  return {key:prefix+crypto.randomUUID(),origin:current(old),o};
 }
 function forget(d){
  if(!d||!rows.has(d.key))return;
  // If removal fails, leave the entry visible so it can be retried.
  localStorage.removeItem(d.key);
  rows.delete(d.key);
 }
 function save(d,mode,manual){
  const {key,o,origin}=d;
  const old=JSON.parse(origin);
  if(old&&!old.flow)old.flow=FlowModel.legacy(old);
  if(old&&current(old)===current(o)){
   try{forget(d);return 'clean'}catch{return 'error'}
  }
  const time=Date.now();
  Object.assign(d,{time,mode,manual,local:false});
  rows.set(key,d);
  try{
   localStorage.setItem(key,JSON.stringify({o,origin,mode,manual,time}));
   d.local=true;
   return 'saved';
  }catch{return 'error'}
 }
 const result={list,find,source,begin,forget,save,unread};
 books.set(pr,result);
 return result;
}
globalThis.FlowDrafts={book};
})();
