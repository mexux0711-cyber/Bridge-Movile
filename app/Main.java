// GPL-3.0, IMe
package app.ime.bridgemobile;
import android.app.*;
import android.os.*;
import android.net.Uri;
import android.content.*;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.InsetDrawable;
import android.graphics.drawable.RippleDrawable;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
import java.util.*;

public class Main extends Activity {
 Language language;
 String tr(String key){return language.text(key);}
 WebView web;
 LinearLayout root;
 Bar bar;
 Button shortcuts,syncIndicator;
 void indicateSync(String label){
  syncIndicator.setText("↻  "+label);
  syncIndicator.setContentDescription("Minecraft Live Sync · "+label);
  syncIndicator.setVisibility(label.isEmpty()?View.GONE:View.VISIBLE);
 }
 boolean dark;
 // Only the UI thread uses this hint. A fresh process starts in system mode.
 static Boolean bridgeDark;
 volatile ImportPicker chooser;
 private void cancelImport(){
  ImportPicker pending=chooser;
  if(pending!=null)pending.close();
 }
 final Export export=new Export();
 final ScriptDocuments scripts=new ScriptDocuments(this);
 final MinecraftTarget sync=new MinecraftTarget(this);
 void occupied(){note(tr("Espera a que termine la operación anterior."));}
 static final String HOST="appassets.androidplatform.net";
 void note(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());}
 static final int PRIMARY=0xffe50914, ACCENT=0xffff4455, PRIMARY_DARK=0xffa00012;
 static int active(boolean dark){return dark?ACCENT:PRIMARY_DARK;}
 static int dp(Context context,int size){return Math.round(size*context.getResources().getDisplayMetrics().density);}
 static boolean night(Configuration c){return (c.uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;}
 static boolean currentDark(Configuration c){return bridgeDark!=null?bridgeDark:night(c);}
 static int background(boolean dark){return dark?0xff121212:0xfffafafa;}
 static int surface(boolean dark){return dark?0xff1f1f1f:0xffe8e8e8;}
 static int label(boolean dark){return dark?0xffcccccc:0xff555555;}
 static int activityTheme(boolean dark){
  return dark?android.R.style.Theme_Material_NoActionBar:android.R.style.Theme_Material_Light_NoActionBar;
 }
 static AlertDialog.Builder dialog(Context context,boolean dark){
  return new AlertDialog.Builder(context,dark?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert);
 }
 static void show(AlertDialog.Builder builder,boolean dark){
  AlertDialog d=builder.show();
  for(int which:new int[]{DialogInterface.BUTTON_POSITIVE,DialogInterface.BUTTON_NEGATIVE,DialogInterface.BUTTON_NEUTRAL}){
   Button b=d.getButton(which);
   if(b!=null)b.setTextColor(active(dark));
  }
 }
 static LinearLayout layout(Activity a){
  LinearLayout root=new LinearLayout(a);
  root.setOrientation(LinearLayout.VERTICAL);
  root.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
   return i.consumeSystemWindowInsets();
  });
  a.setContentView(root); return root;
 }
 // A full-width flat toolbar. With large text or a narrow screen, scroll
 // horizontally instead of shrinking touch targets or truncating labels.
 static final class Bar extends HorizontalScrollView {
  final LinearLayout row;
  Bar(LinearLayout parent){
   super(parent.getContext());
   setFillViewport(true);
   setOverScrollMode(OVER_SCROLL_IF_CONTENT_SCROLLS);
   row=new LinearLayout(getContext());
   row.setGravity(Gravity.CENTER_VERTICAL);
   addView(row,new FrameLayout.LayoutParams(-2,-2));
   parent.addView(this,new LinearLayout.LayoutParams(-1,-2));
  }
  void paint(boolean night){
   setBackgroundColor(surface(night));
   int[][] states={{android.R.attr.state_activated},{android.R.attr.state_selected},{android.R.attr.state_focused},{}};
   ColorStateList colors=new ColorStateList(states,new int[]{0xffffffff,0xffffffff,0xffffffff,label(night)});
   ColorStateList fills=new ColorStateList(states,new int[]{PRIMARY,PRIMARY,PRIMARY_DARK,0});
   for(int i=0;i<row.getChildCount();i++){
    Button b=(Button)row.getChildAt(i);
    GradientDrawable shape=new GradientDrawable();
    shape.setCornerRadius(dp(b.getContext(),4));
    shape.setColor(fills);
    GradientDrawable mask=new GradientDrawable();
    mask.setCornerRadius(dp(getContext(),4));mask.setColor(0xffffffff);
    RippleDrawable ripple=new RippleDrawable(ColorStateList.valueOf(night?0x33ff4455:0x29e50914),shape,mask);
    b.setBackground(new InsetDrawable(ripple,dp(getContext(),2),dp(getContext(),5),dp(getContext(),2),dp(getContext(),5)));
    b.setPadding(dp(getContext(),8),dp(getContext(),5),dp(getContext(),8),dp(getContext(),5));
    b.setTextColor(colors);
   }
  }
 }
 static Button action(Bar bar,String label,Runnable r){
  Context c=bar.getContext();
  Button b=new Button(c,null,android.R.attr.borderlessButtonStyle);
  b.setAllCaps(false);
  b.setText(label);
  b.setTextSize(14);
  b.setTypeface(Typeface.create("sans-serif",Typeface.NORMAL));
  b.setLetterSpacing(0);
  b.setSingleLine();
  b.setStateListAnimator(null);
  b.setElevation(0);
  b.setMinWidth(dp(c,48));b.setMinimumWidth(dp(c,48));
  b.setMinHeight(dp(c,48));b.setMinimumHeight(dp(c,48));
  b.setOnClickListener(v->r.run());
  bar.row.addView(b,new LinearLayout.LayoutParams(-2,-2,1));
  return b;
 }
 static void paint(Activity a,LinearLayout root,boolean night){
  int color=surface(night);
  root.setBackgroundColor(color);
  Window window=a.getWindow();
  if(Build.VERSION.SDK_INT<35){
   window.setStatusBarColor(color);
   window.setNavigationBarColor(color);
  }
  if(Build.VERSION.SDK_INT>=30){
   int mask=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
   WindowInsetsController controller=window.getInsetsController();
   if(controller!=null)controller.setSystemBarsAppearance(night?0:mask,mask);
  }else{
   View decor=window.getDecorView();
   int mask=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
   int flags=decor.getSystemUiVisibility();
   decor.setSystemUiVisibility(night?flags&~mask:flags|mask);
  }
  for(int i=0;i<root.getChildCount();i++){
   View child=root.getChildAt(i);
   if(child instanceof Bar)((Bar)child).paint(night);
   else if(child instanceof WebView)child.setBackgroundColor(background(night));
  }
 }
 public void onConfigurationChanged(Configuration config){
  super.onConfigurationChanged(config);
  if(bridgeDark==null && dark!=night(config)){
   dark=night(config);
   paint(this,root,dark);
  }
 }
 // The recovery UI uses only platform widgets. It remains available even
 // when no WebView provider can be constructed.
 private static final int REPORT=5;
 private static final String PAGE="https://"+HOST+"/index.html";
 private final Handler timer=new Handler(Looper.getMainLooper());
 private final Runnable timeout=()->{
  if(web!=null&&!this.ready)showRecovery("STARTUP_TIMEOUT");
 };
 private SharedPreferences startup;
 private Button create;
 private AlertDialog panel;
 private int mode,nextMode,generation;
 private boolean foreground,ready,finished,low,started,accelerated,hidden,pressure;
 private String failure="";
 private long totalRam,advertised;
 private MemoryPolicy capacity;
 private boolean acknowledged;
 private ProjectRescue rescue;
 private void start(Bundle state){
  startup=getSharedPreferences("bridge.startup",MODE_PRIVATE);
  ActivityManager am=getSystemService(ActivityManager.class);
  ActivityManager.MemoryInfo memory=new ActivityManager.MemoryInfo();
  am.getMemoryInfo(memory);
  totalRam=memory.totalMem;
  pressure=memory.lowMemory;
  if(Build.VERSION.SDK_INT>=34)advertised=memory.advertisedMem;
  capacity=MemoryPolicy.classify(advertised,totalRam);
  low=capacity!=MemoryPolicy.SUPPORTED||startup.getBoolean("reduced",pressure||Recovery.modest(am.isLowRamDevice(),totalRam));
  mode=state==null?Recovery.NORMAL:state.getInt("nextBoot",Recovery.NORMAL);
  nextMode=mode;
  acknowledged=state!=null&&state.getBoolean("memoryAcknowledged");
  if(capacity==MemoryPolicy.WARNING&&!acknowledged){memoryNotice();return;}
  if(capacity==MemoryPolicy.UNCERTAIN)note(uncertainRam());
  int attempts=startup.getInt("attempts",0);
  // A fatal native provider failure cannot be caught by a Java exception
  // handler. On the next user launch keep WebView out of the recovery UI.
  if(attempts>0&&Build.VERSION.SDK_INT>=30){
   String cause=lastStartupFailure(am);
   if(cause!=null){
    showRecovery(cause);
    return;
   }
  }
  if(attempts>=2){
   showRecovery("INTERRUPTED_STARTS");
   return;
  }
  markStart();
  try{startEditor(state);}
  catch(RuntimeException|LinkageError error){lost("WEBVIEW_INIT "+error.getClass().getSimpleName());}
 }
 private String ramRequirements(){
  return tr("El editor requiere 3 GB de RAM física. Se recomiendan 4 GB.");
 }
 private String uncertainRam(){
  return tr("No pudimos confirmar la RAM física. Usaremos ajustes de bajo consumo.");
 }
 private void memoryNotice(){
  root.removeAllViews();
  ScrollView scroll=new ScrollView(this);
  scroll.setBackgroundColor(background(dark));
  LinearLayout box=new LinearLayout(this);
  box.setOrientation(LinearLayout.VERTICAL);
  int pad=dp(this,12);box.setPadding(pad,pad,pad,pad);
  scroll.addView(box,new FrameLayout.LayoutParams(-1,-2));
  root.addView(scroll,new LinearLayout.LayoutParams(-1,-1));
  paint(this,root,dark);
  TextView title=line(box,"Superior Bridge",21);
  title.setContentDescription("Superior Bridge · Memory");
  title.setTextColor(active(dark));title.setTypeface(Typeface.DEFAULT_BOLD);
  line(box,ramRequirements(),17);
  line(box,tr("La beta 18.1 fue la última compatible con 2 GB. El editor podría cerrarse por falta de memoria. Guarda una copia de tus proyectos antes de continuar."),16);
  if(advertised==0||MemoryPolicy.conflicting(advertised,totalRam))line(box,uncertainRam(),15);
  option(box,tr("Guardar copia sin abrir el editor"),this::lightBackup);
  option(box,tr("Iniciar en modo seguro"),()->{acknowledged=true;reboot(Recovery.SAFE);});
  option(box,tr("Recuperación"),()->showRecovery(""));
  option(box,tr("Cerrar"),this::finish);
 }
 private void closeBackup(){
  if(rescue==null)return;
  ProjectRescue old=rescue;
  rescue=null;
  old.close();
 }
 private void backFromBackup(){
  closeBackup();
  if(capacity==MemoryPolicy.WARNING)memoryNotice();else showRecovery("");
 }
 private void lightBackup(){
  if(rescue!=null||web!=null||export.active()){occupied();return;}
  try{
   root.removeAllViews();
   ScrollView scroll=new ScrollView(this);
   scroll.setBackgroundColor(background(dark));
   LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
   scroll.addView(box,new FrameLayout.LayoutParams(-1,-2));
   root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
   line(box,tr("Guardar copia .brproject"),20).setContentDescription("Superior Bridge · Backup");
   option(box,tr("Cerrar"),this::backFromBackup);
   TextView status=line(box,tr("Preparando una copia de los archivos guardados…"),16);
   rescue=new ProjectRescue(this,(names)->{
    status.setText(names.length==0?tr("No se encontraron proyectos accesibles."):tr("Guardar copia .brproject"));
    for(int i=0;i<names.length;i++){
     final int index=i;
     option(box,names[i],()->{
      if(rescue==null||!rescue.backup(index)){occupied();return;}
      status.setText(tr("Preparando una copia de los archivos guardados…"));
     });
    }
   },()->status.setText(tr("No se pudo leer la copia. Los originales siguen intactos. Prueba el modo seguro.")),
   ()->status.setText(tr("Guardar copia .brproject")));
   rescue.start();
  }catch(RuntimeException|LinkageError error){
   closeBackup();showRecovery("BACKUP_INIT");
  }
 }
 private String lastStartupFailure(ActivityManager am){
  try{
   for(ApplicationExitInfo exit:am.getHistoricalProcessExitReasons(getPackageName(),0,5)){
    if(!getPackageName().equals(exit.getProcessName()))continue;
    if(exit.getReason()==ApplicationExitInfo.REASON_CRASH_NATIVE)return "PREVIOUS_NATIVE_CRASH";
    if(exit.getReason()==ApplicationExitInfo.REASON_LOW_MEMORY)return "PREVIOUS_LOW_MEMORY";
    break;
   }
  }catch(RuntimeException unavailable){}
  return null;
 }
 private void markStart(){
  if(!started){
   started=true;
   startup.edit().putInt("attempts",startup.getInt("attempts",0)+1).apply();
  }
 }
 private void clearStart(){
  started=false;
  startup.edit().remove("attempts").apply();
 }
 @Override protected void onSaveInstanceState(Bundle state){
  state.putInt("nextBoot",nextMode);
  if(acknowledged)state.putBoolean("memoryAcknowledged",true);
  super.onSaveInstanceState(state);
 }
 @Override protected void onResume(){
  super.onResume();
  foreground=true;
  if(web!=null&&!ready){markStart();watch();}
 }
 @Override protected void onStart(){
  super.onStart();
  if(hidden&&web!=null)web.onResume();
  hidden=false;
 }
 @Override protected void onStop(){
  // Wait until the editor is fully hidden. Multi-window and transient
  // dialogs should not suspend the page. Never pause process-wide timers.
  if(web!=null){
   if(low||mode!=Recovery.NORMAL)releaseIdle();
   web.onPause();
   hidden=true;
  }
  super.onStop();
 }
 @Override protected void onPause(){
  foreground=false;
  timer.removeCallbacksAndMessages(null);
  if(waitingForSafeStart){
   waitingForSafeStart=false;
   if(!isDestroyed()&&!isFinishing())showRecovery(failure);
  }
  generation++;
  if(started)clearStart();
  super.onPause();
 }
 private void watch(){
  timer.removeCallbacksAndMessages(null);
  int token=++generation;
  if(!foreground||ready||web==null)return;
  timer.postDelayed(timeout,low?Recovery.SLOW_TIMEOUT:Recovery.TIMEOUT);
  if(finished)timer.post(()->{
   if(token!=generation||web==null||ready)return;
   // Keep this first script parseable even on the Android 8 factory WebView.
   try{web.evaluateJavascript(Recovery.CAPABLE,result->{
    if(token!=generation||web==null||ready)return;
    if("true".equals(result))probe(token);
    else showRecovery("WEBVIEW_FEATURES");
   });}catch(RuntimeException error){showRecovery("EDITOR_PROBE");}
  });
 }
 private void probe(int token){
  if(token!=generation||web==null||ready)return;
  try{
   web.evaluateJavascript(Recovery.PROBE,result->{
    if(token!=generation||web==null||ready)return;
    if("-1".equals(result)){showRecovery("EDITOR_START");return;}
    if(!"1".equals(result)){timer.postDelayed(()->probe(token),750);return;}
    web.postVisualStateCallback(token,new WebView.VisualStateCallback(){
     @Override public void onComplete(long id){
      if(id!=generation||web==null||ready)return;
      timer.removeCallbacksAndMessages(null);
      ready=true;failure="";clearStart();
      create.setContentDescription(create.getText()+" · Superior Bridge ✓");
      effects();
      if(mode==Recovery.BACKUP)chooseProject();
     }
    });
   });
  }catch(RuntimeException e){showRecovery("EDITOR_PROBE");}
 }
 private void effects(){
  if(web!=null&&finished)web.evaluateJavascript(low||mode!=Recovery.NORMAL?Recovery.REDUCE:Recovery.RESTORE,null);
 }
 private void releaseIdle(){
  if(web!=null&&ready&&!export.active()&&!scripts.busy()&&!sync.busy())
   web.evaluateJavascript(Recovery.TRIM,null);
 }
 private void memoryPressure(){
  pressure=true;
  // Automatic reduction is session-only. Respect a manual opt-out.
  if(startup!=null&&!low&&!startup.contains("reduced")){
   low=true;
   effects();
  }
  releaseIdle();
 }
 @Override public void onLowMemory(){
  super.onLowMemory();
  memoryPressure();
 }
 @Override public void onTrimMemory(int level){
  super.onTrimMemory(level);
  if(level==TRIM_MEMORY_RUNNING_LOW||level==TRIM_MEMORY_RUNNING_CRITICAL)memoryPressure();
  else if(level>=TRIM_MEMORY_BACKGROUND)releaseIdle();
 }
 private void disposeEditor(){
  generation++;timer.removeCallbacksAndMessages(null);
  cancelImport();scripts.destroy();sync.detach();export.cancel();
  WebView old=web;
  web=null;
  if(old!=null){
   root.removeView(old);
   old.destroy();
  }
 }
 private boolean waitingForSafeStart;
 private void rendererLost(boolean crashed){
  boolean busy=export.active()||sync.busy()||scripts.busy()||chooser!=null||panel!=null&&panel.isShowing();
  if(isFinishing()||isDestroyed()||!Recovery.retryStartup(mode,ready,foreground,crashed,busy)){
   lost(crashed?"RENDERER_CRASH":"RENDERER_KILLED");
   return;
  }
  // Android can kill a new renderer while the rest of the device boots.
  // Let it reclaim the process before one foreground-only, cancellable retry.
  android.util.Log.i("SuperiorBridge","RENDERER_KILLED_BEFORE_READY");
  disposeEditor();
  finished=false;
  failure="RENDERER_KILLED";
  waitingForSafeStart=true;
  root.removeAllViews();
  LinearLayout box=new LinearLayout(this);
  box.setOrientation(LinearLayout.VERTICAL);
  root.addView(box);
  line(box,"Superior Bridge · "+tr("Iniciar en modo seguro")+"…",20);
  line(box,tr("El modo seguro omite la reapertura del proyecto y las pestañas. Recuperar crea una copia de los archivos guardados si WebView funciona."),15);
  option(box,tr("Cerrar"),()->{
   waitingForSafeStart=false;
   showRecovery(failure);
  });
  paint(this,root,dark);
  timer.postDelayed(()->{
   if(!waitingForSafeStart||!foreground||isFinishing()||isDestroyed())return;
   waitingForSafeStart=false;
   android.util.Log.i("SuperiorBridge","STARTUP_SAFE_RETRY");
   reboot(Recovery.SAFE);
  },6000);
 }
 private void lost(String code){
  if(isDestroyed()||isFinishing())return;
  disposeEditor();ready=false;finished=false;
  root.removeAllViews();
  showRecovery(code);
 }
 private void reboot(int next){
  if(export.active()||sync.busy()||scripts.busy()||chooser!=null){occupied();return;}
  Runnable restart=()->{
   if(panel!=null)panel.dismiss();
   clearStart();nextMode=next;
   recreate();
  };
  if(web==null)restart.run();
  else show(dialog(this,dark).setMessage(tr("Guarda los cambios antes de reiniciar. Se perderán los cambios sin guardar."))
    .setNegativeButton(tr("Cerrar"),null).setPositiveButton(tr("Reiniciar editor"),(d,w)->restart.run()),dark);
 }
 private void chooseProject(){
  if(!ready||web==null)return;
  int token=generation;
  web.evaluateJavascript(Recovery.PROJECTS,result->{
   if(token!=generation||web==null)return;
   try{
    org.json.JSONArray rows=new org.json.JSONArray(result);
    String[] names=new String[rows.length()];
    for(int i=0;i<names.length;i++)names[i]=rows.getString(i);
    if(names.length==0){note(tr("No se encontraron proyectos accesibles."));return;}
    show(dialog(this,dark).setTitle(tr("Guardar copia .brproject")).setNegativeButton(tr("Cerrar"),null)
     .setItems(names,(dialog,index)->{
      if(web==null||token!=generation||export.active()||scripts.busy()||sync.busy()){occupied();return;}
      note(tr("Preparando una copia de los archivos guardados…"));
      web.evaluateJavascript(Recovery.backup(index),ok->{if(!"true".equals(ok))occupied();});
     }),dark);
   }catch(org.json.JSONException e){note(tr("No se encontraron proyectos accesibles."));}
  });
 }
 private String diagnostics(){
  String provider="unavailable",version="?";
  try{
   android.content.pm.PackageInfo info=WebView.getCurrentWebViewPackage();
   if(info!=null)provider=info.packageName+" "+info.versionName;
  }catch(RuntimeException|LinkageError e){provider=e.getClass().getSimpleName();}
  try{version=getPackageManager().getPackageInfo(getPackageName(),0).versionName;}
  catch(android.content.pm.PackageManager.NameNotFoundException ignored){}
  return "Superior Bridge "+version+"\nAndroid API "+Build.VERSION.SDK_INT+"\nWebView "+provider+
   "\nRAM "+(totalRam>>20)+" MiB · advertised "+(advertised>>20)+" MiB · "+capacity+" · heap "+(Runtime.getRuntime().maxMemory()>>20)+" MiB"+
   "\nHW "+accelerated+" · reduced "+low+" · safe "+(mode!=Recovery.NORMAL)+" · pressure "+pressure+
   "\n"+(failure.isEmpty()?(ready?"READY":"STARTING"):failure);
 }
 private void saveReport(){
  try{
   startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
    .setType("text/plain").putExtra(Intent.EXTRA_TITLE,"Superior-Bridge-startup.txt"),REPORT);
  }catch(RuntimeException e){note(tr("No se pudo abrir el selector"));}
 }
 private void writeReport(Uri uri){
  if(uri==null||!"content".equals(uri.getScheme()))return;
  String report=diagnostics();
  new Thread(()->{
   try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
    if(out==null)throw new IOException();
    out.write(report.getBytes(java.nio.charset.StandardCharsets.UTF_8));
   }catch(Exception e){note(tr("Error de guardado. Vuelve a exportar."));return;}
   note(tr("Archivo exportado"));
  },"Startup report").start();
 }
 private void option(LinearLayout box,String label,Runnable run){
  Button b=new Button(this,null,android.R.attr.borderlessButtonStyle);
  b.setAllCaps(false);b.setText(label);b.setTextColor(active(dark));
  b.setMinHeight(dp(this,48));b.setOnClickListener(v->run.run());
  box.addView(b,new LinearLayout.LayoutParams(-1,-2));
 }
 private TextView line(LinearLayout box,String label,int size){
  TextView t=new TextView(this);
  t.setTextSize(size);t.setText(label);t.setTextColor(label(dark));
  int pad=dp(this,8);t.setPadding(pad,pad,pad,pad);
  box.addView(t);
  return t;
 }
 private void showRecovery(String code){
  if(isFinishing()||isDestroyed())return;
  if(!code.isEmpty()){
   failure=code;
   timer.removeCallbacks(timeout);
  }
  if(panel!=null)panel.dismiss();
  ScrollView scroll=new ScrollView(this);
  scroll.setBackgroundColor(background(dark));
  LinearLayout box=new LinearLayout(this);
  box.setOrientation(LinearLayout.VERTICAL);
  int pad=dp(this,12);box.setPadding(pad,pad,pad,pad);
  scroll.addView(box,new FrameLayout.LayoutParams(-1,-2));
  TextView title=line(box,"Superior Bridge · "+tr("Recuperación"),21);
  title.setTextColor(active(dark));title.setTypeface(Typeface.DEFAULT_BOLD);
  title.setContentDescription("Superior Bridge · Recovery");
  if(!failure.isEmpty())line(box,
   failure.startsWith("RENDERER")||failure.equals("PREVIOUS_LOW_MEMORY")?tr("Android cerró el editor o el proceso falló. Los cambios sin guardar pueden haberse perdido."):
   failure.equals("STARTUP_TIMEOUT")?tr("El inicio tarda más de lo normal. Puedes cerrar este panel y seguir esperando."):
   tr("No se pudo iniciar el editor. Comprueba si hay actualizaciones de WebView en tu dispositivo."),16);
  line(box,ramRequirements(),15);
  TextView status=line(box,diagnostics(),14);
  status.setTextIsSelectable(true);
  option(box,tr("Comprobar WebView"),()->status.setText(diagnostics()));
  option(box,tr("Exportar diagnóstico"),this::saveReport);
  CheckBox reduced=new CheckBox(this);reduced.setText(tr("Reducir efectos y liberar la caché inactiva al salir"));
  reduced.setEnabled(capacity==MemoryPolicy.SUPPORTED);
  reduced.setTextColor(label(dark));reduced.setChecked(low);reduced.setMinHeight(dp(this,48));
  reduced.setOnCheckedChangeListener((b,value)->{
   low=value;startup.edit().putBoolean("reduced",low).apply();effects();status.setText(diagnostics());
  });
  box.addView(reduced);
  option(box,tr("Reintentar inicio"),()->reboot(Recovery.NORMAL));
  line(box,tr("El modo seguro omite la reapertura del proyecto y las pestañas. Recuperar crea una copia de los archivos guardados si WebView funciona."),15);
  option(box,tr("Iniciar en modo seguro"),()->{acknowledged=true;reboot(Recovery.SAFE);});
  if(web==null)option(box,tr("Guardar copia sin abrir el editor"),this::lightBackup);
  option(box,tr("Recuperar proyectos"),()->{
   if(ready){if(panel!=null)panel.dismiss();chooseProject();}
   else if(capacity==MemoryPolicy.WARNING)lightBackup();
   else reboot(Recovery.BACKUP);
  });
  option(box,tr("Restablecer solo los intentos de inicio"),()->{
   clearStart();note(tr("Historial de inicio restablecido. Se conservaron los proyectos y ajustes."));
  });
  option(box,tr("Archivo"),()->startActivity(new Intent(this,TextEditor.class)));
  if(web==null){
   root.removeAllViews();root.addView(scroll,new LinearLayout.LayoutParams(-1,-1));
   paint(this,root,dark);
  }else{
   panel=dialog(this,dark).setView(scroll).setPositiveButton(tr("Cerrar"),null).show();
   panel.getButton(DialogInterface.BUTTON_POSITIVE).setTextColor(active(dark));
  }
 }
 public void onCreate(Bundle state){
  dark=currentDark(getResources().getConfiguration());
  setTheme(activityTheme(dark));
  super.onCreate(state);
  language=new Language(this);
  root=layout(this);
  ImportStore.cleanup(this);
  start(state);
 }
 private void startEditor(Bundle state){
  bar=new Bar(root);
  action(bar,tr("Info"),()->show(dialog(this,dark).setTitle(tr("Superior Bridge · beta 21"))
   .setMessage(tr("Superior Bridge es una adaptación no oficial de bridge. v2.7.54 por IMe y hirxs. Licencia GPL v3.\n\nPulsa Crear para diseñar bloques, objetos, recetas, gólems y eventos. En Plantillas puedes adaptar ejemplos o guardar los tuyos. En Nodos puedes probar una habilidad. Confirma cada panel con Listo y guarda el evento para incluirlo en el add-on.\n\nEn Proyectos puedes importar scripts y guardar copias .brproject. Usa Revisar para comprobar los manifiestos y corregir la ubicación de los scripts. Antes de desinstalar la app, exporta una copia de tus proyectos.\n\nEl editor de texto trabaja por separado con archivos del teléfono.")+"\n\n"+ramRequirements())
   .setPositiveButton(tr("Cerrar"),null).setNeutralButton(tr("Código original"),(d,w)->external(Uri.parse("https://github.com/bridge-core/editor/tree/v2.7.54"))),dark));
  create=action(bar,tr("Crear"),()->web.evaluateJavascript("window.openWorkshop?.(\"Crear\")",null));
  create.setActivated(true);
  syncIndicator=action(bar,"",()->web.evaluateJavascript("window.LiveSyncUI?.open()",null));
  syncIndicator.setMaxWidth(dp(this,168));
  syncIndicator.setEllipsize(android.text.TextUtils.TruncateAt.END);
  indicateSync("");
  action(bar,tr("Idioma"),()->web.evaluateJavascript("window.BridgeLocale?.open()",null));
  action(bar,tr("Archivo"),()->startActivity(new Intent(this,TextEditor.class)));
  Bar keys=new Bar(root);keys.setVisibility(View.GONE);
  shortcuts=action(bar,tr("Atajos"),()->{
   boolean open=keys.getVisibility()==View.GONE;
   keys.setVisibility(open?View.VISIBLE:View.GONE);
   shortcuts.setSelected(open);
  });
  action(keys,tr("Guardar"),()->shortcut(KeyEvent.KEYCODE_S));
  action(keys,tr("Deshacer"),()->shortcut(KeyEvent.KEYCODE_Z));
  action(keys,tr("Rehacer"),()->shortcut(KeyEvent.KEYCODE_Y));
  action(keys,tr("Buscar"),()->shortcut(KeyEvent.KEYCODE_F));
  action(keys,tr("Esc"),()->shortcut(KeyEvent.KEYCODE_ESCAPE));
  action(bar,tr("Ampliar"),()->{
   keys.setVisibility(View.GONE);
   shortcuts.setSelected(false);
   bar.setVisibility(View.GONE);
   note(tr("Pulsa Atrás para recuperar la barra"));
  });
  action(bar,tr("Recuperación"),()->showRecovery(""));
  action(bar,tr("Ajustes de importación"),()->{
   if(chooser==null)ImportPicker.settings(this,language,dark);else occupied();
  });
  web=new WebView(this);
  root.addView(web,new LinearLayout.LayoutParams(-1,0,1));
  paint(this,root,dark);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.addJavascriptInterface(export,"AndroidExport");
  final String dictionary=language.ui;
  web.setWebViewClient(new WebViewClient(){
   @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){
    if(v!=web)return;
    cancelImport();scripts.detach();sync.detach();indicateSync("");
    ready=false;finished=false;create.setContentDescription(null);watch();
   }
   @Override public void onPageFinished(WebView v,String url){
    if(v!=web||!PAGE.equals(url)||finished)return;
    finished=true;accelerated=v.isHardwareAccelerated();
    try{scripts.attach(url);sync.attach(url);effects();watch();}
    catch(RuntimeException e){showRecovery("EDITOR_PORTS "+e.getClass().getSimpleName());}
   }
   @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail detail){
    if(v==web)rendererLost(detail.didCrash());
    return true;
   }
   @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
    if(v==web&&r.isForMainFrame())showRecovery("LOAD "+e.getErrorCode());
   }
   @Override public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse response){
    if(v==web&&(r.isForMainFrame()||("/"+Recovery.MODULE).equals(r.getUrl().getPath())))
      showRecovery("EDITOR_ASSET "+response.getStatusCode());
   }
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    if(!r.isForMainFrame())return false;
    Uri u=r.getUrl();
    if(r.hasGesture() && "https".equals(u.getScheme()))external(u);
    return true;
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(!HOST.equals(u.getHost()))return null;
    String p=u.getPath();
    if(p==null)return null;
    if(p.startsWith("/"))p=p.substring(1);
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
     InputStream data=getAssets().open(p);
     if("assets/mobile.js".equals(p)){
      try{
       return new WebResourceResponse(mime,"UTF-8",200,"OK",
        java.util.Collections.singletonMap("Cache-Control","no-store"),Recovery.dictionary(data,dictionary));
      }catch(IOException changed){data=getAssets().open(p);}
     }
     if(mode!=Recovery.NORMAL&&Recovery.MODULE.equals(p))data=Recovery.safeModule(data);
     return new WebResourceResponse(mime==null?"application/octet-stream":mime,null,data);
    }catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);}
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(chooser!=null||scripts.busy()||sync.busy()||export.active()){cb.onReceiveValue(null);occupied();return true;}
    if(v!=web||!PAGE.equals(v.getUrl())||params.getMode()==FileChooserParams.MODE_SAVE){
     cb.onReceiveValue(null);return true;
    }
    chooser=new ImportPicker(Main.this,language,dark,params.getAcceptTypes(),
      params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE,false,(files,unused)->{
       chooser=null;
       if(v==web)cb.onReceiveValue(files);
      });
    chooser.open();
    return true;
   }
  });
  web.loadUrl("https://"+HOST+"/index.html");
  if(state==null)scripts.view(getIntent());
 }
 protected void onNewIntent(Intent intent){super.onNewIntent(intent);if(web!=null)scripts.view(intent);}
 void shortcut(int key){
  web.requestFocus();
  long now=SystemClock.uptimeMillis();
  int modifiers=key==KeyEvent.KEYCODE_ESCAPE?0:KeyEvent.META_CTRL_ON|KeyEvent.META_CTRL_LEFT_ON;
  for(int action=0;action<2;action++)web.dispatchKeyEvent(new KeyEvent(now,now,action,key,0,modifiers));
 }
 void external(Uri u){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){note(tr("No se pudo abrir el enlace"));}}
 public void onBackPressed(){
  if(rescue!=null){backFromBackup();return;}
  if(web==null){finish();return;}
  if(bar.getVisibility()==View.GONE)bar.setVisibility(View.VISIBLE);
  else web.evaluateJavascript("window.closeWorkshop?.() === true",handled->{if(!"true".equals(handled) && !isFinishing()) moveTaskToBack(true);});
 }
 protected void onDestroy(){
  closeBackup();
  if(panel!=null)panel.dismiss();
  disposeEditor();
  super.onDestroy();
 }
 protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(code==REPORT){if(result==RESULT_OK&&data!=null)writeReport(data.getData());return;}
  if(code==MinecraftTarget.PICK){sync.result(result,data);return;}
  if(code==ScriptDocuments.PICK){scripts.result(result,data);return;}
  if(chooser!=null&&chooser.result(code,result,data))return;
  if(code==2){
   if(result==RESULT_OK && data!=null && data.getData()!=null && export.file!=null && export.expected!=null){
    final Uri target=data.getData();
    final File staged=export.file;
    final String expected=export.expected;
    new Thread(()->{
     try{
      PackFiles.require("content".equals(target.getScheme()),"unsafe");
      PackFiles.publishNew(staged,expected,new PackFiles.NewDocument(){
       public InputStream read()throws IOException{return getContentResolver().openInputStream(target);}
       public OutputStream write()throws IOException{return getContentResolver().openOutputStream(target,"wt");}
      });
     }catch(Exception e){export.complete(-1);note(tr("Error de guardado. Vuelve a exportar."));return;}
     export.complete(1);
     note(tr("Archivo exportado"));
    }).start();
   }else export.complete(0);
  }
 }
 public class Export {
  File file;OutputStream stream;String name;long remaining;
  private java.security.MessageDigest digest;
  private String expected;
  synchronized boolean active(){return file!=null;}
  @JavascriptInterface public String preferredLanguage(){return language.preferred;}
  @JavascriptInterface public String systemLanguage(){return language.system;}
  @JavascriptInterface public synchronized boolean saveLanguage(String value){
   if(file!=null||chooser!=null||scripts.busy()||sync.busy()||!language.save(value))return false;
   runOnUiThread(()->{if(!isFinishing()&&!isDestroyed())recreate();});
   return true;
  }
  @JavascriptInterface public void theme(boolean night){
   runOnUiThread(()->{
    if(isFinishing() || isDestroyed())return;
    bridgeDark=night;
    if(dark!=night){
     dark=night;
     paint(Main.this,root,dark);
    }
   });
  }
  long receipt;
  @JavascriptInterface public synchronized boolean beginTracked(String title,long size,long token){
   if(token<=0||!begin(title,size))return false;
   receipt=token;return true;
  }
  synchronized void complete(int status){
   final long token=receipt;
   reset();
   if(token!=0)runOnUiThread(()->{
    if(rescue!=null)rescue.complete(status);
    else if(web!=null&&!isDestroyed())web.evaluateJavascript("window.bridgeExportResult?.("+token+","+status+")",null);
   });
  }
  @JavascriptInterface public synchronized boolean begin(String title,long size){
   if(file!=null||chooser!=null||scripts.busy()||size<0||size>536870912L)return false;
   try{
    name=new File(title).getName();remaining=size;
    digest=java.security.MessageDigest.getInstance("SHA-256");
    file=File.createTempFile("bridge",".tmp",getCacheDir());
    stream=new java.security.DigestOutputStream(new FileOutputStream(file),digest);return true;
   }catch(IOException|java.security.NoSuchAlgorithmException e){reset();return false;}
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
    expected=PackFiles.hex(digest.digest());
    runOnUiThread(()->{
     try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE,name),2);}
     catch(Exception e){complete(-1);note(tr("No se pudo abrir el selector"));}
    });
   }catch(IOException e){complete(-1);note(tr("Exportación incompleta"));}
  }
  @JavascriptInterface public synchronized void cancel(){if(stream!=null)reset();}
  synchronized void reset(){receipt=0;if(stream!=null)try{stream.close();}catch(IOException ignored){}stream=null;digest=null;expected=null;if(file!=null)file.delete();file=null;}
 }
}
