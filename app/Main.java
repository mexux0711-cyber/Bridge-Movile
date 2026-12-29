// GPL-3.0, Bundle Dev Studios
package studio.bundle.bridgeport;
import android.app.*;
import android.os.*;
import android.net.Uri;
import android.content.*;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
import java.util.*;

public class Main extends Activity {
 WebView web;
 ValueCallback<Uri[]> chooser;
 final Export export=new Export();
 static final String HOST="appassets.androidplatform.net";
 void note(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());}
 static LinearLayout layout(Activity a){
  LinearLayout root=new LinearLayout(a);
  root.setOrientation(1); root.setBackgroundColor(0xff122235);
  root.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
   return i.consumeSystemWindowInsets();
  });
  a.setContentView(root); return root;
 }
 static Button action(LinearLayout row,String label,Runnable r){
  Button b=new Button(row.getContext());b.setText(label);b.setTextSize(13);b.setAllCaps(false);
  b.setPadding(0,0,0,0);b.setOnClickListener(v->r.run());
  row.addView(b,new LinearLayout.LayoutParams(0,-2,1));return b;
 }
 public void onCreate(Bundle state){
  super.onCreate(state);
  LinearLayout root=layout(this),bar=new LinearLayout(this);root.addView(bar);
  action(bar,"Info",()->new AlertDialog.Builder(this).setTitle("Bridge Mobile · beta 3")
   .setMessage("Adaptación no oficial de bridge. 2.7.54 por Bundle Dev Studios. GPL v3.\n\nPulsa Crear para diseñar bloques, objetos, gólems y eventos. El taller también permite cambiar de proyecto, crear copias, revisar manifiestos y buscar IDs. Los proyectos se guardan dentro de esta app. Exporta una copia antes de desinstalar. Pulsa la notificación de exportación de bridge para guardar el archivo.\n\nEl editor de texto trabaja por separado con archivos del teléfono.")
   .setPositiveButton("Cerrar",null).setNeutralButton("Código original",(d,w)->external(Uri.parse("https://github.com/bridge-core/editor/tree/v2.7.54"))).show());
  action(bar,"Crear",()->web.evaluateJavascript("window.openWorkshop?.(\"Crear\")",null));
  action(bar,"Archivo",()->startActivity(new Intent(this,TextEditor.class)));
  LinearLayout keys=new LinearLayout(this);keys.setVisibility(View.GONE);root.addView(keys);
  action(bar,"Atajos",()->keys.setVisibility(keys.getVisibility()==View.GONE?View.VISIBLE:View.GONE));
  action(keys,"Guardar",()->shortcut(KeyEvent.KEYCODE_S));
  action(keys,"Deshacer",()->shortcut(KeyEvent.KEYCODE_Z));
  action(keys,"Rehacer",()->shortcut(KeyEvent.KEYCODE_Y));
  action(keys,"Buscar",()->shortcut(KeyEvent.KEYCODE_F));
  action(keys,"Esc",()->shortcut(KeyEvent.KEYCODE_ESCAPE));
  action(bar,"Ampliar",()->{
   keys.setVisibility(View.GONE);
   bar.setVisibility(View.GONE);
   note("Pulsa Atrás para recuperar la barra");
  });
  web=new WebView(this);
  root.addView(web,new LinearLayout.LayoutParams(-1,0,1));
  web.setBackgroundColor(0xff182029);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.addJavascriptInterface(export,"AndroidExport");
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    if(!r.isForMainFrame())return false;
    Uri u=r.getUrl();
    if(r.hasGesture() && "https".equals(u.getScheme()))external(u);
    return true;
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(!HOST.equals(u.getHost()))return null;
    String p=u.getPath().substring(1);
    if(p.isEmpty())p="index.html";
    String ext=p.substring(p.lastIndexOf('.')+1);
    String mime=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
    switch(ext){
     case "js":mime="application/javascript";break;
     case "json":mime="application/json";break;
     case "wasm":mime="application/wasm";break;
     case "css":mime="text/css";break;
     case "svg":mime="image/svg+xml";break;
     case "html":mime="text/html";break;
     case "woff2":mime="font/woff2";break;
    }
    try{
     if(p.contains(".."))throw new IOException();
     return new WebResourceResponse(mime==null?"application/octet-stream":mime,null,getAssets().open(p));
    }catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);}
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;
    try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE),1);}
    catch(Exception e){cb.onReceiveValue(null);chooser=null;}
    return true;
   }
  });
  web.loadUrl("https://"+HOST+"/index.html");
 }
 void shortcut(int key){
  web.requestFocus();
  long now=SystemClock.uptimeMillis();
  int modifiers=key==KeyEvent.KEYCODE_ESCAPE?0:KeyEvent.META_CTRL_ON|KeyEvent.META_CTRL_LEFT_ON;
  for(int action=0;action<2;action++)web.dispatchKeyEvent(new KeyEvent(now,now,action,key,0,modifiers));
 }
 void external(Uri u){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){note("No se pudo abrir el enlace");}}
 public void onBackPressed(){
  View bar=((ViewGroup)web.getParent()).getChildAt(0);
  if(bar.getVisibility()==View.GONE)bar.setVisibility(View.VISIBLE);
  else web.evaluateJavascript("window.closeWorkshop?.() === true",handled->{if(!"true".equals(handled) && !isFinishing()) moveTaskToBack(true);});
 }
 protected void onDestroy(){web.destroy();super.onDestroy();}
 protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(code==1 && chooser!=null){
   ArrayList<Uri> files=new ArrayList<>();
   if(result==RESULT_OK && data!=null){
    ClipData c=data.getClipData();
    if(c!=null){for(int j=0;j<c.getItemCount();j++)files.add(c.getItemAt(j).getUri());}
    else files.add(data.getData());
   }
   files.removeIf(u->u==null||!"content".equals(u.getScheme()));
   chooser.onReceiveValue(files.isEmpty()?null:files.toArray(new Uri[0]));chooser=null;
  }
  if(code==2){
   if(result==RESULT_OK && data!=null && data.getData()!=null && export.file!=null){
    new Thread(()->{
     try(InputStream in=new FileInputStream(export.file);OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
      byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);
      out.flush();
     }catch(Exception e){note("Error de guardado. Vuelve a exportar.");return;}
     finally{export.reset();}
     note("Archivo exportado");
    }).start();
   }else export.reset();
  }
 }
 public class Export {
  File file;OutputStream stream;String name;long remaining;
  @JavascriptInterface public synchronized boolean begin(String title,long size){
   if(file!=null||size<0||size>536870912L)return false;
   try{
    name=new File(title).getName();remaining=size;
    file=File.createTempFile("bridge",".tmp",getCacheDir());stream=new FileOutputStream(file);return true;
   }catch(IOException e){reset();return false;}
  }
  @JavascriptInterface public synchronized boolean write(String s){
   if(stream==null||s.length()>65536)return false;
   try{byte[] bytes=android.util.Base64.decode(s,0);if(bytes.length>remaining)return false;
    stream.write(bytes);remaining-=bytes.length;return true;
   }catch(Exception e){return false;}
  }
  @JavascriptInterface public synchronized void finish(){
   if(stream==null)return;
   try{stream.close();stream=null;if(remaining!=0)throw new IOException();
    runOnUiThread(()->{
     try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE,name),2);}
     catch(Exception e){reset();note("No se pudo abrir el selector");}
    });
   }catch(IOException e){reset();note("Exportación incompleta");}
  }
  @JavascriptInterface public synchronized void cancel(){if(stream!=null)reset();}
  synchronized void reset(){if(stream!=null)try{stream.close();}catch(IOException ignored){}stream=null;if(file!=null)file.delete();file=null;}
 }
}
