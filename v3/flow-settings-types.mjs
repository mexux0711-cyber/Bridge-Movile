// Optional compiler check. Set TSC_LIB to typescript.js or install TypeScript.
// Use the bundled stable types by default. Optionally pass a beta index.d.ts.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import '../app/assets/pack-rules.js';
import '../app/assets/flow-engine.js';
import '../app/assets/flow-model.js';

const ts=createRequire(import.meta.url)(process.env.TSC_LIB||'typescript');
const declaration=readFileSync(process.argv[2]==='-'?0:(process.argv[2]||'script-update/types/server-2.12.0.d.ts'),'utf8');
const version=declaration.match(/"version":\s*"([^"]+)"/)?.[1];
assert.ok(PackRules.script.read.includes(version),version);
const compiler={
 allowJs:true,checkJs:true,noEmit:true,strict:true,target:ts.ScriptTarget.ES2021,
 module:ts.ModuleKind.ESNext,skipLibCheck:true,types:[]
};
const host=ts.createCompilerHost(compiler),read=host.readFile,exists=host.fileExists;
const server=resolve('test-server.d.ts'),files=new Map([[server,declaration]]);
for(const event of Object.keys(FlowModel.events)){
 if(event==='packSettingChange'&&!PackRules.script.change.includes(version))continue;
 const steps=[
  {type:'event',event,...(event==='packSettingChange'?{setting:'test:mode',kind:'toggle'}:{})},
  {type:'item',value:'minecraft:snowball'},
  {type:'setting',kind:'toggle',setting:'test:mode',value:'on'},
  {type:'setting',kind:'slider',setting:'test:cost',op:'gte',amount:1.5},
  {type:'setting',kind:'dropdown',setting:'test:one',value:'power'},
  {type:'setting',kind:'multiselect',setting:'test:fx',value:'bonus'},
  {type:'readSetting',kind:'slider',setting:'test:cost',key:'score'},
  {type:'compare',key:'score',op:'gte',amount:1},
  {type:'health',amount:8},
  {type:'give',value:'minecraft:apple',amount:1},
  {type:'wait',seconds:1},
  {type:'cooldown',seconds:10},
  {type:'effect',value:'night_vision',seconds:10,level:2}
 ];
 const flow={v:1,nodes:steps.map((s,i)=>({id:'n'+(i+1),x:0,y:i*174,...(i<steps.length-1?{next:'n'+(i+2)}:{}),...s}))};
 files.set(resolve(event+'.js'),MobileFlowEngine.build({flow,namespace:'test'}));
}
host.readFile=n=>files.get(resolve(n))??read(n);
host.fileExists=n=>files.has(resolve(n))||exists(n);
host.resolveModuleNames=names=>names.map(n=>n==='@minecraft/server'?{
 resolvedFileName:server,isExternalLibraryImport:true,extension:ts.Extension.Dts
}:undefined);
const program=ts.createProgram([...files.keys()],compiler,host);
const diagnostics=ts.getPreEmitDiagnostics(program);
assert.equal(diagnostics.length,0,ts.formatDiagnostics(diagnostics,{
 getCanonicalFileName:n=>n,getCurrentDirectory:process.cwd,getNewLine:()=>'\n'
}));
console.log('@minecraft/server',version,files.size-1,'settings scripts passed TypeScript',ts.version);
