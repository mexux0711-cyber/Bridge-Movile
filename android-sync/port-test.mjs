// The real WebView adapter talking to a simulated Android message peer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {MessageChannel} from 'node:worker_threads';
const code=fs.readFileSync(process.argv[2] || new URL('../app/assets/android.js',import.meta.url),'utf8');
const url='https://appassets.androidplatform.net/index.html';
function editor(href=url,frame=false){
 const listeners=new Map();
 const context={navigator:{},location:{href},AndroidExport:{},Blob,Uint8Array,atob,btoa,setTimeout,clearTimeout,
  HTMLAnchorElement:class {},addEventListener:(type,f)=>listeners.set(type,f),
  removeEventListener:(type)=>listeners.delete(type)};
 context.window=context;
 context.top=frame?{}:context;
 vm.runInNewContext(code,context);
 return {context,listeners};
}
assert.equal(editor(url,true).context.MinecraftTarget,undefined);
assert.equal(editor('https://example.test/index.html').context.MinecraftTarget,undefined);
assert.equal(editor(url+'#fake').context.MinecraftTarget,undefined);
const {context,listeners}=editor();
const nonce='34567890-abcd-4000-a123-123456789abc';
assert.equal(context.connectMinecraftTarget('any'),false);
assert.equal(context.connectMinecraftTarget(nonce),true);
assert.equal(context.connectMinecraftTarget,undefined);
const {port1,port2}=new MessageChannel();
listeners.get('message')({data:'other-token',ports:[port2]});
assert.ok(listeners.has('message'));
listeners.get('message')({data:nonce,ports:[port2]});
assert.equal(listeners.size,0);
const calls=[];
const root={id:'example',label:'com.mojang'};
const manifest={header:{uuid:'c8dc92a1-d17f-4256-a719-849bd4efa93c'}};
const path='development_behavior_packs/My Pack/scripts/events.js';
const probe=new Uint8Array(49152*3+256).map((_,i)=>i%256);
const sha=bytes=>bytes?createHash('sha256').update(bytes).digest('hex'):null;
const packs=Array.from({length:530},(_,i)=>({path:'behavior_packs/Prueba_'+i+' · 狐',manifest}));
let installed=false,busy=false,exists=true,contents=null,stream=null,parts,writing=null,handedOff=null;
port1.on('message',message=>{
 const r=JSON.parse(message);
 calls.push(r.op);
 let result=null,error;
 switch(r.op){
  case 'indicate':assert.equal(r.label,'Conectado');break;
  case 'game':result=installed;break;
  case 'pick':result=exists?root:null;break;
  case 'list':result=exists?[root]:[];break;
  case 'scan':stream=Buffer.from(JSON.stringify(packs));result=true;break;
  case 'read':stream=contents;result=stream!==null;break;
  case 'next':
   if(stream.length){result=stream.subarray(0,49152).toString('base64');stream=stream.subarray(49152)}
   break;
  case 'hashes':result=r.paths.map(p=>p===path?sha(contents):null);break;
  case 'write':
  case 'deploy':
   if(r.op==='deploy'&&!installed){result=false;break}
   assert.equal(writing,null);
   writing=r;parts=[];result=true;break;
  case 'push':
   assert.ok(r.data.length<=65536);parts.push(Buffer.from(r.data,'base64'));
   if(busy)error='busy';break;
  case 'end':{
   const bytes=Buffer.concat(parts);
   assert.equal(bytes.length,writing.size);
   if(writing.op==='write'){
    if(writing.expected!==sha(contents))error='conflict';
    else contents=bytes;
   }else{handedOff={name:writing.name,bytes};result=true}
   writing=null;break;
  }
  case 'abort':writing=null;break;
  case 'remove':assert.equal(r.expected,sha(contents));contents=null;break;
  case 'open':if(!exists)error='permission';else result=true;break;
  case 'release':exists=false;break;
  default:throw Error('Unknown operation '+r.op);
 }
 port1.postMessage(JSON.stringify({result,error}));
});
const target=context.MinecraftTarget;
try{
 await target.indicate('Conectado');
 assert.equal((await target.pick()).id,root.id);
 assert.equal((await target.list())[0].label,root.label);
 assert.equal(await target.open(root.id),true);
 assert.equal(JSON.stringify(await target.scan(root.id)),JSON.stringify(packs));
 assert.equal(await target.read(root.id,path),null);
 busy=true;
 await assert.rejects(target.write(root.id,path,null,probe),/busy/);busy=false;
 assert.equal(calls.at(-1),'abort');
 assert.equal(contents,null);
 const [,bytes,hashes]=await Promise.all([target.write(root.id,path,null,probe),
  target.read(root.id,path),target.hashes(root.id,[path,'other'])]);
 assert.deepEqual(bytes,probe);
 assert.deepEqual(Array.from(hashes),[sha(probe),null]);
 await assert.rejects(target.write(root.id,path,null,new Uint8Array()),/conflict/);
 assert.equal(sha(contents),sha(probe));
 await target.write(root.id,path,sha(probe),new Uint8Array());
 assert.equal((await target.read(root.id,path)).length,0);
 await target.write(root.id,path,sha(contents),null);
 assert.equal(contents,null);
 assert.equal(await target.game(),false);
 const blob=new Blob([probe]);
 assert.equal(await target.deploy(blob,'pack.mcaddon'),false);
 assert.equal(handedOff,null);
 installed=true;
 assert.equal(await target.game(),true);
 assert.equal(await target.deploy(blob,'pack.mcaddon'),true);
 assert.equal(handedOff.name,'pack.mcaddon');
 assert.equal(sha(handedOff.bytes),sha(probe));
 await target.release(root.id);
 assert.equal(await target.pick(),null);
 assert.equal((await target.list()).length,0);
 await assert.rejects(target.open(root.id),/permission/);
 console.log('Android port tests passed, including frame isolation, multi-chunk transfers, permission loss and Quick Deploy handoff.');
}finally{port1.close();port2.close()}
