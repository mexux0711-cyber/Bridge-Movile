# Spanish localization for the original editor. The Android controls are separate.
from pathlib import Path
import json,re,collections
def leaves(value,prefix=''):
 if isinstance(value,dict):
  return {k:v for key,obj in value.items() for k,v in leaves(obj,prefix+'/'+key).items()}
 if isinstance(value,list):
  return {k:v for i,obj in enumerate(value) for k,v in leaves(obj,prefix+'/'+str(i)).items()}
 return {prefix:value}
def build(assets):
 es={}
 for suffix in 'abc':
  section=json.loads(Path('v3/es-'+suffix+'.json').read_text())
  assert not set(section).intersection(es)
  es.update(section)
 base=leaves(json.loads(Path('v3/en.json').read_text()))
 translated=leaves(es)
 assert base.keys()==translated.keys(),set(base)^set(translated)
 for k,v in base.items():
  assert translated[k] and sorted(re.findall(r'{{.*?}}',v))==sorted(re.findall(r'{{.*?}}',translated[k])),(k,v,translated[k])
 es['fileType']['voxelShape']='Forma de vóxeles'
 es['experimentalGameplay']['experimentalVoxelShapeFeatures']={'name':'Formas de vóxeles','description':'Añade plantillas y sugerencias para definir formas de bloque.'}
 es['experimentalGameplay']['experimentalCustomProjectileFeatures']={'name':'Proyectiles personalizados','description':'Sugiere opciones experimentales para proyectiles.'}
 (assets/'assets/es-mobile.js').write_text('export default '+json.dumps(es,ensure_ascii=False,separators=(',',':'))+';\n')
 print('Spanish localization',len(base),'source strings')
def apply(s):
 codes=['es','es-419']+['es-'+c for c in 'AR BO BR CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV US UY VE'.split()]
 spec=json.dumps(dict(id='spanish',name='Español',file='es.json',codes=codes),ensure_ascii=False,separators=(',',':'))
 # Inject the registration into bridge's native locale registry.
 return s.replace('un=JSON.parse('+chr(39)+'[','un=JSON.parse('+chr(39)+'['+spec+',',1).replace('{"../../locales/de.json":','{"../../locales/es.json":()=>import("./es-mobile.js"),"../../locales/de.json":',1)+'\nexport function editorSpanish(){return ye("language","spanish")}\n'
