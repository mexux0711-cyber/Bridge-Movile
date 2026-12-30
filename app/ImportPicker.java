// Superior Bridge · IMe and Hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.app.*;
import android.content.*;
import android.content.res.ColorStateList;
import android.net.Uri;
import android.os.Build;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.text.format.Formatter;
import android.view.*;
import android.widget.*;
import java.util.concurrent.atomic.AtomicInteger;

/** One native transaction per chooser. Never expose a resolver or a source URI to scripts. */
final class ImportPicker {
 interface Delivery {void receive(Uri[] files,Uri writableDocument);}
 private static final String PREF="import.method";
 private static final int ASK=0, DOCUMENT=1, EXTERNAL=2, PHOTO=3;
 private static final AtomicInteger next=new AtomicInteger();
 private final Activity host;
 private final Language lang;
 private final boolean dark,multiple,edit;
 private final ImportTypes types;
 private final SharedPreferences prefs;
 private Delivery delivery;
 private AlertDialog panel;
 private int request,method;
 private boolean allowMany,all,remember;
 private ImportStore reading;
 private TextView detail;
 private ProgressBar meter;

 ImportPicker(Activity host,Language lang,boolean dark,String[] accept,boolean multiple,boolean edit,Delivery delivery){
  this.host=host;this.lang=lang;this.dark=dark;this.multiple=multiple;this.edit=edit;this.delivery=delivery;
  this.types=new ImportTypes(accept);
  prefs=host.getSharedPreferences("bridge.ui",Context.MODE_PRIVATE);
 }
 private String tr(String key){return lang.text(key);}
 private int dp(int value){return Main.dp(host,value);}
 private static String[] labels(Language lang){
  return new String[]{lang.text("Preguntar siempre"),lang.text("Explorar archivos"),lang.text("Seleccionar con otra aplicación"),lang.text("Elegir desde la galería")};
 }
 static void settings(Activity host,Language lang,boolean dark){
  SharedPreferences p=host.getSharedPreferences("bridge.ui",Context.MODE_PRIVATE);
  Main.show(Main.dialog(host,dark).setTitle(lang.text("Ajustes de importación"))
   .setSingleChoiceItems(labels(lang),p.getInt(PREF,ASK),(d,i)->{
    p.edit().putInt(PREF,i).apply();d.dismiss();
   }).setNegativeButton(lang.text("Cancelar"),null),dark);
 }
 void open(){
  allowMany=multiple;
  int preferred=prefs.getInt(PREF,ASK);
  if(preferred==DOCUMENT||preferred==EXTERNAL||preferred==PHOTO&&types.images)launch(preferred);
  else options(null);
 }
 private void dismiss(){
  if(panel!=null){panel.setOnCancelListener(null);panel.dismiss();panel=null;}
 }
 private void present(AlertDialog.Builder builder){
  dismiss();
  panel=builder.setNegativeButton(tr("Cancelar"),(d,w)->cancel()).setOnCancelListener(d->cancel()).show();
  panel.getButton(DialogInterface.BUTTON_NEGATIVE).setTextColor(Main.active(dark));
  panel.getButton(DialogInterface.BUTTON_POSITIVE).setTextColor(Main.active(dark));
 }
 private LinearLayout column(){
  LinearLayout col=new LinearLayout(host);col.setOrientation(LinearLayout.VERTICAL);
  col.setPadding(dp(16),dp(6),dp(16),0);
  return col;
 }
 private TextView line(LinearLayout parent,String text){
  TextView view=new TextView(host);
  view.setText(text);view.setTextSize(15);view.setTextColor(Main.label(dark));view.setPadding(dp(8),dp(6),dp(8),dp(6));
  parent.addView(view);return view;
 }
 private void toggle(LinearLayout parent,String text,boolean checked,CompoundButton.OnCheckedChangeListener listener){
  CheckBox row=new CheckBox(host);row.setText(text);row.setChecked(checked);row.setMinHeight(dp(48));
  row.setButtonTintList(ColorStateList.valueOf(Main.active(dark)));
  row.setOnCheckedChangeListener(listener);parent.addView(row);
 }
 private void option(LinearLayout parent,int which,int icon){
  Button b=new Button(host,null,android.R.attr.borderlessButtonStyle);
  b.setAllCaps(false);b.setMinHeight(dp(50));b.setGravity(Gravity.START|Gravity.CENTER_VERTICAL);
  b.setText(labels(lang)[which]);b.setTextSize(16);
  android.graphics.drawable.Drawable d=host.getDrawable(icon).mutate();
  d.setTint(Main.active(dark));b.setCompoundDrawablesRelativeWithIntrinsicBounds(d,null,null,null);
  b.setCompoundDrawablePadding(dp(12));b.setOnClickListener(v->launch(which));
  parent.addView(b);
 }
 private void options(String failure){
  if(delivery==null)return;
  ScrollView scroll=new ScrollView(host);LinearLayout col=column();scroll.addView(col);
  AlertDialog.Builder dialog=Main.dialog(host,dark).setTitle(tr("Importar archivos")).setView(scroll);
  if(failure!=null){
   line(col,reason(failure));
   dialog.setPositiveButton(tr("Volver a intentar"),(d,w)->launch(method));
  }
  option(col,DOCUMENT,android.R.drawable.ic_menu_agenda);
  option(col,EXTERNAL,android.R.drawable.ic_menu_share);
  if(types.gallery)option(col,PHOTO,android.R.drawable.ic_menu_gallery);
  if(multiple)toggle(col,tr("Seleccionar varios archivos"),allowMany,(b,value)->allowMany=value);
  if(types.filtered())toggle(col,tr("Mostrar todos los archivos"),all,(b,value)->all=value);
  toggle(col,tr("Recordar mi elección"),remember,(b,value)->remember=value);
  if(edit)line(col,tr("Los archivos de otras aplicaciones se abren como copias. Usa Guardar como para conservar los cambios."));
  present(dialog);
 }
 private Intent choose(int which){
  if(which==PHOTO&&Build.VERSION.SDK_INT>=33){
   Intent i=new Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/png".equals(types.type)?"image/png":"image/*");
   if(allowMany)i.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX,Math.min(128,MediaStore.getPickImagesMaxLimit()));
   return i;
  }
  Intent i=new Intent(which==DOCUMENT?Intent.ACTION_OPEN_DOCUMENT:Intent.ACTION_GET_CONTENT)
   .addCategory(Intent.CATEGORY_OPENABLE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
   .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,allowMany);
  if(which==PHOTO)i.setType("image/*");
  else{
   i.setType(all?"*/*":types.type);
   if(!all&&types.filters.length>1)i.putExtra(Intent.EXTRA_MIME_TYPES,types.filters);
  }
  if(which==DOCUMENT)return i;
  return Intent.createChooser(i,labels(lang)[which]);
 }
 private void launch(int which){
  if(delivery==null||request!=0||reading!=null)return;
  dismiss();method=which;
  // An old external result must not complete a new request after a reload.
  request=100+(next.getAndIncrement()&0x3fff);
  try{host.startActivityForResult(choose(which),request);}
  catch(RuntimeException unavailable){
   request=0;options(unavailable instanceof SecurityException?"permission":"provider");
  }
 }
 boolean result(int code,int status,Intent data){
  if(request==0||code!=request||delivery==null)return false;
  request=0;
  if(status!=Activity.RESULT_OK){cancel();return true;}
  if(data==null){options("provider");return true;}
  Uri writer=null;
  try{
   if(edit&&method==DOCUMENT&&data.getClipData()==null&&data.getData()!=null&&
     "content".equals(data.getData().getScheme())&&DocumentsContract.isDocumentUri(host,data.getData())&&
     (data.getFlags()&Intent.FLAG_GRANT_WRITE_URI_PERMISSION)!=0&&
     host.checkUriPermission(data.getData(),android.os.Process.myPid(),android.os.Process.myUid(),Intent.FLAG_GRANT_WRITE_URI_PERMISSION)==0)
    writer=data.getData();
  }catch(RuntimeException ignored){} // Default to Save As.
  final Uri writable=writer;
  LinearLayout col=column();
  detail=line(col,tr("Leyendo archivos…"));
  meter=new ProgressBar(host,null,android.R.attr.progressBarStyleHorizontal);
  meter.setProgressTintList(ColorStateList.valueOf(Main.active(dark)));meter.setIndeterminate(true);meter.setMax(1000);col.addView(meter);
  present(Main.dialog(host,dark).setView(col));
  reading=new ImportStore(host);
  reading.start(data,allowMany,types.accepted,new ImportStore.Listener(){
   public void progress(int index,int count,long bytes,long size){
    if(delivery==null)return;
    detail.setText(tr("Leyendo archivos…")+" "+index+" / "+count+"\n"+Formatter.formatFileSize(host,bytes)
     +(size>0?" / "+Formatter.formatFileSize(host,size):""));
    meter.setIndeterminate(size<=0);
    if(size>0)meter.setProgress((int)Math.min(1000d,1000d*bytes/size));
   }
   public void complete(Uri[] files,String error){
    reading=null;
    if(delivery==null)return;
    if(error!=null){
     if(error.equals("cancelled"))finish(null,null);
     else options(error);
     return;
    }
    if(remember)prefs.edit().putInt(PREF,method).apply();
    finish(files,writable);
   }
  });
  return true;
 }
 private String reason(String error){
  switch(error){
   case "permission":return tr("No se concedió acceso de lectura. Elige el archivo de nuevo.");
   case "provider":return tr("No se puede abrir este proveedor. Prueba con otra aplicación.");
   case "space":return tr("No hay espacio suficiente para la copia. Libera espacio y vuelve a intentarlo.");
   case "large":return tr("La selección es demasiado grande. Elige menos archivos o archivos más pequeños.");
   case "duplicate":return tr("Hay nombres repetidos. Cambia uno de los nombres o importa por separado.");
   case "name":return tr("El nombre no es válido. Guarda una copia con otro nombre.");
   case "damaged":return tr("El archivo está dañado o incompleto. Prueba con otra copia.");
   case "incompatible":return tr("Este tipo de archivo no es compatible con la herramienta. Elige otro.");
   default:return tr("Se interrumpió la lectura. Comprueba la conexión o elige una copia local.");
  }
 }
 private void cancel(){
  if(delivery==null)return;
  Toast.makeText(host,tr("Selección cancelada."),Toast.LENGTH_SHORT).show();
  close();
 }
 void close(){
  ImportStore pending=reading;
  finish(null,null);
  if(pending!=null)pending.cancel();
 }
 private void finish(Uri[] files,Uri writable){
  Delivery done=delivery;
  delivery=null;request=0;dismiss();
  if(done!=null)done.receive(files,writable);
 }
}
