// Bridge Mobile · IMe · GPL-3.0
'use strict';
const assert=require('node:assert/strict');
for(const file of ['blocks','entity','events','flow-engine','flow-model','recipes','pixel-art','art-files',
 'creation-files','template-model','template-starters','template-controls'])require('../app/assets/'+file+'.js');

const {render,keys}=MobileTemplateControls;
const cards=[...MobileTemplateStarters.list(),...MobileTemplateStarters.community()];
const card=id=>cards.find(t=>t.id===id);
const project=[
 {kind:'block',options:{name:'Roca brillante',namespace:'mi',slug:'roca'}},
 {kind:'item',options:{name:'Gema lunar',namespace:'mi',slug:'gema',stack:16}}
];
CreationFiles.records=pr=>pr;
function panel(t,pr=project,included=false){
 const inputs=new Map();
 let changes=0;
 function input(parent,label,value,update,options){
  const x={label,value,update,options};
  assert(!inputs.has(label),'Etiqueta repetida · '+label);
  inputs.set(label,x);
  return x;
 }
 const el=()=>({setAttribute(k,v){if(k==='aria-label')inputs.set(v,this)}});
 const combo=(parent,label,options,value,update)=>input(parent,label,value,update,options);
 const {read}=render({parent:{},t,pr,included,el,combo,field:input,check:input,notify(){changes++}});
 function build(){
  const {template,bindings}=read();
  return MobileTemplateModel.materialize(template,{bindings});
 }
 return {inputs,read,build,changes:()=>changes};
}

// The gallery opens without requiring an existing project material.
for(const t of cards){
 const p=panel(t,null,true);
 assert.equal(p.changes(),0);
 assert.deepEqual(p.read().template,t);
 assert.notEqual(p.read().template.options,t.options);
 assert.ok(t.fields.every(id=>keys(t.kind,t.options).some(k=>k.id===id)));
 p.build();
}
assert.deepEqual(keys('script',{action:'xp',amount:'8'}).map(k=>k.id),['xp']);
const power=card('power'),original=JSON.stringify(power),p=panel(power,project,true);
assert.equal(p.build().flow.nodes[1].value,'mi:gema');
assert.equal(panel(power).build().flow.nodes[1].value,'minecraft:amethyst_shard');
assert.equal(panel(card('salto_de_luna'),project,true).build().flow.nodes[1].value,'minecraft:feather');
p.inputs.get('Objeto en la mano').update('minecraft:emerald');
p.inputs.get('Efecto').update('speed');
p.inputs.get('Duración en segundos').update('55');
p.inputs.get('Nivel').update('3');
p.inputs.get('Segundos de recarga').update('8');
assert.equal(p.changes(),5);
const {nodes}=p.build().flow;
assert.equal(nodes[1].value,'minecraft:emerald');
assert.equal(nodes[2].seconds,8);
assert.equal(nodes[3].value,'speed');
assert.equal(nodes[3].seconds,55);
assert.equal(nodes[3].level,3);
assert(!p.inputs.has('Texto sobre la barra'));
p.read().template.options.flow.nodes[3].seconds=1;
assert.equal(p.build().flow.nodes[3].seconds,55);
p.inputs.get('Duración en segundos').update('');
assert.throws(p.read,/durar/);
assert.equal(JSON.stringify(power),original);

// Imported resources must be bound across nodes and sequences in one step.
const flow={v:1,nodes:[
 {type:'event',id:'n1',event:'break',next:'n2'},
 {type:'block',id:'n2',value:'plantilla:bloque_2',next:'n3'},
 {type:'item',id:'n3',value:'plantilla:objeto_1',next:'n4'},
 {type:'effect',id:'n4',value:'speed',level:1,seconds:3,next:'n5'},
 {type:'call',id:'n5',key:'n1'}
],functions:[{name:'Premio',id:'n1',steps:[
 {type:'give',value:'plantilla:objeto_1',amount:1},
 {type:'effect',value:'regeneration',level:2,seconds:4},
 {type:'bar',message:'¡Premio!'}
]}]};
FlowModel.arrange(flow);
const imported=MobileTemplateModel.create('script',{name:'Premio',flow},{fields:['duration','message']});
const q=panel(imported);
assert.throws(q.read,/Bloque 2/);
const block=q.inputs.get('Bloque · Bloque 2');
assert(!block.options.some(x=>x.id==='mi:gema'||x.id==='minecraft:emerald'));
block.update('mi:roca');
assert.throws(q.read,/Objeto 1/);
q.inputs.get('Objeto en la mano · Objeto que se entrega · Objeto 1').update('minecraft:diamond');
q.inputs.get('Duración en segundos · paso 4').update('10');
q.inputs.get('Duración en segundos · Premio · acción 2').update('30');
q.inputs.get('Texto sobre la barra').update('¡Tesoro!');
const {flow:changed}=q.build();
assert.equal(changed.nodes[1].value,'mi:roca');
assert.equal(changed.nodes[2].value,'minecraft:diamond');
assert.equal(changed.functions[0].steps[0].value,'minecraft:diamond');
assert.equal(changed.nodes[3].seconds,10);
assert.equal(changed.functions[0].steps[1].seconds,30);
assert.equal(changed.functions[0].steps[2].message,'¡Tesoro!');
assert.deepEqual(imported.options.flow,flow);

const recipe=MobileTemplateModel.create('recipe',{name:'Receta',mode:'shaped',count:2,result:'plantilla:objeto_1',
 grid:['plantilla:bloque_2',null,'plantilla:bloque_2',null,null,null,null,null,null]},{fields:['count']});
const r=panel(recipe);
assert.throws(r.read,/Objeto 1/);
r.inputs.get('Resultado · Objeto 1').update('mi:gema');
assert.throws(r.read,/Bloque 2/);
r.inputs.get('Ingrediente × 2 · Bloque 2').update('minecraft:iron_ingot');
r.inputs.get('Cantidad que se fabrica').update('17');
assert.throws(r.read,/1 y 16/);
r.inputs.get('Cantidad que se fabrica').update('16');
assert.equal(r.build().result,'mi:gema');
assert.equal(r.build().count,16);
assert.deepEqual(r.build().grid.slice(0,3),['minecraft:iron_ingot',null,'minecraft:iron_ingot']);

const i=panel(card('anillo_solar'));
i.inputs.get('Objetos por pila').update('64');
i.inputs.get('Brillo de encantamiento').update(false);
assert.equal(i.build().stack,64);
assert.equal(i.build().shiny,false);
const b=panel(card('farol_nocturno'));
const light=b.inputs.get('Luz emitida');
light.value='0';light.oninput();
assert.equal(b.build().light,0);
const e=panel(card('vigia_de_cobre'));
e.inputs.get('Movimiento').update('0.35');
assert.equal(e.build().speed,0.35);
console.log('Template controls OK · gallery, bindings, sequences, recipes and independent copies');
