// Creator check. GPL-3.0. Only inspect project-local behavior pack inputs.
// Component lists and references in LEEME.md.
(() => {
'use strict';
const shared={'minecraft:custom_components':'El formato moderno declara cada componente personalizado por separado. Comprueba antes la versión de los scripts.'};
const rules={
 block:{...shared,'minecraft:unit_cube':'Para cubos nuevos revisa minecraft:geometry.full_block y los materiales.','minecraft:bone_visibility':'Revisa la visibilidad en la geometría del bloque.','minecraft:breathability':'Comprueba si el bloque todavía necesita controlar la respiración.','minecraft:queued_ticking':'Revisa el intervalo y el evento antes de usar minecraft:tick.','minecraft:random_ticking':'Comprueba qué acción debe ejecutarse en cada actualización aleatoria.'},
 item:{...shared,'minecraft:weapon':'Revisa el daño y la durabilidad del objeto.','minecraft:use_duration':'Revisa la duración en minecraft:use_modifiers.','minecraft:chargeable':'Revisa la acción al completar el uso.','minecraft:render_offsets':'Revisa cómo se muestra el objeto en la mano.'}
};
function inspect(doc,type){
 const data=doc?.['minecraft:'+type];
 const notes=[];
 if(!data||typeof data!=='object')return ['No se encontró la definición minecraft:'+type+'. Comprueba si es una plantilla o si pertenece a otra carpeta.'];
 const id=data?.description?.identifier;
 if(!id||typeof id!=='string')notes.push('Falta un identificador en description.identifier.');
 const [major,minor,patch]=String(doc.format_version).split('.').map(Number);
 const newer=major===1&&(minor>26||minor===26&&patch>=70);
 const all=[data.components,...(Array.isArray(data.permutations)?data.permutations.map(x=>x?.components):[])];
 for(const components of all){
  if(!components||typeof components!=='object')continue;
  for(const k of Object.keys(components)){
   if(Object.prototype.hasOwnProperty.call(rules[type],k))notes.push(k+' es antiguo o interno. '+rules[type][k]);
   if(type==='block'&&newer&&k==='minecraft:destructible_by_mining'&&components[k]?.seconds_to_destroy!==undefined)
    notes.push('A partir del formato 1.26.70 revisa seconds_to_destroy. El nuevo nombre es base_time_to_destroy.');
  }
 }
 return [...new Set(notes)];
}
async function scan(pr,active,progress){
 const folder=CreationFiles.root(pr,'BP'),fs=pr.fileSystem;
 if(!folder)throw Error('Este proyecto no tiene un paquete de comportamiento local.');
 const findings=[],seen=new Map();
 let total=0;
 for(const type of ['block','item']){
  const dir=folder+'/'+type+'s';
  if(!await fs.directoryExists(dir))continue;
  for(const {name,path} of await fs.readFilesFromDir(dir)){
   if(!active())return;
   if(!/\.json$/i.test(name))continue;
   if(++total%16===0){progress(total);await new Promise(r=>setTimeout(r,0))}
   let doc;
   try{doc=await fs.readJSON(path)}catch{findings.push({path,notes:['No se pudo leer este JSON. Revisa las comas y las llaves.']});continue}
   const notes=inspect(doc,type), id=doc?.['minecraft:'+type]?.description?.identifier;
   if(id&&typeof id==='string'){
    if(seen.has(id))notes.push('El ID '+id+' también se usa en '+seen.get(id)+'.');
    else seen.set(id,path);
   }
   if(notes.length)findings.push({path,notes});
  }
 }
 return {total,findings};
}
globalThis.MobileChecks={scan,inspect};
})();
