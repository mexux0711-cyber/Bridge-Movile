// IMe · Bridge Mobile · GPL-3.0
'use strict';
const assert=require('node:assert/strict');
require('../app/assets/flow-engine.js');
require('../app/assets/flow-model.js');
require('../app/assets/flow-drafts.js');
globalThis.crypto??=require('node:crypto').webcrypto;
const data=new Map();
let full=false;
globalThis.localStorage={
 get length(){return data.size},
 key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,
 setItem(k,v){if(full)throw Error('quota');data.set(k,v)},
 removeItem:k=>data.delete(k)
};
const pr={name:'Prueba',bpUuid:'uno'};
const old={...FlowModel.template('power'),slug:'poder',namespace:'test'};
const make=()=>FlowDrafts.book({...pr});
const b=make();
const d=b.begin(FlowModel.clone(old),old);
assert.equal(b.save(d,'canvas',true),'clean');
assert.equal(data.size,0);
d.o.name='Versión en curso';
assert.equal(b.save(d,'canvas',true),'saved');
const empty=b.begin({...FlowModel.template('empty'),slug:'',namespace:''});
b.save(empty,'guide',false);
assert.equal(data.size,2);
assert.equal(FlowDrafts.book({...pr,bpUuid:'dos'}).list().length,0);
const reopened=make();
assert.deepEqual(reopened.find(old).o,d.o);
assert.equal(reopened.find({...old,name:'Cambio externo'}),undefined);
assert.equal(reopened.list().length,2);
full=true;
d.o.name='Todavía en memoria';
assert.equal(b.save(d,'canvas',true),'error');
assert.equal(b.find(old).local,false);
assert.equal(make().find(old).o.name,'Versión en curso');
full=false;
assert.equal(b.save(d,'guide',true),'saved');
assert.equal(make().find(old).o.name,'Todavía en memoria');
d.o.name=old.name;
assert.equal(b.save(d,'guide',true),'clean');
assert.equal(data.size,1);
data.set(empty.key,'malformed');
assert.equal(make().unread,1);
b.forget(empty);
assert.equal(data.size,0);
console.log('Draft checks passed. Local edits, project isolation, stale cards and storage failures.');
