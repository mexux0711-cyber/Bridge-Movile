// Superior Bridge · IMe and Hirxs · GPL-3.0
package app.ime.bridgemobile;

import java.util.LinkedHashSet;
import java.util.Locale;

/** Filters are suggestions to Android. Keep original accepts for independent validation. */
final class ImportTypes {
 final String[] accepted, filters;
 final String type;
 final boolean images, gallery;
 ImportTypes(String[] raw){
  LinkedHashSet<String> original=new LinkedHashSet<>(), mime=new LinkedHashSet<>();
  boolean all=false, picture=false, other=false, photo=false;
  if(raw!=null)for(String group:raw){
   if(group==null)continue;
   for(String part:group.split(",")){
    String s=part.trim().toLowerCase(Locale.ROOT);
    if(s.isEmpty())continue;
    original.add(s);
    if(s.equals("*/*")||s.equals("*")){all=true;other=true;continue;}
    if(s.equals(".png")||s.equals("image/png")){picture=photo=true;mime.add("image/png");}
    else if(s.matches("\\.jpe?g|image/jpe?g")){picture=photo=true;mime.add("image/jpeg");}
    else if(s.equals("image/*")||s.equals(".webp")||s.equals("image/webp")){
     picture=photo=true;mime.add(s.equals(".webp")?"image/webp":s);
    }else if(s.equals(".tga")||s.equals("image/x-tga")){picture=true;mime.add("image/x-tga");all=true;}
    else{
     other=true;
     if(s.matches("\\.(zip|brproject|mcaddon|mcpack|mctemplate)")){
      mime.add("application/zip");mime.add("application/x-zip-compressed");
      // Bedrock archives have no consistent MIME registration.
      all=true;
     }else if(s.endsWith(".json")||s.endsWith(".jsonc")||s.equals("application/json")){
      mime.add("application/json");mime.add("text/json");mime.add("text/plain");mime.add("application/octet-stream");
     }else if(s.equals(".ogg")||s.equals(".wav")){
      if(s.equals(".ogg")){mime.add("audio/ogg");mime.add("application/ogg");}
      else{mime.add("audio/wav");mime.add("audio/x-wav");}
      mime.add("application/octet-stream");
     }else if(s.matches("\\.(js|ts|mcfunction|molang|lang|txt)")){
      mime.add("text/plain");mime.add("application/octet-stream");
      if(s.equals(".js")){mime.add("application/javascript");mime.add("text/javascript");}
      if(s.equals(".ts")){mime.add("application/typescript");mime.add("text/typescript");mime.add("video/mp2t");}
     }else if(s.matches("[a-z0-9.+-]+/[a-z0-9.*+-]+"))mime.add(s);
     else all=true;
    }
   }
  }
  accepted=original.toArray(new String[0]);
  images=picture&&!other;
  gallery=photo;
  if(all||picture&&other||mime.size()>32)mime.clear();
  filters=mime.toArray(new String[0]);
  type=filters.length==1?filters[0]:(images&&filters.length>1?"image/*":"*/*");
 }
 boolean filtered(){return filters.length!=0;}
}
