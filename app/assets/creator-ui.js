'use strict';
// Bridge Mobile / GPL-3.0. Workshop screens rendered in bridge's local WebView.
globalThis.installCreator = ({main,dialog,root,el,button,status,copy,project,show,close,getApp})=>{
const F=CreationFiles, E=MobileEvents;
const types={
 block:['Bloque','Luz y resistencia','Cristal lunar','#b48af0'],
 item:['Objeto','Apariencia y pilas','Gema solar','#71decf'],
 entity:['Gólem','Vida y movimiento','Guardián de cobre','#ef9b69'],
 script:['Evento','Causa y efecto','Bienvenida','#f6cf70']
};
const drawings={
 block:'<path d="M4 11L20 3L36 11L20 19Z" fill="currentColor"/><path d="M4 11L20 19V37L4 29Z" fill="currentColor" opacity=".72"/><path d="M20 19L36 11V29L20 37Z" fill="currentColor" opacity=".49"/><path d="M8 11l12-6 5 2-12 6zM7 16l4 2v4l-4-2z" fill="white" opacity=".4"/>',
 item:'<path d="M12 6h16v4h5v5h4v7h-4v4h-4v4h-4v4H15v-4h-4v-4H7v-4H3v-7h4v-5h5z" fill="currentColor"/><path d="M5 17h30l-15 17z" fill="#132237" opacity=".32"/><path d="M14 17h12l-6 17zM10 14l6-6h7l-5 6z" fill="white" opacity=".6"/>',
 entity:'<path d="M9 3h22v17H9zM13 21h14v10H13zM8 21h4v10H8zM28 21h4v10H28zM13 32h6v5h-6zM21 32h6v5h-6z" fill="currentColor"/><path d="M13 10h3v5h-3zM24 10h3v5h-3zM17 25h6v2h-6z" fill="#203048"/><path d="M10 4h20v3H10zM14 21h12v2H14z" fill="#fff" opacity=".42"/>',
 script:'<path d="M21 3h10L22 16h10L13 38l4-16H7z" fill="currentColor"/><path d="M20 6l-6 13h5l7-13z" fill="white" opacity=".36"/>'
};
const css=el(root,'style','');
css.textContent=[
'nav{padding:2px 9px 10px;gap:3px}nav button{font-size:13px;min-width:0}nav button:nth-child(2){flex:1.35}',
'.options{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 16px}.option{border-radius:15px;padding:12px;background:linear-gradient(140deg,#223851,#17283e)}',
'.option b{font-size:16px;display:block;margin-top:8px}.option .meta{color:#c1d2e5}.symbol{display:block;width:44px;height:44px;flex-shrink:0}.symbol svg{width:100%;height:100%}',
'.sample{display:flex;gap:14px;align-items:center;border-radius:14px;padding:12px;margin:8px 0 15px;background:linear-gradient(120deg,#223e55,#18263b);overflow-wrap:anywhere}.sample .symbol{width:55px;height:55px}',
'.crumb{display:block;padding:2px 0 6px;border:0;color:#8ae2e0;font-size:14px;background:none;min-height:42px}.job{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.job div{min-width:0;overflow-wrap:anywhere}.job button{flex-shrink:0}',
'button.primary{text-align:center;font-size:15px;min-height:46px}.steps{font:600 12px system-ui;letter-spacing:.06em;color:#90bddc}.field{display:block;margin:10px 0 6px;font-size:14px;font-weight:550}',
'.field input,.field select{margin:5px 0 1px;font-weight:400;font-size:16px}.field input[type=range]{accent-color:#86e0d8;padding:0;min-height:30px;margin:2px 0 0}.check{display:flex;align-items:center;gap:10px;min-height:42px;margin:6px 0}.check input{width:20px;min-height:20px;height:20px;margin:0;accent-color:#86e0d8}',
'details{padding:9px 0;margin-bottom:6px}summary{color:#a8d9ee;cursor:pointer;font-size:14px;overflow-wrap:anywhere;padding:4px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.5 monospace;background:#081625;color:#d8efec;padding:12px;border-radius:10px;max-height:230px;overflow:auto}',
'.bottom{position:sticky;bottom:-14px;padding:10px 0 8px;background:#101b2b;z-index:1}.bottom button{margin:0}.signal{color:#9af2d2}.slim{margin:4px 0 8px;color:#a7c3d7;font-size:13px}.long{overflow-wrap:anywhere}.hint{padding:9px 12px;border-left:3px solid #8ae2e0;background:#162f40;margin:10px 0;font-size:14px;color:#d4e6ef}',
'@media(max-width:370px){nav button{font-size:12px;padding:7px 2px}.option{padding:9px}.option .meta{font-size:11px}main{padding:11px}.bottom{bottom:-11px}}@media(max-height:460px){.bottom{position:static}.options{grid-template-columns:repeat(4,1fr)}.sample{padding:6px}.sample .symbol{height:40px;width:40px}}'
].join('\n');
let back=null,busy=false;
const drafts=new Map();
function screen(previous){
 back=previous;main.replaceChildren();main.scrollTop=0;status('');
 if(back)button(main,'‹  Volver',back,'crumb');
}
function symbol(parent,k,color){
 const s=el(parent,'span','','symbol');s.style.color=color;s.setAttribute('aria-hidden','true');
 s.innerHTML='<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">'+drawings[k]+'</svg>';return s;
}
function field(box,label,value,update,len=56){
 const row=el(box,'label','','field');el(row,'span',label);
 const n=el(row,'input','');n.type='text';n.maxLength=len;n.autocomplete='off';n.value=value;
 n.oninput=()=>update(n.value);return n;
}
function check(box,label,value,update){
 const row=el(box,'label','','check'),n=el(row,'input','');n.type='checkbox';n.checked=value;
 el(row,'span',label);n.onchange=()=>update(n.checked);return n;
}
function combo(box,label,options,value,update){
 const row=el(box,'label','','field');el(row,'span',label);const n=el(row,'select','');
 for(const x of options)n.add(new Option(x.label,x.id));
 n.value=String(value);n.onchange=()=>update(n.value);return n;
}
function range(label,o,key,min,max,step,suffix,redraw){
 const row=el(main,'label','','field'), title=el(row,'span',''),n=el(row,'input','');
 n.type='range';n.min=min;n.max=max;n.step=step;n.value=o[key];n.setAttribute('aria-label',label);
 n.oninput=()=>{o[key]=Number(n.value);title.textContent=label+' · '+n.value.replace('.',',')+suffix;redraw()};n.oninput();
}
function cta(label,fn){return button(el(main,'div','','bottom'),label,fn,'primary block')}
function note(text){el(main,'p',text,'slim')}
function info(text){el(main,'div',text,'hint long')}
function head(text){el(main,'strong',text)}
function extra(title){const box=el(main,'details','');el(box,'summary',title);return box}
function center(text){el(main,'div',text,'steps')}
async function protect(fn){
 if(busy)return;
 busy=true;
 const controls=[...root.querySelectorAll('button,input,select')].filter(x=>!x.disabled);
 controls.forEach(b=>b.disabled=true);
 try{await fn()}finally{busy=false;controls.forEach(b=>b.disabled=false)}
}
function same(pr){if(pr!==project())throw Error('El proyecto cambió. Abre de nuevo Crear.')}
async function exportAddon(pr){
 same(pr);
 await protect(async()=>{
  status('Compilando los archivos guardados…');
  try{
   const {mobileCompile}=await import('/assets/main-eeb31a7b.js');
   const bytes=await mobileCompile(pr);
   if(!bytes?.length||bytes.length<25)throw Error();
   const a=document.createElement('a');a.download=pr.name+'.mcaddon';
   a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.click();URL.revokeObjectURL(a.href);
   status('Elige dónde guardar el add-on en Android.');
  }catch{throw Error('No se pudo exportar. Abre Revisar y comprueba los archivos del proyecto.')}
 });
}
function quick(){
 screen(start);head('Inicio rápido');
 note('Prepara los dos paquetes y los vincula. Puedes cambiar los ajustes después en bridge.');
 const data={name:'',author:'',namespace:'',scripts:true};
 let touched=false;
 const name=field(main,'Nombre del proyecto','',v=>{
  data.name=v;if(!touched){data.namespace=F.slug(v);ns.value=data.namespace}refresh();
 },50);name.placeholder='Ej. Islas de cristal';
 const ns=field(main,'Prefijo de tus creaciones','',v=>{touched=true;data.namespace=v;refresh()},48);
 ns.autocapitalize='none';ns.spellcheck=false;
 const sample=el(main,'div','','meta long');
 function refresh(){sample.textContent='Así se verá un ID en el juego · '+(data.namespace||'islas_de_cristal')+':gema'}
 refresh();
 field(main,'Autor (opcional)','',v=>data.author=v,44).placeholder='Tu nombre o el de tu equipo';
 check(main,'Permitir eventos con Script API',true,v=>data.scripts=v);
 note('Objetivo 1.26.70 · sin experimentos. Si no indicas autor, se usará el prefijo.');
 cta('Crear proyecto',()=>protect(async()=>{
  status('Preparando tu proyecto…');
  await F.quick(getApp(),data);start();status('Proyecto creado. Elige qué quieres añadir.');
 }));
}
function start(){
 screen(null);
 const pr=project();
 if(!pr){
  head('Tu primer add-on');
  info('Empieza con un nombre. El asistente prepara las carpetas y te permite crear contenido sin escribir código.');
  button(main,'Inicio rápido',quick,'primary block');
  button(main,'Abrir mis proyectos',()=>show('Proyectos'));
  note('También puedes usar el formulario completo de bridge en Proyectos.');
  return;
 }
 const row=el(main,'div','','job'), name=el(row,'div','');
 el(name,'small','PROYECTO ACTUAL');el(name,'b',pr.displayName);
 button(row,'Cambiar',()=>show('Proyectos'),'');
 if(!F.root(pr,'BP')||!F.target(pr)){
  info('Para usar las plantillas necesitas un paquete de comportamiento y un objetivo de 1.21.130 o posterior. Puedes seguir editando tu proyecto en bridge.');
  button(main,'Inicio rápido',quick,'primary block');return
 }
 head('¿Qué quieres crear?');
 const grid=el(main,'div','','options');
 for(const [k,[title,sub,,color]] of Object.entries(types)){
  const b=button(grid,'',async()=>{
   if(k==='entity'&&!F.root(pr,'RP')){status('El gólem necesita un paquete de recursos. Inicio rápido incluye ambos paquetes.');return}
   if(k==='script')await F.entryPoint(pr);
   if(dialog.open&&grid.isConnected)configure(k,pr);
  },'option');
  symbol(b,k,color);el(b,'b',title);el(b,'span',sub,'meta');
 }
 const list=F.records(pr);
 if(list.length){
  const line=el(main,'div','','job');el(line,'b','Mis creaciones');
  el(line,'span','En este dispositivo','meta');
  const showEntry=(parent,r)=>{
   if(!Object.prototype.hasOwnProperty.call(types,r.kind))return;
   const b=button(parent,r.options.name,()=>configure(r.kind,pr,r.options));
   el(b,'span',types[r.kind][0]+' · Editar','meta');
  };
  list.slice(0,3).forEach(r=>showEntry(main,r));
  if(list.length>3){const box=extra('Ver las demás ('+(list.length-3)+')');list.slice(3).forEach(r=>showEntry(box,r))}
 }
 button(main,'Exportar .mcaddon',()=>exportAddon(pr));
 button(main,'Inicio rápido',quick);
 note('La exportación usa los archivos guardados y conserva la versión del paquete.');
}
function configure(k,pr,old=null,draft=null){
 same(pr);screen(start);
 const key=JSON.stringify([pr.name,pr.bpUuid,k,old?.slug]);
 const isScript=k==='script', isEntity=k==='entity', title=types[k][0];
 const textures=isScript?[]:isEntity?MobileEntity.textures:BedrockBasics[k].textures;
 const o=draft||drafts.get(key)||{...(old||{name:'',slug:'',namespace:F.slug(pr.config.get().namespace)||'taller',texture:textures[0]?.id,
  light:7,seconds:1.5,stack:64,shiny:false,health:20,speed:0.2,event:'spawn',action:'message',amount:1,message:'¡Bienvenido!'})};
 drafts.set(key,o);
 center('1 DE 2   /   '+(old?'EDITAR ':'')+title.toUpperCase());
 const sample=el(main,'div','','sample');
 const icon=symbol(sample,k,types[k][3]), txt=el(sample,'div','','long'), label=el(txt,'b',''),hint=el(txt,'span','','meta');
 let manual=!!old||!!o.slug&&o.slug!==F.slug(o.name), idInput;
 const redraw=()=>{
   const t=textures.find(t=>t.id===o.texture);
   icon.style.color=t?.color||types[k][3];
   icon.style.filter=k==='block'?'drop-shadow(0 0 '+o.light*.65+'px '+t.color+')':k==='item'&&o.shiny?'drop-shadow(0 0 8px #af88e6)':'none';
   label.textContent=o.name.trim()||types[k][2];
   hint.textContent=isScript?E.events.find(e=>e.id===o.event).label+' · '+(o.action==='xp'?'+'+o.amount+' XP':o.message):t.label+' · '+(k==='block'?'Luz '+o.light:k==='item'?'Pilas de '+o.stack:o.health+' de vida');
 };
 const name=field(main,isScript?'Nombre del evento':'Nombre en el juego',o.name,v=>{o.name=v;if(!manual){o.slug=F.slug(v);idInput.value=o.slug}redraw()});
 name.placeholder='Ej. '+types[k][2];
 if(!isScript){
  combo(main,isEntity?'Material del gólem':'Apariencia',textures,o.texture,v=>{o.texture=v;redraw()});
  note('El dibujo orienta sobre el color. El juego usa su propia textura.');
 }
 if(k==='block'){
  range('Luz emitida',o,'light',0,15,1,' / 15',redraw);
  range('Tiempo de rotura',o,'seconds',0.1,10,0.1,' s',redraw);
 }else if(k==='item'){
  combo(main,'Objetos por pila',[1,16,64].map(id=>({id,label:String(id)})),o.stack,v=>{o.stack=Number(v);redraw()});
  check(main,'Brillo de encantamiento',o.shiny,v=>{o.shiny=v;redraw()});
 }else if(isEntity){
  range('Vida',o,'health',1,200,1,' puntos',redraw);
  combo(main,'Movimiento',[{id:0,label:'Quieto'},{id:0.1,label:'Paseo lento'},{id:0.2,label:'Paseo normal'},{id:0.35,label:'Paseo rápido'}],o.speed,v=>o.speed=Number(v));
 }else{
  const effect=()=>{details.replaceChildren();
   if(o.action==='xp')combo(details,'Puntos por activación',Array.from({length:20},(_,i)=>({id:i+1,label:String(i+1)})),o.amount,v=>{o.amount=Number(v);redraw()});
   else field(details,'Texto para el jugador',o.message,v=>{o.message=v;redraw()},130);
   el(details,'p','Se aplica al jugador cada vez que ocurre el evento.','slim');redraw()
  };
  combo(main,'Cuando ocurra…',E.events,o.event,v=>{o.event=v;redraw()});
  combo(main,'Haz lo siguiente',E.actions,o.action,v=>{o.action=v;effect()});
  const details=el(main,'div','');effect();
 }
 redraw();
 const advanced=extra(old?'Identificador fijo':'Editar identificador (opcional)');
 const ns=field(advanced,'Prefijo',o.namespace,v=>o.namespace=v,48);
 idInput=field(advanced,'Identificador',o.slug,v=>{manual=true;o.slug=v},48);
 ns.disabled=idInput.disabled=!!old;ns.autocapitalize=idInput.autocapitalize='none';
 if(old)button(main,'Duplicar con otro nombre',()=>configure(k,pr,null,{...o,name:o.name+' copia',slug:F.slug(o.name+' copia')}));
 cta('Revisar cambios',()=>protect(async()=>{
  same(pr);o.name=o.name.trim();
  if(!o.name){name.focus();throw Error('Escribe el nombre de tu creación.')}
  if(!F.valid(o.namespace)||!F.valid(o.slug))advanced.open=true;
  status('Comprobando los archivos…');
  const plan=await F.plan(pr,k,o,old);
  confirmPlan(k,pr,o,old,plan,key);
 }));
}
function confirmPlan(k,pr,o,old,plan,key){
 screen(()=>configure(k,pr,old,o));center('2 DE 2   /   REVISIÓN');
 el(main,'h3',o.name,'long');note(k==='script'?'Evento para '+pr.displayName:plan.id+' · '+pr.displayName);
 info(k==='script'?E.events.find(e=>e.id===o.event).label+' · '+E.actions.find(e=>e.id===o.action).label+' · '+(o.action==='xp'?o.amount+' XP':o.message):
   k==='entity'?'Gólem de un bloque de altura. Incluye huevo de aparición y '+(o.speed?'animación al caminar.':'posición fija.'):
   k==='block'?'Bloque de construcción. Emite '+o.light+' de luz y tarda '+o.seconds+' s en romperse como base.':
   'Objeto con pilas de '+o.stack+(o.shiny?' y brillo.':' sin brillo.'));
 note('Toca un archivo para ver el contenido antes de guardar.');
 for(const op of plan.ops){
  const line=extra((op.before===null?'Nuevo':op.after===null?'Eliminar':'Actualizar')+' · '+op.path);
  el(line,'pre',op.after??op.before);
 }
 if(plan.activate)info('El proyecto aún no usa scripts. Se creará scripts/main.js y se añadirá @minecraft/server 2.12.0 al manifiesto, conservando sus UUID.');
 else if(k==='script'&&!old)note('Se añadirá una línea de importación al script inicial para activar el evento.');
 cta(plan.activate?'Activar y añadir evento':old?'Guardar cambios':'Añadir al proyecto',()=>protect(async()=>{
   same(pr);status('Guardando…');const rows=F.records(pr);
   const warning=await F.commit(pr,plan.ops);
   let recorded=true;
   try{F.remember(pr,k,o)}catch{recorded=false}
   drafts.delete(key);screen(start);center('GUARDADO EN '+pr.displayName.toUpperCase());
   el(main,'h3',o.name,'signal long');
   if(k==='script')info('Activa el paquete y prueba el evento en el mundo. '+E.events.find(e=>e.id===o.event).label+' se aplicará la acción.');
   else{
    note('Activa el add-on y prueba este comando en un mundo con trucos.');
    const cmd=(k==='entity'?'/summon ':'/give @s ')+plan.id+(k==='entity'?'':' 1');
    el(main,'pre',cmd);button(main,'Copiar comando',()=>copy(cmd));
   }
   button(main,'Exportar .mcaddon',()=>exportAddon(pr),'primary block');
   button(main,'Crear otra cosa',start);
   button(main,'Abrir archivo en bridge',async()=>{await pr.openFile(await pr.fileSystem.getFileHandle(plan.mainPath),{isTemporary:false});close()});
   note('Para editarlo de forma visual, vuelve a Crear y toca su nombre en Mis creaciones.');
   button(main,'Deshacer este guardado',()=>protect(async()=>{
     same(pr);status('Restaurando archivos…');
     await F.commit(pr,[...plan.ops].reverse().map(x=>({path:x.path,before:x.after,after:x.before})));
     if(recorded)F.restore(pr,rows);
     drafts.set(key,o);configure(k,pr,old,o);status('Se deshizo el guardado. Puedes ajustar tu borrador.');
   }));
   status(recorded?warning:'Se guardaron los archivos, pero no se pudo guardar la ficha local.');
 }));
}
dialog.addEventListener('cancel',e=>{if(busy||back){e.preventDefault();if(!busy)back()}});
return {start,quick,exportAddon,locked:()=>busy,onBack:()=>{if(busy)return true;if(!back)return false;back();return true},reset:()=>back=null};
};
