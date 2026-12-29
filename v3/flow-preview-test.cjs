// IMe · Bridge Mobile · GPL-3.0
'use strict';
const assert = require('node:assert/strict');
require('../app/assets/flow-engine.js');
require('../app/assets/flow-preview.js');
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
console.log('Flow preview passed. Branches, waits, repeats, functions and the step limit.');
