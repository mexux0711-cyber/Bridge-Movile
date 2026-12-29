// Bridge Mobile · IMe · GPL-3.0. One draft shared by the guided view and the canvas.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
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
 packSettingChange:tr('API beta. Se activa una vez por jugador conectado cuando cambia la configuración elegida.'),
 use:tr('Se activa al usar con éxito un objeto, como una bola de nieve. Para una gema decorativa, elige «Al pulsar Agacharse» y añade una condición de objeto.'),
 sneak:tr('Cada pulsación cuenta una vez. Para una habilidad, añade la condición «Objeto en la mano».'),
 interact:tr('Cuenta la primera interacción válida con el bloque, por ejemplo al abrir un cofre.'),
 spawn:tr('Solo al entrar al mundo, sin repetir al reaparecer.'),
 break:tr('Puedes elegir qué bloque romper con la condición «Tipo de bloque».'),
 hurt:tr('Se aplica al jugador que recibió el daño.'),
 hit:tr('Se aplica al jugador que golpeó.')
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
function templates({main,el,button,pr,drafts,resume,discard,open,create}){
 const item=pr&&assets(pr).find(a=>a.kind==='item');
 el(main,'strong',tr('Editor de nodos'));
 el(main,'p',tr('Elige un ejemplo, toca sus pasos y prueba qué pasaría en el juego.'));
 if(!pr||!CreationFiles.root(pr,'BP')||!CreationFiles.target(pr)){
  el(main,'p',tr('Necesitas un proyecto con comportamientos. Inicio rápido prepara los paquetes y los eventos.'),'hint');
  button(main,tr('Crear proyecto'),create,'block primary');return;
 }
 const saved=CreationFiles.records(pr).filter(r=>r.kind==='script');
 const group=el(main,'div','','flow-templates');
 const row=(ico,title,hint,fn,color)=>{
  const b=button(group,'',fn,'flow-template block');
  const left=el(b,'span','');icon(left,ico).style.color='var(--flow-'+color+')';
  const text=el(b,'span','');el(text,'b',title);el(text,'small',hint);
  icon(b,'next').style.color='var(--muted)';return b;
 };
 row('add',tr('Nuevo evento'),tr('Elige cuándo empezar y añade el primer paso.'),()=>open('empty'),'action');
 const book=FlowDrafts.book(pr);
 if(book.unread)el(group,'p',tr('No se pudieron leer todos los borradores en este dispositivo. Los archivos del proyecto siguen intactos.'),'warning');
 const groups=[];
 const search=el(group,'input','','flow-search');
 search.type='search';search.placeholder=tr('Buscar eventos y plantillas');
 search.setAttribute('aria-label',search.placeholder);
 search.hidden=saved.length+drafts.length<3;
 function category(title){
  const header=el(group,'h3',title);
  groups.push({header,rows:[]});
 }
 function entry(node){
  groups.at(-1).rows.push({node,label:normalized(node.textContent)});
 }
 if(drafts.length){
  category(tr('Borradores'));
  for(const d of drafts){
   const name=d.o.name||tr('Evento sin nombre');
   const line=el(group,'div','','flow-draft');
   const meta=d.local?(d.origin==='null'?tr('Nuevo'):tr('En edición')):tr('Solo esta sesión');
   const edit=row('edit',name,meta+' · '+M.summary(d.o),()=>resume(d),'control');
   line.append(edit);
   const remove=button(line,'',()=>{
    if(line.querySelector('.flow-confirm'))return;
    const box=el(line,'div','','flow-confirm');box.setAttribute('role','group');
    el(box,'span',tr('¿Descartar «')+name+tr('»? Solo se perderán los cambios del borrador.'));
    const keep=button(box,tr('Conservar'),()=>{box.remove();remove.focus()},'flat');
    button(box,tr('Descartar'),()=>discard(d),'flat error');
    keep.focus();
   },'flat flow-remove');
   remove.setAttribute('aria-label',tr('Descartar borrador de ')+name);icon(remove,'close');
   entry(line);
  }
 }
 const complete=saved.filter(r=>!book.find(r.options));
 if(complete.length){
  category(tr('Mis eventos'));
  complete.forEach(r=>entry(row('nodes',r.options.name,M.summary(r.options),()=>open(null,null,r.options),'event')));
 }
 category(tr('Plantillas'));
 const gem=item?.name||tr('un fragmento de amatista');
 for(const [key,ico,label,hint,color,material] of [
  ['gem','action',tr('Visión nocturna'),tr('Pulsa Agacharse con ')+gem+tr(' en la mano.'),'event',item],
  ['power','time',tr('Habilidad con recarga'),tr('Actívala cada 30 segundos o muestra un aviso.'),'control',item],
  ['rescue','test',tr('Rescate'),tr('Al recibir daño, comprueba la vida y elige entre dos acciones.'),'test'],
  ['gift','nodes',tr('Premio al minar'),tr('Recibe experiencia por romper piedra.'),'action'],
  ['sparks','time',tr('Corazones'),tr('Repite un efecto tres veces con pausas.'),'control'],
  ['welcome','list',tr('Bienvenida'),tr('Saluda al jugador y reproduce un sonido.'),'action']
 ])entry(row(ico,label,hint,()=>open(key,material),color));
 const empty=el(group,'p',tr('Sin coincidencias. Busca por nombre o por la acción que quieras crear.'));
 empty.hidden=true;
 search.oninput=()=>{
  const q=normalized(search.value);
  for(const {header,rows} of groups){
   for(const {node,label} of rows)node.hidden=!label.includes(q);
   header.hidden=rows.every(r=>r.node.hidden);
  }
  empty.hidden=groups.some(g=>!g.header.hidden);
 };
 CreationFiles.settings(pr).then(settings=>{
  const toggle=settings.find(s=>s.type==='toggle');
  if(!toggle||!group.isConnected)return;
  const action=row('test',tr('Habilidad con interruptor'),tr('Al usar un objeto, activa una habilidad si está permitido.'),
   ()=>open('ability',{setting:toggle.name}),'test');
  entry(action);group.insertBefore(action,empty);search.oninput();
 }).catch(()=>{});

}
// Summarize the actual links, including shared destinations, without expanding loops.
function outline({main,el,o,pr}){
 const f=o.flow,names=materialNames(assets(pr)),seen=new Set();
 const details=el(main,'details','','flow-outline');
 details.open=f.nodes.length<=6;
 el(details,'summary',tr('Cómo funciona el evento'));
 function walk(n,route='',depth=0){
  const line=el(details,'div','','flow-path');
  const {color,title,detail}=M.describe(f,n,names);
  line.style.setProperty('--flow-color',color);
  line.style.marginLeft=Math.min(3,depth)*12+'px';
  if(route)el(line,'b',route);
  if(seen.has(n.id)){el(line,'span',tr('Continúa en el paso ')+n.id.slice(1));return}
  seen.add(n.id);
  el(line,'span',n.id.slice(1)+' · '+title);
  el(line,'small',detail);
  const split=ports(n).length>1;
  for(const p of ports(n)){
   if(n[p])walk(get(f,n[p]),split?portName(n,p):'',depth+Number(split));
   else if(conditions.includes(n.type))el(line,'small',portName(n,p)+tr(' · Termina aquí'));
  }
 }
 walk(root(f));
}
function open({main,dialog,pr,o,old,el,button,field,combo,status,catalog,autoId,review,duplicate,exit,mode,checkpoint,manual}){
 if(!o.flow)o.flow=M.legacy(o);
 if(!cache.has(o))cache.set(o,{past:[],future:[],view:{},manual:manual??(!!old||!!o.slug&&o.slug!==autoId(o.name)),mode:'guide'});
 const state=cache.get(o);
 if(mode)state.mode=mode;
 const flow=o.flow, materials=assets(pr), names=materialNames(materials);
 let controls=[];
 const ready=CreationFiles.settings(pr).then(list=>{
  controls=list;
  for(const s of list){
   names.set('setting:'+s.name,s.text||s.name);
   if(Array.isArray(s.options))for(const item of s.options)if(item?.name)
    names.set('option:'+s.name+':'+item.name,item.text||item.name);
  }
 },()=>{});
 const describe=n=>M.describe(flow,n,names);
 const by=id=>get(flow,id);
 const say=text=>status(text||'');
 let indicator,reviewButton;
 function persist(){
  const result=checkpoint(state.mode,state.manual);
  if(!indicator)return;
  indicator.textContent={clean:tr('En el proyecto'),saved:tr('Borrador local'),error:tr('Sin guardar')}[result];
  indicator.classList.toggle('warning',result==='error');
  if(result==='error')say(tr('No hay espacio para guardar el borrador local. Guarda el evento en tu proyecto antes de cerrar la app.'));
 }
 let canvas=null,undoBtn,redoBtn,overlay=null,wrapper,scroller,shut=false;
 const history=()=>{
  undoBtn.disabled=!state.past.length;redoBtn.disabled=!state.future.length;
 };
 const snapshot=()=>JSON.stringify({flow,name:o.name,slug:o.slug,namespace:o.namespace,manual:state.manual});
 function record(before){
  if(before===snapshot())return false;
  state.past.push(before);
  if(state.past.length>50)state.past.shift();
  state.future.length=0;history();persist();return true;
 }
 function mutate(fn){
  const before=snapshot();
  try{fn();return record(before)}
  catch(e){restore(before);throw e}
 }
 function restore(json){
  for(const k of Object.keys(flow))delete flow[k];
  const data=JSON.parse(json);
  Object.assign(flow,data.flow);
  o.name=data.name;o.slug=data.slug;o.namespace=data.namespace;state.manual=data.manual;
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
 function guard(value,initial=JSON.stringify(value)){
  overlay.changed=()=>JSON.stringify(value)!==initial;
 }
 function sheet(title,apply){
  hide();say('');
  overlay=el(main,'section','','flow-overlay');wrapper.inert=true;
  const box=el(overlay,'div','','flow-panel');box.setAttribute('role','dialog');box.setAttribute('aria-label',title);box.setAttribute('aria-modal','true');
  const top=el(box,'header',''),parent=el(box,'div','','flow-panel-content');
  const error=el(box,'div','','flow-panel-error');error.setAttribute('role','alert');
  el(top,'b',title);
  if(apply)button(top,tr('Listo'),async()=>{try{await apply()}catch(e){error.textContent=e.message}},'primary');
  iconButton(top,tr('Cerrar panel'),'close',dismiss);
  box.tabIndex=-1;box.focus({preventScroll:true});
  return parent;
 }
 function resetView(){state.view={}}
 function focus(id){
  if(canvas)canvas.focus(id);
  else{
   scroller?.querySelector('.flow-located')?.classList.remove('flow-located');
   const active=scroller?.querySelector('[data-step="'+id+'"]');
   active?.classList.add('flow-located');active?.scrollIntoView({block:'center'});
  }
 }
 function check(){
  try{E.validate(flow);E.validateSettings(flow,controls);return true}
  catch(e){
   hide();
   const node=by(e.nodeId);
   if(node)focus(node.id);
   say(e.message);
   const footer=dialog.querySelector('footer');
   if(!node||!footer)return false;
   const fix=(label,fn)=>button(footer,label,()=>{say('');fn()},'flat');
   if(!M.reachable(flow).has(node.id))fix(tr('Conectar paso'),()=>reattach(node));
   else if(node.type==='event'&&!node.next)fix(tr('Añadir primer paso'),()=>add(node.id,'next'));
   else if(node.type==='repeat'&&!node.body)fix(tr('Añadir acción'),()=>add(node.id,'body'));
   else if(conditions.includes(node.type)&&!node.next&&!node.otherwise){
    fix(tr('Añadir en Sí'),()=>add(node.id,'next'));
    fix(tr('Añadir en No'),()=>add(node.id,'otherwise'));
   }else fix(tr('Editar paso'),()=>edit(node.id));
   return false;
  }
 }
 function reattach(node){
  const parent=sheet(tr('Conectar paso'));
  const seen=M.reachable(flow);
  const head=flow.nodes.find(t=>!seen.has(t.id)&&M.reachable(flow,t).has(node.id)&&!flow.nodes.some(x=>ports(x).some(p=>x[p]===t.id)))||node;
  el(parent,'p',tr('¿Después de qué paso debe ir «')+describe(head).title+tr('»? Elige una salida libre.'));
  for(const src of flow.nodes){
   if(!seen.has(src.id))continue;
   for(const port of ports(src))if(!src[port]&&M.canLink(flow,src.id,port,head.id)){
    const d=describe(src);
    option(parent,'nodes',src.id.slice(1)+' · '+d.title+' · '+portName(src,port),d.detail,()=>{
     if(connect(src.id,port,head.id)){paint();focus(head.id)}
    },d.color);
   }
  }
  if(parent.children.length===1)el(parent,'p',tr('No hay una salida compatible. Revisa los pasos de la repetición.'));
  button(parent,tr('Editar paso suelto'),()=>edit(head.id),'flat');
 }
 async function test(){
  if(E.settingNodes(flow).length)await ready;
  if(shut)return;
  if(!check())return;
  const parent=sheet(tr('Probar evento'));
  MobileFlowPreview.render({parent,flow,el,button,describe,close:hide,pr,settings:controls});
 }
 function option(parent,ico,title,subtitle,fn,color='var(--active)'){
  const b=button(parent,'',fn,'flow-option');
  b.style.setProperty('--flow-color',color);icon(b,ico);
  const text=el(b,'span','');el(text,'b',title);if(subtitle)el(text,'small',subtitle);
  return b;
 }
 // Consecutive typing is one undoable change, including keyboard edits before focus leaves.
 function typing(input,write){
  const change=input.oninput;
  let fresh=true;
  input.onfocus=()=>fresh=true;
  input.oninput=()=>{
   const before=snapshot();
   (write||change)();
   if(fresh){if(record(before))fresh=false}
   else persist();
  };
  input.onblur=()=>fresh=true;
 }
 function nameForm(parent,data=o){
  const name=field(parent,tr('Nombre del evento'),data.name,v=>{
   data.name=v;if(!(data===o?state.manual:data.manual)){data.slug=autoId(v);id.value=data.slug}
  });
  name.placeholder=tr('Ej. Poder de la gema');
  const details=el(parent,'details','');el(details,'summary',old?tr('Identificador fijo'):tr('Editar identificador (opcional)'));
  const ns=field(details,tr('Prefijo'),data.namespace,v=>data.namespace=v,48);
  const id=field(details,tr('Identificador'),data.slug,v=>{if(data===o)state.manual=true;else data.manual=true;data.slug=v},48);
  ns.disabled=id.disabled=!!old;ns.autocapitalize=id.autocapitalize='none';
  if(data===o)for(const input of [name,ns,id])typing(input);
  if(old&&data===o)button(details,tr('Duplicar con otro nombre'),()=>duplicate(o.name),'flat');
  return {name,details};
 }
 function settings(){
  const data={name:o.name,slug:o.slug,namespace:o.namespace,manual:state.manual};
  const parent=sheet(tr('Datos del evento'),()=>{
   data.name=data.name.trim();
   if(!data.name)throw Error(tr('Escribe un nombre.'));
   mutate(()=>{o.name=data.name;o.slug=data.slug;o.namespace=data.namespace;state.manual=data.manual});paint();
  });
  const {name}=nameForm(parent,data);
  guard(data);
  if(old)button(parent,tr('Duplicar con otro nombre'),()=>duplicate(data.name),'flat');
  name.focus();
 }
 function pickMaterial(parent,n,notify){
  const block=n.type==='block', label=block?tr('Bloque'):tr('Objeto');
  const selection=el(parent,'div','');
  const manual=el(parent,'details','');
  el(manual,'summary',tr('Escribir un ID manualmente'));
  const id=field(manual,tr('ID de ')+label.toLowerCase(),n.value,v=>{n.value=v;notify();render()},257);
  id.autocapitalize='none';id.spellcheck=false;
  const search=el(parent,'input','','flow-input');
  search.type='search';search.placeholder=tr('Buscar por nombre o ID');search.setAttribute('aria-label',tr('Buscar ')+label.toLowerCase());
  const results=el(parent,'div','');
  const local=materials.filter(m=>!block||m.kind==='block');
  const common=block?['stone','dirt','grass_block','cobblestone','diamond_ore','oak_log','chest','glass','obsidian','gold_block']:['amethyst_shard','diamond','emerald','gold_ingot','apple','stick','iron_ingot','snowball','bread','torch'];
  const dictionary={dirt:tr('Tierra'),grass_block:tr('Bloque de césped'),diamond_ore:tr('Mineral de diamante'),gold_block:tr('Bloque de oro'),snowball:tr('Bola de nieve')};
  for(const [k,v] of Object.entries(dictionary))names.set('minecraft:'+k,v);
  const ids=new Set(common.map(k=>'minecraft:'+k));
  let limit=9,inventory;
  function render(){
   selection.replaceChildren();
   const active=el(selection,'div','','flow-line');
   active.setAttribute('role','status');
   const art=local.find(a=>a.id===n.value)?.options;
   if(art?.art)MobileArt.preview(el(active,'i','','flow-asset-preview'),art);
   el(active,'b',names.get(n.value)||n.value||tr('Sin elegir'));
   if(n.value.startsWith('minecraft:')&&inventory&&!inventory.includes(n.value))
    el(selection,'p',tr('No se encontró este ID en el catálogo. Comprueba la escritura y la versión.'),'warning');
   results.replaceChildren();
   const q=normalized(search.value);
   let total=0;
   for(const [title,choices] of [[tr('Mis creaciones'),local.map(a=>a.id)],[tr('Minecraft'),ids]]){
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
   if(!total)el(results,'p',tr('Sin coincidencias. Prueba el nombre en inglés o elige Escribir un ID manualmente.'));
   if(total>limit)button(results,tr('Ver más'),()=>{limit+=20;render()},'flat');
  }
  search.oninput=()=>{limit=9;render()};render();
  catalog().then(c=>{
   if(!parent.isConnected)return;
   inventory=c.groups[block?'blocks':'items'];
   for(const s of inventory)ids.add(s);
   render();
  }).catch(()=>{});
 }
 function eventChoices(n){
  const options=choices(M.events);
  if(!flow.nodes.some(x=>x.type==='block'))return options;
  return options.filter(x=>['break','interact',n.event].includes(x.id));
 }
 function triggerHint(n){
  return flow.nodes.some(x=>x.type==='block')?tr('Para elegir otros inicios, primero quita la condición «Tipo de bloque».'):tip(n);
 }
 function chooseSetting(parent,n){
  const box=el(parent,'div','','flow-setting');
  ready.then(()=>{
   if(!box.isConnected)return;
   const list=controls.filter(s=>(n.type!=='readSetting'||['slider','toggle'].includes(s.type))&&
    !PackRules.validate([s],{pack:'BP',format:3}).some(x=>x.level==='error'));
   if(!list.length){
    el(box,'p',n.type==='readSetting'?tr('Elige un interruptor o un valor numérico.'):tr('Elige una configuración del paquete de comportamiento.'),'warning');
    el(box,'p',tr('Abre Configuración del addon y añade un ajuste al paquete de comportamiento con manifiesto v3.'),'flow-tip');
    return;
   }
   function select(s){
    n.setting=s.name;n.kind=s.type;
    if(n.type==='setting'){
     n.value=s.type==='toggle'?'on':s.type==='dropdown'?s.default:s.type==='multiselect'?(s.defaults?.[0]??s.options?.[0]?.name):'';
     n.amount=s.type==='slider'?s.default:0;n.op='gte';
    }
   }
   if(!n.setting)select(list[0]);
   const options=list.map(s=>({id:s.name,label:(s.text||s.name)+(s.text?' · '+s.name:'')}));
   if(!list.some(s=>s.name===n.setting&&s.type===n.kind))
    options.unshift({id:'',label:tr('Elige una configuración del paquete de comportamiento.')});
   const pick=combo(box,tr('Configuración del addon'),options,options[0].id?n.setting:'',id=>{
    const selected=list.find(s=>s.name===id);
    if(selected)select(selected);
    draw();
   });
   if(!options[0].id)pick.options[0].disabled=true;
   const details=el(box,'div','');
   function draw(){
    details.replaceChildren();
    const s=list.find(s=>s.name===n.setting&&s.type===n.kind);
    const problem=E.settingError(n,controls);
    const warning=el(details,'p',problem,'warning');
    warning.hidden=!problem;
    const validate=()=>{
     warning.textContent=E.settingError(n,controls);warning.hidden=!warning.textContent;
    };
    if(!s)return;
    if(n.type==='event'){
     el(details,'p',tr('Para detectar cambios necesitas las API beta y @minecraft/server ')+PackRules.script.change.join(' / ')+'.','flow-tip');
    }else if(n.type==='readSetting'){
     field(details,tr('Nombre de la variable'),n.key,v=>n.key=v.trim(),32).autocapitalize='none';
     el(details,'p',tr('Guarda el valor al inicio del evento. Un interruptor vale 1 o 0.'),'flow-tip');
    }else if(s.type==='toggle'){
     combo(details,tr('¿Está activado?'),[{id:'on',label:tr('Sí')},{id:'off',label:tr('No')}],n.value,v=>n.value=v);
    }else if(s.type==='slider'){
     combo(details,tr('Operación'),choices({gte:tr('Mayor o igual a'),lte:tr('Menor o igual a'),eq:tr('Igual a')}),n.op,v=>n.op=v);
     const number=field(details,tr('Valor')+' · '+s.min+' – '+s.max,n.amount,v=>{n.amount=v===''?NaN:Number(v);validate()},24);
     number.type='number';number.min=s.min;number.max=s.max;number.step='any';number.inputMode='decimal';
    }else{
     const choices=Array.isArray(s.options)?s.options.filter(o=>o?.name).map(o=>({id:o.name,label:o.text||o.name})):[];
     combo(details,s.type==='multiselect'?tr('Incluye la opción'):tr('Opción seleccionada'),choices,n.value,v=>{n.value=v;validate()});
    }
   }
   draw();
  });
 }
 function checkStep(n){
  E.checkFields(n);
  const problem=E.settingError(n,controls);
  if(problem)throw Error(problem);
 }
 function params(parent,n){
  const text=s=>el(parent,'p',s,'flow-tip');
  const select=(name,k,map)=>combo(parent,name,choices(map),n[k],v=>n[k]=v);
  function num(label,k,min,max){
   if(max-min<=20)return combo(parent,label,numeric(min,max),n[k],v=>n[k]=Number(v));
   const input=field(parent,label+' ('+min+tr(' a ')+max+')',n[k],v=>n[k]=v===''?NaN:Number(v),10);
   input.type='number';input.min=min;input.max=max;input.step=1;
  }
  const tag=n.type==='tag'||n.type==='addTag'||n.type==='removeTag';
  if(tag){
   field(parent,tr('Etiqueta'),n.value,v=>n.value=v.trim(),64);
   text(tr('Usa el mismo nombre al añadir, comprobar o quitar la etiqueta de un jugador.'));
  }else switch(n.type){
  case 'event':{
   const sel=combo(parent,tr('Cuando ocurra…'),eventChoices(n),n.event,v=>n.event=v),hint=text(triggerHint(n));
   const target=el(parent,'div','');
   function redraw(){
    hint.textContent=triggerHint(n);target.replaceChildren();
    if(n.event==='packSettingChange')chooseSetting(target,n);
    else{delete n.setting;delete n.kind}
   }
   sel.addEventListener('change',redraw);redraw();break;
  }
  case 'setting':case 'readSetting':chooseSetting(parent,n);break;
  case 'message':case 'bar':field(parent,tr('Texto para el jugador'),n.message,v=>n.message=v,130);break;
  case 'xp':num(tr('Puntos por activación'),'amount',1,20);break;
  case 'health':num(tr('Vida igual o inferior a'),'amount',1,1000);text(tr('Dos puntos equivalen a un corazón.'));break;
  case 'repeat':num(tr('Repeticiones'),'amount',2,10);text(tr('Añade acciones en Repetir. La rama Luego se ejecuta al terminar todas las vueltas.'));break;
  case 'cooldown':num(tr('Segundos de recarga'),'seconds',1,3600);text(tr('La primera vez sigue Sí. Mientras se recarga, ese jugador seguirá No.'));break;
  case 'wait':num(tr('Esperar en segundos'),'seconds',1,60);break;
  case 'effect':select(tr('Efecto'),'value',M.effects);num(tr('Duración en segundos'),'seconds',1,600);num(tr('Nivel'),'level',1,5);break;
  case 'sound':select(tr('Sonido'),'value',M.sounds);break;
  case 'particle':select(tr('Partícula'),'value',M.particles);break;
  case 'compare':case 'change':{
   field(parent,tr('Nombre de la variable'),n.key,v=>n.key=v.trim(),32).autocapitalize='none';
   select(tr('Operación'),'op',n.type==='compare'?{gte:tr('Mayor o igual a'),lte:tr('Menor o igual a'),eq:tr('Igual a')}:{set:tr('Fijar en'),add:tr('Sumar'),sub:tr('Restar'),mul:tr('Multiplicar por')});
   num(tr('Valor'),'amount',-1000000,1000000);
   text(tr('Cada jugador empieza en 0. Usa el mismo prefijo y nombre en otros eventos para compartir el valor.'));break;
  }
  case 'item':case 'block':case 'give':
   if(n.type==='give')num(tr('Cantidad'),'amount',1,64);
   if(n.type==='item')text(tr('Elige el objeto que el jugador debe llevar en la mano principal.'));
   pickMaterial(parent,n,()=>{});break;
  case 'night':text(tr('Si es de noche, la ejecución sigue la rama Sí. De día, sigue No.'));break;
  case 'crouch':text(tr('Comprueba si el jugador está agachado en ese momento.'));break;
  }
 }

 function compatible(type){
  return type!=='block'||['interact','break'].includes(root(flow).event);
 }
 const synonyms={xp:tr('xp niveles recompensa'),bar:tr('mensaje hud aviso'),item:tr('sostener llevar equipar objeto'),give:tr('dar obtener recompensa'),health:tr('salud corazones daño'),effect:Object.values(M.effects).join(' ')+tr(' poción'),sound:tr('audio música'),change:tr('sumar restar contador multiplicar puntos'),compare:tr('contador valor igual menor mayor'),wait:tr('pausa retraso segundos temporizador'),cooldown:tr('enfriamiento cooldown reutilización temporizador'),repeat:tr('bucle varias veces'),particle:tr('partículas corazones llama'),block:tr('romper minar bloque'),crouch:tr('agacharse'),night:tr('día hora')};
 function choose(title,groups,onPick){
  const parent=sheet(title);
  const search=el(parent,'input','','flow-input');search.type='search';
  search.placeholder=tr('Buscar un paso');search.setAttribute('aria-label',search.placeholder);
  const filters=el(parent,'div','','flow-filters');
  const list=el(parent,'div','');
  let category='';
  if(groups.length>1)for(const key of ['',tr('Acciones'),tr('Condiciones'),tr('Tiempo y repetición')]){
   const tab=button(filters,key===tr('Tiempo y repetición')?tr('Tiempo'):key||tr('Todo'),()=>{category=key;search.value='';render()},'flat');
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
     const terms=normalized(heading+' '+title+' '+desc.detail+' '+(synonyms[n.type]||''));
     if(!compatible(n.type)||!query.split(/ +/).every(q=>terms.includes(q)))continue;
     if(query&&n.type==='effect'){
      const effect=Object.entries(M.effects).find(([key,name])=>normalized(name).includes(query));
      if(effect){n.value=effect[0];desc.detail=describe(n).detail}
     }
     if(!label)label=el(list,'b',heading,'flow-group');
     option(list,conditions.includes(n.type)?'test':n.type==='call'?'nodes':['wait','repeat'].includes(n.type)?'time':'action',
      title,n.type==='call'?tr('Usar secuencia'):desc.detail,()=>onPick(n),desc.color);
    }
   }
   if(!list.childElementCount)el(list,'p',tr('Sin resultados. Prueba otra palabra.'));
  }
  search.oninput=()=>{category='';render()};render();return parent;
 }
 function sequence(key,done){
  const original=flow.functions?.find(f=>f.id===key);
  const fn=original?clone(original):{id:M.nextId(flow.functions||[]),name:tr('Mi secuencia'),steps:[]};
  const originalState=JSON.stringify(fn);
  function draw(){
   const parent=sheet(tr('Secuencia reutilizable'),()=>{
    fn.name=fn.name.trim();
    if(!fn.name||!fn.steps.length)throw Error(tr('Pon un nombre y añade una acción.'));
    if(flow.functions?.some(f=>f.id!==fn.id&&f.name===fn.name))throw Error(tr('Ya hay una secuencia con ese nombre.'));
    done(fn);
   });
   guard(fn,originalState);
   field(parent,tr('Nombre de la secuencia'),fn.name,v=>fn.name=v);
   const count=flow.nodes.filter(n=>n.type==='call'&&n.key===key).length;
   el(parent,'p',original?tr('Este cambio se aplica a todos sus usos en este evento (')+count+').':tr('Combina hasta 8 acciones. Podrás usarlas juntas en distintas ramas de este evento.'));
   const editStep=(s,i)=>{
    const step=clone(s);
    const view=sheet(M.titles[step.type],()=>{E.checkFields(step);fn.steps[i]=step;draw()});
    params(view,step);
    guard(step);button(view,tr('Volver a la secuencia'),dismiss,'flat');
    overlay.onDismiss=draw;
   };
   fn.steps.forEach((s,i)=>{
    const row=el(parent,'div','','flow-shared-step');
    const d=describe(s);
    const b=button(row,d.title,()=>editStep(s,i),'');
    el(b,'small',d.detail);
    if(i)iconButton(row,tr('Subir acción ')+(i+1),'up',()=>{fn.steps.splice(i-1,0,...fn.steps.splice(i,1));draw()});
    iconButton(row,tr('Quitar acción ')+(i+1),'close',()=>{fn.steps.splice(i,1);draw()});
   });
   if(fn.steps.length<8)button(parent,tr('+ Añadir acción'),()=>{
    choose(tr('Añadir acción'),[[tr('Acciones'),actions]],n=>editStep(n,fn.steps.length));
    overlay.onDismiss=draw;
   },'flow-add');
  }
  draw();
 }
 function add(id,p){
  const n=by(id), occupied=n[p];
  if(flow.nodes.length>=40){say(tr('Ya hay 40 nodos. Reúne acciones en una secuencia o elimina un paso para añadir otro.'));return}
  const inside=M.inLoop(flow,id,p);
  const groups=[[tr('Acciones'),[...actions,'readSetting']],[tr('Condiciones'),conditions],[tr('Tiempo y repetición'),inside?['wait']:['wait','repeat']]];
  const funcs=(flow.functions||[]).map(f=>({type:'call',key:f.id}));
  if(funcs.length)groups.unshift([tr('Mis secuencias'),funcs]);
  function place(payload,fn){
   checkStep(payload);
   let created;
   mutate(()=>{
    if(fn)(flow.functions??=[]).push(fn);
    created=M.insert(flow,id,p,payload);
    if(state.mode==='guide'||occupied){M.arrange(flow);resetView()}
   });
   paint();focus(created.id);
  }
  const parent=choose(occupied?tr('Insertar un paso'):tr('Añadir un paso'),groups,n=>{
   if(n.type==='call')place(n);
   else{
    const view=sheet(M.titles[n.type],()=>place(n));
    params(view,n);
    guard(n);button(view,tr('Elegir otro paso'),dismiss,'flat');
    overlay.onDismiss=()=>add(id,p);
   }
  });
  if(funcs.length<8){
   const create=button(parent,tr('+ Crear secuencia'),()=>sequence(null,f=>place({type:'call',key:f.id},f)),'flat');
   parent.insertBefore(create,parent.children[2]);
  }
  if(inside)el(parent,'p',tr('Dentro de Repetir puedes añadir pausas. Para iniciar otra repetición, usa la salida Luego.'),'flow-tip');
  if(funcs.length===8)el(parent,'p',tr('Hay 8 secuencias en este evento. Para crear otra, elimina alguna que ya no uses.'));
  const unused=(flow.functions||[]).filter(f=>!flow.nodes.some(x=>x.type==='call'&&x.key===f.id));
  if(unused.length){
   const details=el(parent,'details','');
   el(details,'summary',tr('Secuencias sin usar (')+unused.length+')');
   for(const f of unused)button(details,tr('Eliminar «')+f.name+'»',()=>{
    mutate(()=>flow.functions.splice(flow.functions.indexOf(f),1));paint();say(tr('Secuencia eliminada. Puedes deshacer el cambio.'));
   },'flat error');
   parent.insertBefore(details,parent.querySelector('.flow-filters').nextSibling);
  }
  const orphans=flow.nodes.filter(x=>x.type!=='event'&&!M.reachable(flow).has(x.id)&&M.canLink(flow,id,p,x.id));
  if(!occupied&&orphans.length){
   const reconnect=el(parent,'div','');
   el(reconnect,'b',tr('Pasos sin conectar'),'flow-group');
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
   say(detached?tr('Hay pasos sin conectar. Une sus entradas o elimínalos antes de guardar.'):'');
   return true;
  }catch(e){say(e.message);return false}
 }
 function edit(id,eventChoice){
  const node=by(id),n=clone(node);
  if(eventChoice)n.event=eventChoice;
  const title=n.type==='event'?tr('Cuándo se activa'):describe(n).title;
  const parent=sheet(title,()=>{
   checkStep(n);
   mutate(()=>{M.update(flow,id,n)});paint();
  });
  guard(n);
  if(n.type==='call'){
   const fn=flow.functions.find(x=>x.id===n.key);
   el(parent,'b',fn.name);
   for(const s of fn.steps)el(parent,'p',describe(s).title+' · '+describe(s).detail,'flow-tip');
   button(parent,tr('Editar secuencia'),()=>sequence(fn.id,f=>{
    mutate(()=>Object.assign(fn,f));paint();
   }),'flat');
  }else params(parent,n);
  const links=el(parent,'details','');
  el(links,'summary',tr('Conexiones'));
  for(const p of ports(n)){
   const targets=flow.nodes.filter(t=>M.canLink(flow,id,p,t.id));
   combo(links,portName(n,p),[{id:'',label:tr('Terminar aquí')},...targets.map(t=>({id:t.id,label:t.id.slice(1)+' · '+describe(t).title+' · '+describe(t).detail}))],n[p]||'',v=>{
    n[p]=v||null;
   });
  }
  const options=el(parent,'div','','flow-buttons');
  for(const p of ports(n))button(options,(node[p]?tr('Insertar'):tr('Añadir'))+' · '+portName(n,p),()=>{
   try{checkStep(n);mutate(()=>M.update(flow,id,n));paint();add(id,p)}
   catch(e){overlay.querySelector('.flow-panel-error').textContent=e.message}
  },'flat');
  if(n.type!=='event'&&ports(n).length===1)button(options,tr('Duplicar paso'),()=>{
   try{
    checkStep(n);
    const {id:ignore,x,y,next,...payload}=n;
    let copy;
    mutate(()=>{M.update(flow,id,n);copy=M.insert(flow,id,'next',payload);M.arrange(flow);resetView()});
    paint();focus(copy.id);
   }catch(e){overlay.querySelector('.flow-panel-error').textContent=e.message}
  },'flat');
  if(n.type!=='event')button(options,tr('Eliminar paso'),()=>{
   mutate(()=>M.remove(flow,id));paint();
   say(M.reachable(flow).size!==flow.nodes.length?tr('Quedan pasos sueltos. Puedes conectarlos o deshacer el cambio.'):tr('Paso eliminado. Puedes deshacer el cambio.'));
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
  function render(parent,n){
   if(seen.has(n.id)){
    button(parent,tr('Continuar en ')+n.id.slice(1)+' · '+describe(n).title,()=>focus(n.id),'flat');return;
   }
   seen.add(n.id);
   const sectionEl=section(parent,n);
   const d=describe(n);
   if(n===trigger){
    const event=combo(sectionEl,tr('Cuando ocurra…'),eventChoices(n),n.event,v=>{
     if(v==='packSettingChange'){event.value=n.event;edit(n.id,v);return}
     mutate(()=>{n.event=v;delete n.setting;delete n.kind});
     hint.textContent=triggerHint(n);
     sectionEl.querySelector('.flow-trigger-setting')?.remove();
    });
    const hint=el(sectionEl,'p',triggerHint(n),'flow-tip');
    event.setAttribute('aria-label',tr('Cuando ocurra…'));
    if(n.event==='packSettingChange')button(sectionEl,n.setting,()=>edit(n.id),'flat flow-trigger-setting');
   }else if(n===by(trigger.next)&&['bar','message','xp'].includes(n.type)){
    combo(sectionEl,tr('Haz lo siguiente'),MobileEvents.actions,n.type,type=>{
     mutate(()=>{
      const {x,y,id,next}=n;
      const replacement={id,x,y,next,...M.newStep(type)};
      if(type!=='xp'&&n.type!=='xp')replacement.message=n.message;
      flow.nodes[flow.nodes.indexOf(n)]=replacement;
     });
     paint();
    });
    if(n.type==='xp')combo(sectionEl,tr('Puntos por activación'),numeric(1,20),n.amount,v=>mutate(()=>n.amount=Number(v)));
    else typing(field(sectionEl,tr('Texto para el jugador'),n.message,v=>n.message=v,130));
    button(sectionEl,tr('Más opciones'),()=>edit(n.id),'flat');
   }else{
    el(sectionEl,'div',n.id.slice(1)+' · '+(conditions.includes(n.type)?tr('SI SE CUMPLE'):n.type==='repeat'?tr('REPETICIÓN'):tr('ACCIÓN')),'flow-caption');
    const b=button(sectionEl,'',()=>edit(n.id),'flow-choice');
    const description=el(b,'span','');el(description,'b',d.title);el(description,'small',d.detail);icon(b,'edit');
   }
   if(n.type==='event'||(by(trigger.next)===n&&ports(n).length===1)){
    if(n.next)button(sectionEl,n.type==='event'?tr('+ Insertar condición o acción'):tr('+ Insertar paso'),()=>add(n.id,'next'),'flat');
   }
   const split=ports(n).length===2;
   for(const p of ports(n)){
    const target=split?el(parent,'div','','flow-branch'):parent;
    if(split)el(target,'b',portName(n,p));
    if(n[p])render(target,by(n[p]));
    else button(target,split?tr('+ Añadir en ')+portName(n,p):tr('+ Añadir paso'),()=>add(n.id,p),'flow-add');
   }
  }
  render(scroller,trigger);
  if(seen.size!==flow.nodes.length){
   el(scroller,'h3',tr('Pasos sin conectar'),'warning');
   for(const n of flow.nodes)if(!seen.has(n.id))render(scroller,n);
  }
  name.onkeydown=e=>{if(e.key==='Enter')name.blur()};
 }
 function dismiss(){
  if(!overlay)return false;
  const panel=overlay,done=panel.onDismiss;
  if(panel.abortPrompt){panel.abortPrompt();return true}
  if(!panel.changed?.()){hide();done?.();return true}
  const box=panel.firstElementChild,previous=main.getRootNode().activeElement;
  box.inert=true;
  const prompt=el(panel,'section','','flow-discard');
  prompt.setAttribute('role','alertdialog');prompt.setAttribute('aria-modal','true');
  prompt.setAttribute('aria-label',tr('Cambios sin confirmar'));
  el(prompt,'b',tr('¿Descartar los cambios de este panel?'));
  el(prompt,'p',tr('Para conservarlos, sigue editando y pulsa Listo.'));
  panel.abortPrompt=()=>{prompt.remove();box.inert=false;panel.abortPrompt=null;previous?.focus({preventScroll:true})};
  const keep=button(prompt,tr('Seguir editando'),panel.abortPrompt,'primary block');
  button(prompt,tr('Descartar cambios'),()=>{hide();done?.()},'flat block error');
  keep.focus();return true;
 }
 function help(){
  const parent=sheet(tr('Cómo conectar pasos'));
  for(const [title,detail] of [
   [tr('Empieza en Cuando'),tr('Toca el primer nodo y elige qué inicia la acción.')],
   [tr('Añade con +'),tr('Elige una acción, una condición o una espera. Cada salida admite un cable.')],
   [tr('Conecta con el dedo'),tr('Toca una salida y luego la entrada de otro nodo, o arrastra el cable. Toca una salida ocupada para desconectarla.')],
   [tr('Ordena el lienzo'),tr('Arrastra los nodos, mueve el fondo o usa dos dedos para cambiar el zoom. Ordenar coloca los pasos de arriba abajo.')],
   [tr('Busca un paso'),tr('Usa la lupa para encontrar un nodo o conectar una salida con un paso lejano.')],
   [tr('Retoma tu borrador'),tr('Los cambios del lienzo y de Guiado se guardan en este dispositivo. Confirma cada panel con Listo. Pulsa Revisar cambios y guarda el evento para incluirlo en copias y exportaciones.')],
   [tr('Reutiliza acciones'),tr('En Añadir un paso, toca Crear secuencia. Ponle nombre y úsala en varias ramas del mismo evento.')],
   [tr('Comprueba el resultado'),tr('Probar permite explorar las ramas. Revisa y guarda el evento, exporta el add-on y pruébalo en un mundo.')]
  ]){el(parent,'b',title);el(parent,'p',detail)}
 }
 function paint(){
  if(scroller)state.scroll=scroller.scrollTop;
  const scroll=state.scroll||0;
  canvas?.destroy();canvas=null;scroller=null;overlay=null;
  main.replaceChildren();say('');
  const wide=state.mode==='canvas';
  dialog.classList.add('flow-focus');
  dialog.classList.toggle('flow-wide',wide);
  wrapper=el(main,'section','','flow-wrap');
  const bar=el(wrapper,'div','','flow-bar');
  iconButton(bar,tr('Volver'),'back',exit);
  const title=button(bar,'',settings,'flat flow-name');
  const caption=el(title,'span','','flow-title');
  el(caption,'span',wide?o.name||tr('Nombre del evento'):tr('Editar evento'));
  indicator=el(caption,'small','');
  title.setAttribute('aria-label',tr('Editar nombre del evento'));icon(title,'edit');
  undoBtn=iconButton(bar,tr('Deshacer'),'undo',()=>travel(state.past,state.future));
  redoBtn=iconButton(bar,tr('Rehacer'),'redo',()=>travel(state.future,state.past));
  iconButton(bar,tr('Ayuda'),'help',help);
  history();
  const tabs=el(wrapper,'div','','flow-tabs');
  for(const [key,label,ico] of [['guide',tr('Guiado'),'list'],['canvas',tr('Nodos'),'nodes']]){
   const b=iconButton(tabs,label,ico,()=>{if(key!==state.mode){state.mode=key;paint()}},true);
   b.setAttribute('aria-pressed',String(key===state.mode));
  }
  if(wide){
   if(flow.nodes.length===1){
    const start=el(wrapper,'div','','flow-start');
    el(start,'span',tr('Toca Cuando para elegir el inicio. Después, añade una acción.'));
    button(start,tr('Añadir paso'),()=>add(root(flow).id,'next'),'flat');
   }
   const host=el(wrapper,'div','','flow-board-host');
   canvas=MobileFlowCanvas.mount({parent:host,flow,describe,ports,edit,connect,add,
    move:(id,x,y)=>mutate(()=>Object.assign(by(id),{x:Math.round(x),y:Math.round(y)})),
    view:state.view,notify:say});
  }else guide();
  const dock=el(wrapper,'div','','flow-dock');
  iconButton(dock,tr('Probar'),'play',test,true);
  if(wide)iconButton(dock,tr('Ordenar'),'organize',()=>{mutate(()=>M.arrange(flow));resetView();paint();canvas.fit()},true);
  else el(dock,'small',flow.nodes.length+(flow.nodes.length===1?tr(' nodo'):tr(' nodos')),'flow-status');
  reviewButton=button(dock,tr('Revisar cambios'),async()=>{
   if(E.settingNodes(flow).length)await ready;
   if(shut)return;
   if(!check())return;
   o.name=o.name.trim();
   if(!o.slug&&!state.manual)o.slug=autoId(o.name);
   persist();
   if(!o.name||!CreationFiles.valid(o.slug)||!CreationFiles.valid(o.namespace)){
    state.mode='guide';paint();
    const label=scroller.querySelector('input');
    scroller.querySelector('details').open=!!o.name;
    (o.name?[...scroller.querySelectorAll('details input')].find(n=>!CreationFiles.valid(n.value))||label:label).focus();say(o.name?tr('Revisa el prefijo y el identificador.'):tr('Escribe un nombre para este evento.'));return;
   }
   await review();
  },'primary');
  if(scroller)scroller.scrollTop=scroll;
  persist();
 }
 // Hardware keyboards and the Android shortcut bar must act on the current
 // event instead of editing a background bridge tab.
 function shortcut(e){
  if(!dialog.open||shut||!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const key=e.key.toLowerCase();
  if(!['z','y','s','f'].includes(key))return;
  e.stopImmediatePropagation();
  const input=e.composedPath()[0]?.matches?.('input,textarea');
  if(input&&(key==='z'||key==='y'))return;
  e.preventDefault();
  if(e.repeat||reviewButton.disabled)return;
  if(overlay){
   if(key==='s'&&!overlay.abortPrompt)overlay.querySelector('header .primary')?.click();
   if(key==='f')overlay.querySelector('input[type=search]')?.focus();
   return;
  }
  if(key==='f'){
   if(!canvas){state.mode='canvas';paint()}
   if(!wrapper.querySelector('.fc-menu'))wrapper.querySelector('.fc-find:not([hidden])')?.click();
   wrapper.querySelector('.fc-menu input')?.focus();return;
  }
  if(canvas?.cancel())return;
  if(key==='s')reviewButton.click();
  else if(key==='y'||e.shiftKey)redoBtn.click();
  else undoBtn.click();
 }
 window.addEventListener('keydown',shortcut,true);
 main.classList.add('flow-main');
 paint();
 return {
  back(){if(dismiss()||canvas?.cancel())return;exit()},
  destroy(){if(shut)return;shut=true;window.removeEventListener('keydown',shortcut,true);canvas?.destroy();dialog.classList.remove('flow-wide','flow-focus');main.classList.remove('flow-main')}
 };
}
globalThis.MobileFlowUI={open,templates,assets,materialNames,outline};
})();
