// IMe - Android integration, GPL-3.0
Object.defineProperty(navigator,'userAgentData',{value:undefined});
const originalClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function(){
 if(!this.download || !this.href.startsWith('blob:') || !window.AndroidExport) return originalClick.call(this);
 const name=this.download, pending=fetch(this.href);
 (async()=>{
   const blob=await (await pending).blob();
   if(!AndroidExport.begin(name,blob.size)) throw Error(BridgeLocale.text('Exportación ocupada o archivo demasiado grande'));
   try {
    for(let i=0;i<blob.size;i+=49152){
     const data=new Uint8Array(await blob.slice(i,i+49152).arrayBuffer());
     if(!AndroidExport.write(btoa(String.fromCharCode(...data)))) throw Error(BridgeLocale.text('Error al preparar el archivo'));
    }
    AndroidExport.finish();
   }catch(e){AndroidExport.cancel();throw e}
 })().catch(e=>alert(e.message));
};

// A JavascriptInterface would expose private tree permissions to every iframe.
// The activity gives a one-time MessagePort only to this exact top-level page.
(()=>{
 if(window!==top || location.href!=='https://appassets.androidplatform.net/index.html' || !window.AndroidExport)return;
 let port, pending, nativeReady, tail=Promise.resolve();
 const ready=new Promise(resolve=>{nativeReady=resolve});
 window.connectMinecraftTarget=nonce=>{
  if(port || typeof nonce!=='string' || !/^[0-9a-f-]{36}$/.test(nonce))return false;
  delete window.connectMinecraftTarget;
  function connect(event){
   if(event.data!==nonce || event.ports.length!==1)return;
   window.removeEventListener('message',connect);
   port=event.ports[0];
   port.onmessage=({data})=>{
    if(!pending)return;
    const {resolve,reject}=pending; pending=null;
    try{
     const {result,error}=JSON.parse(data);
     if(error)reject(Error(error));else resolve(result);
    }catch{reject(Error('unsafe'))}
   };
   nativeReady();
  }
  window.addEventListener('message',connect);
  return true;
 };
 function call(op,args={}){
  return new Promise((resolve,reject)=>{
   if(pending)throw Error('busy');
   const message=JSON.stringify({...args,op});
   pending={resolve,reject};
   try{port.postMessage(message)}catch{pending=null;reject(Error('permission'))}
  });
 }
 function queued(task){
  const run=tail.then(async()=>{
   if(!port){
    let timer;
    try{await Promise.race([ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('permission')),5000)})])}
    finally{clearTimeout(timer)}
   }
   return task();
  });
  tail=run.catch(()=>{});
  return run;
 }
 async function read(op,args){
  if(!await call(op,args))return null;
  const parts=[];
  while(true){
   const data=await call('next');
   if(data===null)break;
   const raw=atob(data),bytes=new Uint8Array(raw.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
   parts.push(bytes);
  }
  const blob=new Blob(parts);
  if(op==='scan')return JSON.parse(await blob.text());
  return new Uint8Array(await blob.arrayBuffer());
 }
 async function upload(op,args,blob){
  if(!await call(op,{...args,size:blob.size}))return false;
  try{
   for(let i=0;i<blob.size;i+=49152){
    const part=new Uint8Array(await blob.slice(i,i+49152).arrayBuffer());
    await call('push',{data:btoa(String.fromCharCode(...part))});
   }
   return await call('end');
  }catch(error){await call('abort').catch(()=>{});throw error}
 }
 window.MinecraftTarget=Object.freeze({
  indicate:label=>queued(()=>call('indicate',{label})).catch(()=>{}),
  list:()=>queued(()=>call('list')),
  pick:()=>queued(()=>call('pick')),
  scan:id=>queued(()=>read('scan',{id})),
  hashes:(id,paths)=>queued(()=>call('hashes',{id,paths})),
  read:(id,path)=>queued(()=>read('read',{id,path})),
  write:(id,path,expected,data)=>queued(()=>{
   if(data===null)return call('remove',{id,path,expected});
   if(!(data instanceof Uint8Array))throw Error('unsafe');
   return upload('write',{id,path,expected},new Blob([data]));
  }),
  release:id=>queued(()=>call('release',{id})),
  open:id=>queued(()=>call('open',{id})),
  game:()=>queued(()=>call('game')),
  deploy:(blob,name)=>queued(()=>upload('deploy',{name},blob))
 });
})();
