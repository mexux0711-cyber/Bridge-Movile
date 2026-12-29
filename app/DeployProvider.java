// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.content.*;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.util.*;
import java.util.zip.ZipFile;

/** A temporary, read-only URI grant for one generated .mcaddon in private cache. */
public final class DeployProvider extends ContentProvider {
 private static final String GAME="com.mojang.minecraftpe", MIME="application/octet-stream";
 private static String authority(Context c){return c.getPackageName()+".deploy";}
 private static final long LIFE=60L*60*1000;
 private static final String NAME="[a-zA-Z0-9_ -]{1,64}\\.mcaddon";
 private static final String KEY="[0-9a-f-]{36}\\.mcaddon";
 private static File folder(Context c){return new File(c.getCacheDir(),"quick-deploy");}
 static boolean game(Context c){
  try{return c.getPackageManager().getApplicationInfo(GAME,0).enabled;}
  catch(PackageManager.NameNotFoundException|SecurityException unavailable){return false;}
 }
 static Uri prepare(Context c,File temp,String display)throws Exception{
  try(ZipFile zip=new ZipFile(temp)){PackFiles.require(zip.size()>0,"unsafe");}
  File dir=folder(c);
  PackFiles.require(dir.isDirectory()||dir.mkdir(),"permission");
  File[] files=dir.listFiles();
  if(files!=null)for(File file:files)if(file.getName().matches(KEY)&&file.isFile()&&expired(file))file.delete();
  String name=display.replaceFirst("(?i)\\.mcaddon$","").replaceAll("[^a-zA-Z0-9_ -]","_").trim();
  if(name.isEmpty())name="SuperiorBridge";
  name=name.substring(0,Math.min(64,name.length()))+".mcaddon";
  String key=UUID.randomUUID().toString();
  File file=new File(dir,key+".mcaddon");
  PackFiles.require(!file.exists()&&temp.renameTo(file),"permission");
  return new Uri.Builder().scheme("content").authority(authority(c)).appendPath(key).appendPath(name).build();
 }
 static boolean send(Main main,Uri uri){
  // Android accepts the handoff even if Minecraft later rejects an archive.
  for(String type:new String[]{MIME,"application/zip","application/mcaddon","application/x-mcaddon"}){
   Intent intent=new Intent(Intent.ACTION_VIEW).setPackage(GAME).setDataAndType(uri,type)
    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
   intent.setClipData(ClipData.newRawUri("Superior Bridge",uri));
   try{main.startActivity(intent);return true;}
   catch(ActivityNotFoundException|SecurityException ignored){}
  }
  try{resolve(main,uri).delete();}catch(FileNotFoundException ignored){}
  return false;
 }
 private static boolean expired(File file){
  long age=System.currentTimeMillis()-file.lastModified();
  return age<0||age>LIFE;
 }
 private static File resolve(Context c,Uri uri)throws FileNotFoundException{
  List<String> parts=uri.getPathSegments();
  if(!"content".equals(uri.getScheme())||!authority(c).equals(uri.getAuthority())||parts.size()!=2
      ||!parts.get(1).matches(NAME)||!(parts.get(0)+".mcaddon").matches(KEY))
   throw new FileNotFoundException();
  File file=new File(folder(c),parts.get(0)+".mcaddon");
  if(!file.isFile()||expired(file))throw new FileNotFoundException();
  return file;
 }
 @Override public boolean onCreate(){return true;}
 @Override public String getType(Uri uri){return MIME;}
 @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
  if(!"r".equals(mode))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(resolve(getContext(),uri),ParcelFileDescriptor.MODE_READ_ONLY);
 }
 @Override public Cursor query(Uri uri,String[] fields,String selection,String[] args,String order){
  final File file;
  try{file=resolve(getContext(),uri);}catch(FileNotFoundException e){return null;}
  if(fields==null)fields=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor cursor=new MatrixCursor(fields,1);
  MatrixCursor.RowBuilder row=cursor.newRow();
  for(String key:fields){
   if(OpenableColumns.DISPLAY_NAME.equals(key))row.add(uri.getLastPathSegment());
   else if(OpenableColumns.SIZE.equals(key))row.add(file.length());
   else row.add(null);
  }
  return cursor;
 }
 @Override public Uri insert(Uri uri,ContentValues values){throw new UnsupportedOperationException();}
 @Override public int delete(Uri uri,String where,String[] args){throw new UnsupportedOperationException();}
 @Override public int update(Uri uri,ContentValues values,String where,String[] args){throw new UnsupportedOperationException();}
}
