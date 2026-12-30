// Superior Bridge · IMe and Hirxs · GPL-3.0
package app.ime.bridgemobile;

import java.io.*;
import java.nio.file.Files;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

/** Host checks for the exact policy and streaming loop used by Android.
 * Android URI permissions, provider calls and activity launches need the AVD suite. */
public final class ImportPolicyTest {
 private static int count;
 private static File temp;
 interface Check {void run()throws IOException;}
 private static void expect(String expected, Check test)throws IOException{
  try{test.run();}catch(PackFiles.Failure failed){
   if(!expected.equals(failed.getMessage()))throw new AssertionError(expected+" != "+failed.getMessage());
   count++;return;
  }
  throw new AssertionError("Expected "+expected);
 }
 private static void require(boolean ok){if(!ok)throw new AssertionError();count++;}
 private static void name(String name,String... group)throws IOException{
  Set<String> names=new HashSet<>();
  ImportStore.validateName(names,name,group);
  require(names.size()==1);
 }
 private static void names()throws IOException{
  name("Brísa azul.geo.json",".geo.json,.png,.animation.json");
  name("雪の子.animation.JSON",".animation.json");
  name("BRISA.PNG","image/png");
  name("imagen.jpg","image/*");
  name("anim.ts","video/mp2t");
  name("actor.js","application/javascript");
  name("test.brproject","application/zip");
  name("a.mcaddon","*/*");
  name("Música.ogg","application/ogg");
  name("ambient.wav","audio/x-wav");
  name("commands.mcfunction",".js,.ts,.mcfunction");
  for(String suffix:new String[]{".animation_controllers.json",".render_controllers.json",
      ".particle.json",".jsonc",".lang",".molang",".mcpack",".zip",".tga"})name("brisa"+suffix,suffix);
  expect("incompatible",()->name("brisa.animation.json",".geo.json"));
  expect("incompatible",()->name("brisa.json",".animation.json"));
  expect("incompatible",()->name("brisa.png.exe",".png"));
  expect("incompatible",()->name("brisa.jpeg","image/png",".png"));
  Set<String> same=new HashSet<>();
  ImportStore.validateName(same,"Café.geo.json",null);
  expect("duplicate",()->ImportStore.validateName(same,"cafe\u0301.GEO.JSON",null));
  for(String bad:new String[]{"../foo", "dir\\a", ".", "file.", "nul.png", "b:png", "x\u0000file",
      "xx\u202epy.png", "pin\ngn", " l.png", "😃".repeat(65)+".png"})
   expect("name",()->name(bad));
 }
 private static void stream()throws IOException{
  byte[] bytes=new byte[131075];
  new Random(41).nextBytes(bytes);
  ByteArrayOutputStream copy=new ByteArrayOutputStream();
  List<Long> progress=new ArrayList<>();
  long size=ImportStore.transfer(new ByteArrayInputStream(bytes),copy,temp,bytes.length,-1,()->false,progress::add);
  require(size==bytes.length&&Arrays.equals(bytes,copy.toByteArray()));
  require(progress.size()>0&&progress.get(progress.size()-1)==size);
  expect("interrupted",()->ImportStore.transfer(new ByteArrayInputStream(bytes),copy,temp,bytes.length+1,bytes.length+1,()->false,n->{}));
  expect("interrupted",()->ImportStore.transfer(new ByteArrayInputStream(bytes),copy,temp,bytes.length,12,()->false,n->{}));
  expect("large",()->ImportStore.transfer(new ByteArrayInputStream(bytes),copy,temp,bytes.length-1,-1,()->false,n->{}));
  expect("damaged",()->ImportStore.transfer(new ByteArrayInputStream(new byte[0]),copy,temp,10,-1,()->false,n->{}));
  copy.reset();
  expect("cancelled",()->ImportStore.transfer(new ByteArrayInputStream(bytes),copy,temp,bytes.length,-1,()->copy.size()>0,n->{}));
  require(copy.size()>0&&copy.size()<bytes.length);
  expect("space",()->ImportStore.transfer(new ByteArrayInputStream(new byte[1048577]),copy,
   new File(temp,"no-space-path-that-does-not-exist"),1048577,-1,()->false,n->{}));
 }
 private static void content()throws IOException{
  File project=new File("examples/Brisa.brproject");
  ImportStore.validateContent(project,project.getName(),true);
  ImportStore.validateContent(new File("examples/Brisa.mcaddon"),"Brisa.mcaddon",true);
  File data=new File(temp,"resource.bin");
  try(ZipFile archive=new ZipFile(project)){
   for(ZipEntry e:Collections.list(archive.entries())){
    try(InputStream in=archive.getInputStream(e)){Files.write(data.toPath(),in.readAllBytes());}
    String name=e.getName();
    ImportStore.validateContent(data,name,true);
    if(name.endsWith(".png")){
     byte[] png=Files.readAllBytes(data.toPath());
     Files.write(data.toPath(),Arrays.copyOf(png,png.length-1));
     expect("damaged",()->ImportStore.validateContent(data,name,true));
     png[17]^=1;
     Files.write(data.toPath(),png);
     expect("damaged",()->ImportStore.validateContent(data,name,true));
     Arrays.fill(png,16,20,(byte)0);
     CRC32 crc=new CRC32();
     crc.update(png,12,17);
     java.nio.ByteBuffer.wrap(png).putInt(29,(int)crc.getValue());
     Files.write(data.toPath(),png);
     expect("damaged",()->ImportStore.validateContent(data,name,true));
    }
   }
  }
  Files.write(data.toPath(),"plain text".getBytes(StandardCharsets.UTF_8));
  for(String bad:new String[]{"brisa.png","brisa.jpg","brisa.tga","a.brproject","a.mcpack","a.ogg","a.wav","a.geo.json"})
   expect("damaged",()->ImportStore.validateContent(data,bad,true));
  ImportStore.validateContent(data,"edit.json",false);
  expect("damaged",()->ImportStore.validateContent(data,"test.brlibrary",true));
  expect("damaged",()->ImportStore.validateContent(data,"test.brresource.json",true));
  Files.write(data.toPath(),"superior-library-backup/1\n{}".getBytes(StandardCharsets.UTF_8));
  ImportStore.validateContent(data,"test.BRLIBRARY",true);
  Files.write(data.toPath(),"{}".getBytes(StandardCharsets.UTF_8));
  ImportStore.validateContent(data,"test.brresource.json",true);
  require(ImportStore.fileLimit("hello.brresource.json")==34L<<20);
  require(ImportStore.fileLimit("hello.brlibrary")==483L<<20);
  require(ImportStore.fileLimit("hello.json")==512L<<20);
  require(!new ImportTypes(new String[]{".brlibrary"}).filtered());
  require(new ImportTypes(new String[]{".brresource.json"}).filtered());
  Files.write(data.toPath(),"\ufeff  // resource\n {\"x\":1,}".getBytes(StandardCharsets.UTF_8));
  ImportStore.validateContent(data,"brisa.jsonc",true);
  Files.write(data.toPath(),new byte[]{(byte)0xc3,0x28});
  expect("damaged",()->ImportStore.validateContent(data,"malformed.jsonc",true));
  try(ZipOutputStream z=new ZipOutputStream(new FileOutputStream(data))){
   z.putNextEntry(new ZipEntry("../outside.json"));
   z.write(42);
  }
  expect("name",()->ImportStore.validateContent(data,"archive.zip",true));
 }
 public static void main(String[] args)throws IOException{
  temp=new File(args[0]);
  names();stream();content();
  ImportTypes pictures=new ImportTypes(new String[]{"image/png,.PNG", "image/png"});
  require(pictures.images&&pictures.gallery&&"image/png".equals(pictures.type)&&pictures.filtered());
  ImportTypes mixed=new ImportTypes(new String[]{".geo.json,.animation.json,.png"});
  require(mixed.gallery&&!mixed.images&&!mixed.filtered()&&mixed.accepted.length==3);
  ImportTypes docs=new ImportTypes(new String[]{".geo.json"});
  require(!docs.gallery&&docs.filtered()&&java.util.Arrays.asList(docs.filters).contains("application/octet-stream"));
  require(java.util.Arrays.asList(docs.filters).contains("text/plain"));
  require(!new ImportTypes(new String[]{".mcaddon,.mcpack,.brproject,.zip"}).filtered());
  require(!new ImportTypes(new String[]{".js,.ts,.mcfunction"}).gallery);
  require(!new ImportTypes(null).filtered());
  require(!new ImportTypes(new String[]{"", "*/*"}).gallery);
  System.out.println(count+" Android import policy checks passed.");
 }
}
