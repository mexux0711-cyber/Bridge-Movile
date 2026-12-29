package studio.bundle.bridgeport;
public class Test {
 public static void main(String[] args){
  for(String input:new String[]{"{}","[false,1,23.4e-4,null,true]","/* ok */{\"a\": [1,2] //ok\n}","\"hello\"","[]","{\"x\":\"\\u001b\"}"})new JsonCheck(input).check();
  for(String input:new String[]{"","{a:1}","[1,]","{\"a\":4,}","[1","/*","\"x","[true false]","01","\"\\z\""}) {
   try {new JsonCheck(input).check();throw new AssertionError(input);}catch(IllegalArgumentException expected){}
  }
  System.out.println("16 OK");
 }
}
