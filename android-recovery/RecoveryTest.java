// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;
import java.io.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;

public final class RecoveryTest {
 private static void check(boolean result){if(!result)throw new AssertionError();}
 public static void main(String[] args)throws Exception{
  for(int gb:new int[]{2,3,4,6,8,12}){
   check(Recovery.modest(false,(long)gb<<30)==(gb<=3));
   check(Recovery.modest(true,(long)gb<<30));
  }
  check(!Recovery.modest(false,0));
  for(int mode:new int[]{Recovery.NORMAL,Recovery.SAFE,Recovery.BACKUP}){
   for(int flags=0;flags<16;flags++){
    check(Recovery.retryStartup(mode,(flags&1)!=0,(flags&2)!=0,(flags&4)!=0,(flags&8)!=0)
      ==(mode==Recovery.NORMAL&&flags==2));
   }
  }
  for(byte[] invalid:new byte[][]{new byte[0],new byte[1024*1024]}){
   try{Recovery.safeModule(new ByteArrayInputStream(invalid));throw new AssertionError();}
   catch(IOException expected){}
  }
  Path tmp=Paths.get(args[0]);
  for(int i=1;i<args.length;i++){
   try(InputStream in=Recovery.dictionary(Files.newInputStream(tmp.resolve("mobile.js")),args[i])){
    Files.copy(in,tmp.resolve("mobile-"+args[i]+".js"));
   }
  }
  try{
   Recovery.dictionary(Files.newInputStream(tmp.resolve("mobile.js")),"missing");
   throw new AssertionError();
  }catch(IOException expected){}
  for(String broken:new String[]{"{}","{\"languages\":{},\"strings\":{\"en\":{\"a\":\"x\"",
    "{\"languages\":{},\"strings\":{\"en\":{\"key\":{}}}}"}){
   try{
    Recovery.dictionary(new ByteArrayInputStream(broken.getBytes(StandardCharsets.UTF_8)),"en");
    throw new AssertionError();
   }catch(IOException expected){}
  }
  try(InputStream in=Recovery.safeModule(Files.newInputStream(tmp.resolve("main.js")))){
   Files.copy(in,tmp.resolve("safe.js"));
  }
  for(String[] pair:new String[][]{{"probe",Recovery.PROBE},{"projects",Recovery.PROJECTS},
    {"backup",Recovery.backup(0)},{"reduce",Recovery.REDUCE},{"restore",Recovery.RESTORE},{"trim",Recovery.TRIM}})
   Files.write(tmp.resolve(pair[0]+".js"),pair[1].getBytes(StandardCharsets.UTF_8));
  System.out.println("Memory policy, hook bounds and pinned safe-start module passed");
 }
}
