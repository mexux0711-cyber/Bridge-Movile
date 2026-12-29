// Bridge Mobile · IMe · GPL-3.0
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
for(const file of ['blocks','entity','events','flow-engine','flow-model','recipes','pixel-art',
 'creation-files','template-model','template-starters','template-store'])require('../app/assets/'+file+'.js');

const store=MobileTemplateStore, model=MobileTemplateModel, limit=1024*1024;
const seed={format:'bridge-gallery/1',revision:1,templates:MobileTemplateStarters.community()};
const catalog=fs.readFileSync(path.join(__dirname,'../community.json'),'utf8');
assert.ok(Buffer.byteLength(catalog)<=limit);
const published=store.gallery(JSON.parse(catalog));
if(published.revision===1)assert.deepEqual(published,seed);
const [example]=seed.templates;
const batch=Array.from({length:101},(_,i)=>({...example,id:'copia_'+i}));
assert.equal(store.gallery({...seed,templates:batch.slice(1)}).templates.length,100);
for(const wrong of [null,{}, {...seed,format:'bridge-gallery/2'}, {...seed,revision:0},
 {...seed,revision:1.1}, {...seed,revision:'2'}, {...seed,extra:true}, {...seed,templates:{}},
 ...[batch,[example,example],[{...example,author:' '}],[{...example,license:''}],
 [{...example,options:{script:'error'}}]].map(templates=>({...seed,templates}))
])assert.throws(()=>store.gallery(wrong));
for(const [version,ok] of [['1.21.129',false],['1.21.130',true],['1.26.70',true],['1.21',false],['sin versión',false]])
 assert.equal(store.supports(version,'1.21.130'),ok);

// In-memory storage only. Project records and unreadable rows must survive.
const cache='bridge.gallery.v1', prefix='bridge.templates.v1.', project='workshop.v3.Privado';
const data=new Map([[project,'proyecto'],[prefix+'roto','{'],[prefix+'invalido','{"t":{}}']]);
let full=false;
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
 get length(){return data.size},key:i=>[...data.keys()][i]??null,
 getItem:key=>data.get(key)??null,removeItem:key=>data.delete(key),
 setItem(key,value){
  if(full)throw new DOMException('Quota','QuotaExceededError');
  data.set(key,String(value));
 }
}});
if(!globalThis.crypto)globalThis.crypto=require('node:crypto').webcrypto;
assert.deepEqual(store.readLocal(),{rows:[],unread:2});
const saved=store.save(example,'community');
assert.equal(store.save(example,'community').exists,true);
const copy=store.save(example,'local');
assert.notEqual(saved.key,copy.key);
copy.t.options.flow.nodes.length=0;
assert.deepEqual(store.readLocal().rows.find(r=>r.key===copy.key).t,example);
assert.throws(()=>store.remove({key:project}));
assert.throws(()=>store.remove({key:cache}));
store.remove(copy);
assert.deepEqual(store.readLocal(),{rows:[saved],unread:2});
assert.throws(()=>store.save({...example,url:'archivo'},'local'));
full=true;
assert.throws(()=>store.save(example,'local'),/espacio/);
full=false;
for(let i=0;i<99;i++)data.set(prefix+i,JSON.stringify({origin:'local',time:i,t:batch[i]}));
assert.equal(store.readLocal().rows.length,100);
assert.equal(store.readLocal().rows[0].key,saved.key);
assert.throws(()=>store.save(batch[99],'local'),/100/);
assert.equal(store.save(example,'community').key,saved.key);
for(let i=0;i<99;i++)data.delete(prefix+i);

// Custom references become reusable placeholders, including repeated ingredients
// and references inside a function. Never expose old project IDs on export.
const license='GPL-3.0-only',author='IMe';
const wood='privado:arbol', key='privado:llave', vanilla='minecraft:stick';
const recipe=model.create('recipe',{name:'Cofre',mode:'shaped',result:key,count:1,
 grid:[wood,null,wood,null,vanilla,null,null,null,null]},{credits:['Diseño · IMe · GPL-3.0-only']});
const flow=FlowModel.clone(example.options.flow);
flow.nodes.find(n=>n.type==='block').value=wood;
flow.functions[0].steps.push({type:'give',value:key,amount:1});
const script=model.create('script',{name:'Celebración',flow});
assert.throws(()=>store.share(recipe,' ',license));
assert.throws(()=>store.share(recipe,author,' '));
assert.throws(()=>store.share(example,'Otro autor',license),/autoría/);
assert.throws(()=>store.share(example,author,'CC0'),/licencia/);
assert.deepEqual(model.parse(store.share(example,author,license)),example);
for(const t of [recipe,script]){
 const before=JSON.stringify(t),raw=store.share(t,' IMe ',license);
 assert.doesNotMatch(raw,/privado|arbol|llave/);
 const clean=model.parse(raw);
 assert.equal(clean.author,author);
 assert.equal(clean.license,license);
 assert.deepEqual(clean.credits,t.credits);
 const refs=model.refs(clean);
 assert.equal(refs.length,2);
 assert.equal(refs[0].kind,t===recipe?'item':'block');
 assert.ok(refs.every(r=>r.id.startsWith('plantilla:')));
 assert.throws(()=>model.materialize(clean),/Vincula/);
 const restored=model.materialize(clean,{bindings:{[refs[0].id]:wood,[refs[1].id]:key}});
 for(const [k,v] of Object.entries(t.options))assert.deepEqual(restored[k],v);
 assert.equal(JSON.stringify(t),before);
}
const attribution=store.credits(example);
assert.deepEqual(attribution,[example.name+' · '+author+' · '+license]);
assert.deepEqual(store.credits({...example,credits:attribution}),attribution);
assert.deepEqual(store.credits(recipe),recipe.credits);

// No traffic leaves this process. Every failure must retain the last validated copy.
let respond,request;
globalThis.fetch=async(url,options)=>{
 request={url,options};
 return respond(options.signal);
};
const json=doc=>new Response(JSON.stringify(doc));
async function rejected(mock,error=/galería|espacio/){
 respond=mock;
 const before=new Map(data);
 await assert.rejects(store.update(),error);
 assert.deepEqual(data,before);
}
async function updates(){
 assert.equal(request,undefined);
 assert.deepEqual(store.current(),seed);
 for(const invalid of ['{',JSON.stringify({...seed,revision:8,templates:[{}]})]){
  data.set(cache,invalid);
  assert.deepEqual(store.current(),seed);
 }
 data.delete(cache);
 assert.equal(request,undefined);

 const newer={...seed,revision:2,templates:[{...example,version:2,description:'¡Más premios!'}]};
 const bytes=Buffer.from(JSON.stringify(newer)),split=bytes.indexOf('¡')+1;
 respond=()=>new Response(new ReadableStream({start(c){
  c.enqueue(bytes.subarray(0,split));c.enqueue(bytes.subarray(split));c.close();
 }}));
 assert.equal(await store.update(),true);
 assert.equal(request.url,'https://raw.githubusercontent.com'+new URL(store.repo).pathname+'/main/community.json');
 const opts=request.options;
 assert.equal(opts.credentials,'omit');
 assert.equal(opts.referrerPolicy,'no-referrer');
 assert.equal(opts.redirect,'error');
 assert.equal(opts.cache,'no-store');
 assert.equal(opts.body,undefined);
 assert.deepEqual(store.current(),newer);
 assert.deepEqual(store.readLocal().rows,[saved]);
 for(const stale of [seed,newer]){
  respond=()=>json(stale);
  assert.equal(await store.update(),false);
 }
 for(const template of [example,{...newer.templates[0],name:'Sin nueva versión'}])
  await rejected(()=>json({...newer,revision:3,templates:[template]}));
 await rejected(()=>new Response(null,{status:204}));
 await rejected(()=>new Response('error',{status:500}));
 await rejected(()=>new Response('{'));
 await rejected(()=>new Response(Uint8Array.of(255)));
 await rejected(()=>{throw new TypeError('offline')},/Sin conexión/);
 const next={...newer,revision:3};
 await rejected(()=>new Response(JSON.stringify(next),{headers:{'Content-Length':String(limit+1)}}));
 const raw=JSON.stringify(next),exact=raw+' '.repeat(limit-Buffer.byteLength(raw));
 await rejected(()=>new Response(exact+' '));
 assert.equal(request.options.signal.aborted,true);
 full=true;
 await rejected(()=>json(next),/espacio/);
 full=false;
 assert.deepEqual(store.current(),newer);
 respond=()=>new Response(exact);
 assert.equal(await store.update(),true);
 assert.deepEqual(store.current(),next);

 // Trigger the timeout synchronously instead of waiting on the real network.
 const timer=globalThis.setTimeout;
 let expire;
 globalThis.setTimeout=callback=>{expire=callback};
 try{
  const pending=rejected(signal=>new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>reject(signal.reason));
  }),/Sin conexión/);
  expire();
  await pending;
 }finally{globalThis.setTimeout=timer}
 assert.deepEqual(store.current(),next);

 // A slow response must not roll back a newer copy from a concurrent update.
 let finish;
 respond=()=>new Promise(resolve=>{finish=resolve});
 const slow=store.update();
 const latest={...next,revision:5};
 respond=()=>json(latest);
 assert.equal(await store.update(),true);
 finish(json({...next,revision:4}));
 assert.equal(await slow,false);
 assert.deepEqual(store.current(),latest);
 assert.equal(data.get(project),'proyecto');
 assert.deepEqual(store.readLocal(),{rows:[saved],unread:2});
 console.log('Template store passed. Local copies, sharing, catalog validation, offline use and streamed updates.');
}
updates().catch(error=>{console.error(error);process.exitCode=1});
