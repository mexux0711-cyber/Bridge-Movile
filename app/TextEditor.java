// GPL-3.0, Bundle Dev Studios
package studio.bundle.bridgeport;
import android.app.*;
import android.content.*;
import android.net.Uri;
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
 LinearLayout row(LinearLayout parent){LinearLayout r=new LinearLayout(this);parent.addView(r);return r;}
 void update(){status.setText((dirty?"●  ":"")+name+"   ·   "+edit.length()+" caracteres");}
 void discard(Runnable r){
  if(busy)return;
  if(!dirty){r.run();return;}
  new AlertDialog.Builder(this).setMessage("¿Descartar cambios sin guardar?").setNegativeButton("Cancelar",null)
   .setPositiveButton("Descartar",(d,w)->r.run()).show();
 }
 public void onCreate(Bundle state){
  super.onCreate(state);draft=new AtomicFile(new File(getFilesDir(),"draft.txt"));
  LinearLayout root=Main.layout(this),bar=row(root);
  Main.action(bar,"Abrir",()->discard(()->pick(1)));
  Main.action(bar,"Guardar",()->{if(current==null)pick(2);else save(current,name);});
  Main.action(bar,"Guardar como",()->pick(2));
  LinearLayout tools=row(root);
  Main.action(tools,"Deshacer",()->edit.onTextContextMenuItem(android.R.id.undo));
  Main.action(tools,"Rehacer",()->edit.onTextContextMenuItem(android.R.id.redo));
  Main.action(tools,"Buscar",()->find());
  Main.action(tools,"JSON",()->validate());
  status=new TextView(this);status.setTextColor(0xff91d4ff);status.setPadding(20,6,20,6);status.setSingleLine();root.addView(status);
  edit=new EditText(this);edit.setSaveEnabled(false);edit.setGravity(Gravity.TOP|Gravity.START);
  edit.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_MULTI_LINE|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
  edit.setTypeface(android.graphics.Typeface.MONOSPACE);edit.setTextSize(15);
  edit.setTextColor(0xffe0eeff);edit.setBackgroundColor(0xff0a1320);edit.setPadding(20,16,20,16);
  edit.setHint("Abre un archivo UTF-8 o escribe aquí");
  root.addView(edit,new LinearLayout.LayoutParams(-1,0,1));
  LinearLayout keys=row(root);
  for(String key:new String[]{"  ","{","}","[","]","\"",":",",","/"})
   Main.action(keys,key.equals("  ")?"⇥":key,()->{
    int a=edit.getSelectionStart(),b=edit.getSelectionEnd();
    if(a>=0&&b>=0)edit.getText().replace(Math.min(a,b),Math.max(a,b),key);
   });
  edit.addTextChangedListener(new TextWatcher(){
   public void beforeTextChanged(CharSequence s,int a,int b,int c){}
   public void onTextChanged(CharSequence s,int a,int b,int c){}
   public void afterTextChanged(Editable e){dirty=true;update();edit.removeCallbacks(backup);edit.postDelayed(backup,1200);}
  });
  update();
  if(draft.getBaseFile().exists())new AlertDialog.Builder(this).setMessage("¿Recuperar el último borrador como copia?")
   .setCancelable(false).setPositiveButton("Recuperar",(d,w)->{
    try{edit.setText(new String(draft.readFully(),StandardCharsets.UTF_8));}catch(IOException e){note("No se pudo leer el borrador");}
   }).setNegativeButton("Descartar",(d,w)->draft.delete()).show();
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
  EditText input=new EditText(this);input.setText(query);input.setSingleLine();
  new AlertDialog.Builder(this).setTitle("Buscar en el archivo").setView(input).setPositiveButton("Siguiente",(d,w)->{
   query=input.getText().toString();if(query.isEmpty())return;
   String text=edit.getText().toString();int i=text.indexOf(query,edit.getSelectionEnd());if(i<0)i=text.indexOf(query);
   if(i<0)note("Sin coincidencias");else{edit.requestFocus();edit.setSelection(i,i+query.length());}
  }).show();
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
