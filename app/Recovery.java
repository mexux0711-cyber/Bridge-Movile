// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/** Policies and page scripts used only by the Android host. */
final class Recovery {
 static final int NORMAL=0, SAFE=1, BACKUP=2;
 // Only an interrupted first launch is eligible. No automatic restarts after
 // the editor became usable, on a crash, or during Safe Mode/backup.
 static boolean retryStartup(int mode,boolean ready,boolean foreground,boolean crash,boolean busy){
  return mode==NORMAL&&!ready&&foreground&&!crash&&!busy;
 }
 static final String MODULE="assets/main-eeb31a7b.js";
 static final int TIMEOUT=90000, SLOW_TIMEOUT=110000;
 static boolean modest(boolean lowRam,long bytes){
  return lowRam||bytes>0&&bytes<=3L*1024*1024*1024;
 }

 // The generated mobile.js holds a small language selector followed by
 // flat dictionaries. Keep every selector but stream only the active UI
 // dictionary into V8. No decoding, re-encoding or parsing on the UI thread.
 // If the generator changes shape the caller serves the untouched asset.
 static InputStream dictionary(InputStream source,String ui)throws IOException{
  try(InputStream in=source){
   byte[] marker=",\"strings\":{".getBytes(StandardCharsets.US_ASCII);
   byte[] target=("\""+ui+"\":{").getBytes(StandardCharsets.US_ASCII);
   byte[] chunk=new byte[16384];
   ByteArrayOutputStream out=new ByteArrayOutputStream();
   int read,total=0,matched=0;
   boolean header=true,selected=false,quoted=false,escape=false;
   while((read=in.read(chunk))>0){
    total+=read;
    if(total>2*1024*1024)break;
    int start=0;
    for(int i=0;i<read;i++){
     byte b=chunk[i];
     if(header){
      if(out.size()>8192)throw new IOException("Unexpected language selector");
      out.write(b);
      if(b==marker[matched])matched++;else matched=b==marker[0]?1:0;
      if(matched==marker.length){header=false;matched=0;}
     }else if(!selected){
      // The literal key cannot occur inside a JSON string. Its closing
      // quote would have to be escaped there.
      if(b==target[matched])matched++;else matched=b==target[0]?1:0;
      if(matched==target.length){selected=true;out.write(target);start=i+1;}
     }else{
      if(escape)escape=false;
      else if(quoted&&b=='\\')escape=true;
      else if(b=='"')quoted=!quoted;
      else if(!quoted&&b=='{')throw new IOException("Unexpected nested translation");
      else if(!quoted&&b=='}'){
       out.write(chunk,start,i+1-start);
       out.write('}');out.write('}');out.write(';');
       return new ByteArrayInputStream(out.toByteArray());
      }
     }
    }
    if(selected)out.write(chunk,start,read-start);
    if(out.size()>256*1024)throw new IOException("Unexpected dictionary size");
   }
   throw new IOException("Missing language dictionary");
  }
 }

 // Match exactly one occurrence of each pinned bridge hook. Use a bounded
 // buffer on the WebView I/O thread, only in safe mode. Never rewrite files.
 static InputStream safeModule(InputStream source)throws IOException{
  try(InputStream in=source){
   byte[] bytes=new byte[1024*1024];
   int n=0,count;
   while((count=in.read(bytes,n,bytes.length-n))!=-1){
    n+=count;
    if(n==bytes.length||count==0)throw new IOException("Unexpected editor module");
   }
   replace(bytes,n,"const t=await me(\"selectedProject\");","const t=null;");
   replace(bytes,n,"await ye(\"selectedProject\",t),",""); // keep the previous selection
   replace(bytes,n,"await this.openedFiles.restoreTabs(),","");
   return new ByteArrayInputStream(bytes,0,n);
  }
 }
 private static void replace(byte[] bytes,int n,String key,String replacement)throws IOException{
  byte[] match=key.getBytes(StandardCharsets.US_ASCII);
  int at=-1;
  scan:for(int i=0;i<=n-match.length;i++){
   for(int j=0;j<match.length;j++)if(bytes[i+j]!=match[j])continue scan;
   if(at!=-1)throw new IOException("Ambiguous startup hook");
   at=i;
  }
  if(at<0||replacement.length()>match.length)throw new IOException("Missing startup hook");
  for(int j=0;j<match.length;j++)bytes[at+j]=j<replacement.length()?(byte)replacement.charAt(j):32;
 }

 // onPageFinished also fires for blank error pages. Wait for the real app
 // instance, initial project selection (including its empty state), workshop
 // and a laid out root before asking Android for a visual state callback.
 // evaluateJavascript has no reliable referring module URL on Android. Resolve
 // both dynamic imports against the editor origin, including on a fresh install.
 static final String CAPABLE="typeof Object.hasOwn==='function'&&typeof WebAssembly==='object'";
 static final String PROBE="(()=>{"+
  "if(!window.__sbBoot){window.__sbBoot={state:0};"+
  "import(location.origin+'/"+MODULE+"').then(async({A})=>{const app=await A.getApp();"+
  "await app.projectManager.projectReady.fired;window.__sbBoot.app=app;window.__sbBoot.state=1"+
  "}).catch(()=>{window.__sbBoot.state=-1})}"+
  "const state=window.__sbBoot.state;if(state!==1)return state;"+
  "const root=document.querySelector('#app .v-application--wrap');"+
  "return root&&root.offsetHeight&&root.offsetWidth&&root.childElementCount&&"+
  "typeof window.openWorkshop==='function'&&document.querySelector('[data-script-workshop]')?1:0})()";
 static final String PROJECTS="(()=>{const s=window.__sbBoot;s.list=s.app.projects;"+
  "return s.list.map(p=>String(p.name))})()";

 // Reuse the existing mobile archive format and chunked native file picker.
 // The selected project does not need to be activated or compiled.
 static String backup(int i){
  return "(()=>{const s=window.__sbBoot,pr=s.list["+i+"];"+
   "if(!pr||!s.app.projects.includes(pr)||window.workshopBusy())return false;"+
   "(async()=>{const {mobileBackup}=await import(location.origin+'/"+MODULE+"');"+
   "const data=await mobileBackup(pr,CreationFiles.backupCards(pr));"+
   "const a=document.createElement('a');a.download=pr.name+'.brproject';"+
   "a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));"+
   "try{a.click()}finally{URL.revokeObjectURL(a.href)}"+
   "})().catch(()=>alert(BridgeLocale.text('No se pudo completar la acción.')));return true})()";
 }
 static final String REDUCE="(()=>{if(document.getElementById('sb-low'))return;"+
  "const s=document.createElement('style');s.id='sb-low';"+
  "s.textContent='#app *,#app *::before,#app *::after{transition-duration:0.01ms!important;"+
  "animation-duration:0.01ms!important;animation-iteration-count:1!important;"+
  "box-shadow:none!important;backdrop-filter:none!important;scroll-behavior:auto!important}';"+
  "document.head.append(s)})()";
 static final String RESTORE="document.getElementById('sb-low')?.remove()";
 // The Live Sync panel owns all Dash builds. Drop only its idle worker and
 // incremental output cache. Never interrupt a build, import, or active export.
 static final String TRIM="if(window.LiveSyncUI?.busy()===false&&!window.workshopBusy())"+
  "{window.LiveCompiler?.restart()}";
}
