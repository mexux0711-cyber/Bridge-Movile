'use strict'
const assert = require('node:assert/strict')
require('../app/assets/pack-rules.js')
const rules = globalThis.PackRules
const options = [{name:'slow',text:'Slow'}, {name:'fast',text:'Fast'}]
const label = {type:'label',text:''}
const toggle = {type:'toggle',text:'settings.power',name:'sample:power',default:false}
const slider = {type:'slider',text:'Amount',name:'sample:amount',min:-0.1,max:1,step:0.1,default:0.3}
const dropdown = {type:'dropdown',text:'Speed',name:'sample:speed',options,default:'slow'}
const multi = {type:'multiselect',text:'Enabled',name:'sample:enabled',options,defaults:[]}
const settings = [label,toggle,slider,dropdown,multi]
const full = {...multi,selection_text:'Pick one or more',defaults:['fast','slow']}
assert.deepEqual(rules.types,settings.map(s=>s.type))
assert.equal(rules.controls.slider.query,'query.get_pack_setting')
assert.equal(rules.controls.toggle.query,'query.is_pack_setting_enabled')
assert.equal(rules.controls.multiselect.query,'query.is_pack_setting_selected')
assert.equal(rules.controls.dropdown.query,rules.controls.multiselect.query)
assert.equal(rules.minimum([label,dropdown]),'1.21.110')
assert.equal(rules.minimum(settings),'1.26.50')
assert.equal(rules.minimum([full]),'1.26.60')
assert(rules.supports('multiselect',[1,26,50]))
assert(!rules.supports('multiselect','1.26.49'))
assert(!rules.supports('__proto__','1.26.50'))
assert(rules.compare('1.26.100','1.26.70')>0)
assert(rules.compare([1,27,0],'1.26.80')>0)
assert(Number.isNaN(rules.compare('1.26.080','1.26.80')))
for (const id of ['item','ns:',':test','minecraft:id','MineCraft:id','a b:name','a:b:c',null]) assert(!rules.id(id))
for (const id of ['addon:enabled','my.tools:test_a','demo:Speed']) assert(rules.id(id))
for (const v of ['1.0.0','2.13.0-beta','1.2.3-preview.2+build.1']) assert(rules.semver(v))
for (const v of ['1.0','01.2.3','1.2.3-01','invalid','1.2.3+','1.2.3-beta.','1.2.3.4']) assert(!rules.semver(v))
const before=JSON.stringify(settings)
const bp={pack:'BP',version:'1.26.70',format:3}
for (const pack of ['BP','RP']) {
  assert.deepEqual(rules.validate(settings,{...bp,pack}),[])
  assert.deepEqual(rules.validate([full],{...bp,pack}),[])
}
assert.deepEqual(rules.validate(undefined,bp),[])
assert.deepEqual(rules.validate(Array(50).fill(label),bp),[])
assert.deepEqual(rules.validate([{...toggle,extra:{a:1}}],bp),[])
const expect=(data,field,context=bp,level='error')=>{
  const problems = rules.validate(data,context)
  assert(problems.some(x=>x.level===level && x.field===field && x.message),
    field+' not found in '+JSON.stringify(problems))
}
for (const invalid of [[],null,42,{},Array(51).fill(label)]) expect(invalid,'settings')
expect(settings,'format_version',{format:2})
expect(settings,'settings',{pack:'skin_pack'})
expect(settings,'settings',{version:'1.26.40'},'warning')
expect([full],'settings',{version:'1.26.50'},'warning')
expect([null],'settings[0].type')
expect([{type:'__proto__'}],'settings[0].type',bp,'warning')
expect([toggle,toggle],'settings[1].name')
const invalid=(row,field,changes,level)=>expect([{...row,...changes}],'settings[0].'+field,bp,level)
invalid(label,'text',{text:false})
invalid(label,'name',{name:'bad'})
invalid(toggle,'name',{name:'minecraft:power'})
invalid(toggle,'default',{default:1})
for (const step of [0,-1,Infinity,NaN,'1',1e-55]) invalid(slider,'step',{step})
invalid(slider,'min',{min:null})
invalid(slider,'max',{max:-0.1})
invalid(slider,'default',{default:1.1})
invalid(slider,'default',{default:0.21},'warning')
invalid(dropdown,'default',{default:'missing'})
invalid(dropdown,'options[1].name',{options:[options[0],options[0]]})
invalid(dropdown,'options[1]',{options:[options[0],null]})
invalid(dropdown,'options[1]',{options:[options[0],{name:'a',text:''}]})
invalid(dropdown,'options',{options:options.slice(0,1)})
invalid(multi,'options',{options:Array(21).fill(options[0])})
for (const defaults of [null,'fast',['missing'],['fast','fast'],[null],undefined])
  invalid(multi,'defaults',{defaults})
invalid(multi,'selection_text',{selection_text:1})
invalid(multi,'default',{default:'slow'})
assert.equal(JSON.stringify(settings),before)
console.log('Pack settings rules passed, including decimal sliders, choices, limits, version gates and read-only checks')

// Optional local measurement. Hardware, load and V8 affect timings and GC.
if (process.argv.includes('--bench')) {
  assert(global.gc,'Run node --expose-gc v3/rules-settings-test.cjs --bench')
  const choices=Array.from({length:20},(_,i)=>({name:'o'+i,text:'Option '+i}))
  const max=Array.from({length:50},(_,i)=>({
    name:'addon:s'+i,type:'multiselect',text:'Select '+i,options:structuredClone(choices),
    defaults:choices.map(o=>o.name),selection_text:'Current'
  }))
  const original=JSON.stringify(max)
  for (let i=0;i<20;i++) assert.deepEqual(rules.validate(max,bp),[])
  global.gc()
  const heapBefore=process.memoryUsage().heapUsed, start=performance.now()
  for (let i=0;i<500;i++) assert.deepEqual(rules.validate(max,bp),[])
  const elapsed=performance.now()-start
  global.gc()
  const heapAfter=process.memoryUsage().heapUsed
  assert.equal(JSON.stringify(max),original)
  console.log(JSON.stringify({platform:process.platform,engine:process.version,iterations:500,
    bytes:Buffer.byteLength(original),meanMs:elapsed/500,heapBefore,heapAfter}))
}
