// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

/** Physical capacity hints only. The kernel excludes some reserved RAM. */
enum MemoryPolicy {
 WARNING, UNCERTAIN, SUPPORTED;

 static MemoryPolicy classify(long advertised,long total){
  final long twoGiB=2L<<30, threeGB=3000000000L;
  // A 3 GB handset can report well under 3 GB to the kernel. Never infer
  // capacity by adding a fixed reserve, free memory or swap to totalMem.
  if(total>0&&total<=twoGiB||advertised>0&&advertised<=twoGiB){
   // Contradictory reports still need a preflight, not a hard lockout.
   return WARNING;
  }
  if(total<=0||advertised<0||advertised>0&&advertised<total)return UNCERTAIN;
  if(advertised>=threeGB||advertised==0&&total>=threeGB)return SUPPORTED;
  return UNCERTAIN;
 }

 static boolean conflicting(long advertised,long total){
  return advertised>0&&(total<=0||advertised<total||advertised>2L<<30&&total<=2L<<30);
 }
}
