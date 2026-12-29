// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.text.Normalizer;
import java.util.*;
import org.json.*;
import static app.ime.bridgemobile.PackFiles.require;

/** Access is derived only from an Android tree picker result. No JavaScript URI input. */
final class MinecraftStorage {
 static final int ALLOW=Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
 private static final String[] FIELDS={Document.COLUMN_DOCUMENT_ID,Document.COLUMN_DISPLAY_NAME,
     Document.COLUMN_MIME_TYPE,Document.COLUMN_FLAGS};
 private static final String[] PACK_ROOTS={"development_behavior_packs","development_resource_packs",
     "behavior_packs","resource_packs"};
 private final ContentResolver resolver;
 private final SharedPreferences state;
 private final Uri tree;
 private final String id;
 private final Entry root;

 private static String key(Uri tree)throws Exception{
  return PackFiles.hex(MessageDigest.getInstance("SHA-256").digest(tree.toString().getBytes(StandardCharsets.UTF_8)));
 }
 private static SharedPreferences prefs(Context c){return c.getSharedPreferences("sync-trees",Context.MODE_PRIVATE);}
 private static JSONObject label(String id)throws Exception{
  return new JSONObject().put("id",id).put("label","com.mojang · "+id.substring(0,8));
 }
 static JSONArray list(Context c)throws Exception{
  JSONArray out=new JSONArray();
  for(UriPermission p:c.getContentResolver().getPersistedUriPermissions()){
   if(!p.isReadPermission()||!p.isWritePermission())continue;
   String id=key(p.getUri());
   if(prefs(c).getBoolean(id,false))out.put(label(id));
  }
  return out;
 }
 static JSONObject pick(Context c,Intent data)throws Exception{
  require(data!=null&&(data.getFlags()&ALLOW)==ALLOW,"permission");
  Uri uri=data.getData();
  require(uri!=null&&"content".equals(uri.getScheme())&&DocumentsContract.isTreeUri(uri),"permission");
  MinecraftStorage store=new MinecraftStorage(c,uri);
  require(store.root.has(Document.FLAG_DIR_SUPPORTS_CREATE),"permission");
  boolean recognized=false;
  for(Entry e:store.children(store.root)){
   if(e.dir&&(PackFiles.PACKS.matcher(e.name).matches()||"minecraftWorlds".equals(e.name)))recognized=true;
  }
  require(recognized,"unsafe");
  c.getContentResolver().takePersistableUriPermission(uri,ALLOW);
  if(!store.state.edit().putBoolean(store.id,true).commit()){
   c.getContentResolver().releasePersistableUriPermission(uri,ALLOW);
   throw new PackFiles.Failure("permission");
  }
  return label(store.id);
 }
 static void release(Context c,String id)throws Exception{
  require(id.matches("[0-9a-f]{64}"),"unsafe");
  if(!prefs(c).getBoolean(id,false))return;
  for(UriPermission p:c.getContentResolver().getPersistedUriPermissions()){
   if(id.equals(key(p.getUri())))c.getContentResolver().releasePersistableUriPermission(p.getUri(),ALLOW);
  }
  require(prefs(c).edit().remove(id).commit(),"permission");
 }
 static MinecraftStorage resolve(Context c,String id)throws Exception{
  require(id.matches("[0-9a-f]{64}")&&prefs(c).getBoolean(id,false),"permission");
  for(UriPermission p:c.getContentResolver().getPersistedUriPermissions()){
   if(p.isReadPermission()&&p.isWritePermission()&&id.equals(key(p.getUri()))){
    MinecraftStorage target=new MinecraftStorage(c,p.getUri());
    target.recover();
    return target;
   }
  }
  throw new PackFiles.Failure("permission");
 }

 private MinecraftStorage(Context c,Uri uri)throws Exception {
  resolver=c.getContentResolver();
  tree=uri;id=key(uri);state=prefs(c);
  String docId=DocumentsContract.getTreeDocumentId(tree);
  require(!docId.toLowerCase(Locale.ROOT).replace(':','/').contains("/minecraftworlds/"),"unsafe");
  root=stat(DocumentsContract.buildDocumentUriUsingTree(tree,docId));
  require(root.dir&&"com.mojang".equals(root.name)&&docId.equals(root.docId),"unsafe");
 }
 Uri folderUri(){return root.uri();}
 private final class Entry {
  final String docId,name;
  final boolean dir;
  final int flags;
  Entry(Cursor cursor)throws Exception{
   docId=cursor.getString(0);name=cursor.getString(1);
   require(docId!=null&&name!=null&&cursor.getString(2)!=null,"permission");
   dir=Document.MIME_TYPE_DIR.equals(cursor.getString(2));
   flags=cursor.getInt(3);
  }
  boolean has(int bits){return (flags&bits)==bits;}
  Uri uri(){return DocumentsContract.buildDocumentUriUsingTree(tree,docId);}
 }
 private Entry stat(Uri uri)throws Exception{
  require(uri!=null&&tree.getAuthority().equals(uri.getAuthority()),"permission");
  try(Cursor c=resolver.query(uri,FIELDS,null,null,null)){
   require(c!=null&&c.moveToFirst(),"permission");
   Entry e=new Entry(c);
   require(!c.moveToNext(),"unsafe");return e;
  }
 }
 private List<Entry> children(Entry parent)throws Exception{
  require(parent.dir,"conflict");
  Uri list=DocumentsContract.buildChildDocumentsUriUsingTree(tree,parent.docId);
  List<Entry> rows=new ArrayList<>();
  Set<String> ids=new HashSet<>();
  try(Cursor c=resolver.query(list,FIELDS,null,null,null)){
   require(c!=null&&!c.getExtras().getBoolean(DocumentsContract.EXTRA_LOADING)
    &&!c.getExtras().containsKey(DocumentsContract.EXTRA_ERROR),"permission");
   while(c.moveToNext()){
    Entry entry=new Entry(c);
    require(rows.size()<32768&&ids.add(entry.docId)&&!entry.docId.equals(parent.docId)&&!entry.docId.equals(root.docId),"unsafe");
    if("com.android.externalstorage.documents".equals(tree.getAuthority()))
     require(entry.docId.equals(parent.docId+"/"+entry.name),"unsafe");
    rows.add(entry);
   }
  }
  return rows;
 }
 private static String normalized(String name){
  return Normalizer.normalize(name,Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
 }
 private Entry child(Entry parent,String name)throws Exception{
  Entry found=null;
  String key=normalized(name);
  for(Entry row:children(parent))if(key.equals(normalized(row.name))){
   require(row.name.equals(name)&&found==null,"conflict");found=row;
  }
  return found;
 }
 private Entry create(Entry parent,String name,boolean dir)throws Exception{
  require(parent.has(Document.FLAG_DIR_SUPPORTS_CREATE),"permission");
  require(child(parent,name)==null,"conflict");
  Uri uri=DocumentsContract.createDocument(resolver,parent.uri(),dir?Document.MIME_TYPE_DIR:"application/octet-stream",name);
  Entry row=stat(uri);
  require(name.equals(row.name)&&row.dir==dir,"conflict");
  return row;
 }
 private InputStream stream(Entry file)throws Exception{
  require(!file.dir,"conflict");
  InputStream input=resolver.openInputStream(file.uri());
  require(input!=null,"permission");return input;
 }
 private String hash(Entry file)throws Exception{
  if(file==null)return null;
  try(InputStream in=stream(file)){return PackFiles.transfer(in,null,PackFiles.MAX_FILE);}
 }
 private Entry parent(String[] parts,boolean make)throws Exception{
  Entry dir=root;
  for(int i=0;i<parts.length-1;i++){
   Entry next=child(dir,parts[i]);
   if(next==null&&!make)return null;
   dir=next==null?create(dir,parts[i],true):next;
   require(dir.dir,"conflict");
  }
  return dir;
 }
 InputStream read(String path)throws Exception{
  String[] parts=PackFiles.path(path);
  Entry dir=parent(parts,false);
  Entry e=dir==null?null:child(dir,parts[parts.length-1]);
  return e==null?null:stream(e);
 }

 // Cache directory listings only within this batch. Writes always read them again.
 JSONArray hashes(JSONArray paths)throws Exception{
  require(paths.length()<=128,"unsafe");
  Map<String,Map<String,Entry>> cache=new HashMap<>();
  JSONArray result=new JSONArray();
  for(int i=0;i<paths.length();i++){
   Entry entry=root;
   for(String name:PackFiles.path(paths.getString(i))){
    Map<String,Entry> index=cache.get(entry.docId);
    if(index==null){
     index=new HashMap<>();
     for(Entry e:children(entry))require(index.put(normalized(e.name),e)==null,"conflict");
     cache.put(entry.docId,index);
    }
    entry=index.get(normalized(name));
    if(entry==null)break;
    require(name.equals(entry.name),"conflict");
   }
   result.put(entry==null?JSONObject.NULL:hash(entry));
  }
  return result;
 }

 // Inspect only pack manifests. Do not traverse a world's database or player files.
 JSONArray scan()throws Exception {
  JSONArray found=new JSONArray();
  int[] budget={8*1024*1024};
  for(String packs:PACK_ROOTS)inspect(root,packs,"",found,budget);
  Entry worlds=child(root,"minecraftWorlds");
  if(worlds!=null&&worlds.dir)for(Entry world:children(worlds)){
   if(!world.dir||!PackFiles.safeName(world.name))continue;
   for(String packs:new String[]{"behavior_packs","resource_packs"})
    inspect(world,packs,"minecraftWorlds/"+world.name+"/",found,budget);
  }
  return found;
 }
 private void inspect(Entry owner,String packs,String prefix,JSONArray found,int[] budget)throws Exception{
  Entry dir=child(owner,packs);
  if(dir==null)return;
  for(Entry pack:children(dir)){
   if(!pack.dir||!PackFiles.safeName(pack.name))continue;
   require(found.length()<4096,"unsafe");
   Entry file=child(pack,"manifest.json");
   // Rollback never deletes directories. A wholly empty tree can be reused,
   // but any file without a manifest must still reserve this pack's name.
   if(file==null&&empty(pack,0,new int[]{4096}))continue;
   JSONObject manifest=null;
   if(file!=null&&!file.dir){
    try(InputStream in=stream(file);ByteArrayOutputStream text=new ByteArrayOutputStream()){
     PackFiles.transfer(in,text,Math.min(budget[0],512*1024));
     budget[0]-=text.size();
     try{manifest=new JSONObject(text.toString("UTF-8"));}
     catch(JSONException|StackOverflowError malformed){manifest=null;}
    }
   }
   found.put(new JSONObject().put("path",prefix+packs+"/"+pack.name)
     .put("manifest",manifest==null?JSONObject.NULL:manifest));
  }
 }
 private boolean empty(Entry dir,int depth,int[] left)throws Exception{
  if(depth>=48||--left[0]<0)return false;
  for(Entry e:children(dir))if(!e.dir||!empty(e,depth+1,left))return false;
  return true;
 }

 private final class Folder implements PackFiles.Folder {
  final Entry dir;
  final String path;
  Folder(Entry dir,String path){this.dir=dir;this.path=path;}
  public String digest(String name)throws Exception{return hash(child(dir,name));}
  public String stage(String name,File from)throws Exception{
   Entry file=create(dir,name,false);
   try{
    require(file.has(Document.FLAG_SUPPORTS_WRITE|Document.FLAG_SUPPORTS_RENAME|Document.FLAG_SUPPORTS_DELETE),"permission");
    try(InputStream in=new FileInputStream(from);OutputStream out=resolver.openOutputStream(file.uri(),"wt")){
     require(out!=null,"permission");
     return PackFiles.transfer(in,out,PackFiles.MAX_FILE);
    }
   }catch(Exception failure){
    // A failed upload may be incomplete. Only discard the entry just created.
    try{
     Entry entry=child(dir,name);
     if(entry!=null&&!entry.dir&&entry.docId.equals(file.docId))DocumentsContract.deleteDocument(resolver,file.uri());
    }catch(Exception ignored){}
    throw failure;
   }
  }
  public void rename(String before,String after)throws Exception{
   Entry e=child(dir,before);
   require(e!=null&&!e.dir&&child(dir,after)==null,"conflict");
   require(e.has(Document.FLAG_SUPPORTS_RENAME|Document.FLAG_SUPPORTS_DELETE),"permission");
   Entry moved=stat(DocumentsContract.renameDocument(resolver,e.uri(),after));
   require(!moved.dir&&after.equals(moved.name),"conflict");
  }
  public void delete(String name,String expected)throws Exception{
   Entry e=child(dir,name);
   require(expected!=null&&expected.equals(hash(e)),"conflict");
   require(e.has(Document.FLAG_SUPPORTS_DELETE)&&DocumentsContract.deleteDocument(resolver,e.uri()),"permission");
   require(child(dir,name)==null,"conflict");
  }
  public void remember(PackFiles.Change tx)throws Exception{
   JSONObject action=new JSONObject().put("path",path).put("previous",tx.previous)
     .put("incoming",tx.incoming).put("token",tx.token);
   require(state.edit().putString("pending."+id,action.toString()).commit(),"permission");
  }
  public void clear()throws Exception{
   require(state.edit().remove("pending."+id).commit(),"permission");
  }
 }
 private void recover()throws Exception{
  String raw=state.getString("pending."+id,null);
  if(raw==null)return;
  JSONObject tx=new JSONObject(raw);
  String path=tx.getString("path");
  String[] parts=PackFiles.path(path);
  Entry dir=parent(parts,false);
  require(dir!=null,"conflict");
  new PackFiles.Change(parts[parts.length-1],tx.optString("previous",null),tx.getString("incoming"),
    tx.getString("token")).recover(new Folder(dir,path));
 }
 void write(String path,String expected,File data)throws Exception{
  String[] parts=PackFiles.path(path);
  Entry dir=parent(parts,data!=null&&expected==null);
  require(dir!=null,"conflict");
  PackFiles.replace(new Folder(dir,path),parts[parts.length-1],expected,data);
 }
}
