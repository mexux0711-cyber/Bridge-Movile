"""Update bridge. v2 packages.zip with local, versioned Script API type definitions."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib,json,sys
BASE=Path(__file__).resolve().parent
DIR='packages/minecraftBedrock/'
KEY=DIR+'fileDefinitions.json'
PREFIX='types/mobile/'
def patch(src,dst):
 assert Path(src).resolve()!=Path(dst).resolve()
 refs=json.loads((BASE/'sources.json').read_text())
 names={r['name'] for r in refs}
 assert len(refs)==20
 with ZipFile(src) as z, ZipFile(dst,'w',compression=ZIP_DEFLATED,compresslevel=8) as out:
  defs=json.loads(z.read(KEY))
  js=next(x for x in defs if x['id']=='gameTest')
  versions={(r['name'],r['version']) for r in refs}
  def keep(rule):
   if not isinstance(rule,dict):return True
   if rule.get('definition','').startswith(PREFIX):return False
   deps=rule.get('requires',{}).get('dependencies',[])
   return not any((dep['module_name'],dep.get('version')) in versions for dep in deps)
  js['types']=[rule for rule in js['types'] if keep(rule)]
  for r in refs:
   name=r['name']
   rule={'moduleName':name,'definition':PREFIX+r['file']}
   if name in ('@minecraft/server','@minecraft/server-ui'):
    rule['requires']={'dependencies':[{'module_name':name,'version':r['version']}]}
   js['types'].append(rule)
  # The bridge data loader needs explicit parent directories before files.
  assert DIR+'types/' in z.namelist()
  for entry in z.infolist():
   if entry.filename.startswith(DIR+PREFIX):continue
   content=json.dumps(defs,ensure_ascii=False,separators=(',',':')).encode() if entry.filename==KEY else z.read(entry)
   out.writestr(entry,content)
  out.writestr(DIR+PREFIX,b'')
  for r in refs:
   data=(BASE/'types'/r['file']).read_bytes()
   assert hashlib.sha256(data).hexdigest()==r['dts_sha256']
   out.writestr(DIR+PREFIX+r['file'],data)
  for p in ('LICENSE-Minecraft.txt','sources.json'):out.write(BASE/p,DIR+PREFIX+p)
 print('Updated package size',Path(dst).stat().st_size)
if __name__=='__main__':patch(*sys.argv[1:])
