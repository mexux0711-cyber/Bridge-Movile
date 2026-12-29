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
