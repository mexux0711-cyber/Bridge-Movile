// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.util.Base64;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.*;
import org.json.*;
import static app.ime.bridgemobile.PackFiles.require;

/** Privileged operations live on a private port for the editor's main document.
 * Keep potentially slow SAF queries, copies and hashing off both UI threads. */
final class MinecraftTarget {
 static final int PICK=4;
 private static final String ORIGIN="https://"+Main.HOST, PAGE=ORIGIN+"/index.html";
 private static final ExecutorService IO=Executors.newSingleThreadExecutor(r->new Thread(r,"Minecraft Live Sync"));
 private final Main main;
 private volatile WebMessagePort port;
 private volatile boolean pending;
 private WebMessagePort picker;

 // Access to transfer state is confined to IO.
 private InputStream input;
 private long received;
 private JSONObject upload;
 private OutputStream output;
 private java.security.MessageDigest digest;
 private File temp;
 private long left;
 MinecraftTarget(Main main){this.main=main;}
 boolean busy(){return pending||picker!=null;}

 private boolean valid(WebMessagePort channel){
  return channel==port&&!main.isFinishing()&&!main.isDestroyed()&&PAGE.equals(main.web.getUrl());
 }
 void attach(String url){
  if(port!=null||!PAGE.equals(url))return;
  WebMessagePort[] channel=main.web.createWebMessageChannel();
  port=channel[0];
  String nonce=UUID.randomUUID().toString();
  port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
   @Override public void onMessage(WebMessagePort origin,WebMessage message){
    if(!valid(origin)||pending)return;
    pending=true;
    String raw=message.getData();
    IO.execute(()->{
     if(port!=origin)return;
     try{
      require(raw!=null&&raw.length()<=200000,"unsafe");
      execute(origin,new JSONObject(raw));
     }catch(Exception e){fail(origin,e);}
    });
   }
  });
  main.web.evaluateJavascript("window.connectMinecraftTarget?.('"+nonce+"')",ok->{
   if(!valid(channel[0])||!"true".equals(ok)){channel[1].close();return;}
   main.web.postWebMessage(new WebMessage(nonce,new WebMessagePort[]{channel[1]}),Uri.parse(ORIGIN));
  });
 }
 void detach(){
  if(port!=null)port.close();
  port=null;pending=false;
  IO.execute(this::reset);
 }
 private void reset(){
  try{if(input!=null)input.close();}catch(IOException ignored){}
  try{if(output!=null)output.close();}catch(IOException ignored){}
  input=null;output=null;upload=null;digest=null;
  if(temp!=null){temp.delete();temp=null;}
 }
 private void fail(WebMessagePort origin,Exception failure){
  reset();
  reply(origin,null,failure instanceof PackFiles.Failure?failure.getMessage():"permission");
 }
 private void reply(WebMessagePort origin,Object result,String error){
  String response;
  try{response=new JSONObject().put("result",result==null?JSONObject.NULL:result).put("error",error).toString();}
  catch(JSONException invalid){response="{\"error\":\"unsafe\"}";}
  final String data=response;
  main.runOnUiThread(()->{
   if(!valid(origin))return;
   pending=false;
   origin.postMessage(new WebMessage(data));
  });
 }
 private void pick(WebMessagePort origin){
  if(!valid(origin))return;
  if(picker!=null||main.chooser!=null||main.scripts.busy()||main.export.active()||!main.web.hasWindowFocus()){
   reply(origin,null,"busy");return;
  }
  picker=origin;
  try{
   main.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
    .addFlags(MinecraftStorage.ALLOW|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION),PICK);
  }catch(Exception denied){picker=null;reply(origin,null,"permission");}
 }
 void result(int code,Intent data){
  WebMessagePort origin=picker;picker=null;
  if(origin==null||!valid(origin))return;
  if(code!=Activity.RESULT_OK){reply(origin,null,null);return;}
  IO.execute(()->{
   if(origin!=port)return;
   try{reply(origin,MinecraftStorage.pick(main,data),null);}
   catch(Exception failure){fail(origin,failure);}
  });
 }
 private void show(WebMessagePort origin,Uri folder,boolean deploy){
  if(!valid(origin))return;
  if(deploy){reply(origin,DeployProvider.send(main,folder),null);return;}
  // Never hand the persisted grant or a writable tree to arbitrary file viewers.
  for(String pkg:new String[]{"com.google.android.documentsui","com.android.documentsui"}){
   try{
    main.startActivity(new Intent(Intent.ACTION_VIEW).setPackage(pkg)
     .setDataAndType(folder,DocumentsContract.Document.MIME_TYPE_DIR)
     .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
    reply(origin,true,null);return;
   }catch(ActivityNotFoundException|SecurityException ignored){}
  }
  reply(origin,null,"permission");
 }
 private MinecraftStorage storage(JSONObject request)throws Exception{
  return MinecraftStorage.resolve(main,request.getString("id"));
 }
 private void execute(WebMessagePort origin,JSONObject request)throws Exception{
  String op=request.getString("op");
  Object result=null;
  switch(op){
   case "indicate":{
    String label=request.getString("label");
    require(label.length()<=160,"unsafe");
    main.runOnUiThread(()->{if(valid(origin))main.indicateSync(label);});
    break;
   }
   case "pick":main.runOnUiThread(()->pick(origin));return;
   case "list":result=MinecraftStorage.list(main);break;
   case "release":MinecraftStorage.release(main,request.getString("id"));break;
   case "game":result=DeployProvider.game(main);break;
   case "open":{
    Uri folder=storage(request).folderUri();
    main.runOnUiThread(()->show(origin,folder,false));return;
   }
   case "hashes":result=storage(request).hashes(request.getJSONArray("paths"));break;
   case "scan":
    reset();
    input=new ByteArrayInputStream(storage(request).scan().toString().getBytes(StandardCharsets.UTF_8));
    received=0;result=true;break;
   case "read":
    reset();
    input=storage(request).read(request.getString("path"));
    received=0;result=input!=null;break;
   case "next":{
    require(input!=null,"unsafe");
    byte[] chunk=new byte[49152];
    int n=input.read(chunk);
    if(n<0)reset();
    else{
     require(n>0&&(received+=n)<=PackFiles.MAX_FILE,"unsafe");
     result=Base64.encodeToString(chunk,0,n,Base64.NO_WRAP);
    }
    break;
   }
   case "remove":{
    String expected=request.getString("expected");
    require(expected.matches("[0-9a-f]{64}"),"unsafe");
    storage(request).write(request.getString("path"),expected,null);
    break;
   }
   case "write":
   case "deploy":{
    reset();
    left=request.getLong("size");
    require(left>=0&&left<=PackFiles.MAX_FILE,"unsafe");
    if(op.equals("write"))PackFiles.path(request.getString("path"));
    else if(!DeployProvider.game(main)){result=false;break;}
    temp=File.createTempFile("sync-",".tmp",main.getCacheDir());
    digest=java.security.MessageDigest.getInstance("SHA-256");
    output=new java.security.DigestOutputStream(new BufferedOutputStream(new FileOutputStream(temp)),digest);
    upload=request;result=true;break;
   }
   case "push":{
    String data=request.getString("data");
    require(output!=null&&data.length()<=65536,"unsafe");
    byte[] bytes=Base64.decode(data,Base64.NO_WRAP);
    require(bytes.length<=left,"unsafe");
    output.write(bytes);left-=bytes.length;break;
   }
   case "end":{
    require(upload!=null&&output!=null&&left==0,"unsafe");
    output.close();output=null;
    require(temp.length()==upload.getLong("size"),"permission");
    require(PackFiles.hex(digest.digest()).equals(PackFiles.digest(temp)),"permission");
    if("deploy".equals(upload.getString("op"))){
     Uri uri=DeployProvider.prepare(main,temp,upload.getString("name"));
     reset();
     main.runOnUiThread(()->show(origin,uri,true));return;
    }
    require(upload.has("expected"),"unsafe");
    String expected=upload.isNull("expected")?null:upload.getString("expected");
    storage(upload).write(upload.getString("path"),expected,temp);
    reset();break;
   }
   case "abort":reset();break;
   default:throw new PackFiles.Failure("unsafe");
  }
  reply(origin,result,null);
 }
}
