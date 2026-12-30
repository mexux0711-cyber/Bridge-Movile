// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/** Run the physical-RAM classifier and the real native recovery ZIP writer. */
final class RamCheck {
 static void test(long advertised,long total,MemoryPolicy expected){
  if(MemoryPolicy.classify(advertised,total)!=expected)throw new AssertionError();
 }
 static void invalid(String name)throws IOException{
  RescueArchive zip=new RescueArchive(new ByteArrayOutputStream());
  try{zip.entry("config.json",0);zip.entry(name,0);}
  catch(IOException expected){return;}
  finally{zip.abort();}
  throw new AssertionError(name);
 }
 public static void main(String[] args)throws Exception{
  long g=1L<<30;
  test(2*g,1740L<<20,MemoryPolicy.WARNING);
  test(0,2*g,MemoryPolicy.WARNING);
  test(0,1600L<<20,MemoryPolicy.WARNING);
  test(0,2650L<<20,MemoryPolicy.UNCERTAIN);
  test(0,0,MemoryPolicy.UNCERTAIN);
  test(3*g,2600L<<20,MemoryPolicy.SUPPORTED);
  test(3000000000L,2490000000L,MemoryPolicy.SUPPORTED);
  test(0,3800L<<20,MemoryPolicy.SUPPORTED);
  test(6*g,5700L<<20,MemoryPolicy.SUPPORTED);
  test(8*g,2*g,MemoryPolicy.WARNING);
  if(!MemoryPolicy.conflicting(8*g,2*g))throw new AssertionError();
  for(String name:new String[]{"config.JSON","../other","C:\\private","x//bad","aux.txt","/root"})invalid(name);
  if(args.length==0){System.out.write(RescuePage.HTML.getBytes(StandardCharsets.UTF_8));return;}
  BufferedReader in=new BufferedReader(new InputStreamReader(System.in,StandardCharsets.UTF_8));
  RescueArchive zip=new RescueArchive(System.out);
  for(String row;(row=in.readLine())!=null;){
   String[] fields=row.split("\\t");
   if(fields.length==2)zip.entry(fields[0],Long.parseLong(fields[1]));
   else zip.write(Base64.getDecoder().decode(row));
  }
  zip.finish();
 }
}
