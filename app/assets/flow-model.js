// Bridge Mobile · IMe · GPL-3.0. Shared model for both visual editors.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
const clone=x=>JSON.parse(JSON.stringify(x));
const ports=n=>MobileFlowEngine.ports(n);
const conditions=['item','block','tag','night','health','crouch','cooldown','compare','setting'];
const effects={night_vision:tr('Visión nocturna'),speed:tr('Velocidad'),strength:tr('Fuerza'),regeneration:tr('Regeneración'),jump_boost:tr('Salto mejorado'),invisibility:tr('Invisibilidad'),slow_falling:tr('Caída lenta'),fire_resistance:tr('Resistencia al fuego')};
const sounds={'random.orb':tr('Orbe de experiencia'),'random.levelup':tr('Subir de nivel'),'note.pling':tr('Campanilla'),'random.pop':tr('Recoger objeto')};
const particles={'minecraft:basic_flame_particle':tr('Llama'),'minecraft:heart_particle':tr('Corazón'),'minecraft:totem_particle':tr('Tótem')};
const events={spawn:tr('Al entrar al mundo'),break:tr('Al romper un bloque'),sneak:tr('Al pulsar Agacharse'),interact:tr('Al interactuar con un bloque'),hit:tr('Al golpear una criatura o jugador'),hurt:tr('Al recibir daño'),use:tr('Al usar un objeto')};
const titles={event:tr('Cuando'),item:tr('Objeto en la mano'),block:tr('Tipo de bloque'),tag:tr('Tiene etiqueta'),night:tr('Es de noche'),health:tr('Vida baja'),crouch:tr('Está agachado'),cooldown:tr('Tiempo de recarga'),compare:tr('Comparar variable'),message:tr('Enviar mensaje'),bar:tr('Texto sobre la barra'),xp:tr('Dar experiencia'),effect:tr('Aplicar efecto'),sound:tr('Reproducir sonido'),particle:tr('Crear partícula'),give:tr('Entregar objeto'),wait:tr('Esperar'),change:tr('Cambiar variable'),addTag:tr('Añadir etiqueta'),removeTag:tr('Quitar etiqueta'),repeat:tr('Repetir'),call:tr('Secuencia')};
const values={item:'minecraft:amethyst_shard',block:'minecraft:stone',tag:'equipo',addTag:'equipo',removeTag:'equipo',give:'minecraft:diamond',effect:'night_vision',particle:'minecraft:heart_particle',sound:'random.orb'};
const defaults={event:{event:'spawn'},bar:{message:tr('¡Listo!')},message:{message:tr('¡Bienvenido!')},xp:{amount:5},give:{amount:1},health:{amount:6},change:{key:'energia',op:'add',amount:1},compare:{key:'energia',op:'gte',amount:1},cooldown:{seconds:30},effect:{level:1,seconds:30},wait:{seconds:2},repeat:{amount:3}};
events.packSettingChange=tr('Al cambiar una configuración · API beta');
titles.setting=tr('Comprobar configuración');
titles.readSetting=tr('Obtener configuración');
defaults.setting={setting:'',kind:'toggle',value:'on',op:'gte',amount:0};
defaults.readSetting={setting:'',kind:'slider',key:'ajuste'};
const newStep=type=>({type,...(Object.hasOwn(values,type)?{value:values[type]}:{}),...defaults[type]});
function settingDetail(n,names){
 if(!n.setting)return n.type==='setting'?tr('Interruptor, número o selección'):tr('Guarda un número en una variable del jugador.');
 const name=names.get('setting:'+n.setting)||n.setting;
 if(n.type==='readSetting')return name+' → '+n.key;
 if(n.kind==='slider')return name+' '+({gte:'≥',lte:'≤',eq:'='})[n.op]+' '+n.amount;
 const expected=n.kind==='toggle'?(n.value==='on'?tr('Sí'):tr('No')):names.get('option:'+n.setting+':'+n.value)||n.value;
 return name+(n.kind==='multiselect'?' ∋ ':' = ')+expected;
}
function describe(flow,n,names=new Map()){
 const title=titles[n.type], item=names.get(n.value)||n.value;
 let detail='',color='var(--flow-action)';
 if(conditions.includes(n.type))color='var(--flow-test)';
 if(['wait','repeat'].includes(n.type))color='var(--flow-control)';
 switch(n.type){
 case 'event':detail=events[n.event]+(n.event==='packSettingChange'?' · '+(names.get('setting:'+n.setting)||n.setting):'');color='var(--flow-event)';break;
 case 'setting':case 'readSetting':detail=settingDetail(n,names);break;
 case 'item':case 'block':detail=item;break;
 case 'tag':case 'addTag':case 'removeTag':detail=n.value;break;
 case 'night':detail=tr('¿Es de noche en el mundo?');break;
 case 'health':detail=tr('Vida ≤ ')+n.amount+tr(' puntos');break;
 case 'crouch':detail=tr('¿Está agachado ahora?');break;
 case 'cooldown':detail=tr('¿Disponible? · ')+n.seconds+' s';break;
 case 'message':case 'bar':detail=n.message;break;
 case 'xp':detail='+'+n.amount+tr(' puntos');break;
 case 'effect':detail=effects[n.value]+' '+n.level+' · '+n.seconds+' s';break;
 case 'particle':detail=particles[n.value];break;
 case 'sound':detail=sounds[n.value];break;
 case 'give':detail=n.amount+' × '+item;break;
 case 'repeat':detail=n.amount+tr(' veces');break;
 case 'wait':detail=n.seconds+' s';break;
 case 'change':case 'compare':detail=n.key+' '+({set:'=',add:'+=',sub:'−=',mul:'×=',gte:'≥',lte:'≤',eq:'='})[n.op]+' '+n.amount;break;
 case 'call':detail=flow.functions?.find(f=>f.id===n.key)?.name||tr('Elige una secuencia');color='var(--flow-call)';break;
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
   if(get(f,id).type==='repeat')throw Error(tr('Usa la salida Luego para empezar una segunda repetición.'));
   if(owners.has(id))throw Error(tr('La acción pertenece a otra repetición. Duplica el paso para reutilizarlo.'));
   owners.set(id,loop.id);
  }
 }
 for(const src of f.nodes)for(const p of ports(src)){
  if(!src[p])continue;
  const owner=p==='body'?src.id:owners.get(src.id);
  if(owner!==owners.get(src[p]))throw Error(tr('La rama Repetir termina sola. Conecta los pasos posteriores a la salida Luego.'));
 }
}
function link(f,id,port,to){
 const n=get(f,id),t=get(f,to);
 if(!n||!ports(n).includes(port)||to!=null&&!t)throw Error(tr('Elige un conector disponible.'));
 if(t&&(t.type==='event'||reachable(f,t).has(id)))throw Error(tr('Ese cable formaría un círculo. Usa Repetir para indicar cuántas veces.'));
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
 if(!node||node.id!==patch.id||node.type!==patch.type)throw Error(tr('No se encontró el paso que quieres editar.'));
 const copy={nodes:f.nodes.map(n=>n.id===id?{...patch}:n)};
 for(const child of targets(copy,patch))if(reachable(copy,child).has(id))throw Error(tr('Esa conexión formaría un círculo. Usa Repetir.'));
 checkLoops(copy);
 Object.assign(node,patch);
 if(node.type==='event'&&node.event!=='packSettingChange'){delete node.setting;delete node.kind}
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
 if(f.nodes.length>=40)throw Error(tr('Este evento admite hasta 40 nodos. Agrupa las acciones en una secuencia.'));
 const src=get(f,from);
 if(!src||!ports(src).includes(port))throw Error(tr('Elige otra salida.'));
 if(payload.type==='repeat'&&inLoop(f,from,port))throw Error(tr('Usa la salida Luego para empezar una segunda repetición.'));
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
 if(!n||n.type==='event')throw Error(tr('El inicio siempre debe estar presente.'));
 for(const x of f.nodes)for(const p of ports(x))if(x[p]===id){
  if(n.next)x[p]=n.next;
  else delete x[p];
 }
 f.nodes.splice(f.nodes.indexOf(n),1);
}
function legacy(o){
 const n=o.action==='xp'?{type:'xp',amount:Number(o.amount)}:{type:o.action||'message',message:o.message||tr('¡Bienvenido!')};
 return {v:1,nodes:[{type:'event',event:o.event||'spawn',id:'n1',x:0,y:0,next:'n2'},{...n,id:'n2',x:0,y:174}]};
}
function template(key,material){
 const item=material?.id||values.item;
 const gem=material?.name||tr('amatista');
 const start=event=>({type:'event',event,id:'n1',next:'n2'});
 const effect={...newStep('effect'),id:'n3'};
 const sets={
  welcome:[tr('Bienvenida'),[start('spawn'),{...newStep('message'),id:'n2',next:'n3'},{...newStep('sound'),id:'n3'}]],
  gift:[tr('Premio al minar'),[start('break'),{type:'block',value:material?.id||'minecraft:stone',id:'n2',next:'n3'},{...newStep('xp'),id:'n3'}]],
  gem:[tr('Poder de ')+gem,[start('sneak'),{type:'item',value:item,id:'n2',next:'n3'},effect]],
  ability:[tr('Habilidad con interruptor'),[start('use'),{...newStep('setting'),setting:material?.setting,id:'n2',next:'n3'},effect]],
  power:[tr('Habilidad con recarga'),[start('sneak'),{type:'item',value:item,id:'n2',next:'n3'},
   {...newStep('cooldown'),id:'n3',next:'n4',otherwise:'n5'},{...effect,id:'n4'},{id:'n5',type:'bar',message:tr('Espera a que se recargue.')}]],
  rescue:[tr('Rescate'),[start('hurt'),{...newStep('health'),id:'n2',next:'n3',otherwise:'n4'},{...effect,value:'regeneration',seconds:5},{type:'bar',id:'n4',message:tr('Vigila tu salud.')}]],
  sparks:[tr('Corazones'),[start('sneak'),{...newStep('repeat'),id:'n2',body:'n3'},{...newStep('particle'),id:'n3',next:'n4'},{type:'wait',id:'n4',seconds:1}]],
  empty:[tr('Mi evento'),[{type:'event',event:'spawn',id:'n1'}]]
 };
 const [label,nodes]=sets[key];
 const flow={v:1,nodes};
 arrange(flow);
 return {name:label.slice(0,56),flow};
}
function summary(o){
 if(!o.flow)return MobileEvents.events.find(e=>e.id===o.event)?.label||tr('Evento');
 const f=o.flow;
 return events[root(f).event]+' · '+f.nodes.length+(f.nodes.length===1?tr(' nodo'):tr(' nodos'));
}
const portName=(n,p)=>n.type==='repeat'?(p==='body'?tr('Repetir'):tr('Luego')):conditions.includes(n.type)?(p==='next'?tr('Sí'):tr('No')):tr('Después');
globalThis.FlowModel={clone,ports,conditions,effects,sounds,particles,events,titles,newStep,describe,get,root,reachable,link,canLink,update,inLoop,nextId,arrange,insert,remove,legacy,template,summary,portName};
})();
