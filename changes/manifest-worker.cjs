// Run against the packaged Monaco JSON worker and its real Bedrock manifest URI.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const {join, resolve} = require('node:path');
const assets = resolve(process.argv[2] || 'app/assets');
const request = 'file:///data/packages/minecraftBedrock/schema/manifest/main.json';
// Use the same Python interpreter as preparation. Only pass the manifest and
// its reachable references instead of cloning every component schema.
const schemas = JSON.parse(execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
  ['-c', [
    'import json, sys, zipfile',
    'with zipfile.ZipFile(sys.argv[1]) as z:',
    ' d=json.loads(z.read("packages/minecraftBedrock/schemas.json"))',
    'print(json.dumps({k:v for k,v in d.items() if k.endswith(("/manifest/main.json","/general/uuid.json","/project/uuidEnum.json","/clientManifest/dynamic/uuidEnum.json"))}))'
  ].join('\n'),join(assets,'packages.zip')],{encoding:'utf8'}));
assert(schemas[request]);
const worker = fs.readFileSync(join(assets,'assets/json.worker-f2d70086.js'),'utf8');
const ctx = vm.createContext({self:{}, console, setTimeout, clearTimeout, URL, TextEncoder, TextDecoder,
  performance, navigator:{userAgent:'Node'}, queueMicrotask});
vm.runInContext(worker + ';globalThis.worker=(c,s)=>new Xo(c,s);', ctx);

const uuid = n => 'b8980fee-2f9c-4d4e-8624-e7f35d8e19b' + n;
const options = [{name:'sun',text:'Sun'},{name:'moon',text:'Moon'}];
const settings = [
  {type:'label',text:'Controls'},
  {type:'toggle',text:'Power',name:'demo:power',default:true},
  {type:'slider',text:'Speed',name:'demo:speed',min:0,max:1,step:0.1,default:0.3},
  {type:'dropdown',text:'Light',name:'demo:light',options,default:'sun'},
  {type:'multiselect',text:'Colors',name:'demo:colors',options,defaults:['sun'],selection_text:'Choose'}
];
async function check(pack) {
  const path = 'file:///projects/test/' + pack + '/manifest.json';
  let value, version=0;
  const service = ctx.worker({getMirrorModels:()=>[{uri:path,getValue:()=>value,version}]},
    {languageId:'json',languageSettings:{validate:true,schemas:Object.entries(schemas).map(([uri,schema])=>
      ({uri,schema,fileMatch:uri===request?[path]:undefined}))}});
  const slot = {'__slot__':true};
  async function complete(body,marker='"__slot__":true') {
    const parts = JSON.stringify(body).split(marker);
    assert.equal(parts.length,2);
    value = parts[0]+'  '+parts[1];
    version++;
    const result = await service.doComplete(path,{line:0,character:parts[0].length+1});
    return new Set(Array.from(result.items,x=>x.label.replace(/^"|"$/g,'')));
  }
  async function expect(body,yes,no=[]) {
    const keys = await complete(body);
    for (const key of yes) assert(keys.has(key), 'Missing '+key+' in '+value+' / '+[...keys]);
    for (const key of no) assert(!keys.has(key), 'Unexpected '+key+' in '+value);
  }
  for (const format_version of [1,2,3,4]) {
    const modern = format_version >= 3;
    await expect({format_version,...slot},['header','modules',...(modern?['settings']:[])],modern?[]:['settings']);
    await expect({format_version,header:slot},['uuid','name','version','min_engine_version']);
  }
  await expect(slot,['format_version','header'],['settings']);
  await expect({format_version:3,modules:[{type:'script',...slot}]},['entry','language','version']);
  await expect({format_version:3,modules:[{type:'resources',...slot}]},['version'],['entry','language']);
  await expect({format_version:3,dependencies:[{module_name:'@minecraft/server',...slot}]},['version','optional']);
  await expect({format_version:3,dependencies:[{uuid:uuid(2),...slot}]},['version'],['optional']);
  await expect({format_version:3,metadata:slot},['authors','generated_with','product_type']);
  await expect({format_version:3,subpacks:[slot]},['memory_performance_tier','folder_name']);
  const choices=await complete({format_version:3,settings:[{type:'__type__'}]},'"__type__"');
  for (const row of settings) assert(choices.has(row.type), 'Missing type '+row.type);
  for (const format_version of [3,4]) {
    const checkRow = (row,yes,no)=>expect({format_version,settings:[row]},yes,no);
    await checkRow(slot,['type','text'],['max','options']);
    await checkRow({type:'label',...slot},['text'],['default','min','options','name']);
    await checkRow({type:'toggle',...slot},['name','text','default'],['defaults','min','options']);
    await checkRow({type:'slider',...slot},['min','max','step','default'],['options','defaults','selection_text']);
    await checkRow({type:'dropdown',...slot},['options','default'],['min','defaults','selection_text']);
    await checkRow({type:'multiselect',...slot},['options','defaults','selection_text'],['min','default']);
    await checkRow({type:'multiselect',options:[slot]},['name','text'],['type','default']);
    await checkRow({type:'dropdown',options:[slot]},['name','text']);
  }
  const doc = {
    format_version:3, header:{name:'Example',uuid:uuid(1),version:'1.0.0',min_engine_version:'1.26.70'},
    modules:[{type:pack==='BP'?'data':'resources',uuid:uuid(2),version:'1.0.0'}],
    metadata:{authors:['Example']},settings
  };
  async function validate(data,valid) {
    value=JSON.stringify(data);
    version++;
    const issues=await service.doValidation(path);
    assert.equal(issues.length===0,valid, JSON.stringify({data,issues}));
  }
  await validate(doc,true);
  await validate({...doc,header:{...doc.header,version:[1,0,0]}},false);
  await validate({...doc,format_version:2},false);
  await validate({...doc,settings:[]},false);
  await validate({...doc,settings:[{...settings[2],step:0}]},false);
  await validate({...doc,settings:[{...settings[1],default:'true'}]},false);
  await validate({...doc,settings:[{...settings[4],default:[]}]},false);
  await validate({...doc,settings:[{...settings[3],options:[options[0]]}]},false);
  await validate({...doc,settings:[{...settings[1],name:'minecraft:light'}]},false);
  for (const format_version of [1,2]) {
    const legacy={format_version,header:{...doc.header,description:'Test',version:[1,0,0],min_engine_version:[1,21,0]},
      modules:[{...doc.modules[0],version:[1,0,0]}]};
    await validate(legacy,true);
    await validate({...legacy,settings},false);
  }
  console.log(pack+' manifest JSON worker passed V1/V2, V3 settings and future completions');
}
(async()=>{for (const pack of ['BP','RP']) await check(pack)})().catch(e=>{console.error(e);process.exitCode=1});
