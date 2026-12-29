// Bridge Mobile · IMe · GPL-3.0. Quick settings for a copy of a workshop template.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
const labels={
 stack:tr('Objetos por pila'),shiny:tr('Brillo de encantamiento'),light:tr('Luz emitida'),seconds:tr('Tiempo de rotura'),
 health:tr('Vida'),speed:tr('Movimiento'),count:tr('Cantidad que se fabrica'),effect:tr('Efecto'),duration:tr('Duración en segundos'),
 level:tr('Nivel'),cooldown:tr('Segundos de recarga'),message:tr('Mensaje'),xp:tr('Puntos de experiencia'),repeat:tr('Repeticiones')
};
const properties={item:['stack','shiny'],block:['light','seconds'],entity:['health','speed'],recipe:['count']};
const actions={
 effect:{effect:'value',duration:'seconds',level:'level'},cooldown:{cooldown:'seconds'},
 message:{message:'message'},bar:{message:'message'},xp:{xp:'amount'},repeat:{repeat:'amount'}
};
function visit(flow,each){
 flow.nodes.forEach((n,i)=>each(n,tr('paso ')+(i+1)));
 const groups=flow.functions||[];
 groups.forEach((group,index)=>{
  const name=groups.some(g=>g!==group&&g.name===group.name)?group.name+' ('+(index+1)+')':group.name;
  group.steps.forEach((n,i)=>each(n,name+tr(' · acción ')+(i+1)));
 });
}
function controls(kind,o){
 if(kind!=='script')return (properties[kind]||[]).map(id=>({id,target:o,key:id}));
 const fields=[];
 visit(o.flow||FlowModel.legacy(o),(n,where)=>{
  for(const [id,key] of Object.entries(actions[n.type]||{}))fields.push({id,target:n,key,where});
 });
 return fields;
}
function keys(kind,o){
 const available=new Set(controls(kind,o).map(x=>x.id));
 return Object.keys(labels).filter(id=>available.has(id)).map(id=>({id,label:labels[id]}));
}
const roles={item:tr('Objeto en la mano'),block:tr('Bloque'),give:tr('Objeto que se entrega'),result:tr('Resultado'),ingredient:tr('Ingrediente')};
// Bind an ID once, even if it appears in a sequence and in several graph nodes.
function resources(kind,o){
 const refs=new Map();
 function add(id,role){
  if(!id)return;
  if(!refs.has(id))refs.set(id,{id,uses:new Set(),count:0});
  const ref=refs.get(id);
  ref.uses.add(role);
  if(role==='ingredient')ref.count++;
 }
 if(kind==='recipe'){
  add(o.result,'result');
  o.grid.forEach(id=>add(id,'ingredient'));
 }
 if(kind==='script')visit(o.flow,n=>{
  if(['item','block','give'].includes(n.type))add(n.value,n.type);
 });
 return [...refs.values()];
}
function materials(pr){
 const result=new Map();
 if(pr)for(const {kind,options:o} of CreationFiles.records(pr)){
  if(!['item','block'].includes(kind)||!o.name.trim())continue;
  const id=o.namespace+':'+o.slug;
  if(!result.has(id))result.set(id,{name:o.name,kind,stack:kind==='block'?64:o.stack});
 }
 return result;
}
const blocks=new Set(['oak_log','oak_planks','stone','cobblestone','sand','glass','obsidian','torch','chest'].map(s=>'minecraft:'+s));
const names=new Map(Object.entries({
 dirt:tr('Tierra'),grass_block:tr('Bloque de césped'),diamond_ore:tr('Mineral de diamante'),snowball:tr('Bola de nieve')
}).map(([key,name])=>['minecraft:'+key,name]));
for(const kind of ['item','block'])for(const {id,label} of globalThis.BedrockBasics?.[kind]?.textures||[]){
 names.set('minecraft:'+id,id.endsWith('_block')?tr('Bloque de ')+label.toLowerCase():label);
}
function readable(id){
 if(names.has(id))return names.get(id);
 const name=id.slice(id.indexOf(':')+1).replace(/[_-]+/g,' ');
 return name[0].toUpperCase()+name.slice(1);
}
function render({parent,t,pr,el,button,combo,field,check,catalog,included=false,notify=()=>{}}){
 const template=FlowModel.clone(t),{kind,options:o}=template;
 const refs=resources(kind,o),bindings={},local=refs.length?materials(pr):new Map();
 const vanilla=MobileRecipes.vanilla;
 const material=id=>local.get(id)||vanilla.get(id);
 const title=id=>material(id)?.name||readable(id);
 const maxCount=()=>Math.min(vanilla.get(o.result)?.stack||64,material(bindings[o.result])?.stack||64);
 let countInput;
 function changed(){
  if(countInput)countInput.max=maxCount();
  notify();
 }

 // Search the large game catalog only on demand. Recipes use the workshop's
 // curated materials because each result also needs a known stack size.
 function picker(ref){
  const {id,uses,count}=ref,block=uses.has('block');
  const choices=[];
  let selected='';
  for(const [key,m] of local){
   if(block&&m.kind!=='block')continue;
   choices.push({id:key,label:m.name+' · '+(m.kind==='block'?tr('Bloque'):tr('Objeto'))+tr(' del proyecto')});
   if(key===id)selected=key;
  }
  for(const [key,m] of vanilla)if(!block||blocks.has(key))choices.push({id:key,label:m.name});
  if(id.startsWith('minecraft:')){
   if(!choices.some(x=>x.id===id))choices.push({id,label:title(id)});
   selected=id;
   if(included&&uses.has('item')&&!block&&id==='minecraft:amethyst_shard')
    selected=choices.find(x=>local.get(x.id)?.kind==='item')?.id||id;
  }
  if(!selected)choices.unshift({id:'',label:block?tr('Elige un bloque'):tr('Elige un objeto o bloque')});
  if(kind==='script'&&catalog)choices.push({id:'search',label:tr('Buscar en el catálogo…')});
  bindings[id]=selected;
  const role=[...uses].map(key=>roles[key]+(key==='ingredient'&&count>1?' × '+count:'')).join(' · ');
  const label=!selected||refs.some(r=>r!==ref&&[...uses].some(u=>r.uses.has(u)))?role+' · '+title(id):role;
  let finder;
  function choose(value){
   if(value==='search'){
    select.value=bindings[id];
    if(!finder)finder=search();
    finder.box.hidden=false;
    finder.query.focus();
    return;
   }
   if(finder)finder.box.hidden=true;
   bindings[id]=value;
   if(hint)hint.hidden=!!value;
   changed();
  }
  const select=combo(parent,label,choices,selected,choose);
  const hint=selected?null:el(parent,'div',tr('Elige qué usar en lugar de «')+title(id)+tr('» en este proyecto.'),'meta warning');
  function search(){
   const box=el(parent,'div','','card');
   const query=field(box,block?tr('Buscar un bloque'):tr('Buscar un objeto'), '',draw,96);
   query.type='search';
   query.placeholder=block?tr('Piedra, stone…'):tr('Diamante, diamond…');
   const results=el(box,'div','','');
   let entries;
   const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('_',' ');
   function draw(_,limit=8){
    if(!entries)return;
    results.replaceChildren();
    const term=normalize(query.value.trim());
    const matches=entries.filter(entry=>entry.text.includes(term));
    for(const {key} of matches.slice(0,limit))button(results,title(key),()=>{
     if(![...select.options].some(x=>x.value===key))select.add(new Option(title(key),key),select.length-1);
     select.value=key;
     choose(key);
     select.focus();
    });
    if(!matches.length)el(results,'div',tr('Sin coincidencias. Prueba también en inglés.'),'meta');
    else if(matches.length>limit)button(results,tr('Ver más'),()=>draw(null,limit+16),'flat block');
   }
   button(box,tr('Cerrar búsqueda'),()=>{box.hidden=true;select.focus()},'flat block');
   results.textContent=tr('Cargando materiales…');
   catalog().then(data=>{
    entries=data.groups[block?'blocks':'items'].map(key=>({key,text:normalize(title(key)+' '+key)}));
    draw();
   }).catch(()=>{results.textContent=tr('No se pudo abrir el catálogo. Elige un material de la lista.')});
   return {query,box};
  }
 }
 refs.forEach(picker);

 // One binding per control, even if several conditions read it. The pack may
 // use different option names or slider ranges in the destination project.
 const packRefs=MobileTemplateModel.settingRefs(template),packBindings=Object.create(null);
 let packOptions,packError='';
 if(packRefs.length){
  const panel=el(parent,'div','','card');
  el(panel,'b',tr('Configuración del addon'));
  const hint=el(panel,'small',tr('Leyendo los controles del proyecto…'));
  const missing=tr('Crea y guarda un control compatible en el paquete de comportamiento.');
  if(!pr)hint.textContent=packError=missing;
  else CreationFiles.settings(pr).then(settings=>{
   packOptions=settings;
   hint.textContent=tr('Elige una configuración compatible del proyecto.');
   for(const {id,kind,nodes} of packRefs){
    const choices=settings.filter(s=>s.type===kind);
    if(!choices.length){el(panel,'small',id+' · '+kind+' · '+missing,'warning');continue}
    const selected=choices.some(s=>s.name===id)?id:'';
    const label=id+' · '+kind;
    const items=choices.map(s=>({id:s.name,label:(s.text||s.name)+' · '+s.name}));
    combo(panel,label,[{id:'',label:tr('Elige una opción.')},...items],selected,choose);
    const values=el(panel,'div','');
    function choose(name){
     packBindings[id]=name;
     values.replaceChildren();
     const s=choices.find(x=>x.name===name);
     if(s)for(const original of nodes){
      if(original.type!=='setting')continue;
      const index=o.flow.nodes.findIndex(n=>n.id===original.id),node=o.flow.nodes[index];
      const title=tr('paso ')+(index+1)+' · '+s.text;
      if(kind==='slider'){
       const input=field(values,title+' ('+s.min+'–'+s.max+')',String(node.amount),v=>{
        node.amount=v===''?null:Number(v);changed();
       });
       Object.assign(input,{type:'number',inputMode:'decimal',min:s.min,max:s.max,step:'any'});
      }else if(kind==='dropdown'||kind==='multiselect'){
       const options=Array.isArray(s.options)?s.options.filter(x=>typeof x?.name==='string'):[];
       const items=options.map(x=>({id:x.name,label:x.text||x.name}));
       node.value=options.some(x=>x.name===original.value)?original.value:'';
       combo(values,title+' · '+original.value,[{id:'',label:tr('Elige una opción.')},...items],node.value,v=>{
        node.value=v;changed();
       });
      }
     }
     changed();
    }
    choose(selected);
   }
   changed();
  }).catch(e=>{packError=hint.textContent=e.message||missing;changed()});
 }

 const fields=controls(kind,o).filter(x=>template.fields.includes(x.id));
 for(const {id,target,key,where} of fields){
  let label=target.type==='bar'?tr('Texto sobre la barra'):labels[id];
  if(fields.filter(x=>x.id===id).length>1)label+=' · '+where;
  const value=target[key];
  function update(v){target[key]=v;changed()}
  const number=v=>update(v===''?null:Number(v));
  if(id==='shiny')check(parent,label,value,update);
  else if(id==='message')field(parent,label,value,update,130);
  else if(id==='effect')combo(parent,label,Object.entries(FlowModel.effects).map(([id,label])=>({id,label})),value,update);
  else if(id==='speed')combo(parent,label,[{id:0,label:tr('Quieto')},{id:0.1,label:tr('Paseo lento')},
   {id:0.2,label:tr('Paseo normal')},{id:0.35,label:tr('Paseo rápido')}],value,number);
  else if(['stack','level','repeat','xp'].includes(id)){
   const options=id==='stack'?[1,16,64]:Array.from({length:{level:5,repeat:9,xp:20}[id]},(_,i)=>i+(id==='repeat'?2:1));
   combo(parent,label,options.map(id=>({id,label:String(id)})),value,number);
  }else if(['light','seconds','health'].includes(id)){
   const [min,max,step,suffix]={light:[0,15,1,' / 15'],seconds:[0.1,10,0.1,' s'],health:[1,200,1,tr(' puntos')]}[id];
   const row=el(parent,'label','','field'),caption=el(row,'span',''),input=el(row,'input','');
   Object.assign(input,{type:'range',min,max,step,value});
   input.setAttribute('aria-label',label);
   const show=()=>{caption.textContent=label+' · '+(globalThis.BridgeLocale?.number(input.value)??String(input.value).replace('.',','))+suffix};
   input.oninput=()=>{show();number(input.value)};
   show();
  }else{
   const input=field(parent,label,value,number);
   Object.assign(input,{type:'number',inputMode:'numeric',min:1,max:id==='count'?maxCount():id==='duration'?600:3600,step:1});
   if(id==='count')countInput=input;
  }
 }
 function read(){
  for(const {id,uses} of refs)if(!bindings[id])
   throw Error(tr('Elige un ')+(uses.has('block')?tr('bloque'):tr('objeto o bloque'))+tr(' para sustituir «')+title(id)+'».');
  if(kind==='recipe'&&(!Number.isInteger(o.count)||o.count<1||o.count>maxCount())){
   const max=maxCount(),name=title(bindings[o.result]);
   if(!countInput)throw Error(tr('Elige otro resultado que permita fabricar ')+o.count+tr(' unidades por pila.'));
   if(max===1)throw Error(tr('Solo se puede fabricar una unidad de «')+name+tr('» por vez.'));
   throw Error(tr('Elige una cantidad entre 1 y ')+max+tr(' para fabricar «')+name+'».');
  }
  if(packRefs.length){
   if(packError||!packOptions)throw Error(packError||tr('Leyendo los controles del proyecto…'));
   for(const n of MobileFlowEngine.settingNodes(o.flow)){
    const setting=packBindings[n.setting];
    if(!setting)throw Error(tr('Elige una configuración compatible del proyecto.'));
    const error=MobileFlowEngine.settingError({...n,setting},packOptions);
    if(error)throw Error(error);
   }
  }
  if(kind==='script')MobileFlowEngine.validate(o.flow);
  return {template:FlowModel.clone(template),bindings:{...bindings},packBindings:{...packBindings}};
 }
 return {read};
}
globalThis.MobileTemplateControls={keys,render};
})();
