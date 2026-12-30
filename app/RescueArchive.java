// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import java.io.*;
import java.text.Normalizer;
import java.util.*;
import java.util.zip.*;

/** Streaming .brproject writer for recovery without the editor. */
final class RescueArchive {
 private final ZipOutputStream zip;
 private final Map<String,String> paths=new HashMap<>();
 private long remaining,bytes;
 private boolean hasConfig;
 RescueArchive(OutputStream out){zip=new ZipOutputStream(out);zip.setLevel(1);}

 void entry(String path,long size)throws IOException{
  if(path==null||path.length()>2048||size<0||remaining!=0||size>536870912L-bytes)
   throw new IOException();
  // Keep the same cross-platform filename rules as superiorPortableNames.
  String[] parts=path.split("/",-1);
  if(parts.length>64)throw new IOException();
  String key="";
  for(int i=0;i<parts.length;i++){
   String part=parts[i];
   if(part.isEmpty()||part.length()>255||part.matches("(?i).*[\\\\:*?\"<>|\\x00-\\x1f].*|.*[. ]$|(?:con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\\..*)?|__proto__|prototype|constructor"))
    throw new IOException();
   key+="/"+part;
   String check=Normalizer.normalize(key,Normalizer.Form.NFC).toUpperCase(Locale.ROOT);
   boolean folder=i+1<parts.length;
   if(paths.containsKey(check)){
    if(!folder||!key.equals(paths.get(check)))throw new IOException();
   }else{
    if(paths.size()>=32000)throw new IOException();
    paths.put(check,folder?key:"");
   }
  }
  zip.putNextEntry(new ZipEntry(path));
  remaining=size;bytes+=size;
  if("config.json".equals(path))hasConfig=true;
 }
 void write(byte[] chunk)throws IOException{
  if(chunk.length>remaining)throw new IOException();
  zip.write(chunk);remaining-=chunk.length;
 }
 void finish()throws IOException{
  if(remaining!=0||!hasConfig)throw new IOException();
  zip.finish();
  zip.close();
 }
 void abort(){
  try{zip.close();}catch(IOException ignored){}
 }
}
