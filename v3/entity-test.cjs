'use strict';
require('../app/assets/entity.js');
const assert=require('node:assert/strict');
const {textures,build}=globalThis.MobileEntity;
const opts={id:'taller:mini',name:'Mini',speed:0.2,health:20,texture:'copper_block'};
let runs=0;
for(const t of textures)for(const speed of [0,0.2,0.5])for(const health of [1,200]){
 const files=JSON.parse(JSON.stringify(build({...opts,speed,health,texture:t.id})));
 const behavior=files['BP/entities/mini.json']['minecraft:entity'];
 const client=files['RP/entity/mini.entity.json']['minecraft:client_entity'].description;
 const geometry=files['RP/models/entity/mini.geo.json']['minecraft:geometry'][0];
 const c=behavior.components;
 assert.equal(client.identifier,opts.id);
 assert.equal(behavior.description.identifier,opts.id);
 assert.equal(c['minecraft:health'].value,health);
 assert.equal(client.geometry.default,geometry.description.identifier);
 assert.equal(client.textures.default,'textures/blocks/'+t.id);
 assert.equal(client.spawn_egg.base_color,t.color);
 assert.equal(Object.keys(files).length,speed?4:3);
 const bones=geometry.bones.map(b=>b.name);
 for(const b of geometry.bones){
  if(b.parent)assert(bones.includes(b.parent));
  for(const cube of b.cubes)for(const face of Object.values(cube.uv))
   for(const i of [0,1])assert(face.uv[i]>=0&&face.uv[i]+face.uv_size[i]<=16);
 }
 if(speed){
  assert.equal(c['minecraft:movement'].value,speed);
  const walk=files['RP/animations/mini.animation.json'].animations[client.animations.walk];
  assert(walk.loop);
  for(const k of Object.keys(walk.bones))assert(bones.includes(k));
 }else{
  assert(!client.animations && !c['minecraft:behavior.random_stroll'] && !c['minecraft:movement']);
 }
 runs++;
}
for(const bad of [{health:0},{health:201},{health:1.2},{id:'a:../b'},{id:'minecraft:zombie'},{texture:'../bad'},{speed:-0.1},{speed:0.51},{speed:NaN}]){
 assert.throws(()=>build({...opts,...bad}));runs++;
}
console.log(runs+' entity cases passed');
