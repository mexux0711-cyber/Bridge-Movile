// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.webkit.*;
import android.view.View;
import java.io.*;
import java.util.function.Consumer;
import org.json.JSONArray;

/** A private same-origin WebView, never a second editor. No network or file
 * access. Android handles the interface, compression and destination picker. */
public final class ProjectRescue {
 private final Main host;
 private final Consumer<String[]> listing;
 private final Runnable failure,idle;
 private final WebView view;
 private boolean closed,running;
 private RescueArchive archive;

 ProjectRescue(Main host,Consumer<String[]> listing,Runnable failure,Runnable idle){
  this.host=host;this.listing=listing;this.failure=failure;this.idle=idle;
  view=new WebView(host);
 }
 void start(){
  view.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
  host.root.addView(view,1,1);
  WebSettings settings=view.getSettings();
  settings.setAllowContentAccess(false);settings.setAllowFileAccess(false);
  settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  settings.setBlockNetworkLoads(true);
  settings.setDomStorageEnabled(true);settings.setJavaScriptEnabled(true);
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail reason){
    close();failure.run();return true;
   }
  });
  view.addJavascriptInterface(this,"Archive");
  view.loadDataWithBaseURL("https://"+Main.HOST+"/rescue.html",RescuePage.HTML,"text/html","utf-8",null);
 }
 boolean backup(int index){
  if(closed||running||host.export.active())return false;
  running=true;
  view.evaluateJavascript("saveProject("+index+")",null);return true;
 }
 @JavascriptInterface public void projects(String names){
  try{
   JSONArray rows=new JSONArray(names);
   String[] values=new String[rows.length()];
   for(int i=0;i<values.length;i++)values[i]=rows.getString(i);
   host.runOnUiThread(()->{if(!closed)listing.accept(values);});
  }catch(Exception e){failed();}
 }
 @JavascriptInterface public synchronized boolean begin(String name){
  if(closed||archive!=null||!host.export.beginTracked(name,0,1))return false;
  archive=new RescueArchive(host.export.stream);return true;
 }
 @JavascriptInterface public synchronized boolean entry(String path,long size){
  if(closed||archive==null)return false;
  try{archive.entry(path,size);return true;}catch(IOException e){return false;}
 }
 @JavascriptInterface public synchronized boolean write(String encoded){
  if(closed||archive==null||encoded.length()>65536)return false;
  try{archive.write(android.util.Base64.decode(encoded,0));return true;}
  catch(IOException|IllegalArgumentException e){return false;}
 }
 @JavascriptInterface public synchronized boolean finish(){
  if(closed||archive==null)return false;
  try{archive.finish();archive=null;host.export.finish();return true;}
  catch(IOException e){return false;}
 }
 @JavascriptInterface public synchronized void failed(){
  abort();host.runOnUiThread(()->complete(-1));
 }
 void complete(int status){
  if(closed)return;
  running=false;
  if(status<0)failure.run();else idle.run();
 }
 private void abort(){
  if(archive!=null){archive.abort();archive=null;host.export.cancel();}
 }
 void close(){
  synchronized(this){
   if(closed)return;
   closed=true;abort();
  }
  host.root.removeView(view);view.destroy();
 }
}
