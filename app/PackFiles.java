// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import java.io.*;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;
import java.util.regex.Pattern;

/** Android-independent path and file replacement rules, also run by the host JVM tests. */
final class PackFiles {
 static final long MAX_FILE=512L*1024*1024;
 static final Pattern PACKS=Pattern.compile("(development_)?(behavior|resource)_packs");
 private static final Pattern INVALID=Pattern.compile("[\\\\/:*?\"<>|\\x00-\\x1f\\x7f]");
 private static final Pattern DEVICE=Pattern.compile("(?i)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\\..*)?");
 static final class Failure extends IOException { Failure(String code){super(code);} }
 static void require(boolean ok,String code)throws Failure {if(!ok)throw new Failure(code);}

 static boolean safeName(String s) {
  return s!=null&&!s.isEmpty()&&s.length()<=255&&!s.startsWith(".")&&!s.endsWith(".")&&s.equals(s.trim())
    &&!INVALID.matcher(s).find()&&!DEVICE.matcher(s).matches()&&!s.equalsIgnoreCase("minecraftWorlds")
    &&!s.toLowerCase(Locale.ROOT).startsWith("sb-sync-");
 }
 static String[] path(String path)throws Failure {
  require(path!=null&&path.length()<=1024,"unsafe");
  String[] parts=path.split("/",-1);
  require(parts.length>=3&&parts.length<=48&&PACKS.matcher(parts[0]).matches(),"unsafe");
  for(String s:parts)require(safeName(s),"unsafe");
  return parts;
 }
 static String hex(byte[] hash){
  String digits="0123456789abcdef";
  StringBuilder b=new StringBuilder();
  for(byte v:hash)b.append(digits.charAt((v&255)>>>4)).append(digits.charAt(v&15));
  return b.toString();
 }
 static String transfer(InputStream input,OutputStream out,long limit)throws Exception {
  byte[] buf=new byte[49152];long size=0;
  MessageDigest hash=MessageDigest.getInstance("SHA-256");
  int n;
  while((n=input.read(buf))!=-1){
   require(n>0&&(size+=n)<=limit,"unsafe");
   if(out!=null)out.write(buf,0,n);
   hash.update(buf,0,n);
  }
  return hex(hash.digest());
 }

 // A CREATE_DOCUMENT provider supplies a new, empty document. It may be a
 // remote stream with no rename/replace API. Never truncate an existing file
 // returned by a nonconforming provider. Independently read back the final
 // bytes after close so a short or deferred write cannot consume a version.
 interface NewDocument {
  InputStream read()throws IOException;
  OutputStream write()throws IOException;
 }
 static String digest(File file)throws Exception {
  try(InputStream in=new FileInputStream(file)){return transfer(in,null,file.length());}
 }
 static void publishNew(File staged,String expected,NewDocument destination)throws Exception {
  require(expected!=null&&expected.equals(digest(staged)),"conflict");
  try(InputStream in=destination.read()){require(in!=null&&in.read()==-1,"conflict");}
  try(InputStream in=new FileInputStream(staged);OutputStream out=destination.write()){
   require(out!=null,"permission");
   require(expected.equals(transfer(in,out,staged.length())),"conflict");
   out.flush();
  }
  try(InputStream in=destination.read()){
   require(in!=null&&expected.equals(transfer(in,null,staged.length())),"permission");
  }
 }

 // All names below refer to direct children of a single validated pack directory.
 interface Folder {
  String digest(String name)throws Exception; // null only when the file is absent
  String stage(String name,File from)throws Exception;
  void rename(String source,String destination)throws Exception;
  void delete(String name,String expected)throws Exception;
  void remember(Change action)throws Exception;
  void clear()throws Exception;
 }
 static final class Change {
  final String name,previous,incoming,token;
  Change(String name,String previous,String incoming,String token)throws Failure {
   require(safeName(name)&&token.matches("[0-9a-f-]{36}"),"unsafe");
   this.name=name;this.previous=previous;this.incoming=incoming;this.token=token;
  }
  String staged(){return "sb-sync-"+token+".new";}
  String backup(){return "sb-sync-"+token+".old";}

  // A provider can give a renamed document a different id. Re-resolve by exact
  // name and digest after each step, including after process death.
  void recover(Folder folder)throws Exception {
   String live=folder.digest(name),old=folder.digest(backup()),next=folder.digest(staged());
   if(old!=null){
    require(old.equals(previous),"conflict");
    if(live==null)folder.rename(backup(),name);
    else if(live.equals(incoming))folder.delete(backup(),previous);
    else throw new Failure("conflict");
   }
   if(next!=null)folder.delete(staged(),incoming);
   folder.clear();
  }
 }

 static void replace(Folder folder,String name,String expected,File data)throws Exception {
  require(safeName(name)&&(expected==null||expected.matches("[0-9a-f]{64}")),"unsafe");
  require(Objects.equals(folder.digest(name),expected),"conflict");
  if(data==null){
   require(expected!=null,"unsafe");
   folder.delete(name,expected);
   return;
  }
  String token=UUID.randomUUID().toString();
  String staged="sb-sync-"+token+".new";
  String incoming=folder.stage(staged,data);
  Change change=new Change(name,expected,incoming,token);
  try {
   require(incoming.equals(folder.digest(staged)),"permission");
   require(Objects.equals(folder.digest(name),expected),"conflict");
   folder.remember(change);
   if(expected!=null){
    folder.rename(name,change.backup());
    require(expected.equals(folder.digest(change.backup())),"conflict");
   }
   folder.rename(staged,name);
   require(incoming.equals(folder.digest(name)),"conflict");
   if(expected!=null)folder.delete(change.backup(),expected);
   folder.clear();
  } catch(Exception failure) {
   try{change.recover(folder);}catch(Exception blocked){failure.addSuppressed(blocked);}
   throw failure;
  }
 }
}
