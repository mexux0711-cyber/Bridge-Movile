const assert = require('node:assert/strict')
require('../app/assets/validate.js')
const id = n => 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa'+n
const pack = n => ({
  path: (n ? 'RP' : 'BP') + '/manifest.json',
  data: {
    format_version: 2, header: {name:'Test', uuid:id(n), version:[1,0,0], min_engine_version:[1,26,50]},
    modules:[{type:n?'resources':'data', uuid:id(n+2), version:[1,0,0]}],
    dependencies:n?[]:[{uuid:id(1),version:'1.0.0'}]
  }
})
const script = {type:'script',uuid:id(4),language:'javascript',entry:'scripts/main.js',version:[1,0,0]}
const run = async () => {
  let count = 0
  const test = async (mutate, levels = []) => {
    const a=pack(0), b=pack(1)
    mutate(a.data,b.data,a)
    const results = await globalThis.validatePacks([a,b])
    assert.deepEqual(results.map(x=>x.level), levels, JSON.stringify(results))
    for (const {path,message} of results) assert.ok(path && message)
    count++
  }
  await test(()=>{})
  await test(d=>d.header.uuid='text', ['error'])
  await test(d=>d.header.uuid=id(1).toUpperCase(), ['error'])
  await test(d=>d.modules[0].uuid=id(0), ['error'])
  await test(d=>d.dependencies[0].version=[1,2,3], ['warning'])
  await test(d=>d.dependencies[0].uuid=id(6), ['info'])
  await test(d=>d.dependencies[0].uuid=id(3), ['error'])
  await test(d=>d.dependencies[0].uuid=id(0), ['error'])
  await test(d=>d.dependencies.push({module_name:'@minecraft/server',version:'2.10.0'}))
  await test(d=>d.dependencies.push({module_name:'@minecraft/server',version:'2.11.0-beta'}))
  await test((d,_,a)=>{d.modules.push(script);a.exists=async p=>p==='scripts/main.js'})
  await test((d,_,a)=>{d.modules.push(script);a.exists=async()=>false},['warning'])
  await test((d,_,a)=>{d.modules.push(script);a.exists=async()=>{throw Error('Unavailable')}},['info'])
  await test(d=>d.modules.push({...script,entry:'../private/file.js'}),['error'])
  await test(d=>d.modules.push({...script,entry:undefined,language:'typescript'}),['error','error'])
  await test(d=>delete d.header.min_engine_version,['error'])
  await test(d=>{d.format_version=3;d.metadata={authors:['N']};d.modules[0].version=d.header.version='1.0.0';d.header.min_engine_version='1.26.50'})
  await test(d=>{d.format_version=3;d.metadata={authors:['N']}},['error','error','error'])
  await test((d,_,a)=>a.data=null,['error'])
  console.log('Manifest validator tests passed:', count)
}
run().catch(e=>{console.error(e);process.exitCode=1})
