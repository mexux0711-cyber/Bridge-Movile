// Creator check. GPL-3.0. Only inspect project-local behavior pack inputs.
// Component lists and references in LEEME.md.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
const shared={'minecraft:custom_components':tr('El formato moderno declara cada componente personalizado por separado. Comprueba antes la versión de los scripts.')};
const rules={
 block:{...shared,'minecraft:unit_cube':tr('Para cubos nuevos revisa minecraft:geometry.full_block y los materiales.'),'minecraft:bone_visibility':tr('Revisa la visibilidad en la geometría del bloque.'),'minecraft:breathability':tr('Comprueba si el bloque todavía necesita controlar la respiración.'),'minecraft:queued_ticking':tr('Revisa el intervalo y el evento antes de usar minecraft:tick.'),'minecraft:random_ticking':tr('Comprueba qué acción debe ejecutarse en cada actualización aleatoria.')},
 item:{...shared,'minecraft:weapon':tr('Revisa el daño y la durabilidad del objeto.'),'minecraft:use_duration':tr('Revisa la duración en minecraft:use_modifiers.'),'minecraft:chargeable':tr('Revisa la acción al completar el uso.'),'minecraft:render_offsets':tr('Revisa cómo se muestra el objeto en la mano.')}
};
function inspect(doc,type){
 const data=doc?.['minecraft:'+type];
 const notes=[];
 if(!data||typeof data!=='object')return [tr('No se encontró la definición minecraft:')+type+tr('. Comprueba si es una plantilla o si pertenece a otra carpeta.')];
 const id=data?.description?.identifier;
 if(!id||typeof id!=='string')notes.push(tr('Falta un identificador en description.identifier.'));
 const [major,minor,patch]=String(doc.format_version).split('.').map(Number);
 const numeric=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(doc.format_version);
 const future=numeric&&(major>1||major===1&&(minor>26||minor===26&&patch>70));
 const newer=future||doc.format_version==='1.26.70';
 if(future)notes.push(tr('Este formato es más reciente. Se muestran sugerencias de 1.26.70. Prueba los cambios en Minecraft.'));
 const all=[data.components,...(Array.isArray(data.permutations)?data.permutations.map(x=>x?.components):[])];
 for(const components of all){
  if(!components||typeof components!=='object')continue;
  for(const k of Object.keys(components)){
   if(Object.prototype.hasOwnProperty.call(rules[type]||{},k))notes.push(k+tr(' es antiguo o interno. ')+rules[type][k]);
   if(type==='block'&&newer&&k==='minecraft:destructible_by_mining'&&components[k]?.seconds_to_destroy!==undefined)
    notes.push(tr('En 1.26.70 usa base_time_to_destroy en ticks en lugar de seconds_to_destroy. Un segundo equivale a 20 ticks.'));
  }
 }
 return [...new Set(notes)];
}
async function scan(pr,active,progress){
 const folder=CreationFiles.root(pr,'BP'),fs=pr.fileSystem;
 if(!folder)throw Error(tr('Este proyecto no tiene un paquete de comportamiento local.'));
 const findings=[],seen=new Map();
 let total=0;
 for(const type of ['block','item','entity']){
  const dir=folder+'/'+(type==='entity'?'entities':type+'s');
  if(!await fs.directoryExists(dir))continue;
  for(const {name,path} of await fs.readFilesFromDir(dir)){
   if(!active())return;
   if(!/\.json$/i.test(name))continue;
   if(++total%16===0){progress(total);await new Promise(r=>setTimeout(r,0))}
   let doc;
   try{doc=await fs.readJSON(path)}catch{findings.push({path,notes:[tr('No se pudo leer este JSON. Revisa las comas y las llaves.')]});continue}
   const notes=inspect(doc,type), id=doc?.['minecraft:'+type]?.description?.identifier;
   if(id&&typeof id==='string'){
    const key=type+"/"+id;
    if(seen.has(key))notes.push(tr('El ID ')+id+tr(' también se usa en ')+seen.get(key)+'.');
    else seen.set(key,path);
   }
   if(notes.length)findings.push({path,notes});
  }
 }
 return {total,findings};
}
globalThis.MobileChecks={scan,inspect};
})();
