// Bridge Mobile · IMe · GPL-3.0. One draft shared by the guided view and the canvas.
(() => {
'use strict';
const M=FlowModel, E=MobileFlowEngine;
const {get,ports,root,conditions,clone,portName}=M;
const icons={
 back:'M20 12H4m7-7-7 7 7 7',undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6',redo:'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6',
 nodes:'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4m-6 4v-4h12v4',list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
 add:'M12 5v14M5 12h14',play:'M6 4v16l13-8z',next:'m9 6 6 6-6 6',edit:'M4 16 16 4l4 4L8 20H4zm10-10 4 4',
 close:'M6 6l12 12M6 18 18 6',help:'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M9 9a3 3 0 1 1 4 3c-1 1-1 1-1 2m0 3v.1',
 test:'M12 2 2 12l10 10 10-10z',action:'M14 2 4 14h7l-1 8 10-12h-7z',time:'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M12 7v6l4 2',
 up:'m6 14 6-6 6 6',down:'m6 10 6 6 6-6',organize:'M4 5h16M4 12h16M4 19h16M9 3v4m6 3v4m-6 3v4'
};
function icon(parent,name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('class','flow-ico');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',icons[name]);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');
 path.setAttribute('stroke-width','1.9');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
 svg.append(path);parent.append(svg);return svg;
}
const choices=obj=>Object.entries(obj).map(([id,label])=>({id,label}));
const numeric=(min,max)=>Array.from({length:max-min+1},(_,i)=>({id:i+min,label:String(i+min)}));
const normalized=v=>String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const tip=(n)=>({
 use:'Se activa al usar con éxito un objeto, como una bola de nieve. Para una gema decorativa, elige «Al pulsar Agacharse» y añade una condición de objeto.',
 sneak:'Cada pulsación cuenta una vez. Para una habilidad, añade la condición «Objeto en la mano».',
 interact:'Cuenta la primera interacción válida con el bloque, por ejemplo al abrir un cofre.',
 spawn:'Solo al entrar al mundo, sin repetir al reaparecer.',
 break:'Puedes elegir qué bloque romper con la condición «Tipo de bloque».',
 hurt:'Se aplica al jugador que recibió el daño.',
 hit:'Se aplica al jugador que golpeó.'
})[n.event];
const actions=['message','bar','xp','effect','give','sound','particle','change','addTag','removeTag'];
const cache=new WeakMap();
function assets(pr){
 const list=CreationFiles.records(pr).filter(r=>r.kind==='item'||r.kind==='block');
 return list.map(r=>({id:r.options.namespace+':'+r.options.slug,kind:r.kind,name:r.options.name,options:r.options}));
}
function materialNames(materials){
 const names=new Map();
 for(const [id,a] of MobileRecipes.vanilla)names.set(id,a.name);
 for(const a of materials)names.set(a.id,a.name);
 return names;
}
function templates({main,el,button,pr,drafts,resume,open,create}){
 const item=pr&&assets(pr).find(a=>a.kind==='item');
 el(main,'strong','Editor de nodos');
 el(main,'p','Elige un ejemplo, toca sus pasos y prueba qué pasaría en el juego.');
 if(!pr||!CreationFiles.root(pr,'BP')||!CreationFiles.target(pr)){
  el(main,'p','Necesitas un proyecto con comportamientos. Inicio rápido prepara los paquetes y los eventos.','hint');
  button(main,'Crear proyecto',create,'block primary');return;
 }
 const saved=CreationFiles.records(pr).filter(r=>r.kind==='script');
 const group=el(main,'div','','flow-templates');
 const row=(ico,title,hint,fn,color)=>{
  const b=button(group,'',fn,'flow-template block');
  const left=el(b,'span','');icon(left,ico).style.color='var(--flow-'+color+')';
  const text=el(b,'span','');el(text,'b',title);el(text,'small',hint);
  icon(b,'next').style.color='var(--muted)';
 };
 row('add','Nuevo evento','Elige cuándo empezar y añade el primer paso.',()=>open('empty'),'action');
 if(drafts.length){
  el(group,'h3','Borradores de esta sesión');
  el(group,'p','Revisa y guarda cada evento antes de cerrar la aplicación.');
  for(const draft of drafts)row('edit',draft.name||'Evento sin nombre',M.summary(draft),()=>resume(draft),'control');
 }
 if(saved.length){
  el(group,'h3','Mis eventos');
  saved.forEach(r=>row('nodes',r.options.name,M.summary(r.options),()=>open(null,null,r.options),'event'));
 }
 el(group,'h3','Plantillas');
 const gem=item?.name||'un fragmento de amatista';
 for(const [key,ico,label,hint,color,material] of [
  ['gem','action','Visión nocturna','Pulsa Agacharse con '+gem+' en la mano.','event',item],
  ['power','time','Habilidad con recarga','Actívala cada 30 segundos o muestra un aviso.','control',item],
  ['rescue','test','Rescate','Al recibir daño, comprueba la vida y elige entre dos acciones.','test'],
  ['gift','nodes','Premio al minar','Recibe experiencia por romper piedra.','action'],
  ['sparks','time','Corazones','Repite un efecto tres veces con pausas.','control'],
  ['welcome','list','Bienvenida','Saluda al jugador y reproduce un sonido.','action']
 ])row(ico,label,hint,()=>open(key,material),color);
}
function open({main,dialog,pr,o,old,el,button,field,combo,status,catalog,autoId,review,duplicate,exit,mode}){
 if(!o.flow)o.flow=M.legacy(o);
 if(!cache.has(o))cache.set(o,{past:[],future:[],view:{},manual:!!old||!!o.slug&&o.slug!==autoId(o.name),mode:'guide'});
 const state=cache.get(o);
 if(mode)state.mode=mode;
 const flow=o.flow, materials=assets(pr), names=materialNames(materials);
 const describe=n=>M.describe(flow,n,names);
 const by=id=>get(flow,id);
 const say=text=>status(text||'');
 let canvas=null,undoBtn,redoBtn,overlay=null,wrapper,scroller,shut=false;
 const history=()=>{
  undoBtn.disabled=!state.past.length;redoBtn.disabled=!state.future.length;
 };
 const snapshot=()=>JSON.stringify(flow);
 function record(before){
  if(before===snapshot())return false;
  state.past.push(before);
  if(state.past.length>50)state.past.shift();
  state.future.length=0;history();return true;
 }
 function mutate(fn){
  const before=snapshot();
  try{fn();return record(before)}
  catch(e){restore(before);throw e}
 }
 function restore(json){
  for(const k of Object.keys(flow))delete flow[k];
  Object.assign(flow,JSON.parse(json));
 }
 function travel(from,to){
  if(!from.length)return;
  to.push(snapshot());restore(from.pop());paint();
 }
 function iconButton(parent,name,ico,fn,show=false,cls='flat'){
  const b=button(parent,'',fn,cls+(show?'':' flow-icon'));b.setAttribute('aria-label',name);b.title=name;
  icon(b,ico);if(show)el(b,'span',name);return b;
 }
 function hide(){
  if(!overlay)return;
  overlay.remove();overlay=null;wrapper.inert=false;
 }
 function sheet(title,apply){
  hide();say('');
  overlay=el(main,'section','','flow-overlay');wrapper.inert=true;
  const box=el(overlay,'div','','flow-panel');box.setAttribute('role','dialog');box.setAttribute('aria-label',title);box.setAttribute('aria-modal','true');
  const top=el(box,'header',''),parent=el(box,'div','','flow-panel-content');
  const error=el(box,'div','','flow-panel-error');error.setAttribute('role','alert');
  el(top,'b',title);
  if(apply)button(top,'Listo',async()=>{try{await apply()}catch(e){error.textContent=e.message}},'primary');
  iconButton(top,'Cerrar panel','close',dismiss);
  box.tabIndex=-1;box.focus({preventScroll:true});
  return parent;
 }
 function resetView(){state.view={}}
 function focus(id){
  if(canvas)canvas.focus(id);
  else scroller?.querySelector('[data-step="'+id+'"]')?.scrollIntoView({block:'center'});
 }
 function check(){
  try{E.validate(flow);return true}
  catch(e){hide();if(e.nodeId)focus(e.nodeId);say(e.message);return false}
 }
 function test(){
  if(!check())return;
  const parent=sheet('Probar evento');
  MobileFlowPreview.render({parent,flow,el,button,describe,close:hide});
 }
 function option(parent,ico,title,subtitle,fn,color='var(--active)'){
  const b=button(parent,'',fn,'flow-option');
  b.style.setProperty('--flow-color',color);icon(b,ico);
  const text=el(b,'span','');el(text,'b',title);if(subtitle)el(text,'small',subtitle);
  return b;
 }
 function nameForm(parent){
  const name=field(parent,'Nombre del evento',o.name,v=>{
   o.name=v;if(!state.manual){o.slug=autoId(v);id.value=o.slug}
  });
  name.placeholder='Ej. Poder de la gema';
  const details=el(parent,'details','');el(details,'summary',old?'Identificador fijo':'Editar identificador (opcional)');
  const ns=field(details,'Prefijo',o.namespace,v=>o.namespace=v,48);
  const id=field(details,'Identificador',o.slug,v=>{state.manual=true;o.slug=v},48);
  ns.disabled=id.disabled=!!old;ns.autocapitalize=id.autocapitalize='none';
  if(old)button(details,'Duplicar con otro nombre',duplicate,'flat');
  return {name,details};
 }
 function settings(){
  const before=[o.name,o.slug,o.namespace,state.manual];
  const parent=sheet('Datos del evento',()=>{o.name=o.name.trim();if(!o.name)throw Error('Escribe un nombre.');paint()});
  const {name}=nameForm(parent);
  const box=overlay;
  box.cancelEdit=()=>{[o.name,o.slug,o.namespace,state.manual]=before};
  name.focus();
 }
 function pickMaterial(parent,n,notify){
  const block=n.type==='block', label=block?'Bloque':'Objeto';
  const selection=el(parent,'div','');
  const manual=el(parent,'details','');
  el(manual,'summary','Escribir un ID manualmente');
  const id=field(manual,'ID de '+label.toLowerCase(),n.value,v=>{n.value=v;notify();render()},257);
  id.autocapitalize='none';id.spellcheck=false;
  const search=el(parent,'input','','flow-input');
  search.type='search';search.placeholder='Buscar por nombre o ID';search.setAttribute('aria-label','Buscar '+label.toLowerCase());
  const results=el(parent,'div','');
  const local=materials.filter(m=>!block||m.kind==='block');
  const common=block?['stone','dirt','grass_block','cobblestone','diamond_ore','oak_log','chest','glass','obsidian','gold_block']:['amethyst_shard','diamond','emerald','gold_ingot','apple','stick','iron_ingot','snowball','bread','torch'];
  const dictionary={dirt:'Tierra',grass_block:'Bloque de césped',diamond_ore:'Mineral de diamante',gold_block:'Bloque de oro',snowball:'Bola de nieve'};
  for(const [k,v] of Object.entries(dictionary))names.set('minecraft:'+k,v);
  const ids=new Set(common.map(k=>'minecraft:'+k));
  let limit=9;
  function render(){
   selection.replaceChildren();
   const active=el(selection,'div','','flow-line');
   const art=local.find(a=>a.id===n.value)?.options;
   if(art?.art)MobileArt.preview(el(active,'i','','flow-asset-preview'),art);
   el(active,'b',names.get(n.value)||n.value||'Sin elegir');
   results.replaceChildren();
   const q=normalized(search.value);
   let total=0;
   for(const [title,choices] of [['Mis creaciones',local.map(a=>a.id)],['Minecraft',ids]]){
    let heading;
    for(const value of choices){
     const name=names.get(value)||value.slice(value.indexOf(':')+1).replaceAll('_',' ');
     if(!normalized(name+' '+value).includes(q))continue;
     if(++total>limit)continue;
     if(!heading)heading=el(results,'b',title,'flow-group');
     const b=option(results,value===n.value?'test':'next',name,value,()=>{
      id.value=n.value=value;notify();render();parent.closest('.flow-panel-content').scrollTop=0;
     });
     if(value===n.value)b.style.boxShadow='inset 0 0 0 2px var(--primary)';
    }
   }
   if(!total)el(results,'p','Sin coincidencias. Prueba el nombre en inglés o elige Escribir un ID manualmente.');
   if(total>limit)button(results,'Ver más',()=>{limit+=20;render()},'flat');
  }
  search.oninput=()=>{limit=9;render()};render();
  catalog().then(c=>{
   if(!parent.isConnected)return;
   for(const s of c.groups[block?'blocks':'items'])ids.add(s);
   render();
  }).catch(()=>{});
 }
 function params(parent,n){
  const text=s=>el(parent,'p',s,'flow-tip');
  const select=(name,k,map)=>combo(parent,name,choices(map),n[k],v=>n[k]=v);
  function num(label,k,min,max){
   if(max-min<=20)return combo(parent,label,numeric(min,max),n[k],v=>n[k]=Number(v));
   const input=field(parent,label+' ('+min+' a '+max+')',n[k],v=>n[k]=v===''?NaN:Number(v),10);
   input.type='number';input.min=min;input.max=max;input.step=1;
  }
  const tag=n.type==='tag'||n.type==='addTag'||n.type==='removeTag';
  if(tag){
   field(parent,'Etiqueta',n.value,v=>n.value=v.trim(),64);
   text('Usa el mismo nombre al añadir, comprobar o quitar la etiqueta de un jugador.');
  }else switch(n.type){
  case 'event':{
   const sel=select('Cuando ocurra…','event',M.events),hint=text(tip(n));
   sel.addEventListener('change',()=>hint.textContent=tip(n));break;
  }
  case 'message':case 'bar':field(parent,'Texto para el jugador',n.message,v=>n.message=v,130);break;
  case 'xp':num('Puntos por activación','amount',1,20);break;
  case 'health':num('Vida igual o inferior a','amount',1,1000);text('Dos puntos equivalen a un corazón.');break;
  case 'repeat':num('Repeticiones','amount',2,10);text('Añade acciones en Repetir. La rama Luego se ejecuta al terminar todas las vueltas.');break;
  case 'cooldown':num('Segundos de recarga','seconds',1,3600);text('La primera vez sigue Sí. Mientras se recarga, ese jugador seguirá No.');break;
  case 'wait':num('Esperar en segundos','seconds',1,60);break;
  case 'effect':select('Efecto','value',M.effects);num('Duración en segundos','seconds',1,600);num('Nivel','level',1,5);break;
  case 'sound':select('Sonido','value',M.sounds);break;
  case 'particle':select('Partícula','value',M.particles);break;
  case 'compare':case 'change':{
   field(parent,'Nombre de la variable',n.key,v=>n.key=v.trim(),32).autocapitalize='none';
   select('Operación','op',n.type==='compare'?{gte:'Mayor o igual a',lte:'Menor o igual a',eq:'Igual a'}:{set:'Fijar en',add:'Sumar',sub:'Restar',mul:'Multiplicar por'});
   num('Valor','amount',-1000000,1000000);
   text('Cada jugador empieza en 0. Usa el mismo prefijo y nombre en otros eventos para compartir el valor.');break;
  }
  case 'item':case 'block':case 'give':
   if(n.type==='give')num('Cantidad','amount',1,64);
   if(n.type==='item')text('Elige el objeto que el jugador debe llevar en la mano principal.');
   pickMaterial(parent,n,()=>{});break;
  case 'night':text('Si es de noche, la ejecución sigue la rama Sí. De día, sigue No.');break;
  case 'crouch':text('Comprueba si el jugador está agachado en ese momento.');break;
  }
 }

 function compatible(type){
  return type!=='block'||['interact','break'].includes(root(flow).event);
 }
 function choose(title,groups,onPick){
  const parent=sheet(title);
  const search=el(parent,'input','','flow-input');search.type='search';
  search.placeholder='Buscar un paso';search.setAttribute('aria-label',search.placeholder);
  const filters=el(parent,'div','','flow-filters');
  const list=el(parent,'div','');
  let category='';
  if(groups.length>1)for(const key of ['','Acciones','Condiciones','Tiempo y repetición']){
   const tab=button(filters,key==='Tiempo y repetición'?'Tiempo':key||'Todo',()=>{category=key;search.value='';render()},'flat');
   tab.dataset.filter=key;
  }
  function render(){
   list.replaceChildren();const query=normalized(search.value);
   for(const tab of filters.children)tab.setAttribute('aria-pressed',String(tab.dataset.filter===category));
   for(const [heading,types] of groups){
    if(category&&category!==heading)continue;
    let label;
    for(const type of types){
     const n=typeof type==='string'?M.newStep(type):type;
     const desc=describe(n);
     const title=n.type==='call'?desc.detail:desc.title;
     if(!compatible(n.type)||!normalized(heading+' '+title+' '+desc.detail).includes(query))continue;
     if(!label)label=el(list,'b',heading,'flow-group');
     option(list,conditions.includes(n.type)?'test':n.type==='call'?'nodes':['wait','repeat'].includes(n.type)?'time':'action',
      title,n.type==='call'?'Usar secuencia':desc.detail,()=>onPick(n),desc.color);
    }
   }
   if(!list.childElementCount)el(list,'p','Sin resultados. Prueba otra palabra.');
  }
  search.oninput=()=>{category='';render()};render();return parent;
 }
 function sequence(key,done){
  const original=flow.functions?.find(f=>f.id===key);
  const fn=original?clone(original):{id:M.nextId(flow.functions||[]),name:'Mi secuencia',steps:[]};
  function draw(){
   const parent=sheet('Secuencia reutilizable',()=>{
    fn.name=fn.name.trim();
    if(!fn.name||!fn.steps.length)throw Error('Pon un nombre y añade una acción.');
    if(flow.functions?.some(f=>f.id!==fn.id&&f.name===fn.name))throw Error('Ya hay una secuencia con ese nombre.');
    done(fn);
   });
   field(parent,'Nombre de la secuencia',fn.name,v=>fn.name=v);
   const count=flow.nodes.filter(n=>n.type==='call'&&n.key===key).length;
   el(parent,'p',original?'Este cambio se aplica a todos sus usos en este evento ('+count+').':'Combina hasta 8 acciones. Podrás usarlas juntas en distintas ramas de este evento.');
   const editStep=(s,i)=>{
    const step=clone(s);
    const view=sheet(M.titles[step.type],()=>{E.checkFields(step);fn.steps[i]=step;draw()});
    params(view,step);
    button(view,'Volver a la secuencia',draw,'flat');
    overlay.onDismiss=draw;
   };
   fn.steps.forEach((s,i)=>{
    const row=el(parent,'div','','flow-shared-step');
    const d=describe(s);
    const b=button(row,d.title,()=>editStep(s,i),'');
    el(b,'small',d.detail);
    if(i)iconButton(row,'Subir acción '+(i+1),'up',()=>{fn.steps.splice(i-1,0,...fn.steps.splice(i,1));draw()});
    iconButton(row,'Quitar acción '+(i+1),'close',()=>{fn.steps.splice(i,1);draw()});
   });
   if(fn.steps.length<8)button(parent,'+ Añadir acción',()=>{
    choose('Añadir acción',[['Acciones',actions]],n=>editStep(n,fn.steps.length));
    overlay.onDismiss=draw;
   },'flow-add');
  }
  draw();
 }
 function add(id,p){
  const n=by(id), occupied=n[p];
  const groups=[['Acciones',actions],['Condiciones',conditions],['Tiempo y repetición',['wait','repeat']]];
  const funcs=(flow.functions||[]).map(f=>({type:'call',key:f.id}));
  if(funcs.length)groups.unshift(['Mis secuencias',funcs]);
  function place(payload,fn){
   E.checkFields(payload);
   let created;
   mutate(()=>{
    if(fn)(flow.functions??=[]).push(fn);
    created=M.insert(flow,id,p,payload);
    if(state.mode==='guide'||occupied){M.arrange(flow);resetView()}
   });
   paint();focus(created.id);
  }
  const parent=choose(occupied?'Insertar un paso':'Añadir un paso',groups,n=>{
   if(n.type==='call')place(n);
   else{
    const view=sheet(M.titles[n.type],()=>place(n));
    params(view,n);
    button(view,'Elegir otro paso',()=>add(id,p),'flat');
    overlay.onDismiss=()=>add(id,p);
   }
  });
  if(funcs.length<8){
   const create=button(parent,'+ Crear secuencia',()=>sequence(null,f=>place({type:'call',key:f.id},f)),'flat');
   parent.insertBefore(create,parent.children[2]);
  }
  const orphans=flow.nodes.filter(x=>x.type!=='event'&&!M.reachable(flow).has(x.id)&&!M.reachable(flow,x).has(id));
  if(!occupied&&orphans.length){
   const reconnect=el(parent,'div','');
   el(reconnect,'b','Pasos sin conectar','flow-group');
   for(const x of orphans)option(reconnect,'nodes',describe(x).title,describe(x).detail,()=>{
    if(connect(id,p,x.id))paint();
   });
   parent.prepend(reconnect);
  }
 }
 function connect(id,p,to){
  try{
   mutate(()=>M.link(flow,id,p,to));
   const detached=flow.nodes.length-M.reachable(flow).size;
   say(detached?'Hay pasos sin conectar. Une sus entradas o elimínalos antes de guardar.':'');
   return true;
  }catch(e){say(e.message);return false}
 }
 function edit(id){
  const node=by(id),n=clone(node);
  const title=n.type==='event'?'Cuándo se activa':describe(n).title;
  const parent=sheet(title,()=>{
   E.checkFields(n);
   mutate(()=>Object.assign(node,n));paint();
  });
  if(n.type==='call'){
   const fn=flow.functions.find(x=>x.id===n.key);
   el(parent,'b',fn.name);
   for(const s of fn.steps)el(parent,'p',describe(s).title+' · '+describe(s).detail,'flow-tip');
   button(parent,'Editar secuencia',()=>sequence(fn.id,f=>{
    mutate(()=>Object.assign(fn,f));paint();
   }),'flat');
  }else params(parent,n);
  const links=el(parent,'details','');
  el(links,'summary','Conexiones');
  for(const p of ports(n)){
   const targets=flow.nodes.filter(t=>t.type!=='event'&&!M.reachable(flow,t).has(id));
   combo(links,portName(n,p),[{id:'',label:'Terminar aquí'},...targets.map(t=>({id:t.id,label:t.id.slice(1)+' · '+describe(t).title+' · '+describe(t).detail}))],n[p]||'',v=>{
    n[p]=v||null;
   });
  }
  const options=el(parent,'div','','flow-buttons');
  for(const p of ports(n))button(options,(node[p]?'Insertar':'Añadir')+' · '+portName(n,p),()=>{
   try{E.checkFields(n);mutate(()=>Object.assign(node,n));paint();add(id,p)}
   catch(e){overlay.querySelector('.flow-panel-error').textContent=e.message}
  },'flat');
  if(n.type!=='event')button(options,'Eliminar paso',()=>{
   mutate(()=>M.remove(flow,id));paint();
   say(M.reachable(flow).size!==flow.nodes.length?'Quedan pasos sueltos. Puedes conectarlos o deshacer el cambio.':'Paso eliminado. Puedes deshacer el cambio.');
  },'flat error');
 }
 function guide(){
  scroller=el(wrapper,'div','','flow-scroller');
  const {name}=nameForm(scroller);
  const seen=new Set(),trigger=root(flow);
  const section=(parent,n)=>{
   const block=el(parent,'div','','flow-section');
   block.dataset.step=n.id;block.style.setProperty('--flow-color',describe(n).color);
   return block;
  };
  function watchInput(input,update){
   let before;
   input.addEventListener('focus',()=>before=snapshot());
   input.addEventListener('change',()=>{if(before)record(before);update?.()});
  }
  function render(parent,n){
   if(seen.has(n.id)){
    button(parent,'Continuar en '+n.id.slice(1)+' · '+describe(n).title,()=>focus(n.id),'flat');return;
   }
   seen.add(n.id);
   const sectionEl=section(parent,n);
   const d=describe(n);
   if(n===trigger){
    const event=combo(sectionEl,'Cuando ocurra…',choices(M.events),n.event,v=>{
     mutate(()=>n.event=v);hint.textContent=tip(n);
    });
    const hint=el(sectionEl,'p',tip(n),'flow-tip');
    event.setAttribute('aria-label','Cuando ocurra…');
   }else if(n===by(trigger.next)&&['bar','message','xp'].includes(n.type)){
    combo(sectionEl,'Haz lo siguiente',MobileEvents.actions,n.type,type=>{
     mutate(()=>{
      const {x,y,id,next}=n;
      flow.nodes[flow.nodes.indexOf(n)]={id,x,y,next,...M.newStep(type)};
     });
     paint();
    });
    if(n.type==='xp')combo(sectionEl,'Puntos por activación',numeric(1,20),n.amount,v=>mutate(()=>n.amount=Number(v)));
    else watchInput(field(sectionEl,'Texto para el jugador',n.message,v=>n.message=v,130));
    button(sectionEl,'Más opciones',()=>edit(n.id),'flat');
   }else{
    el(sectionEl,'div',n.id.slice(1)+' · '+(conditions.includes(n.type)?'SI SE CUMPLE':n.type==='repeat'?'REPETICIÓN':'ACCIÓN'),'flow-caption');
    const b=button(sectionEl,'',()=>edit(n.id),'flow-choice');
    const description=el(b,'span','');el(description,'b',d.title);el(description,'small',d.detail);icon(b,'edit');
   }
   if(n.type==='event'||(by(trigger.next)===n&&ports(n).length===1)){
    if(n.next)button(sectionEl,n.type==='event'?'+ Insertar condición o acción':'+ Insertar paso',()=>add(n.id,'next'),'flat');
   }
   const split=ports(n).length===2;
   for(const p of ports(n)){
    const target=split?el(parent,'div','','flow-branch'):parent;
    if(split)el(target,'b',portName(n,p));
    if(n[p])render(target,by(n[p]));
    else button(target,split?'+ Añadir en '+portName(n,p):'+ Añadir paso',()=>add(n.id,p),'flow-add');
   }
  }
  render(scroller,trigger);
  if(seen.size!==flow.nodes.length){
   el(scroller,'h3','Pasos sin conectar','warning');
   for(const n of flow.nodes)if(!seen.has(n.id))render(scroller,n);
  }
  name.onkeydown=e=>{if(e.key==='Enter')name.blur()};
 }
 function dismiss(){
  if(!overlay)return false;
  const done=overlay.onDismiss||overlay.cancelEdit;
  hide();done?.();return true;
 }
 function help(){
  const parent=sheet('Cómo conectar pasos');
  for(const [title,detail] of [
   ['Empieza en Cuando','Toca el primer nodo y elige qué inicia la acción.'],
   ['Añade con +','Elige una acción, una condición o una espera. Cada salida admite un cable.'],
   ['Conecta con el dedo','Toca una salida y luego la entrada de otro nodo, o arrastra el cable. Toca una salida ocupada para desconectarla.'],
   ['Ordena el lienzo','Arrastra los nodos, mueve el fondo o usa dos dedos para cambiar el zoom. Ordenar coloca los pasos de arriba abajo.'],
   ['Reutiliza acciones','En Añadir un paso, toca Crear secuencia. Ponle nombre y úsala en varias ramas del mismo evento.'],
   ['Comprueba el resultado','Probar permite explorar las ramas. Revisa y guarda el evento, exporta el add-on y pruébalo en un mundo.']
  ]){el(parent,'b',title);el(parent,'p',detail)}
 }
 function paint(){
  const scroll=scroller?.scrollTop||0;
  canvas?.destroy();canvas=null;scroller=null;overlay=null;
  main.replaceChildren();say('');
  const wide=state.mode==='canvas';
  dialog.classList.add('flow-focus');
  dialog.classList.toggle('flow-wide',wide);
  wrapper=el(main,'section','','flow-wrap');
  const bar=el(wrapper,'div','','flow-bar');
  iconButton(bar,'Volver','back',exit);
  const title=button(bar,'',settings,'flat flow-name');
  el(title,'span',wide?o.name||'Nombre del evento':'Editar evento');
  title.setAttribute('aria-label','Editar nombre del evento');icon(title,'edit');
  undoBtn=iconButton(bar,'Deshacer','undo',()=>travel(state.past,state.future));
  redoBtn=iconButton(bar,'Rehacer','redo',()=>travel(state.future,state.past));
  iconButton(bar,'Ayuda','help',help);
  history();
  const tabs=el(wrapper,'div','','flow-tabs');
  for(const [key,label,ico] of [['guide','Guiado','list'],['canvas','Nodos','nodes']]){
   const b=iconButton(tabs,label,ico,()=>{if(key!==state.mode){state.mode=key;paint()}},true);
   b.setAttribute('aria-pressed',String(key===state.mode));
  }
  if(wide){
   const host=el(wrapper,'div','','flow-board-host');
   canvas=MobileFlowCanvas.mount({parent:host,flow,describe,ports,edit,connect,add,
    move:(id,x,y)=>mutate(()=>Object.assign(by(id),{x:Math.round(x),y:Math.round(y)})),
    view:state.view,notify:say});
  }else guide();
  const dock=el(wrapper,'div','','flow-dock');
  iconButton(dock,'Probar','play',test,true);
  if(wide)iconButton(dock,'Ordenar','organize',()=>{mutate(()=>M.arrange(flow));resetView();paint();canvas.fit()},true);
  else el(dock,'small',flow.nodes.length+(flow.nodes.length===1?' nodo':' nodos'),'flow-status');
  button(dock,'Revisar cambios',async()=>{
   if(!check())return;
   o.name=o.name.trim();
   if(!o.slug&&!state.manual)o.slug=autoId(o.name);
   if(!o.name||!CreationFiles.valid(o.slug)||!CreationFiles.valid(o.namespace)){
    state.mode='guide';paint();
    const label=scroller.querySelector('input');
    scroller.querySelector('details').open=!!o.name;
    label.focus();say(o.name?'Revisa el prefijo y el identificador.':'Escribe un nombre para este evento.');return;
   }
   await review();
  },'primary');
  if(scroller)scroller.scrollTop=scroll;
 }
 main.classList.add('flow-main');
 paint();
 return {
  back(){if(dismiss()||canvas?.cancel())return;exit()},
  destroy(){if(shut)return;shut=true;canvas?.destroy();dialog.classList.remove('flow-wide','flow-focus');main.classList.remove('flow-main')}
 };
}
globalThis.MobileFlowUI={open,templates,assets,materialNames};
})();
