// Run with node v3/events-test.cjs
'use strict';
const assert = require('node:assert/strict');
require('../app/assets/events.js');
const {events, actions, build} = globalThis.MobileEvents;
assert.deepEqual(events.map(x => x.id), ['spawn','break','use']);
assert.deepEqual(actions.map(x => x.id), ['message','bar','xp']);
const signal = {spawn:'playerSpawn', break:'playerBreakBlock', use:'itemUse'};
const message = '¡Hola! "\\ \n\u2028\u2029 ); throw new Error("test"); //';
async function test() {
  for (const {id:event} of events) for (const {id:action} of actions) {
    const script = build({event,action,message,amount:7});
    assert.ok(script.startsWith('import { world } from "@minecraft/server";'));
    const calls = [];
    const player = {
      sendMessage: m => calls.push(['message', m]),
      onScreenDisplay: {setActionBar: m => calls.push(['bar', m])},
      addExperience: n => calls.push(['xp', n])
    };
    let listener;
    globalThis.testWorld = {afterEvents:{[signal[event]]:{
      subscribe(fn) {assert.equal(listener,undefined);listener=fn;}
    }}};
    const code = script.replace(/^import .*?;/,'const world = globalThis.testWorld;');
    await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(code));
    delete globalThis.testWorld;
    assert.equal(calls.length,0);
    if (event === 'spawn') {
      listener({player, initialSpawn:false});
      assert.equal(calls.length,0);
    }
    listener(event==='use' ? {source:player} : {player,initialSpawn:true});
    assert.deepEqual(calls,[[action, action==='xp' ? 7 : message]]);
  }
  const base = {event:'spawn',action:'xp',amount:1};
  for(const amount of [0,21,1.2,'2;','20e0',true,null,undefined,NaN])
    assert.throws(()=>build({...base,amount}));
  for(const amount of [1,'20'])assert.ok(build({...base,amount}).includes('addExperience('+amount+')'));
  for(const patch of [{event:'constructor'},{action:'toString'},{event:null},{action:'message',message:'  '},{action:'bar',message:1}])
    assert.throws(()=>build({...base,...patch}));
  console.log('9 event combinations and 16 input checks passed');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
