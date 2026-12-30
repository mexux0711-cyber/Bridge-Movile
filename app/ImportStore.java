// Superior Bridge · IMe and Hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.database.Cursor;
import android.net.Uri;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import android.os.Process;
import android.provider.OpenableColumns;
import android.system.ErrnoException;
import android.system.OsConstants;
import java.io.*;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.function.BooleanSupplier;
import java.util.function.LongConsumer;
import java.util.zip.*;

import static app.ime.bridgemobile.PackFiles.require;

/** Single-use transaction. Only fully staged batches can reach the editor.
 * The Activity owns start/cancel and receives every notification on its main thread.
 * Original grants are used for reading only, never persisted or forwarded. */
final class ImportStore {
 interface Listener {
  void progress(int index,int count,long bytes,long size);
  void complete(Uri[] files,String error);
 }
 private static final int MAX_FILES=512;
 private static final long LIMIT=PackFiles.MAX_FILE, RESERVE=16L<<20;
 private static final String SESSION=UUID.randomUUID().toString();
 private static File base(Context context){return new File(context.getCacheDir(),"picker-v1");}
 private final Context context;
 private final Handler ui=new Handler(Looper.getMainLooper());
 private final CancellationSignal stop=new CancellationSignal();
 private final Queue<File> copies=new ConcurrentLinkedQueue<>();
 private final Queue<Uri> results=new ConcurrentLinkedQueue<>();
 private volatile AssetFileDescriptor current;
 private volatile boolean cancelled;
 private Listener listener;
 private Thread worker;
 private long total;
 ImportStore(Context context){this.context=context.getApplicationContext();}

 // Keep every issued snapshot alive for this process. Android may reclaim the cache.
 // Use only generated names in our own directory, including during crash recovery.
 static void cleanup(Context activity){
  Context context=activity.getApplicationContext();
  new Thread(()->{
   File[] folders=base(context).listFiles();
   if(folders==null)return;
   for(File dir:folders){
    if(SESSION.equals(dir.getName())||!dir.getName().matches("[a-f0-9-]{36}"))continue;
    try{
     if(!base(context).getCanonicalFile().equals(dir.getCanonicalFile().getParentFile()))continue;
    }catch(IOException e){continue;}
    File[] files=dir.listFiles();
    if(files!=null)for(File file:files)if(file.getName().matches("[a-f0-9-]{36}"))file.delete();
    dir.delete();
   }
  },"Bridge import cleanup").start();
 }
 void start(Intent data,boolean multiple,String[] acceptTypes,Listener listener){
  if(worker!=null)throw new IllegalStateException();
  this.listener=listener;
  worker=new Thread(()->{
   String error=null;
   try{stage(data,multiple,acceptTypes);}
   catch(PackFiles.Failure e){error=e.getMessage();}
   catch(SecurityException e){error="permission";}
   catch(FileNotFoundException e){error=spaceError(e)?"space":"provider";}
   catch(IOException e){error=spaceError(e)?"space":"interrupted";}
   catch(RuntimeException e){error="provider";}
   if(error!=null)discard();
   final String code=error;
   ui.post(()->{
    if(cancelled){
     // Includes cancellation between the last worker check and UI delivery.
     if(code==null)new Thread(this::discard,"Bridge import rollback").start();
     return;
    }
    finish(code==null?results.toArray(new Uri[0]):null,code);
   });
  },"Bridge import");
  worker.start();
 }
 private void finish(Uri[] uris,String error){
  Listener target=listener;
  listener=null;
  if(target!=null)target.complete(uris,error);
 }
 void cancel(){
  if(listener==null)return;
  cancelled=true;
  worker.interrupt();
  new Thread(()->{
   // Unlink incomplete files even if a remote provider stalls during close.
   discard();
   AssetFileDescriptor fd=current;
   if(fd!=null)try{fd.close();}catch(IOException ignored){}
   try{stop.cancel();}catch(RuntimeException ignored){}
  },"Bridge cancel import").start();
  finish(null,"cancelled");
 }
 private void discard(){
  for(Uri uri:results)ImportProvider.forget(uri);
  for(File file:copies)file.delete();
 }
 private void progress(int index,int count,long bytes,long size){
  ui.post(()->{if(listener!=null)listener.progress(index,count,bytes,size);});
 }
 private static boolean spaceError(Throwable e){
  for(Throwable t=e;t!=null;t=t.getCause()){
   if(t instanceof ErrnoException&&((ErrnoException)t).errno==OsConstants.ENOSPC)return true;
  }
  return false;
 }
 private Cursor metadata(ContentResolver resolver,Uri uri){
  try{
   return resolver.query(uri,new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE},null,null,null,stop);
  }catch(IllegalArgumentException|UnsupportedOperationException unsupported){
   // A few stream-only providers reject a SIZE projection altogether.
   return resolver.query(uri,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null,stop);
  }
 }
 private void stage(Intent data,boolean multiple,String[] types)throws IOException{
  require(data!=null,"provider");
  Set<Uri> sources=new LinkedHashSet<>();
  if(data.getData()!=null)sources.add(data.getData());
  ClipData clip=data.getClipData();
  if(clip!=null){
   require(clip.getItemCount()<=MAX_FILES,"large");
   for(int i=0;i<clip.getItemCount();i++)sources.add(clip.getItemAt(i).getUri());
  }
  require(!sources.isEmpty()&&!sources.contains(null),"provider");
  require(sources.size()<=MAX_FILES,"large");
  require(multiple||sources.size()==1,"incompatible");
  File dir=new File(base(context),SESSION);
  require(dir.isDirectory()||dir.mkdirs()||dir.isDirectory(),"space");
  Set<String> names=new HashSet<>();
  int index=0;
  for(Uri uri:sources){
   require(!cancelled,"cancelled");
   progress(++index,sources.size(),0,-1);
   String authority=uri.getAuthority();
   require("content".equals(uri.getScheme())&&authority!=null&&!authority.isEmpty(),"provider");
   String provider=authority.substring(authority.lastIndexOf('@')+1);
   require(!provider.equals(context.getPackageName()+".deploy")&&!provider.equals(context.getPackageName()+".imports"),"permission");
   require(context.checkUriPermission(uri,Process.myPid(),Process.myUid(),Intent.FLAG_GRANT_READ_URI_PERMISSION)
    ==PackageManager.PERMISSION_GRANTED,"permission");
   ContentResolver resolver=context.getContentResolver();
   String name=null;
   long expected=-1;
   try(Cursor cursor=metadata(resolver,uri)){
    if(cursor!=null&&cursor.moveToFirst()){
     int title=cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME),size=cursor.getColumnIndex(OpenableColumns.SIZE);
     if(title>=0)name=cursor.getString(title);
     if(size>=0&&!cursor.isNull(size)){
      try{expected=cursor.getLong(size);}catch(NumberFormatException ignored){expected=-1;}
     }
     require(!cursor.moveToNext(),"provider");
    }
   }
   if(name==null||name.isEmpty())name=uri.getLastPathSegment();
   validateName(names,name,types);
   long available=Math.min(LIMIT-total,fileLimit(name));
   require(expected<=available,"large");
   File copy=new File(dir,UUID.randomUUID().toString());
   copies.add(copy);
   try(AssetFileDescriptor fd=resolver.openAssetFileDescriptor(uri,"r",stop)){
    require(fd!=null,"provider");
    current=fd;
    long length=fd.getLength();
    if(expected<=0)expected=length>0?length:-1;
    require(expected<=available&&length<=available,"large");
    require(expected<=0||length<=0||length==expected,"interrupted");
    require(dir.getUsableSpace()>=RESERVE+Math.max(0,expected),"space");
    require(!cancelled,"cancelled");
    require(copy.createNewFile(),"space");
    final int position=index;
    final long declared=expected;
    try(InputStream in=fd.createInputStream();FileOutputStream out=new FileOutputStream(copy)){
     total+=transfer(in,out,dir,available,declared,()->cancelled,
      bytes->progress(position,sources.size(),bytes,declared));
     if(fd.getParcelFileDescriptor().canDetectErrors())fd.getParcelFileDescriptor().checkError();
    }
   }finally{current=null;}
   require(!cancelled,"cancelled");
   validateContent(copy,name,types!=null&&types.length>0);
   require(!cancelled,"cancelled");
   results.add(ImportProvider.publish(context,copy,name));
  }
 }
 static long transfer(InputStream in,OutputStream out,File dir,long remaining,long expected,
                      BooleanSupplier aborted,LongConsumer progress)throws IOException{
  byte[] buffer=new byte[65536];
  long received=0,last=0;
  while(true){
   require(!aborted.getAsBoolean(),"cancelled");
   int n=in.read(buffer);
   if(n<0)break;
   require(n!=0,"interrupted");
   require(received+n<=remaining,"large");
   if((received>>20)!=((received+n)>>20))require(dir.getUsableSpace()>=RESERVE,"space");
   received+=n;
   require(expected<=0||received<=expected,"interrupted");
   out.write(buffer,0,n);
   long now=System.nanoTime();
   if(now-last>125000000L){progress.accept(received);last=now;}
  }
  require(expected<=0||received==expected,"interrupted");
  require(received>0,"damaged");
  progress.accept(received);
  return received;
 }

 // WebView may pass a comma-separated accept value, a MIME alias, or no filter.
 // Never rely on the external provider's getType(). Downstream tools still check
 // full schemas, references, decoding and their own tighter budgets.
 static void validateName(Set<String> names,String name,String[] types)throws IOException{
  require(PackFiles.safeName(name)&&name.getBytes(StandardCharsets.UTF_8).length<=255
   &&!name.matches(".*[\\x80-\\x9f\\u202a-\\u202e\\u2066-\\u2069].*"),"name");
  String lower=name.toLowerCase(Locale.ROOT);
  require(names.add(Normalizer.normalize(lower,Normalizer.Form.NFC)),"duplicate");
  if(types==null||types.length==0)return;
  for(String group:types){
   if(group==null)continue;
   for(String value:group.toLowerCase(Locale.ROOT).split(",")){
    String type=value.trim();
    if(type.isEmpty()||type.equals("*")||type.equals("*/*")||type.equals("application/octet-stream"))return;
    if(type.startsWith(".")){if(lower.endsWith(type))return;continue;}
    String mime=ImportProvider.mime(name);
    if(type.equals(mime)||type.endsWith("/*")&&mime.startsWith(type.substring(0,type.length()-1)))return;
    if(type.equals("text/plain")&&lower.matches(".*\\.(jsonc?|js|ts|mcfunction|lang|molang)"))return;
    if(type.equals("text/json")&&mime.equals("application/json"))return;
    if(type.equals("audio/x-wav")&&mime.equals("audio/wav"))return;
    if(type.equals("application/ogg")&&mime.equals("audio/ogg"))return;
    if(type.equals("image/jpg")&&mime.equals("image/jpeg"))return;
    if(type.matches("(application|text)/(x-)?javascript")&&lower.endsWith(".js"))return;
    if(type.matches("((application|text)/(x-)?typescript|video/mp2t)")&&lower.endsWith(".ts"))return;
    if(type.equals("application/x-zip-compressed")&&mime.equals("application/zip"))return;
   }
  }
  throw new PackFiles.Failure("incompatible");
 }

 static long fileLimit(String name){
  String lower=name.toLowerCase(Locale.ROOT);
  // The library holds up to 480 MiB of records plus the index and frame.
  if(lower.endsWith(".brlibrary"))return 483L<<20;
  if(lower.endsWith(".brresource.json"))return 34L<<20;
  return LIMIT;
 }
 static void validateContent(File file,String name,boolean filtered)throws IOException{
  String ext=name.substring(name.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
  long length=file.length();
  require(length<=fileLimit(name),"large");
  try(DataInputStream in=new DataInputStream(new BufferedInputStream(new FileInputStream(file)))){
   switch(ext){
    case "brlibrary":
     // Check the binary frame here. The library reader verifies its records.
     byte[] magic="superior-library-backup/1\n".getBytes(StandardCharsets.US_ASCII);
     require(length>magic.length,"damaged");
     for(byte b:magic)require(in.readByte()==b,"damaged");
     break;
    case "png":
     verifyPng(in,length);
     break;
    case "jpg":case "jpeg":
     require(in.readUnsignedShort()==0xffd8&&in.readUnsignedByte()==0xff,"damaged");
     break;
    case "tga":
     byte[] header=new byte[18];in.readFully(header);
     int kind=header[2]&255;
     require((kind>=1&&kind<=3||kind>=9&&kind<=11)
      &&(header[12]|header[13])!=0&&(header[14]|header[15])!=0&&length>18,"damaged");
     break;
    case "wav":
     require(in.readInt()==0x52494646,"damaged"); // RIFF
     long size=Integer.reverseBytes(in.readInt())&0xffffffffL;
     require(in.readInt()==0x57415645&&size>=28&&size+8<=length,"damaged"); // WAVE
     break;
    case "ogg":
     require(length>=27&&in.readInt()==0x4f676753&&in.readUnsignedByte()==0,"damaged"); // OggS
     break;
    case "zip":case "mcpack":case "mcaddon":case "brproject":case "mctemplate":
     require(in.readInt()==0x504b0304,"damaged");
     try(ZipFile archive=new ZipFile(file)){
      require(archive.size()>0,"damaged");
      require(archive.size()<=65536,"large");
      long expanded=0;
      Enumeration<? extends ZipEntry> entries=archive.entries();
      while(entries.hasMoreElements()){
       require(!Thread.currentThread().isInterrupted(),"cancelled");
       ZipEntry entry=entries.nextElement();
       String path=entry.getName().replace('\\','/');
       require(!path.startsWith("/")&&!path.contains("\0")&&!path.matches("^[a-zA-Z]:.*")
        &&!("/"+path+"/").contains("/../"),"name");
       require(entry.getSize()>=0&&entry.getSize()<=LIMIT&&(expanded+=entry.getSize())<=4*LIMIT,"large");
      }
     }
     break;
    case "json":case "jsonc":case "js":case "ts":case "mcfunction":case "lang":case "molang":
     try(Reader text=new InputStreamReader(in,StandardCharsets.UTF_8.newDecoder())){
      char[] chars=new char[8192];
      int n;
      // Leave malformed source available for repair through unfiltered Open.
      // Typed JSON inputs must start like JSON or JSONC. The destination
      // parser checks the full document, including comments and trailing commas.
      boolean prefix=filtered&&(ext.equals("json")||ext.equals("jsonc"));
      while((n=text.read(chars))!=-1){
       require(!Thread.currentThread().isInterrupted(),"cancelled");
       for(int i=0;i<n;i++){
        char c=chars[i];
        require(c!=0,"damaged");
        if(prefix&&c!='\ufeff'&&!Character.isWhitespace(c)){
         require("{[\"-0123456789tfn/".indexOf(c)>=0,"damaged");
         prefix=false;
        }
       }
      }
      require(!prefix,"damaged");
     }
     break;
   }
  }catch(ZipException|CharacterCodingException|EOFException|IllegalArgumentException e){
   throw new PackFiles.Failure("damaged");
  }
 }
 // Verify structure and CRC without allocating a bitmap, including short reads
 // from an unknown-length provider that stops in the middle of a data chunk.
 private static void verifyPng(DataInputStream in,long size)throws IOException{
  require(in.readLong()==0x89504e470d0a1a0aL,"damaged");
  boolean first=true,pixels=false;
  byte[] data=new byte[16384];
  CRC32 crc=new CRC32();
  long remaining=size-8;
  while(remaining>=12){
   int n=in.readInt(),type=in.readInt();
   require(n>=0&&n<=remaining-12,"damaged");
   remaining-=12L+n;
   if(first)require(type==0x49484452&&n==13,"damaged"); // IHDR
   if(type==0x49444154&&n>0)pixels=true; // IDAT
   crc.reset();
   for(int bit=24;bit>=0;bit-=8)crc.update(type>>>bit);
   for(int left=n;left>0;){
    require(!Thread.currentThread().isInterrupted(),"cancelled");
    int take=Math.min(left,data.length);
    in.readFully(data,0,take);crc.update(data,0,take);left-=take;
   }
   require((int)crc.getValue()==in.readInt(),"damaged");
   if(first)for(int p:new int[]{0,4})
    require(data[p]>=0&&(data[p]|data[p+1]|data[p+2]|data[p+3])!=0,"damaged");
   if(type==0x49454e44){ // IEND
    require(n==0&&pixels,"damaged");
    return;
   }
   first=false;
  }
  throw new PackFiles.Failure("damaged");
 }
}
