const assert = require('node:assert/strict')
require('../app/assets/pack-rules.js')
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
  const modern = (d,settings) => {
    d.format_version=3
    d.header.version=d.modules[0].version='1.0.0'
    d.header.min_engine_version='1.26.70'
    d.settings=settings
    d.metadata={authors:['N']}
  }
  const toggle={type:'toggle',name:'example:ability',text:'setting.ability',default:false}
  const v3test=(change,levels=[])=>test((d,b)=>{
    modern(d,[toggle])
    change(d,b)
  },levels)
  await v3test(()=>{})
  await test(d=>{d.settings=[toggle]},['error'])
  await test((a,b)=>{modern(b,[toggle])})
  await v3test(d=>d.modules[0].type='skin_pack',['error'])
  await v3test(d=>d.settings.push(toggle),['error'])
  await v3test(d=>d.header.min_engine_version='1.20.0',['warning'])
  await v3test(d=>delete d.metadata.authors,['info'])
  await v3test(d=>d.metadata.authors='A',['error'])
  await v3test(d=>d.header.version='01.0.0',['error'])
  await v3test(d=>d.header.pack_scope='personal',['error'])
  await v3test(d=>d.header.platform_locked='yes',['error'])
  await v3test(d=>d.metadata.generated_with={tool:'1.0.0'},['error'])
  await v3test(d=>d.dependencies[0].version=[1,0,0],['error'])
  await v3test(d=>d.dependencies.push({module_name:'@minecraft/server',version:'2.13.0-beta',optional:false}))
  await v3test(d=>d.dependencies.push({module_name:'@minecraft/server',version:'beta'}))
  await v3test(d=>d.dependencies.push({module_name:'@minecraft/server',version:'2.12.0',optional:'no'}),['error'])
  await v3test(d=>d.subpacks=[{name:'Ultra',folder_name:'ultra',memory_performance_tier:5}])
  await v3test(d=>d.subpacks=[{name:'Ultra',folder_name:'ultra',memory_performance_tier:6}],['error'])
  await v3test(d=>d.capabilities='pbr',['error'])
  await v3test(d=>d.format_version=4,['info'])
  console.log('Manifest validator tests passed:', count)
}
run().catch(e=>{console.error(e);process.exitCode=1})
