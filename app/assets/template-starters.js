// Bridge Mobile · IMe · GPL-3.0. Offline examples and original gallery contributions.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);

// Each dot is transparent. The workshop keeps the original pixels editable.
function sprite(colors,rows){
 const palette=['00000000',...colors.split(' ').map(c=>c+'ff')];
 return rows.join('').split('').map(p=>palette[p==='.'?0:Number(p)]).join('');
}
// Quarter tiles meet at the edges even when a wall repeats the texture.
function tile(colors,quarter){
 const halves=quarter.map(row=>row+[...row].reverse().join(''));
 return sprite(colors,[...halves,...halves.slice().reverse()]);
}
const ring=sprite('452133 8f402b d97827 ffa527 ffd75b fff09b fffde1 e34c27 ff8a35',[
 '.......11.......',
 '....1.1551.1....',
 '...1515775151...',
 '....15765451....',
 '...1554993451...',
 '..157518831451..',
 '.15762122113451.',
 '.17621....12341.',
 '15621......13431',
 '15431......14531',
 '14531......15641',
 '.13441....15641.',
 '.12345111156421.',
 '..123455665321..',
 '....12233321....',
 '......1111......'
]);
const key=sprite('112b36 195759 299780 5adba2 a0f9bf eaffdb a25d2c e89737 ffe482',[
 '..........111...',
 '........114541..',
 '.......14566541.',
 '.......15433451.',
 '......154311341.',
 '......144311351.',
 '......123444431.',
 '.....199123321..',
 '....19871.111...',
 '...198791.......',
 '..1987191.......',
 '.1987911........',
 '1987191.........',
 '1871.1..........',
 '.11.............',
 '................'
]);
const lantern=tile('10192c 243650 425d72 9b6940 f8ba59 247caa 41cfea a3ffff fffef1',[
 '12332144','25542135','35412663','34126776',
 '22167887','11678898','43678999','45367899'
]);
const coral=tile('163949 185869 309495 63c4af 973a54 ed6a66 ff9981 ffdbad fff0cf',[
 '12212112','28431234','24325678','13256787',
 '21567875','12678752','13787523','24875234'
]);
const feather=sprite('1e2749 3c488b 536ae2 55b1f1 7be7fa ddefff fffce1 b37fdb 764daa',[
 '...........1111.',
 '.........114561.',
 '........1456651.',
 '.......14576561.',
 '......14576451..',
 '.....14576411...',
 '....144764451...',
 '....13764451....',
 '...11374441.....',
 '..13376411......',
 '..1976881.......',
 '..176991........',
 '.176111.........',
 '1561............',
 '111.............',
 '................'
]);
const sunflower=tile('153429 226343 439549 88c14c 623225 99512d e59123 ffd639 fff195',[
 '12432112','21211778','42178189','31789198',
 '21899887','11798565','17898556','28987565'
]);

const controls={
 item:['stack','shiny'],block:['light','seconds'],entity:['health','speed'],recipe:['count']
};
const category={item:'Objetos',block:'Bloques',entity:'Gólems',recipe:'Recetas',script:'Eventos'};
function card(kind,id,name,description,options,level='Básico',fields=controls[kind]){
 return MobileTemplateModel.create(kind,{name,...options},{
  id,version:1,name,description,category:category[kind],level,minVersion:'1.21.130',
  author:'IMe',license:'GPL-3.0-only',credits:[],fields:[...fields]
 });
}

function event(key,name,description,level,fields){
 const {flow}=FlowModel.template(key);
 return card('script',key,name,description,{flow},level,fields);
}
function list(){
 const entries=[
  card('item','anillo_solar',tr('Anillo solar'),tr('Crea esta joya dorada y elígela en Visión nocturna para usarla en lugar de la amatista.'),{
   art:ring,texture:'gold_ingot',stack:1,shiny:true
  }),
  card('block','farol_nocturno',tr('Farol nocturno'),tr('Un farol azul que emite luz de nivel 14 de día y de noche.'),{
   art:lantern,texture:'glowstone',light:14,seconds:1.2
  }),
  event('gem',tr('Visión nocturna'),tr('Elige qué objeto debes tener en la mano al agacharte para ver en la oscuridad.'),
   'Básico',['effect','duration','level']),
  card('entity','explorador_de_amatista',tr('Explorador de amatista'),tr('Un pequeño gólem violeta que pasea despacio. Incluye su huevo de aparición.'),{
   texture:'amethyst_block',speed:0.1,health:16
  }),
  card('recipe','cofre_de_viaje',tr('Cofre de viaje'),tr('Pon cuero en las cuatro esquinas y palos en los lados. Deja el centro libre para fabricar un cofre.'),{
   mode:'shaped',result:'minecraft:chest',count:1,grid:[
    'minecraft:leather','minecraft:stick','minecraft:leather',
    'minecraft:stick',null,'minecraft:stick',
    'minecraft:leather','minecraft:stick','minecraft:leather'
   ]
  }),
  event('power',tr('Habilidad con recarga'),tr('Al agacharte con el objeto elegido recibes un efecto. Si vuelves a intentarlo antes de tiempo, aparece un aviso.'),
   'Intermedio',['effect','duration','level','cooldown']),
  event('rescue',tr('Rescate'),tr('Al recibir daño con tres corazones o menos, recupera vida. Si tienes más, aparece un aviso.'),
   'Intermedio',['effect','duration','level']),
  card('item','llave_de_jade',tr('Llave de jade'),tr('Una llave de jade y latón para aventuras. Elígela en un evento que pida un objeto en la mano.'),{
   art:key,texture:'emerald',stack:16,shiny:false
  }),
  event('gift',tr('Premio al minar'),tr('Al romper piedra recibes cinco puntos de experiencia. Puedes elegir otro bloque.'),
   'Básico',['xp']),
  card('block','baldosa_de_coral',tr('Baldosa de coral'),tr('Forma un suelo de rombos en tonos coral y turquesa. El diseño se repite en todas las caras.'),{
   art:coral,texture:'brick',light:0,seconds:1.5
  }),
  event('sparks',tr('Corazones'),tr('Al pulsar Agacharse aparecen tres corazones con una pausa de un segundo entre ellos.'),
   'Intermedio',['repeat']),
  card('entity','vigia_de_cobre',tr('Vigía de cobre'),tr('Un gólem de cobre que permanece en su sitio. Cambia el movimiento para que pasee.'),{
   texture:'copper_block',speed:0,health:40
  }),
  card('recipe','papel_de_bosque',tr('Papel de bosque'),tr('Combina un tronco de roble y un panal en cualquier posición para obtener cuatro hojas de papel.'),{
   mode:'shapeless',result:'minecraft:paper',count:4,
   grid:[null,null,null,'minecraft:oak_log','minecraft:honeycomb',null,null,null,null]
  }),
  event('welcome',tr('Bienvenida'),tr('Saluda a cada jugador con un mensaje y un sonido al entrar en el mundo.'),
   'Básico',['message'])
 ];
 return entries.map(t=>({...t,category:tr(t.category)}));
}

// These are examples by IMe. The gallery never needs to load executable code.
function community(){
 const streak={v:1,nodes:[
  {id:'n1',type:'event',event:'break',next:'n2'},
  {id:'n2',type:'block',value:'minecraft:cobblestone',next:'n3'},
  {id:'n3',type:'change',op:'add',key:'racha_de_roca',amount:1,next:'n4'},
  {id:'n4',type:'compare',op:'gte',key:'racha_de_roca',amount:3,next:'n5'},
  {id:'n5',type:'change',op:'set',key:'racha_de_roca',amount:0,next:'n6'},
  {id:'n6',type:'xp',amount:8,next:'n7'},
  {id:'n7',type:'call',key:'n1'}
 ],functions:[{id:'n1',name:'Celebrar la racha',steps:[
  {type:'sound',value:'random.levelup'},
  {type:'bar',message:'¡Tres bloques de roca! Has ganado experiencia.'}
 ]}]};
 const leap={v:1,nodes:[
  {id:'n1',type:'event',event:'sneak',next:'n2'},
  {id:'n2',type:'item',value:'minecraft:feather',next:'n3'},
  {id:'n3',type:'night',next:'n4',otherwise:'n5'},
  {id:'n4',type:'cooldown',seconds:20,next:'n6',otherwise:'n7'},
  {id:'n5',type:'bar',message:'La pluma necesita luz de luna.'},
  {id:'n6',type:'effect',value:'jump_boost',level:2,seconds:10},
  {id:'n7',type:'bar',message:'Espera a que la pluma recupere su poder.'}
 ]};
 FlowModel.arrange(streak);
 FlowModel.arrange(leap);
 return [
  card('script','racha_minera','Racha minera','Cada tres bloques de roca que rompas, recibes experiencia. Cada jugador tiene su propio contador.',
   {flow:streak},'Avanzado',['xp']),
  card('item','pluma_celeste','Pluma celeste','Una pluma azul y violeta. Elígela como objeto en Salto de luna para darle una habilidad.',
   {art:feather,texture:'feather',stack:1,shiny:false}),
  card('script','salto_de_luna','Salto de luna','Por la noche, pulsa Agacharse con una pluma en la mano para saltar más alto durante diez segundos.',
   {flow:leap},'Intermedio',['effect','duration','level','cooldown']),
  card('block','mosaico_de_girasoles','Mosaico de girasoles','Decora muros y caminos con flores doradas que emiten una luz suave.',
   {art:sunflower,texture:'gold_block',light:4,seconds:1})
 ];
}
// Compare revisions with the canonical gallery. Translate only exact copies
// of the offline examples. Author-provided titles and messages are data.
let originals;
function present(t){
 if(!globalThis.BridgeLocale)return t;
 originals??=new Map(community().map(x=>[x.id,JSON.stringify(x)]));
 if(originals.get(t.id)!==JSON.stringify(t))return t;
 const copy=FlowModel.clone(t);
 copy.name=tr(t.name);copy.options.name=tr(t.options.name);
 copy.description=tr(t.description);copy.category=tr(t.category);
 const f=copy.options.flow;
 for(const fn of f?.functions||[])fn.name=tr(fn.name);
 for(const n of [...(f?.nodes||[]),...(f?.functions||[]).flatMap(fn=>fn.steps)]){
  if(n.message)n.message=tr(n.message);
 }
 return copy;
}
// These examples define choices. No animation, game rule or sound is
// installed by selecting a template. Pack code decides how to use each value.
function packHint(pack){
 return pack==='BP'?tr('Una elección para todo el mundo. Conecta estos controles a tus eventos.'):
  tr('Cada jugador decide. Usa estas opciones en tus recursos con Molang.');
}
function settings(){
 const toggle=(id,text,value=true)=>({type:'toggle',name:'sample:'+id,text,default:value});
 const slider=(id,text,value)=>({type:'slider',name:'sample:'+id,text,min:0,max:100,step:5,default:value});
 const option=(name,text)=>({name,text});
 const dropdown=(id,text,options)=>({type:'dropdown',name:'sample:'+id,text,options,default:options[1].name});
 const example=(pack,id,name,settings)=>MobileTemplateModel.create('settings',{name,pack,settings},{
  id:'settings_'+id,category:tr('Configuración del addon'),author:'IMe',license:'GPL-3.0-only',
  description:packHint(pack)
 });
 return [
  example('BP','abilities',tr('Habilidades especiales'),[toggle('abilities',tr('Activar habilidades'))]),
  example('BP','difficulty',tr('Modo de dificultad'),[
   dropdown('difficulty',tr('Dificultad'),[option('easy',tr('Fácil')),option('normal',tr('Normal')),option('hard',tr('Difícil'))])
  ]),
  example('BP','spawns',tr('Frecuencia de aparición de entidades'),[slider('spawn_chance',tr('Probabilidad de aparición (%)'),35)]),
  example('BP','mechanics',tr('Mecánicas individuales'),[
   {type:'label',text:tr('Reglas de la partida')},
   toggle('bonus_loot',tr('Botín adicional'),false),toggle('extra_rewards',tr('Premios por explorar'))
  ]),
  example('RP','graphics',tr('Rendimiento gráfico'),[
   dropdown('quality',tr('Calidad gráfica'),[option('low',tr('Baja')),option('medium',tr('Media')),option('high',tr('Alta'))])
  ]),
  example('RP','animations',tr('Animaciones'),[toggle('animations',tr('Activar animaciones'))]),
  example('RP','sound',tr('Configuración de sonidos'),[
   toggle('sounds',tr('Activar sonidos')),slider('volume',tr('Volumen (%)'),80)
  ]),
  example('RP','accessibility',tr('Accesibilidad'),[
   toggle('reduce_motion',tr('Reducir movimiento'),false),toggle('reduce_flashes',tr('Reducir destellos'),true)
  ]),
  example('RP','effects',tr('Efectos visuales'),[{
   type:'multiselect',name:'sample:effects',text:tr('Efectos visibles'),
   options:[option('sparks',tr('Chispas')),option('trails',tr('Estelas')),option('smoke',tr('Humo'))],defaults:['sparks','trails']
  }])
 ];
}
globalThis.MobileTemplateStarters={list,settings,community,present,packHint};
})();
