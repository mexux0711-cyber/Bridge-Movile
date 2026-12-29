// Bridge Mobile · IMe · GPL-3.0. Shared model for both visual editors.
(() => {
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const ports=n=>MobileFlowEngine.ports(n);
const conditions=['item','block','tag','night','health','crouch','cooldown','compare'];
const effects={night_vision:'Visión nocturna',speed:'Velocidad',strength:'Fuerza',regeneration:'Regeneración',jump_boost:'Salto mejorado',invisibility:'Invisibilidad',slow_falling:'Caída lenta',fire_resistance:'Resistencia al fuego'};
const sounds={'random.orb':'Orbe de experiencia','random.levelup':'Subir de nivel','note.pling':'Campanilla','random.pop':'Recoger objeto'};
const particles={'minecraft:basic_flame_particle':'Llama','minecraft:heart_particle':'Corazón','minecraft:totem_particle':'Tótem'};
const events={spawn:'Al entrar al mundo',break:'Al romper un bloque',sneak:'Al pulsar Agacharse',interact:'Al interactuar con un bloque',hit:'Al golpear una criatura o jugador',hurt:'Al recibir daño',use:'Al usar un objeto'};
const titles={event:'Cuando',item:'Objeto en la mano',block:'Tipo de bloque',tag:'Tiene etiqueta',night:'Es de noche',health:'Vida baja',crouch:'Está agachado',cooldown:'Tiempo de recarga',compare:'Comparar variable',message:'Enviar mensaje',bar:'Texto sobre la barra',xp:'Dar experiencia',effect:'Aplicar efecto',sound:'Reproducir sonido',particle:'Crear partícula',give:'Entregar objeto',wait:'Esperar',change:'Cambiar variable',addTag:'Añadir etiqueta',removeTag:'Quitar etiqueta',repeat:'Repetir',call:'Secuencia'};
const values={item:'minecraft:amethyst_shard',block:'minecraft:stone',tag:'equipo',addTag:'equipo',removeTag:'equipo',give:'minecraft:diamond',effect:'night_vision',particle:'minecraft:heart_particle',sound:'random.orb'};
const defaults={event:{event:'spawn'},bar:{message:'¡Listo!'},message:{message:'¡Bienvenido!'},xp:{amount:5},give:{amount:1},health:{amount:6},change:{key:'energia',op:'add',amount:1},compare:{key:'energia',op:'gte',amount:1},cooldown:{seconds:30},effect:{level:1,seconds:30},wait:{seconds:2},repeat:{amount:3}};
const newStep=type=>({type,...(Object.hasOwn(values,type)?{value:values[type]}:{}),...defaults[type]});
function describe(flow,n,names=new Map()){
 const title=titles[n.type], item=names.get(n.value)||n.value;
 let detail='',color='var(--flow-action)';
 if(conditions.includes(n.type))color='var(--flow-test)';
 if(['wait','repeat'].includes(n.type))color='var(--flow-control)';
 switch(n.type){
 case 'event':detail=events[n.event];color='var(--flow-event)';break;
 case 'item':case 'block':detail=item;break;
 case 'tag':case 'addTag':case 'removeTag':detail=n.value;break;
 case 'night':detail='¿Es de noche en el mundo?';break;
 case 'health':detail='Vida ≤ '+n.amount+' puntos';break;
 case 'crouch':detail='¿Está agachado ahora?';break;
 case 'cooldown':detail='¿Disponible? · '+n.seconds+' s';break;
 case 'message':case 'bar':detail=n.message;break;
 case 'xp':detail='+'+n.amount+' puntos';break;
 case 'effect':detail=effects[n.value]+' '+n.level+' · '+n.seconds+' s';break;
 case 'particle':detail=particles[n.value];break;
 case 'sound':detail=sounds[n.value];break;
 case 'give':detail=n.amount+' × '+item;break;
 case 'repeat':detail=n.amount+' veces';break;
 case 'wait':detail=n.seconds+' s';break;
 case 'change':case 'compare':detail=n.key+' '+({set:'=',add:'+=',sub:'−=',mul:'×=',gte:'≥',lte:'≤',eq:'='})[n.op]+' '+n.amount;break;
 case 'call':detail=flow.functions?.find(f=>f.id===n.key)?.name||'Elige una secuencia';color='var(--flow-call)';break;
 }
 return {title,detail,color};
}
const get=(f,id)=>f.nodes.find(n=>n.id===id);
const root=f=>f.nodes.find(n=>n.type==='event');
const targets=(f,n)=>ports(n).map(p=>get(f,n[p])).filter(Boolean);
function reachable(f,start=root(f),seen=new Set()){
 if(!start||seen.has(start.id))return seen;
 seen.add(start.id);
 for(const child of targets(f,start))reachable(f,child,seen);
 return seen;
}
// A repeated branch has one continuation. It cannot share steps with the
// main path or a second loop, including when editing a disconnected chain.
function inLoop(f,id,port){
 return f.nodes.some(n=>n.type==='repeat'&&((n.id===id&&port==='body')||
  (n.body&&reachable(f,get(f,n.body)).has(id))));
}
function checkLoops(f){
 const owners=new Map();
 for(const loop of f.nodes){
  if(loop.type!=='repeat'||!loop.body)continue;
  for(const id of reachable(f,get(f,loop.body))){
   if(get(f,id).type==='repeat')throw Error('Usa la salida Luego para empezar una segunda repetición.');
   if(owners.has(id))throw Error('La acción pertenece a otra repetición. Duplica el paso para reutilizarlo.');
   owners.set(id,loop.id);
  }
 }
 for(const src of f.nodes)for(const p of ports(src)){
  if(!src[p])continue;
  const owner=p==='body'?src.id:owners.get(src.id);
  if(owner!==owners.get(src[p]))throw Error('La rama Repetir termina sola. Conecta los pasos posteriores a la salida Luego.');
 }
}
function link(f,id,port,to){
 const n=get(f,id),t=get(f,to);
 if(!n||!ports(n).includes(port)||to!=null&&!t)throw Error('Elige un conector disponible.');
 if(t&&(t.type==='event'||reachable(f,t).has(id)))throw Error('Ese cable formaría un círculo. Usa Repetir para indicar cuántas veces.');
 if(t){
  const before=n[port];n[port]=t.id;
  try{checkLoops(f)}catch(e){if(before==null)delete n[port];else n[port]=before;throw e}
 }else delete n[port];
}
function canLink(f,id,port,to){
 if(!to||to===id||get(f,to)?.type==='event')return false;
 try{link({nodes:f.nodes.map(n=>({...n}))},id,port,to);return true}catch{return false}
}
function update(f,id,patch){
 const node=get(f,id);
 if(!node||node.id!==patch.id||node.type!==patch.type)throw Error('No se encontró el paso que quieres editar.');
 const copy={nodes:f.nodes.map(n=>n.id===id?{...patch}:n)};
 for(const child of targets(copy,patch))if(reachable(copy,child).has(id))throw Error('Esa conexión formaría un círculo. Usa Repetir.');
 checkLoops(copy);
 Object.assign(node,patch);
}
function nextId(list){
 let i=1;
 while(list.some(n=>n.id==='n'+i))i++;
 return 'n'+i;
}
// Longest path places shared children below both parents. Traverse Sí before No.
function arrange(f){
 const depths=new Map(), order=new Map(),rows=new Map();
 function walk(n,d){
  if(!n||d>=f.nodes.length||depths.get(n.id)>=d)return;
  if(!order.has(n.id))order.set(n.id,order.size);
  depths.set(n.id,d);
  for(const child of targets(f,n))walk(child,d+1);
 }
 walk(root(f),0);
 for(const n of f.nodes)if(!depths.has(n.id))walk(n,0);
 for(const [id,d] of depths){
  if(!rows.has(d))rows.set(d,[]);
  rows.get(d).push(get(f,id));
 }
 for(const [d,nodes] of rows)nodes.sort((a,b)=>order.get(a.id)-order.get(b.id)).forEach((n,i)=>{
  n.x=(i-(nodes.length-1)/2)*236;n.y=d*174;
 });
}
function insert(f,from,port,payload){
 if(f.nodes.length>=40)throw Error('Este evento admite hasta 40 nodos. Agrupa las acciones en una secuencia.');
 const src=get(f,from);
 if(!src||!ports(src).includes(port))throw Error('Elige otra salida.');
 if(payload.type==='repeat'&&inLoop(f,from,port))throw Error('Usa la salida Luego para empezar una segunda repetición.');
 const id=nextId(f.nodes),forward=get(f,src[port])?.id;
 const n={...payload,id,x:src.x,y:src.y+174};
 if(forward)n.next=forward;
 if(ports(src).length===2)n.x+=ports(src).indexOf(port)===0?-118:118;
 while(f.nodes.some(x=>Math.abs(x.x-n.x)<225&&Math.abs(x.y-n.y)<145))n.x+=236;
 f.nodes.push(n);src[port]=id;
 return n;
}
function remove(f,id){
 const n=get(f,id);
 if(!n||n.type==='event')throw Error('El inicio siempre debe estar presente.');
 for(const x of f.nodes)for(const p of ports(x))if(x[p]===id){
  if(n.next)x[p]=n.next;
  else delete x[p];
 }
 f.nodes.splice(f.nodes.indexOf(n),1);
}
function legacy(o){
 const n=o.action==='xp'?{type:'xp',amount:Number(o.amount)}:{type:o.action||'message',message:o.message||'¡Bienvenido!'};
 return {v:1,nodes:[{type:'event',event:o.event||'spawn',id:'n1',x:0,y:0,next:'n2'},{...n,id:'n2',x:0,y:174}]};
}
function template(key,material){
 const item=material?.id||values.item;
 const gem=material?.name||'amatista';
 const start=event=>({type:'event',event,id:'n1',next:'n2'});
 const effect={...newStep('effect'),id:'n3'};
 const sets={
  welcome:['Bienvenida',[start('spawn'),{...newStep('message'),id:'n2',next:'n3'},{...newStep('sound'),id:'n3'}]],
  gift:['Premio al minar',[start('break'),{type:'block',value:material?.id||'minecraft:stone',id:'n2',next:'n3'},{...newStep('xp'),id:'n3'}]],
  gem:['Poder de '+gem,[start('sneak'),{type:'item',value:item,id:'n2',next:'n3'},effect]],
  power:['Habilidad con recarga',[start('sneak'),{type:'item',value:item,id:'n2',next:'n3'},
   {...newStep('cooldown'),id:'n3',next:'n4',otherwise:'n5'},{...effect,id:'n4'},{id:'n5',type:'bar',message:'Espera a que se recargue.'}]],
  rescue:['Rescate',[start('hurt'),{...newStep('health'),id:'n2',next:'n3',otherwise:'n4'},{...effect,value:'regeneration',seconds:5},{type:'bar',id:'n4',message:'Vigila tu salud.'}]],
  sparks:['Corazones',[start('sneak'),{...newStep('repeat'),id:'n2',body:'n3'},{...newStep('particle'),id:'n3',next:'n4'},{type:'wait',id:'n4',seconds:1}]],
  empty:['Mi evento',[{type:'event',event:'spawn',id:'n1'}]]
 };
 const [label,nodes]=sets[key];
 const flow={v:1,nodes};
 arrange(flow);
 return {name:label.slice(0,56),flow};
}
function summary(o){
 if(!o.flow)return MobileEvents.events.find(e=>e.id===o.event)?.label||'Evento';
 const f=o.flow;
 return events[root(f).event]+' · '+f.nodes.length+(f.nodes.length===1?' nodo':' nodos');
}
const portName=(n,p)=>n.type==='repeat'?(p==='body'?'Repetir':'Luego'):conditions.includes(n.type)?(p==='next'?'Sí':'No'):'Después';
globalThis.FlowModel={clone,ports,conditions,effects,sounds,particles,events,titles,newStep,describe,get,root,reachable,link,canLink,update,inLoop,nextId,arrange,insert,remove,legacy,template,summary,portName};
})();
