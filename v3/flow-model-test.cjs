// IMe · Bridge Mobile · GPL-3.0
'use strict';
const assert = require('node:assert/strict');
require('../app/assets/events.js');
require('../app/assets/flow-engine.js');
require('../app/assets/flow-model.js');
require('../app/assets/flow-preview.js');
const M = FlowModel, E = MobileFlowEngine;

function checkLayout(flow) {
 const occupied = new Set();
 for (const n of flow.nodes) {
  assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y));
  const pos = [n.x,n.y].join(',');
  assert.ok(!occupied.has(pos), 'Overlapping nodes at ' + pos);
  occupied.add(pos);
  for (const port of M.ports(n)) {
   if (n[port]) assert.ok(M.get(flow,n[port]).y > n.y, 'Link should run down after layout');
  }
 }
 const before = M.clone(flow);
 M.arrange(flow);
 assert.deepEqual(flow,before);
}

const item = {name:'Gema lunar',id:'valle:gema_lunar'};
const names = new Map([[item.id,item.name]]);
for (const key of ['welcome','gift','gem','power','rescue','sparks']) {
 const {flow,name} = M.template(key);
 assert.ok(name.length && name.length <= 56);
 E.validate(flow);
 checkLayout(flow);
 assert.equal(M.reachable(flow).size,flow.nodes.length);
 for (const n of flow.nodes) {
  const {title,detail,color} = M.describe(flow,n);
  assert.ok(title && detail && color);
  assert.ok(!detail.includes('undefined'));
 }
 const copy = M.clone(flow);
 M.root(copy).x += 2;
 assert.notEqual(M.root(flow).x,M.root(copy).x);
 assert.deepEqual(flow,M.template(key).flow);
}
const gem = M.template('gem',item).flow;
assert.equal(M.root(gem).event,'sneak');
const held = gem.nodes.find(n => n.type === 'item');
assert.equal(held.value,item.id);
assert.equal(M.describe(gem,held,names).detail,item.name);
assert.equal(MobileFlowPreview.trace(gem,[false]).actions,0);
assert.equal(MobileFlowPreview.trace(gem,[true]).steps.at(-1).node.value,'night_vision');
const power = M.template('power',item).flow;
assert.equal(MobileFlowPreview.trace(power,[true,false]).steps.at(-1).node.type,'bar');
assert.equal(MobileFlowPreview.trace(power,[true,true]).steps.at(-1).node.type,'effect');
const block = M.template('gift',{name:'Roca',id:'valle:roca'}).flow;
assert.equal(block.nodes.find(n => n.type === 'block').value,'valle:roca');
const sparks = M.template('sparks').flow;
assert.equal(MobileFlowPreview.trace(sparks).steps.filter(s => s.node.type === 'particle').length,3);
assert.equal(M.template('gem',{...item,name:'a'.repeat(56)}).name.length,56);

for (const {id:event} of MobileEvents.events) for (const {id:action} of MobileEvents.actions) {
 const card = {event,action,message:'¡Hola, "jugador"!',amount:'7'};
 const before = MobileEvents.build(card);
 const converted = M.legacy(card);
 E.validate(converted);
 assert.equal(M.root(converted).event,event);
 const step = M.get(converted,M.root(converted).next);
 assert.equal(step.type,action);
 if (action === 'xp') assert.equal(step.amount,7);
 else assert.equal(step.message,card.message);
 assert.ok(M.summary({flow:converted}).includes(M.summary(card)));
 assert.equal(MobileEvents.build(card),before);
}

// Insert before an existing action, split two ways and rejoin one step lower.
const graph = M.template('empty').flow;
const entry = M.root(graph);
assert.equal(entry.next ?? null,null,'The empty template must not point to an uncreated node');
assert.throws(() => E.validate(graph));
const done = M.insert(graph,entry.id,'next',M.newStep('message'));
assert.equal(done.next ?? null,null,'The first action must not link to itself');
E.validate(graph);
const check = M.insert(graph,entry.id,'next',M.newStep('night'));
assert.equal(check.next,done.id);
const yes = M.insert(graph,check.id,'next',M.newStep('sound'));
const no = M.insert(graph,check.id,'otherwise',M.newStep('xp'));
const later = M.insert(graph,no.id,'next',M.newStep('wait'));
M.link(graph,later.id,'next',done.id);
M.arrange(graph);
checkLayout(graph);
assert.ok(yes.x < no.x);
assert.equal(yes.next,done.id);
E.validate(graph);
const original = M.clone(graph);
for (const args of [
 [done.id,'next',entry.id], [done.id,'next',check.id], [check.id,'otherwise',check.id],
 [no.id,'body',done.id], [done.id,'next','n999'], ['n999','next',done.id]
]) assert.throws(() => M.link(graph,...args));
assert.throws(() => M.remove(graph,entry.id));
assert.deepEqual(graph,original);
M.link(graph,check.id,'otherwise',null);
assert.ok(!M.reachable(graph).has(no.id));
assert.throws(() => E.validate(graph));
M.link(graph,check.id,'otherwise',no.id);
M.remove(graph,later.id);
assert.equal(no.next,done.id);
E.validate(graph);
M.remove(graph,done.id);
assert.equal(yes.next,undefined);
assert.equal(no.next,undefined);
E.validate(graph);

const large = M.template('empty').flow;
let last = M.root(large);
while (large.nodes.length < 40) last = M.insert(large,last.id,'next',M.newStep('message'));
assert.throws(() => M.insert(large,last.id,'next',M.newStep('xp')));
assert.equal(large.nodes.length,40);
E.validate(large);
checkLayout(large);
console.log('Flow model passed. Templates, legacy events, links, cycle prevention, layout and limit.');

{
 const f=M.template('sparks').flow;
 const repeat=f.nodes.find(n=>n.type==='repeat');
 const end=M.insert(f,repeat.id,'next',M.newStep('message'));
 assert.ok(M.inLoop(f,repeat.id,'body'));
 assert.ok(!M.inLoop(f,repeat.id,'next'));
 assert.ok(M.inLoop(f,'n4','next'));
 const before=JSON.stringify(f);
 assert.equal(M.canLink(f,'n4','next',end.id),false);
 assert.throws(()=>M.link(f,'n4','next',end.id),/Luego/);
 assert.throws(()=>M.insert(f,'n3','next',M.newStep('repeat')),/Luego/);
 assert.throws(()=>M.update(f,'n3',{...M.get(f,'n3'),next:end.id}),/Luego/);
 assert.equal(JSON.stringify(f),before);
 E.validate(f);
}
