// IMe · Bridge Mobile · GPL-3.0
'use strict';
const assert=require('node:assert/strict');
for(const file of ['pack-rules','blocks','entity','events','flow-engine','flow-model','recipes','pixel-art','creation-files','template-model'])
 require('../app/assets/'+file+'.js');
const T=MobileTemplateModel;
const clone=FlowModel.clone;
const roundTrip=t=>assert.deepEqual(T.parse(JSON.stringify(t)),t);
function invalid(original,mutate){
 const t=clone(original);
 mutate(t);
 assert.throws(()=>T.parse(JSON.stringify(t)),Error);
}

// Only the parameters for the selected workshop tab travel with a card.
const source={namespace:'privado',slug:'secreto',name:'Ópalo del río',texture:'amethyst_shard',
 stack:16,shiny:true,art:'1a2b3cff'.repeat(256),speed:0.2,health:20,seconds:1.5,light:7,
 event:'spawn',action:'bar',message:'Mensaje privado',templateCredits:['privado'],projectPath:'/privado',token:'privado'};
const item=T.create('item',source,{description:'Con brillo',fields:['stack','shiny']});
assert.deepEqual(item,{
 format:'bridge-template/1',id:'opalo_del_rio',version:1,kind:'item',name:'Ópalo del río',
 description:'Con brillo',category:'Objeto',level:'Básico',minVersion:'1.21.130',
 author:'',license:'',credits:[],options:{name:source.name,texture:source.texture,stack:16,shiny:true,art:source.art},
 fields:['stack','shiny']
});
roundTrip(item);
const block=T.create('block',{...source,texture:'amethyst_block'});
assert.deepEqual(Object.keys(block.options).sort(),['art','light','name','seconds','texture']);
roundTrip(block);
const mob=T.create('entity',{...source,texture:'copper_block'});
assert.deepEqual(mob.options,{name:source.name,texture:'copper_block',health:20,speed:0.2});
roundTrip(mob);
assert.equal(T.create('item',{texture:source.texture,stack:1,shiny:false},{name:'Gema'}).options.name,'Gema');
assert.equal(T.materialize(item,{name:'7 luces'}).slug,'item_7_luces');
assert.equal(T.create('item',{...source,name:'Constructor'}).id,'item_constructor');
const local={name:'Luz',namespace:'isla',slug:'luz'};
assert.deepEqual(T.materialize(block,local),{...block.options,...local});
assert.throws(()=>T.materialize(item,{...local,slug:'../otro'}));
assert.throws(()=>T.materialize(item,{...local,namespace:'minecraft'}));
assert.throws(()=>T.materialize(item,{...local,name:'Inválido#'}));
invalid(item,t=>t.options.stack=5);
invalid(item,t=>t.options.shiny=1);
invalid(item,t=>t.options.art='00000000'.repeat(256));
invalid(item,t=>t.options.art='ffffff7f'.repeat(256));
invalid(block,t=>t.options.art='00000000'+t.options.art.slice(8));
invalid(block,t=>t.options.light=16);
invalid(block,t=>t.options.seconds=0);
invalid(block,t=>t.options.seconds=10.1);
invalid(block,t=>t.options.seconds=1.25);
invalid(mob,t=>t.options.health=-1);
invalid(mob,t=>t.options.speed=1);
invalid(mob,t=>t.options.speed=0.13);
invalid(mob,t=>t.options.texture='../../textures/blocks/stone.png');

const iron='minecraft:iron_ingot', opal='valle:opalo', dust='valle:polvo';
const recipe=T.create('recipe',{...source,mode:'shaped',grid:[null,opal,null,opal,iron,opal,null,opal,null],
 result:dust,count:32,labels:{[opal]:'Nombre privado'}},{
 id:'receta-unica_1',name:'Fabricar polvo',version:2,category:'Recetas',minVersion:'1.26.70',
 level:'Intermedio',author:'IMe',license:'GPL-3.0-only',credits:['Otra receta · Ana · CC0'],fields:['count']
});
roundTrip(recipe);
assert.equal(recipe.options.name,source.name);
assert.ok(!JSON.stringify(recipe).includes('privado'));
assert.deepEqual(T.refs(recipe),[{id:opal,kind:'item'},{id:dust,kind:'item'}]);
const saved=clone(recipe);
const bindings={[opal]:dust,[dust]:'isla:brillo',[iron]:'minecraft:stick'};
const made=T.materialize(recipe,{...local,bindings});
assert.deepEqual(made.grid,[null,dust,null,dust,'minecraft:stick',dust,null,dust,null]);
assert.equal(made.result,'isla:brillo');
assert.deepEqual(made.labels,{});
assert.deepEqual(recipe,saved);
assert.throws(()=>T.materialize(recipe,{...local,bindings:{[opal]:dust}}),/valle:polvo/);
assert.throws(()=>T.materialize(recipe,{...local,bindings:{...bindings,[dust]:'minecraft:ender_pearl'}}),/16/);
assert.throws(()=>T.materialize(recipe,{...local,bindings:{...bindings,[opal]:'privado:../../otro'}}));
assert.throws(()=>T.materialize(recipe,{...local,bindings:{...bindings,[opal]:{id:opal}}}));
invalid(recipe,t=>t.options.labels={[opal]:'Secreto'});
invalid(recipe,t=>t.options.grid[0]={id:opal});
invalid(recipe,t=>t.options.grid.fill(null));
invalid(recipe,t=>t.options.grid.pop());
invalid(recipe,t=>t.options.result='minecraft:desconocido');
invalid(recipe,t=>t.options.count=65);

for(const key of ['power','gift','gem','welcome','rescue','sparks']){
 const o=FlowModel.template(key);
 const t=T.create('script',o);
 assert.deepEqual(T.refs(t),[]);
 const m=T.materialize(t,local);
 assert.deepEqual(m.flow,o.flow);
 assert.notEqual(m.flow.nodes,t.options.flow.nodes);
 assert.notEqual(t.options.flow.nodes,o.flow.nodes);
 roundTrip(t);
}
for(const action of ['bar','message','xp']){
 const legacy={...source,action,amount:3,message:'¡Has reunido 3/5 objetos!'};
 const t=T.create('script',legacy);
 assert.deepEqual(t.options,{name:source.name,flow:FlowModel.legacy(legacy)});
 roundTrip(t);
}
for(const type of Object.keys(FlowModel.titles)){
 if(['event','repeat','call'].includes(type))continue;
 const flow={v:1,nodes:[{id:'n1',type:'event',event:'break',next:'n2'},
  {...FlowModel.newStep(type),id:'n2',next:'n3'},{id:'n3',type:'xp',amount:2}]};
 if(MobileFlowEngine.usesSetting(flow.nodes[1]))flow.nodes[1].setting='example:enabled';
 FlowModel.arrange(flow);
 roundTrip(T.create('script',{name:'Evento',flow}));
}
const flow={v:1,nodes:[
 {id:'n1',type:'event',event:'break',x:-3.5,y:-70,next:'n2'},
 {id:'n2',type:'item',value:opal,x:8,y:100,next:'n3'},
 {id:'n3',type:'block',value:opal,x:8,y:270,next:'n4'},
 {id:'n4',type:'call',key:'n1',x:8,y:420,next:undefined}
],functions:[{id:'n1',name:'Premio',steps:[
 {type:'give',value:dust,amount:3},{type:'give',value:iron,amount:1},{type:'message',message:'¡Un premio para ti!'}
]}]};
const event=T.create('script',{name:'Celebración',flow});
roundTrip(event);
assert.deepEqual(event.options.flow,clone(flow));
assert.deepEqual(T.refs(event),[{id:opal,kind:'block'},{id:dust,kind:'item'}]);
const material=T.materialize(event,{...local,bindings});
assert.equal(material.flow.nodes[1].value,dust);
assert.equal(material.flow.nodes[2].value,dust);
assert.equal(material.flow.functions[0].steps[0].value,'isla:brillo');
assert.equal(material.flow.functions[0].steps[1].value,'minecraft:stick');
assert.equal(flow.nodes[1].value,opal);
material.flow.functions[0].name='Otra cosa';
assert.equal(event.options.flow.functions[0].name,'Premio');
assert.throws(()=>T.materialize(event,{...local,bindings:{[opal]:opal}}),/valle:polvo/);
const anonymous=T.create('script',T.materialize(event,{...local,bindings:{[opal]:'plantilla:bloque_1',[dust]:'plantilla:objeto_2'}}),
 {...event,author:'IMe',license:'GPL-3.0-only'});
assert.ok(!JSON.stringify(anonymous).includes('valle:'));
roundTrip(anonymous);

// Reject untrusted storage metadata, paths, code, cycles and prototype keys at any depth.
for(const mutate of [
 t=>t.path='assets/main.js',t=>t.options.slug='oculto',t=>t.options.flow.namespace='privado',
 t=>t.options.flow.nodes[0].handler='alert(1)',t=>t.options.flow.nodes[1].value='valle:/ruta',
 t=>t.options.flow.nodes[0].amount=1,t=>t.options.flow.nodes[0].x=1e20,
 t=>t.options.flow.nodes[0].next='n1',t=>t.options.flow.nodes[1].next='n15',
 t=>t.options.flow.nodes[3].type='eval',t=>t.options.flow.nodes[3].key='n2',
 t=>t.options.flow.functions[0].owner='privado',t=>t.options.flow.functions[0].steps[0].id='n1',
 t=>t.options.flow.functions[0].steps[1].value='a:b/../c',
 t=>t.options.flow.functions[0].steps[2].message='<script>alert(1)</script>',
 t=>t.options.flow.functions[0].steps[0].constructor='privado',t=>t.options.flow.functions[0].steps[0].value={},
 t=>t.options.flow.functions[0].steps[2].message='javascript:alert(1)',
 t=>t.options.flow.functions[0].steps[2].private={a:1},t=>t.options.flow='alert(1)',
 t=>t.options.script='alert(1)',t=>t.options.flow.nodes[1].otherwise={},
 t=>t.options.flow.nodes[2].otherwise='n2'
])invalid(event,mutate);
for(const [key,value] of Object.entries({
 format:'bridge-template/2',kind:'constructor',id:'../privado',version:1.2,minVersion:'1.21.12',level:'Experto',
 category:'a'.repeat(41),author:'C:\\persona',description:'file:///ruta',name:'',license:'https://sitio.com',
 credits:[{file:'datos'}],fields:['constructor'],options:null
}))invalid(item,t=>t[key]=value);
invalid(item,t=>t.fields=['stack','stack']);
invalid(item,t=>t.fields=['flow.nodes[0]']);
invalid(item,t=>t.options.namespace='privado');
invalid(item,t=>t.options.art={});
invalid(item,t=>t.version=0);
invalid(item,t=>t.version=Number.MAX_SAFE_INTEGER+1);
roundTrip({...item,version:1000000});
assert.throws(()=>T.parse('{"__proto__":{"x":true},'+JSON.stringify(item).slice(1)));
assert.equal({}.x,undefined);
assert.throws(()=>T.parse('{}{}'));
assert.throws(()=>T.parse(JSON.stringify([item])));
assert.throws(()=>T.parse(null));
const json=JSON.stringify(item);
const padded=json.padEnd(T.MAX_BYTES-Buffer.byteLength(json)+json.length);
assert.deepEqual(T.parse(padded),item);
assert.throws(()=>T.parse(padded+' '),/96 KiB/);
const cycle=clone(item);
cycle.options.art=cycle;
assert.throws(()=>T.validate(cycle),/datos/);
const getters=clone(event);
let activated=false;
Object.defineProperty(getters.options.flow.nodes[1],'value',{get(){activated=true}});
assert.throws(()=>T.validate(getters));
const dangerous=clone(item);
dangerous.credits.toJSON=()=>{activated=true};
assert.throws(()=>T.validate(dangerous));
assert.equal(activated,false);
console.log('Template model passed. Types, bindings, privacy, limits, and validation.');
