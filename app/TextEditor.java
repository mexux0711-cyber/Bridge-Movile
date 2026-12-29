// GPL-3.0, IMe
package studio.bundle.bridgeport;
import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.database.Cursor;
import android.text.*;
import android.widget.*;
import android.view.*;
import android.util.AtomicFile;
import java.io.*;
import java.nio.*;
import java.nio.charset.*;
import java.util.concurrent.*;

public class TextEditor extends Activity {
 LinearLayout root;
 boolean dark;
 EditText edit; TextView status;
 Uri current;String name="archivo.json",saved="",query="";
 boolean dirty,busy;
 AtomicFile draft;ExecutorService io=Executors.newSingleThreadExecutor();
 Runnable backup=()->{
  if(!dirty)return;
  String text=edit.getText().toString();
  io.execute(()->{FileOutputStream out=null;try{
   out=draft.startWrite();out.write(text.getBytes(StandardCharsets.UTF_8));draft.finishWrite(out);
  }catch(Exception e){draft.failWrite(out);note("Error al guardar el borrador");}});
 };
 void note(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());}
 void paint(){
  Main.paint(this,root,dark);
  status.setTextColor(Main.label(dark));
  status.setBackgroundColor(Main.background(dark));
  edit.setTextColor(dark?0xffededed:0xff272727);
  edit.setHintTextColor(dark?0xffbdbdbd:0xff656565);
  edit.setBackgroundColor(Main.background(dark));
  edit.setHighlightColor(dark?0x770073ff:0x440073ff);
  if(Build.VERSION.SDK_INT>=29){
   android.graphics.drawable.GradientDrawable cursor=new android.graphics.drawable.GradientDrawable();
   cursor.setColor(Main.BLUE);cursor.setSize(Main.dp(this,2),-1);
   edit.setTextCursorDrawable(cursor);
  }
 }
 void syncTheme(Configuration config){
  boolean next=Main.currentDark(config);
  if(next!=dark){dark=next;paint();}
 }
 public void onConfigurationChanged(Configuration config){
  super.onConfigurationChanged(config);
  syncTheme(config);
 }
 protected void onResume(){super.onResume();syncTheme(getResources().getConfiguration());}
 void update(){status.setText((dirty?"●  ":"")+name+"   ·   "+edit.length()+" caracteres");}
 void discard(Runnable r){
  if(busy)return;
  if(!dirty){r.run();return;}
  Main.show(Main.dialog(this,dark).setMessage("¿Descartar cambios sin guardar?").setNegativeButton("Cancelar",null)
   .setPositiveButton("Descartar",(d,w)->r.run()),dark);
 }
 public void onCreate(Bundle state){
  dark=Main.currentDark(getResources().getConfiguration());
  setTheme(Main.activityTheme(dark));
  super.onCreate(state);draft=new AtomicFile(new File(getFilesDir(),"draft.txt"));
  root=Main.layout(this);
  Main.Bar bar=new Main.Bar(root);
  Main.action(bar,"Abrir",()->discard(()->pick(1)));
  Main.action(bar,"Guardar",()->{if(current==null)pick(2);else save(current,name);}).setActivated(true);
  Main.action(bar,"Guardar como",()->pick(2));
  Main.Bar tools=new Main.Bar(root);
  Main.action(tools,"Deshacer",()->edit.onTextContextMenuItem(android.R.id.undo));
  Main.action(tools,"Rehacer",()->edit.onTextContextMenuItem(android.R.id.redo));
  Main.action(tools,"Buscar",()->find());
  Main.action(tools,"JSON",()->validate());
  int edge=Main.dp(this,14),gap=Main.dp(this,6);
  status=new TextView(this);status.setPadding(edge,gap,edge,gap);status.setSingleLine();
  status.setEllipsize(TextUtils.TruncateAt.MIDDLE);
  status.setTextSize(13);root.addView(status);
  edit=new EditText(this);edit.setSaveEnabled(false);edit.setGravity(Gravity.TOP|Gravity.START);
  edit.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_MULTI_LINE|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
  edit.setTypeface(android.graphics.Typeface.MONOSPACE);edit.setTextSize(15);
  edit.setPadding(edge,gap,edge,edge);
  edit.setLineSpacing(0,1.12f);
  edit.setHint("Pulsa Abrir o escribe aquí");
  root.addView(edit,new LinearLayout.LayoutParams(-1,0,1));
  Main.Bar keys=new Main.Bar(root);
  String[][] symbols={{"  ","Insertar dos espacios"},{"{","Abrir llave"},{"}","Cerrar llave"},{"[","Abrir corchete"},
    {"]","Cerrar corchete"},{"\"","Comillas"},{":","Dos puntos"},{",","Coma"},{"/","Barra"}};
  for(String[] symbol:symbols){
   String key=symbol[0];
   Button button=Main.action(keys,key.equals("  ")?"⇥":key,()->{
    int a=edit.getSelectionStart(),b=edit.getSelectionEnd();
    if(a>=0&&b>=0)edit.getText().replace(Math.min(a,b),Math.max(a,b),key);
   });
   button.setTextSize(18);button.setContentDescription(symbol[1]);
  }
  paint();
  edit.addTextChangedListener(new TextWatcher(){
   public void beforeTextChanged(CharSequence s,int a,int b,int c){}
   public void onTextChanged(CharSequence s,int a,int b,int c){}
   public void afterTextChanged(Editable e){dirty=true;update();edit.removeCallbacks(backup);edit.postDelayed(backup,1200);}
  });
  update();
  if(draft.getBaseFile().exists())Main.show(Main.dialog(this,dark).setMessage("¿Recuperar el último borrador como copia?")
   .setCancelable(false).setPositiveButton("Recuperar",(d,w)->{
    try{edit.setText(new String(draft.readFully(),StandardCharsets.UTF_8));}catch(IOException e){note("No se pudo leer el borrador");}
   }).setNegativeButton("Descartar",(d,w)->draft.delete()),dark);
 }
 void pick(int code){
  if(busy)return;
  Intent i=new Intent(code==1?Intent.ACTION_OPEN_DOCUMENT:Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
  if(code==2)i.setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE,name);
  try{startActivityForResult(i,code);}catch(Exception e){note("Selector no disponible");}
 }
 String title(Uri u){
  try(Cursor c=getContentResolver().query(u,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)){
   if(c!=null&&c.moveToFirst())return c.getString(0);
  }catch(Exception ignored){}
  return "archivo.json";
 }
 void clean(){dirty=false;edit.removeCallbacks(backup);io.execute(()->draft.delete());update();}
 protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(result!=RESULT_OK||data==null||data.getData()==null)return;
  Uri u=data.getData();
  if(code==2){save(u,title(u));return;}
  busy=true;edit.setEnabled(false);
  io.execute(()->{
   try(InputStream in=getContentResolver().openInputStream(u)){
    ByteArrayOutputStream bytes=new ByteArrayOutputStream();byte[] block=new byte[8192];int n;
    while((n=in.read(block))!=-1){
     if(bytes.size()+n>2097152)throw new IOException();bytes.write(block,0,n);
    }
    String text=StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes.toByteArray())).toString();
    if(text.indexOf(0)>=0)throw new IOException();
    String label=title(u);
    runOnUiThread(()->{current=u;name=label;saved=text;edit.setText(text);edit.setSelection(0);clean();});
   }catch(Exception e){note("Solo archivos de texto UTF-8 de hasta 2 MiB");}
   finally{runOnUiThread(()->{busy=false;edit.setEnabled(true);});}
  });
 }
 void save(Uri u,String label){
  if(busy)return;
  String text=edit.getText().toString();
  if(text.getBytes(StandardCharsets.UTF_8).length>2097152){note("Límite de 2 MiB");return;}
  busy=true;
  io.execute(()->{
   try(OutputStream out=getContentResolver().openOutputStream(u,"wt")){out.write(text.getBytes(StandardCharsets.UTF_8));}
   catch(Exception e){runOnUiThread(()->busy=false);note("Error de escritura. Usa Guardar como.");return;}
   runOnUiThread(()->{busy=false;current=u;name=label;saved=text;if(text.contentEquals(edit.getText()))clean();note("Guardado");});
  });
 }
 void find(){
  AlertDialog.Builder dialog=Main.dialog(this,dark);
  EditText input=new EditText(dialog.getContext());input.setText(query);input.setSingleLine();
  input.setHint("Texto que quieres buscar");
  input.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Main.BLUE));
  int space=Main.dp(this,22);
  FrameLayout box=new FrameLayout(dialog.getContext());
  box.setPadding(space,0,space,0);box.addView(input,new FrameLayout.LayoutParams(-1,-2));
  Main.show(dialog.setTitle("Buscar en el archivo").setView(box).setPositiveButton("Siguiente",(d,w)->{
   query=input.getText().toString();if(query.isEmpty())return;
   String text=edit.getText().toString();int i=text.indexOf(query,edit.getSelectionEnd());if(i<0)i=text.indexOf(query);
   if(i<0)note("Sin coincidencias");else{edit.requestFocus();edit.setSelection(i,i+query.length());}
  }).setNegativeButton("Cancelar",null),dark);
 }
 void validate(){
  JsonCheck j=new JsonCheck(edit.getText().toString());
  try{j.check();note("Sintaxis JSON correcta. Se admiten comentarios.");}
  catch(IllegalArgumentException e){
   int line=1;for(int i=0;i<j.p;i++)if(j.s.charAt(i)=='\n')line++;
   edit.requestFocus();edit.setSelection(j.p);note("Línea "+line+" · "+e.getMessage());
  }
 }
 protected void onPause(){edit.removeCallbacks(backup);if(dirty)backup.run();super.onPause();}
 public void onBackPressed(){discard(()->{clean();finish();});}
}
