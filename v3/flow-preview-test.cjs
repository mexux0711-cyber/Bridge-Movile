// IMe · Bridge Mobile · GPL-3.0
'use strict';
const assert = require('node:assert/strict');
require('../app/assets/flow-engine.js');
require('../app/assets/flow-preview.js');
require('../app/assets/flow-model.js');
const run = (flow, ...answers) => MobileFlowPreview.trace(flow, answers);
function check(flow) {
 flow.nodes.forEach((n, i) => Object.assign(n, {x:0, y:174 * i}));
 MobileFlowEngine.validate(flow);
}
const branch = {
 v:1, nodes:[
  {id:'n1',type:'event',event:'sneak',next:'n2'},
  {id:'n2',type:'item',value:'test:gem',next:'n3'},
  {id:'n3',type:'night',next:'n4',otherwise:'n5'},
  {id:'n4',type:'wait',seconds:3,next:'n5'},
  {id:'n5',type:'message',message:'<b>Mensaje</b>'}
 ]
};
check(branch);
const original = JSON.stringify(branch);
assert.equal(run(branch).pending.node.id, 'n2');
assert.equal(run(branch, false).actions, 0);
assert.equal(run(branch, false).pending, null);
assert.equal(run(branch, true).pending.node.id, 'n3');
assert.equal(run(branch, true, false).seconds, 0);
assert.equal(run(branch, true, true).seconds, 3);
assert.deepEqual(run(branch, true, true).steps.map(s => s.time), [0,0,0,0,3]);
assert.deepEqual(run(branch, true, false).steps.map(s => s.node.id), ['n1','n2','n3','n5']);
assert.equal(JSON.stringify(branch), original);
const repeat = {
 v:1, nodes:[
  {id:'n1',type:'event',event:'spawn',next:'n2'},
  {id:'n2',type:'repeat',amount:3,body:'n3',next:'n5'},
  {id:'n3',type:'night',next:'n7'},
  {id:'n7',type:'wait',seconds:2,next:'n4'},
  {id:'n4',type:'call',key:'n6'},
  {id:'n5',type:'message',message:'Listo'}
 ], functions:[
  {id:'n6',name:'Premio',steps:[{type:'sound',value:'note.pling'},{type:'xp',amount:1}]}
 ]
};
check(repeat);
assert.equal(run(repeat, false).pending.round, 2);
assert.equal(run(repeat, true, false).pending.round, 3);
const result = run(repeat, true, false, true);
assert.equal(result.pending, null);
assert.equal(result.actions, 7);
assert.equal(result.seconds, 4);
assert.equal(result.steps.at(-1).node.id, 'n5');
assert.deepEqual(result.steps.filter(s => s.inside).map(s => s.time), [2,2,4,4]);
assert.deepEqual(result.steps.filter(s => s.role === 'call').map(s => s.name), ['Premio','Premio']);
assert.deepEqual(result.steps.filter(s => s.role === 'choice').map(s => s.index), [0,1,2]);
assert.throws(() => run({...repeat,functions:[]},true), /función/);
assert.throws(() => run({nodes:[{id:'n1',type:'event',next:'n1'}]}), /400/);
assert.throws(() => run({nodes:[{id:'n1',type:'event',next:'n2'}]}), /destino/);
assert.throws(() => run({nodes:[]}), /evento/);
// Passing a previous player is optional. The default remains a free walk,
// even when the author wants to exercise an otherwise unreachable branch.
const simulate = (flow, answers=[], player={}) => MobileFlowPreview.trace(flow,answers,player);
const decisions = trace => trace.steps.filter(s => s.role === 'choice').map(s => s.answer);
const power = FlowModel.template('power').flow;
const powerOriginal = JSON.stringify(power);
assert.equal(run(power,true).pending.node.type,'cooldown');
assert.equal(simulate(power).pending.node.type,'item');
const first = simulate(power,[true]);
assert.equal(first.pending,null);
assert.equal(first.decisions,1);
assert.deepEqual(decisions(first),[true,true]);
assert.equal(first.steps.at(-1).node.type,'effect');
const retry = simulate(power,[true],{...first.player,elapsed:29});
assert.deepEqual(decisions(retry),[true,false]);
assert.match(retry.steps.at(-2).reason,/1 s/);
assert.equal(retry.steps.at(-1).node.type,'bar');
const ready = simulate(power,[true],{...retry.player,elapsed:30});
assert.deepEqual(decisions(ready),[true,true]);
assert.equal(ready.steps[0].time,30);
const timerId=power.nodes.find(n=>n.type==='cooldown').id;
assert.equal(ready.player.until.get(timerId),60);
assert.equal(first.player.until.get(timerId),30);
assert.equal(JSON.stringify(power),powerOriginal);
assert.deepEqual(decisions(simulate(power,[false])),[false]);
assert.deepEqual(decisions(simulate(power,[true])),[true,true],'A fresh virtual player starts ready');

function chain(...nodes) {
 const flow = {v:1,nodes:nodes.map((n,i)=>({
  id:'n'+(i+1),next:i+1<nodes.length?'n'+(i+2):null,...n
 }))};
 check(flow);
 return flow;
}
const start = {type:'event',event:'sneak'}, reward={type:'xp',amount:1};
const change=(op,amount)=>({type:'change',key:'constructor',op,amount});
const compare=(op,amount)=>({type:'compare',key:'constructor',op,amount});
const numbers=chain(start,compare('eq',0),change('add',4),change('mul',3),change('sub',5),
 compare('gte',7),compare('lte',7),change('mul',1000000),compare('eq',1000000),
 change('set',-1000000),change('sub',1),compare('eq',-1000000),reward);
const score = simulate(numbers);
assert.deepEqual(decisions(score),[true,true,true,true,true]);
assert.equal(score.player.values.get('constructor'),-1000000);
assert.equal(score.steps.at(-1).node.type,'xp');
assert.equal(score.steps.filter(s=>s.reason?.includes('límite')).length,2);
assert.deepEqual(decisions(simulate(numbers,[],score.player)),[false]);

// Re-entering the world resets the generated timer but keeps player data.
const login = chain({type:'event',event:'spawn'}, {type:'cooldown',seconds:4},
 change('add',1), {type:'tag',value:'socio',otherwise:'n6'}, {...reward,next:null}, {type:'addTag',value:'socio'});
const initial=simulate(login), second=simulate(login,[],initial.player);
assert.deepEqual(decisions(initial),[true,false]);
assert.deepEqual(decisions(second),[true,true]);
assert.equal(initial.player.values.get('constructor'),1);
assert.equal(second.player.values.get('constructor'),2);
assert.equal(second.steps.at(-1).node.type,'xp');

// Changing an answer must recompute the current activation from its start.
const choice=chain(start,change('add',1),{type:'night',otherwise:'n5'},
 {...change('add',10),next:'n6'},change('sub',10),reward);
assert.equal(simulate(choice).pending.node.type,'night');
assert.equal(simulate(choice,[true],second.player).player.values.get('constructor'),13);
assert.equal(simulate(choice,[false],second.player).player.values.get('constructor'),-7);
assert.equal(second.player.values.get('constructor'),2);

// Snapshot conditions use the original item/block across waits. Dynamic
// player and world conditions require a fresh decision at each occurrence.
const item = {type:'item',value:'test:gem'}, block = {type:'block',value:'minecraft:stone'};
const snapshot=chain({type:'event',event:'break'},item,block,{type:'wait',seconds:2},item,block,
 {type:'item',value:'minecraft:stick',next:null,otherwise:'n8'},reward);
const path = simulate(snapshot,[true,true]);
assert.deepEqual(decisions(path),[true,true,true,true,false]);
assert.equal(path.decisions,2);
assert.equal(path.steps.at(-1).node.type,'xp');
assert.equal(path.steps.at(-1).time,2);
const negative=chain(start,{...item,next:null,otherwise:'n3'},{...item,next:null,otherwise:'n4'},reward);
assert.deepEqual(decisions(simulate(negative,[false])),[false,false]);
assert.equal(simulate(repeat,[true]).pending.round,2);
assert.equal(simulate(repeat,[true,false,true]).player.elapsed,4);
console.log('Flow preview passed. Manual branches, virtual players, cooldowns, variables, tags, snapshots and waits.');
