// Run with node v3/recipes-test.cjs. No downloads or project data required.
'use strict';
const assert=require('node:assert/strict');
require('../app/assets/recipes.js');
const {build,defaults,summary,validateProject}=globalThis.MobileRecipes;
const item='taller:perla', block='taller:muro';
const iron='minecraft:iron_ingot', crystal='minecraft:amethyst_shard';
const base={id:'taller:mesa',name:'Receta de prueba'};
const records=[
 {kind:'script',options:{name:'Saludo'}},
 {kind:'item',options:{namespace:'taller',slug:'perla',name:'Perla lunar',stack:16}},
 {kind:'block',options:{namespace:'taller',slug:'muro',name:'Muro'}}
];
const files={
 'pack/items/perla.json':{'minecraft:item':{description:{identifier:item},components:{'minecraft:max_stack_size':16}}},
 'pack/blocks/muro.json':{'minecraft:block':{description:{identifier:block}}}
};
globalThis.CreationFiles={records:pr=>pr.records,root:()=> 'pack'};
const project={records,fileSystem:{readJSON:async path=>files[path]}};
const config={...base,...defaults(project)};
assert.equal(defaults({records:[]}).result,'minecraft:emerald');
assert.equal(config.result,item);
assert.match(summary(config),/Perla lunar/);
const shaped=o=>build({...config,...o})['minecraft:recipe_shaped'];
const shapeless=o=>build({...config,...o,mode:'shapeless'})['minecraft:recipe_shapeless'];
assert.deepEqual(shaped({}),{
 description:{identifier:base.id},tags:['crafting_table'],pattern:[' A ','ABA',' A '],
 key:{A:{item:iron},B:{item:crystal}},unlock:[{item:iron}],result:{item,count:1}
});
assert.deepEqual(shapeless({count:3}),{
 description:{identifier:base.id},tags:['crafting_table'],
 ingredients:[{item:iron,count:4},{item:crystal,count:1}],unlock:[{item:iron}],result:{item,count:3}
});
for(let mask=1;mask<=511;mask++){
 const grid=Array.from({length:9},(_,i)=>mask&(1<<i)?(i%2?item:block):null);
 const before=grid.slice();
 const {pattern,key}=shaped({grid});
 assert.ok(pattern[0].trim()&&pattern.at(-1).trim());
 assert.ok(pattern.some(s=>s[0]!==' ')&&pattern.some(s=>s.at(-1)!==' '));
 assert.ok(pattern.every(s=>s.length===pattern[0].length));
 const firstRow=Math.floor(grid.findIndex(Boolean)/3);
 const firstCol=[0,1,2].find(i=>grid[i]||grid[3+i]||grid[6+i]);
 const actual=Array(9).fill(null);
 pattern.forEach((s,row)=>[...s].forEach((x,col)=>{
  actual[(firstRow+row)*3+firstCol+col]=x===' '?null:key[x].item;
 }));
 assert.deepEqual(actual,before);
 const {ingredients}=shapeless({grid});
 const list=ingredients.flatMap(({item,count})=>Array(count).fill(item)).sort();
 assert.deepEqual(list,before.filter(Boolean).sort());
 assert.deepEqual(grid,before);
}
const ids=Array.from({length:9},(_,i)=>'my:item_'+i);
assert.deepEqual(shaped({grid:ids}).pattern,['ABC','DEF','GHI']);
for(const patch of [
 {grid:[]},{grid:Array(9).fill(null)},{grid:Array(9).fill(undefined)},
 {grid:Array(9).fill('../path')},{grid:Array(9).fill('minecraft:fake')},
 {id:'minecraft:bad'},{id:'x:../bad'},{mode:'furnace'},{count:0},{count:65},
 {count:1.5},{count:'2'},{result:'minecraft:ender_pearl',count:17},
 {result:'minecraft:does_not_exist'},{result:null}
])assert.throws(()=>build({...config,...patch}));
async function test(){
 const both={...config,count:16,grid:[block,...config.grid.slice(1)]};
 await validateProject(project,both);
 await assert.rejects(validateProject(project,{...both,count:17}),/16/);
 await assert.rejects(validateProject({records:[]},config),/Perla lunar/);
 files['pack/blocks/muro.json']['minecraft:block'].description.identifier='taller:otro';
 await assert.rejects(validateProject(project,both),/Muro/);
 delete files['pack/items/perla.json'];
 await assert.rejects(validateProject(project,config),/Perla lunar/);
 console.log('Recipe tests passed. 511 grid layouts × 2 modes, stack limits, custom references and invalid inputs.');
}
test().catch(e=>{console.error(e);process.exitCode=1});
