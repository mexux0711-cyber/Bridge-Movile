const assert = require('node:assert/strict');
require('../app/assets/blocks.js');
const {block, item} = globalThis.BedrockBasics;
const opts = {name:' Cristal "azul" ',id:'taller:cristal',light:0,seconds:1.5,stack:64,shiny:false};
for (const [kind,gen] of Object.entries({block,item})) {
  assert.equal(new Set(gen.textures.map(t=>t.id)).size,12);
  for (const t of gen.textures) {
    const o = {...opts,texture:t.id};
    const data = JSON.parse(JSON.stringify(gen.build(o)));
    const obj = data['minecraft:'+kind];
    assert.equal(data.format_version,'1.21.90');
    assert.equal(obj.description.identifier,o.id);
    const c = obj.components;
    if(kind==='block'){
      assert.equal(c['minecraft:material_instances']['*'].texture,t.id);
      assert.equal(c['minecraft:geometry'],'minecraft:geometry.full_block');
      assert.equal(c['minecraft:display_name'],o.name.trim());
      assert.equal(c['minecraft:destructible_by_mining'].seconds_to_destroy,1.5);
      assert.equal(c['minecraft:light_emission'],0);
      assert.equal(gen.build({...o,light:15})['minecraft:block'].components['minecraft:light_emission'],15);
      for (const v of [-1,16,1.2,NaN]) assert.throws(()=>gen.build({...o,light:v}));
      for (const v of [0,-1,Infinity,'']) assert.throws(()=>gen.build({...o,seconds:v}));
    } else {
      assert.equal(c['minecraft:icon'].textures.default,t.id);
      assert.equal(c['minecraft:display_name'].value,o.name.trim());
      for (const stack of [1,16,64]) for(const shiny of [false,true]){
        const actual=gen.build({...o,stack,shiny})['minecraft:item'].components;
        assert.equal(actual['minecraft:max_stack_size'],stack);
        assert.equal(actual['minecraft:glint'],shiny);
      }
      assert.throws(()=>gen.build({...o,stack:65}));
      assert.throws(()=>gen.build({...o,shiny:'false'}));
    }
    for(const change of [{id:'example:../bad'}, {id:'minecraft:vanilla'}, {name:' '}, {texture:'not_in_atlas'}])
      assert.throws(()=>gen.build({...o,...change}));
  }
}
console.log('Passed 24 texture cases plus controls and invalid inputs');
