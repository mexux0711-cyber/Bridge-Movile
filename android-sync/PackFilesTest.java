// JVM-only tests for the exact production replacement and recovery algorithm.
package app.ime.bridgemobile;

import java.io.*;
import java.nio.file.*;
import java.util.*;

public final class PackFilesTest {
 static final String ITEM="pig.json";
 static final byte[] original={1,2,3},other={4,5,6},newer={7,8,9};
 static final class Crash extends Error {}
 static void confirm(boolean condition){if(!condition)throw new AssertionError();}
 interface Action {void apply()throws Exception;}
 static void expect(String code,Action action)throws Exception{
  try{action.apply();throw new AssertionError("expected "+code);}
  catch(PackFiles.Failure failure){confirm(code.equals(failure.getMessage()));}
 }
 static String digest(byte[] data)throws Exception{
  return data==null?null:PackFiles.transfer(new ByteArrayInputStream(data),null,PackFiles.MAX_FILE);
 }

 // A provider with changeable names and interruption points after each rename.
 static final class Store implements PackFiles.Folder {
  final Map<String,byte[]> entries=new HashMap<>();
  PackFiles.Change journal;
  int moves,stopAfter;
  boolean failPromotion,external;
  Store(){entries.put(ITEM,original);entries.put("unmanaged.txt",other);}
  public String digest(String name)throws Exception{return PackFilesTest.digest(entries.get(name));}
  public String stage(String name,File from)throws Exception{
   confirm(entries.putIfAbsent(name,Files.readAllBytes(from.toPath()))==null);
   if(external)entries.put(ITEM,other);
   return digest(name);
  }
  public void rename(String source,String destination)throws Exception{
   if(failPromotion&&source.endsWith(".new"))throw new PackFiles.Failure("permission");
   confirm(entries.containsKey(source)&&!entries.containsKey(destination));
   entries.put(destination,entries.remove(source));
   if(++moves==stopAfter)throw new Crash();
  }
  public void delete(String name,String expected)throws Exception{
   PackFiles.require(expected!=null&&expected.equals(digest(name)),"conflict");entries.remove(name);
  }
  public void remember(PackFiles.Change change){confirm(journal==null);journal=change;}
  public void clear(){journal=null;}
  void check(byte[] expected){
   confirm(journal==null&&Arrays.equals(entries.get(ITEM),expected));
   confirm(entries.get("unmanaged.txt")==other&&entries.size()==(expected==null?1:2));
  }
 }
 public static void main(String[] args)throws Exception{
  for(String pack:new String[]{"resource_packs","behavior_packs","development_behavior_packs","development_resource_packs"}){
   confirm(PackFiles.path(pack+"/Pájaro 2/models/a.json").length==4);
   for(String unsafe:new String[]{"../X",".","\\..","a:b","/abc","a/","A//B","CON",".. ","nUl.txt","minecraftWorlds","hello?",".git","x|y","aux.png","a\nb","sb-sync-test"})
    expect("unsafe",()->PackFiles.path(pack+"/P/"+unsafe+"/test"));
  }
  for(String p:new String[]{"minecraftWorlds/1/behavior_packs/A/manifest.json","resource_packs/p","db/db/LOCK","/resource_packs/p/name","./resource_packs/p/test"})
   expect("unsafe",()->PackFiles.path(p));
  expect("unsafe",()->PackFiles.transfer(new ByteArrayInputStream(original),null,2));
  Path temp=Files.createTempFile(Paths.get(args[0]),"provider-test-",".tmp");
  try{
   File file=Files.write(temp,newer).toFile();
   Store target=new Store();
   String old=digest(original),fresh=digest(newer);
   confirm("039058c6f2c0cb492c533b0a4d14ef77cc0f78abccced5287d84a1a2011cfb81".equals(old));
   expect("conflict",()->PackFiles.replace(target,ITEM,null,file));
   expect("conflict",()->PackFiles.replace(target,ITEM,fresh,null));
   target.check(original);
   PackFiles.replace(target,ITEM,old,file);target.check(newer);
   PackFiles.replace(target,ITEM,fresh,null);target.check(null);
   expect("unsafe",()->PackFiles.replace(target,ITEM,null,null));
   PackFiles.replace(target,ITEM,null,file);target.check(newer);
   for(int step=1;step<=2;step++){
    Store store=new Store();
    store.stopAfter=step;
    try{PackFiles.replace(store,ITEM,old,file);throw new AssertionError("missing interruption");}
    catch(Crash interrupted){confirm(store.journal!=null);}
    store.journal.recover(store);
    store.check(step==1?original:newer);
   }
   Store changed=new Store();changed.external=true;
   expect("conflict",()->PackFiles.replace(changed,ITEM,old,file));changed.check(other);
   Store denied=new Store();denied.failPromotion=true;
   expect("permission",()->PackFiles.replace(denied,ITEM,old,file));denied.check(original);
   Store conflict=new Store();conflict.stopAfter=1;
   try{PackFiles.replace(conflict,ITEM,old,file);}catch(Crash ignored){}
   conflict.entries.put(ITEM,other);
   expect("conflict",()->conflict.journal.recover(conflict));
   confirm(conflict.entries.get(ITEM)==other&&conflict.entries.get(conflict.journal.backup())==original);
   System.out.println("Pack path isolation, CAS, delete, interrupted replacement, recovery and external-edit tests passed.");
  }finally{Files.deleteIfExists(temp);}
 }
}
