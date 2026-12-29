// Bridge Mobile · IMe · GPL-3.0
package studio.bundle.bridgeport;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/** One immutable snapshot per activity. Never change the process or device locale. */
final class Language {
 private final SharedPreferences preferences;
 private final JSONObject translations, languages;
 final String system, preferred;
 Language(Context context) {
  preferences=context.getSharedPreferences("bridge.ui",Context.MODE_PRIVATE);
  try(InputStream in=context.getAssets().open("assets/toolbar.json")){
   ByteArrayOutputStream out=new ByteArrayOutputStream();
   byte[] buf=new byte[4096];int count;
   while((count=in.read(buf))!=-1)out.write(buf,0,count);
   JSONObject data=new JSONObject(out.toString(StandardCharsets.UTF_8.name()));
   languages=data.getJSONObject("languages");
   system=resolve(context.getResources().getConfiguration().getLocales().toLanguageTags());
   String saved=preferences.getString("language","");
   preferred=languages.has(saved)?saved:"";
   String current=preferred.isEmpty()?system:preferred;
   String ui=languages.getJSONObject(current).getString("ui");
   translations=data.getJSONObject("strings").getJSONObject(ui);
  }catch(IOException|JSONException e){throw new IllegalStateException("Invalid bundled language data",e);}
 }
 private String resolve(String tags){
  for(String tag:tags.split(",")){
   Locale locale=Locale.forLanguageTag(tag);
   String lang=locale.getLanguage();
   if(lang.equals("zh")){
    String script=locale.getScript();
    if(script.equals("Hant")||script.isEmpty()&&locale.getCountry().matches("TW|HK|MO"))return "zh-TW";
   }
   if(languages.has(lang))return lang;
  }
  return "en";
 }
 String text(String key){return translations.optString(key,key);}
 boolean save(String value){
  if(value==null||!value.isEmpty()&&!languages.has(value))return false;
  return preferences.edit().putString("language",value).commit();
 }
}
