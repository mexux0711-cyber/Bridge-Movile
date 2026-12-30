// Superior Bridge · IMe and Hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;

/** Private, process-local snapshots for the WebView file chooser. No URI grants.
 * Neither the supplied URI nor the displayed filename is resolved as a path. */
public final class ImportProvider extends ContentProvider {
 private static final ConcurrentHashMap<Uri,File> issued=new ConcurrentHashMap<>();
 static Uri publish(Context context,File file,String display){
  Uri uri=new Uri.Builder().scheme("content").authority(context.getPackageName()+".imports")
   .appendPath(file.getName()).appendPath(display).build();
  issued.put(uri,file);
  return uri;
 }
 static void forget(Uri uri){issued.remove(uri);}
 @Override public boolean onCreate(){return true;}
 @Override public String getType(Uri uri){
  return issued.containsKey(uri)?mime(uri.getLastPathSegment()):null;
 }
 static String mime(String display){
  String name=display.toLowerCase(Locale.ROOT);
  String ext=name.substring(name.lastIndexOf('.')+1);
  switch(ext){
   case "brproject": case "mcaddon": case "mcpack": case "mctemplate": case "zip":return "application/zip";
   case "json": case "jsonc":return "application/json";
   case "js":return "text/javascript";
   case "ts":return "text/typescript";
   case "mcfunction": case "lang": case "molang":case "txt":return "text/plain";
   case "png":return "image/png";
   case "jpg": case "jpeg":return "image/jpeg";
   case "tga":return "image/x-tga";
   case "wav":return "audio/wav";
   case "ogg":return "audio/ogg";
   default:
    String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
    return type!=null?type:"application/octet-stream";
  }
 }
 @Override public Cursor query(Uri uri,String[] fields,String selection,String[] args,String order){
  File file=issued.get(uri);
  if(file==null||!file.isFile())return null;
  if(fields==null)fields=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor cursor=new MatrixCursor(fields,1);
  MatrixCursor.RowBuilder row=cursor.newRow();
  for(String key:fields){
   if(OpenableColumns.DISPLAY_NAME.equals(key))row.add(uri.getLastPathSegment());
   else if(OpenableColumns.SIZE.equals(key))row.add(file.length());
   else if("mime_type".equals(key))row.add(getType(uri));
   else row.add(null);
  }
  return cursor;
 }
 @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
  File file=issued.get(uri);
  if(file==null||!"r".equals(mode))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(file,ParcelFileDescriptor.MODE_READ_ONLY);
 }
 @Override public Uri insert(Uri uri,ContentValues values){throw new UnsupportedOperationException();}
 @Override public int delete(Uri uri,String where,String[] args){throw new UnsupportedOperationException();}
 @Override public int update(Uri uri,ContentValues values,String where,String[] args){throw new UnsupportedOperationException();}
}
