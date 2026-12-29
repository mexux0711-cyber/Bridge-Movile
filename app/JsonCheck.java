// GPL-3.0, IMe
package studio.bundle.bridgeport;
import java.util.regex.*;
final class JsonCheck {
 final String s;
 int p;
 static final Pattern atom=Pattern.compile("true|false|null|-?(?:0|[1-9][0-9]*)(?:[.][0-9]+)?(?:[eE][+-]?[0-9]+)?");
 final java.util.function.UnaryOperator<String> tr;
 JsonCheck(String input){this(input,message->message);}
 JsonCheck(String input,java.util.function.UnaryOperator<String> translator){s=input;tr=translator;}
 char ch(){return p<s.length()?s.charAt(p):0;}
 boolean take(char c){if(ch()!=c)return false;p++;return true;}
 void fail(String message){fail(message,"");}
 void fail(String message,String suffix){throw new IllegalArgumentException(tr.apply(message)+suffix);}
 void space(){
  for(;;){
   while(" \t\n\r".indexOf(ch())>=0)p++;
   if(s.startsWith("//",p)){while(p<s.length()&&ch()!='\n')p++;}
   else if(s.startsWith("/*",p)){int end=s.indexOf("*/",p+2);if(end<0)fail("Comentario sin cerrar");p=end+2;}
   else return;
  }
 }
 void string(){
  if(!take('"'))fail("Se esperaba texto entre comillas dobles");
  while(!take('"')){
   if(ch()<32)fail("Cadena incompleta o carácter de control");
   if(take('\\')){
    if(take('u')){
     for(int i=0;i<4;i++){if(Character.digit(ch(),16)<0)fail("Escape Unicode incorrecto");p++;}
    }else{if("\"\\/bfnrt".indexOf(ch())<0)fail("Escape incorrecto");p++;}
   }else p++;
  }
 }
 void value(int level){
  if(level>200)fail("Demasiados niveles");
  space();
  if(ch()=='"'){string();return;}
  if(ch()=='{'||ch()=='['){
   char close=take('{')?'}':']';if(close==']')p++;
   space();if(take(close))return;
   do{
    space();
    if(close=='}'){string();space();if(!take(':'))fail("Faltan dos puntos");}
    value(level+1);space();
    if(take(close))return;
   }while(take(','));
   fail("Se esperaba una coma o", " "+close);
  }
  Matcher m=atom.matcher(s).region(p,s.length());if(!m.lookingAt())fail("Se esperaba un valor");p=m.end();
 }
 void check(){take('\ufeff');value(0);space();if(p!=s.length())fail("Contenido después del valor final");}
}
