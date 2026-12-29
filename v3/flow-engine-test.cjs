// Run with node v3/flow-engine-test.cjs. No Minecraft, network or timers needed.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
require('../app/assets/flow-engine.js');
require('../app/assets/flow-model.js');
require('../app/assets/flow-preview.js');
const {build,validate,checkFields,ports} = MobileFlowEngine;
const root = event => ({type:'event',event});
const xp = {type:'xp',amount:2};
const msg = {type:'message',message:'hola'};
const wait = {type:'wait',seconds:2};
const graph = (...steps) => ({
  v:1,
  nodes:steps.map((n,i)=>({x:i*45,y:72,id:'n'+(i+1),next:i+1<steps.length?'n'+(i+2):null,...n}))
});
function generate(flow,namespace='hotel') {
  const code=build({flow,namespace});
  assert.equal(code,build({flow:JSON.parse(JSON.stringify(flow)),namespace}));
  assert.ok(code.endsWith('\n'));
  return code;
}
const gem={typeId:'hotel:gema'};
class Player {
  constructor(id) {
    this.id=id;
    this.isValid=true;
    this.isSneaking=false;
    this.calls=[];
    this.tags=new Set();
    this.numbers=new Map();
    this.health=8;
    this.location={x:1,y:2,z:3};
    this.dimension={
      spawnItem:(stack,where)=>this.calls.push(['drop',stack.amount,where]),
      spawnParticle:(name,where)=>this.calls.push(['particle',name,where])
    };
    this.onScreenDisplay={setActionBar:text=>this.calls.push(['bar',text])};
  }
  sendMessage(text){this.calls.push(['message',text])}
  addExperience(n){this.calls.push(['xp',n])}
  addEffect(id,time,opts){this.calls.push(['effect',id,time,opts.amplifier])}
  playSound(name){this.calls.push(['sound',name])}
  getComponent(key) {
    if(key==='minecraft:health')return {currentValue:this.health};
    assert.equal(key,'minecraft:equippable');
    return {getEquipment:slot=>{assert.equal(slot,'Mainhand');return this.held}};
  }
  getDynamicProperty(k){return this.numbers.get(k)}
  setDynamicProperty(k,v){this.numbers.set(k,v)}
  addTag(s){this.tags.add(s)}
  hasTag(s){return this.tags.has(s)}
  removeTag(s){this.tags.delete(s)}
  addItem(stack) {
    this.calls.push(['give',stack.typeId,stack.amount]);
    if (this.full) return stack;
  }
}
class ItemStack {
  constructor(typeId,amount) {
    this.typeId=typeId;
    this.maxAmount=16;
    this.amount=amount;
  }
}
function harness(flow,namespace) {
  const script=generate(flow,namespace);
  const listeners={}, warnings=[], queue=new Map();
  let token=0, time=13000;
  const signals=['playerSpawn','playerBreakBlock','itemUse','entityHitEntity','entityHurt','playerInteractWithBlock','playerButtonInput','playerLeave'];
  const world={
    afterEvents:Object.fromEntries(signals.map(signal=>[signal,{
      subscribe(fn){assert.equal(listeners[signal],undefined);listeners[signal]=fn}
    }])),
    getTimeOfDay:()=>time
  };
  const system={
    currentTick:0,
    runTimeout(fn,ticks){
      assert.ok(ticks>0);
      queue.set(++token,{fn,due:this.currentTick+ticks});
      return token;
    },
    clearRun:key=>queue.delete(key)
  };
  const api={world,system,ItemStack,Player,InputButton:{Sneak:'Sneak'},ButtonState:{Pressed:'Pressed'},EquipmentSlot:{Mainhand:'Mainhand'}};
  const scope={api,console:{warn:s=>warnings.push(s)}};
  // Stub just the declared imports. Missing imports still produce real errors.
  vm.runInNewContext(script.replace(/^import (\{ [a-zA-Z, ]+ \}) from "@minecraft\/server";/,'const $1 = api;'),scope);
  function tick(count) {
    const end=system.currentTick+count;
    while(queue.size){
      const [id,event]=[...queue].sort((a,b)=>a[1].due-b[1].due)[0];
      if(event.due>end)break;
      system.currentTick=event.due;
      queue.delete(id);
      event.fn();
    }
    system.currentTick=end;
  }
  const player=new Player('p1');
  const spawn=(p=player,initialSpawn=true)=>listeners.playerSpawn({player:p,initialSpawn});
  const sneak=(p=player)=>listeners.playerButtonInput({player:p,button:'Sneak',newButtonState:'Pressed'});
  return {fire:listeners,player,tick,sneak,spawn,queue,setTime:v=>time=v,warnings};
}

// Trigger fields and branch selection, including before/after snapshots.
{
  const {spawn,player}=harness(graph(root('spawn'),xp));
  spawn(player,false);
  assert.deepEqual(player.calls,[]);
  spawn();
  assert.deepEqual(player.calls,[['xp',2]]);
}
for (const [event,signal] of [['break','playerBreakBlock'],['interact','playerInteractWithBlock'],['use','itemUse']]) {
  const checkBlock=event==='use'?[]:[{type:'block',value:'minecraft:stone'}];
  const {player,fire}=harness(graph(root(event),...checkBlock,{type:'item',value:gem.typeId},msg));
  const input={player,source:player,isFirstEvent:true,block:{typeId:event==='break'?'minecraft:air':'minecraft:stone'},
    brokenBlockPermutation:{type:{id:'minecraft:stone'}}};
  const run=()=>fire[signal](input);
  player.held=gem;
  run(); // Do not fall back to current equipment after breaking a tool.
  const field={break:'itemStackBeforeBreak',interact:'beforeItemStack',use:'itemStack'}[event];
  player.held=undefined;
  input[field]=gem;
  if(event==='interact'){input.isFirstEvent=false;run();input.isFirstEvent=true}
  run();
  assert.deepEqual(player.calls,[['message','hola']]);
}
for (const [event,signal,field] of [['hit','entityHitEntity','damagingEntity'],['hurt','entityHurt','hurtEntity']]) {
  const {fire,player}=harness(graph(root(event),{type:'health',amount:8,otherwise:'n4'},{...xp,next:null},msg));
  fire[signal]({[field]:{typeId:'minecraft:zombie'}});
  fire[signal]({[field]:player});
  player.health=8.1;
  fire[signal]({[field]:player});
  assert.deepEqual(player.calls,[['xp',2],['message','hola']]);
}
{
  const {flow}=FlowModel.template('power',{id:gem.typeId,name:'Gema'});
  const {fire,player,queue,tick,sneak}=harness(flow);
  const b=new Player('p2');
  sneak();
  player.held=b.held=gem;
  fire.playerButtonInput({player,button:'Jump',newButtonState:'Pressed'});
  fire.playerButtonInput({player,button:'Sneak',newButtonState:'Released'});
  assert.equal(player.calls.length,0);
  sneak();
  tick(599);
  sneak();
  sneak(b);
  tick(1);
  sneak();
  const effect=['effect','minecraft:night_vision',600,0];
  assert.deepEqual(player.calls,[effect,['bar','Espera a que se recargue.'],effect]);
  assert.deepEqual(b.calls,[effect]);
  assert.equal(queue.size,0);
  fire.playerLeave({playerId:b.id});
  sneak(b);
  assert.deepEqual(b.calls,[effect,effect]);
}
{
  const {player,spawn,setTime}=harness(graph(root('spawn'),{type:'crouch'},
    {type:'night',otherwise:'n5'},{...xp,next:'n6'},{type:'sound',value:'random.orb'},msg));
  spawn();
  player.isSneaking=true;
  for(const t of [12999,13000,22999,23000]){setTime(t);spawn()}
  const sound=['sound','random.orb'],night=['xp',2],end=['message','hola'];
  assert.deepEqual(player.calls,[sound,end,night,end,night,end,sound,end]);
}
{
  const {player,spawn}=harness(graph(root('spawn'),{type:'tag',value:'x',next:null,otherwise:'n3'},
    {type:'addTag',value:'x'},xp));
  spawn();spawn();
  assert.deepEqual(player.calls,[['xp',2]]);
  harness(graph(root('spawn'),{type:'removeTag',value:'x'})).spawn(player);
  assert.ok(!player.hasTag('x'));
}
{
  // The original item survives a delay. Delayed work cannot outlive the player.
  const {player,spawn,fire,tick,queue}=harness(graph(root('spawn'),wait,{type:'item',value:gem.typeId},xp));
  player.held=gem;
  spawn();
  player.held=undefined;
  tick(39);
  assert.equal(player.calls.length,0);
  tick(1);
  assert.deepEqual(player.calls,[['xp',2]]);
  player.held=gem;
  for(let i=0;i<30;i++)spawn();
  assert.equal(queue.size,16);
  fire.playerLeave({playerId:player.id});
  assert.equal(queue.size,0);
  spawn();
  player.isValid=false;
  tick(40);
  assert.equal(player.calls.length,1);
}
{
  const {player,spawn}=harness(graph(root('spawn'),{type:'give',value:gem.typeId,amount:33}));
  player.full=true;
  spawn();
  assert.deepEqual(player.calls,[16,16,1].flatMap(n=>[['give',gem.typeId,n],['drop',n,player.location]]));
}
{
  const change=(op,amount)=>({type:'change',key:'energia',op,amount});
  const check=(op,amount)=>({type:'compare',key:'energia',op,amount});
  const {player,spawn}=harness(graph(root('spawn'),check('eq',0),change('add',4),
    change('mul',3),change('sub',5),check('gte',7),check('lte',7),xp));
  spawn();spawn();
  assert.deepEqual(player.calls,[['xp',2]]);
  const reset=graph(root('spawn'),change('set',-1000000),change('sub',1));
  harness(reset,'playa').spawn(player);
  assert.deepEqual([...player.numbers.values()],[7,-1000000]);
}
{
  const message='¡Hola! " \\ \n\u2028\u2029 \'); player.addExperience(100); //';
  const fn={id:'n1',name:message,steps:[xp,{type:'bar',message}]};
  const flow=graph(root('spawn'),{type:'repeat',amount:3,body:'n3',next:'n5'},
    {type:'call',key:fn.id},{...wait,next:null},{type:'call',key:fn.id},{type:'particle',value:'minecraft:heart_particle'});
  flow.functions=[fn];
  assert.equal(generate(flow).match(/function task_n1\(/g).length,1);
  const {player,spawn,tick,queue,warnings}=harness(flow);
  spawn();
  tick(119);
  assert.equal(player.calls.length,6);
  tick(1);
  assert.deepEqual(player.calls,[...Array.from({length:4},()=>[['xp',2],['bar',message]]).flat(),
    ['particle','minecraft:heart_particle',player.location]]);
  assert.equal(queue.size,0);
  assert.deepEqual(warnings,[]);
}
for(const k of ['welcome','gift','gem','power','rescue','sparks'])harness(FlowModel.template(k).flow);

// The optional virtual player should take the same paths as the exported
// script. Run them independently, including a cooldown inside a repeat,
// a reused action group, a joined branch and delayed work.
{
  const flow=graph(root('sneak'),
    {type:'repeat',amount:3,body:'n3',next:'n7'},
    {type:'cooldown',seconds:3,otherwise:'n5'},
    {type:'call',key:'n1',next:'n6'},
    {type:'removeTag',value:'cargado'},
    {...wait,next:null},
    {type:'tag',value:'cargado',otherwise:'n10'},
    {type:'compare',key:'puntos',op:'gte',amount:5,otherwise:'n10'},
    {...xp,next:null},msg);
  flow.functions=[{id:'n1',name:'Premio',steps:[
    {type:'change',key:'puntos',op:'add',amount:1},
    {type:'addTag',value:'cargado'}
  ]}];
  const {player,queue,warnings,tick,sneak}=harness(flow);
  let previous={};
  for (let i=0;i<4;i++) {
    const preview=MobileFlowPreview.trace(flow,[],previous);
    assert.equal(preview.pending,null);
    assert.equal(preview.seconds,6);
    sneak();
    tick(preview.seconds*20);
    assert.equal(player.numbers.get('hotel:flow.puntos'),preview.player.values.get('puntos'));
    assert.deepEqual(player.tags,preview.player.tags);
    assert.equal(player.calls.at(-1)[0],preview.steps.at(-1).node.type);
    assert.equal(queue.size,0);
    previous=preview.player;
  }
  assert.deepEqual(warnings,[]);
}

// Reject disconnected, ambiguous, expensive or malformed graphs at edit time.
assert.deepEqual(ports(root('spawn')),['next']);
assert.deepEqual(ports({type:'health'}),['next','otherwise']);
assert.deepEqual(ports({type:'repeat'}),['body','next']);
const simple=graph(root('spawn'),xp);
assert.ok(validate(simple));
assert.ok(checkFields(msg));
const max=graph(root('spawn'),...Array(39).fill(xp));
assert.ok(validate(max));
const single=fn=>({id:'n1',name:'Curar',steps:[fn]});
const call={type:'call',key:'n1'};
const withFn=fn=>({...graph(root('spawn'),call),functions:[single(fn)]});
const repeated=(...steps)=>graph(root('spawn'),{type:'repeat',body:'n3',amount:10,next:null},...steps);
const bad=[
  null,{}, {...simple,v:2}, {v:1,nodes:[]}, graph(msg),
  graph(root('spawn')), graph(root('spawn'),root('use'),msg), graph(root('constructor'),xp),
  graph(root('spawn'),...Array(40).fill(xp)),graph(root('spawn'),{...msg,id:'n1'}),
  graph(root('spawn'),{...xp,x:Infinity}),graph(root('spawn'),{...xp,y:Number.MAX_VALUE}),
  graph(root('spawn'),{...msg,id:'n2); //'}),
  graph(root('spawn'),{...msg,next:'n3'}),graph(root('spawn'),{...msg,otherwise:'n1'}),
  graph(root('spawn'),{...msg,next:null},xp),graph(root('spawn'),{...msg,next:'n1'}),
  graph(root('spawn'),{type:'night',otherwise:'n2'},xp),graph(root('spawn'),{type:'night'}),
  graph(root('spawn'),{type:'block',value:'minecraft:stone'},msg),graph(root('spawn'),wait),
  graph(root('spawn'),{type:'repeat',amount:2},xp),
  graph(root('spawn'),{type:'repeat',amount:2,body:'n3'},xp),
  repeated({type:'repeat',body:'n4',next:null,amount:2},xp),
  repeated({type:'give',value:'minecraft:apple',amount:26}),
  repeated({type:'wait',seconds:60},wait,xp),
  graph(root('spawn'),call),withFn(call),withFn(wait),withFn({type:'night'}),
  withFn({...msg,next:'n3'}),withFn({...msg,message:'  '}),
  {...withFn(xp),functions:[single(xp),single(xp)]},
  {...withFn(xp),functions:[{...single(xp),steps:Array(9).fill(xp)}]},
  {...repeated(...Array(5).fill(call)),functions:[{...single(xp),steps:Array(8).fill(xp)}]}
];
for (const f of bad)assert.throws(()=>build({flow:f}),Error);
const invalid=[
  null, {type:'__proto__'}, {type:'constructor'}, {...msg,message:null}, {...msg,message:'x'.repeat(131)},
  {type:'item',value:'bad id'}, {type:'give',value:'minecraft:stone',amount:0},
  {type:'effect',value:'night_vision',seconds:1,level:0},
  {type:'sound',value:'a);'}, {type:'particle',value:'minecraft:fake'},
  {type:'tag',value:'x\n'}, {type:'health',amount:0}, {type:'cooldown',seconds:Infinity},
  {type:'change',key:'counter',op:'toString',amount:0}, {type:'compare',key:';p()',op:'eq',amount:0},
  {type:'call',key:'n23(); //'}, {...wait,seconds:0}, {...xp,amount:'1'}, {...xp,amount:21}
];
for (const n of invalid)assert.throws(()=>checkFields(n),Error);
assert.throws(()=>generate(graph(root('spawn'),{type:'change',key:'x',op:'set',amount:1}),'bad name'));
// Diagnostics must point the editor at a fixable node instead of the canvas
// origin. In a sequence the function ID and call node ID need not match.
assert.throws(()=>validate(withFn({...msg,message:''})),{nodeId:'n2',message:/paso 1 de «Curar»/});
assert.throws(()=>validate(repeated({type:'give',value:'minecraft:apple',amount:26})),{nodeId:'n2',message:/260.*256/});
assert.throws(()=>validate(repeated({type:'wait',seconds:60},wait,xp)),{nodeId:'n2',message:/620 s/});
assert.throws(()=>validate(graph(root('spawn'),wait)),{nodeId:'n2',message:/acción/});
assert.throws(()=>validate({...repeated(...Array(5).fill(call)),functions:[{...single(xp),steps:Array(8).fill(xp)}]}),
  {nodeId:'n2',message:/452.*400/});
assert.ok(validate(repeated({type:'wait',seconds:60},xp)));
assert.ok(validate(graph(root('spawn'),...Array(4).fill({type:'give',value:'minecraft:apple',amount:64}))));
console.log('Visual events passed: 7 triggers, branches, waits, functions, variables, repeats and '+(bad.length+invalid.length+1)+' invalid cases');
