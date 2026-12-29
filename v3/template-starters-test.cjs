// Bridge Mobile · IMe · GPL-3.0
'use strict';
const assert=require('node:assert/strict');
for(const file of ['blocks','entity','events','flow-engine','flow-model','flow-preview','recipes',
 'pixel-art','art-files','creation-files','template-model','template-controls','template-starters'])require('../app/assets/'+file+'.js');

const local=MobileTemplateStarters.list(), gallery=MobileTemplateStarters.community();
const all=[...local,...gallery], cards=new Map(all.map(t=>[t.id,t]));
assert.equal(cards.size,all.length);
assert.equal(new Set(all.map(t=>t.name)).size,all.length);
assert.equal(local.length,14);
assert.equal(gallery.length,4);
const original={
 gem:'Visión nocturna',power:'Habilidad con recarga',rescue:'Rescate',
 gift:'Premio al minar',sparks:'Corazones',welcome:'Bienvenida'
};
for(const [key,name] of Object.entries(original)){
 const t=local.find(t=>t.id===key);
 assert.equal(t.name,name);
 assert.deepEqual(t.options.flow,FlowModel.template(key).flow);
}

// Every entry works in a new project, even after a trip through JSON.
const artwork=new Set();
for(const t of all){
 assert.equal(t.author,'IMe');
 assert.equal(t.license,'GPL-3.0-only');
 assert.equal(t.name,t.options.name);
 assert.ok(!('namespace' in t.options||'slug' in t.options));
 assert.ok(t.fields.length);
 const available=MobileTemplateControls.keys(t.kind,t.options).map(f=>f.id);
 assert.ok(t.fields.every(id=>available.includes(id)),t.name);
 assert.deepEqual(MobileTemplateModel.refs(t),[]);
 const copy=MobileTemplateModel.parse(JSON.stringify(t));
 assert.deepEqual(copy,t);
 const o=MobileTemplateModel.materialize(copy,{namespace:'destino'});
 assert.equal(o.slug,CreationFiles.slug(t.name));
 o.id=o.namespace+':'+o.slug;
 if(t.kind==='script'){
  assert.match(MobileFlowEngine.build(o),/world\.afterEvents\./);
  const types=o.flow.nodes.map(n=>n.type);
  const expected=types.includes('effect')?['effect','duration','level']:[];
  for(const field of ['cooldown','message','repeat','xp'])if(types.includes(field))expected.push(field);
  assert.deepEqual(t.fields,expected);
 }else if(t.kind==='recipe'){
  assert.deepEqual(t.fields,['count']);
  const recipe=MobileRecipes.build(o)['minecraft:recipe_'+o.mode];
  assert.deepEqual(recipe.result,{item:o.result,count:o.count});
  if(t.id==='cofre_de_viaje')assert.deepEqual(recipe.pattern,['ABA','B B','ABA']);
  else assert.deepEqual(recipe.ingredients.map(x=>x.item),['minecraft:oak_log','minecraft:honeycomb']);
 }else if(t.kind==='entity'){
  assert.deepEqual(t.fields,['health','speed']);
  const files=MobileEntity.build(o);
  assert.equal(files['BP/entities/'+o.slug+'.json']['minecraft:entity'].description.identifier,o.id);
  assert.equal(!!files['RP/animations/'+o.slug+'.animation.json'],o.speed>0);
 }else{
  const block=t.kind==='block';
  assert.deepEqual(t.fields,block?['light','seconds']:['stack','shiny']);
  MobileArt.validate(o,t.kind);
  assert.equal(o.art.length,16*16*8);
  artwork.add(o.art);
  const raw=ArtFiles.apply(t.kind,o,BedrockBasics[t.kind].build(o));
  const {description,components}=raw['minecraft:'+t.kind];
  assert.equal(description.identifier,o.id);
  const texture=block?components['minecraft:material_instances']['*'].texture:components['minecraft:icon'].textures.default;
  assert.ok(texture.endsWith('_destino_'+o.slug));
 }
}
assert.equal(artwork.size,6);
assert.equal(cards.get('anillo_solar').options.shiny,true);
assert.equal(cards.get('farol_nocturno').options.light,14);

// Use the supplied ring in place of amethyst without modifying the starter.
const power=MobileTemplateModel.materialize(cards.get('power'),{
 namespace:'destino',bindings:{'minecraft:amethyst_shard':'destino:anillo_solar'}
});
const script=MobileFlowEngine.build(power);
assert.match(script,/destino:anillo_solar/);
assert.doesNotMatch(script,/minecraft:amethyst_shard/);

const simulate=(id,answers,player={})=>MobileFlowPreview.trace(cards.get(id).options.flow,answers,player);
const mine=player=>simulate('racha_minera',[true],player);
const first=mine(), second=mine(first.player), third=mine(second.player);
assert.equal(simulate('racha_minera',[false]).actions,0);
assert.equal(second.player.values.get('racha_de_roca'),2);
assert.ok(!second.steps.some(s=>s.node.type==='xp'));
assert.deepEqual(third.steps.slice(-4).map(s=>s.node.type),['xp','call','sound','bar']);
assert.equal(third.player.values.get('racha_de_roca'),0);
assert.equal(mine(third.player).player.values.get('racha_de_roca'),1);
assert.equal(first.player.values.get('racha_de_roca'),1);

const jump=player=>simulate('salto_de_luna',[true,true],player);
const night=jump();
assert.equal(simulate('salto_de_luna',[false]).actions,0);
assert.equal(simulate('salto_de_luna',[true,false]).steps.at(-1).node.type,'bar');
assert.equal(night.steps.at(-1).node.value,'jump_boost');
assert.equal(jump({...night.player,elapsed:19}).steps.at(-1).node.type,'bar');
assert.equal(jump({...night.player,elapsed:20}).steps.at(-1).node.value,'jump_boost');
assert.deepEqual(all,[...MobileTemplateStarters.list(),...MobileTemplateStarters.community()]);
console.log('Template starters passed. 14 offline entries, 4 gallery entries, artwork, generators and virtual players.');
