// IMe · Bridge Mobile · GPL-3.0
'use strict';
const assert=require('node:assert/strict');
for(const file of ['pack-rules','blocks','entity','events','flow-engine','flow-model','recipes','pixel-art','art-files',
 'creation-files','template-model','template-starters','template-store','template-controls'])require('../app/assets/'+file+'.js');
const M=MobileTemplateModel,S=MobileTemplateStore;
const examples=MobileTemplateStarters.settings();
assert.equal(examples.length,9);
assert.equal(new Set(examples.map(t=>t.id)).size,9);
assert.deepEqual(new Set(examples.flatMap(t=>t.options.settings.map(s=>s.type))),new Set(PackRules.types));
assert.deepEqual(new Set(examples.map(t=>t.options.pack)),new Set(PackRules.packs));
for(const t of examples){
 const original=JSON.stringify(t);
 const clean=M.parse(S.share(t,t.author,t.license));
 assert.equal(clean.kind,'settings');
 assert(!JSON.stringify(clean).includes('sample:'));
 const copy=M.materialize(clean,{namespace:'destination'});
 assert(copy.settings.every(s=>!s.name||s.name.startsWith('destination:')));
 assert.deepEqual(PackRules.validate(copy.settings,{pack:copy.pack,version:t.minVersion}),[]);
 copy.settings[0].text='Changed';
 assert.equal(JSON.stringify(t),original);
}
const all=examples.flatMap(t=>t.options.settings);
const t=M.create('settings',{name:'Controls',pack:'RP',settings:all,manifest:{secret:'secret'},projectPath:'secret'});
assert.equal(t.minVersion,'1.26.50');
assert(!JSON.stringify(t).includes('secret'));
const multi=t.options.settings.find(s=>s.type==='multiselect');
const selection=M.create('settings',{...t.options,settings:[{...multi,selection_text:'option.text'}]});
assert.equal(selection.minVersion,PackRules.selectionTextSince);
assert.deepEqual(M.parse(JSON.stringify(selection)),selection);
assert.throws(()=>M.validate({...selection,minVersion:'1.26.50'}));
const repeated=M.create('settings',{...t.options,settings:[all[0],{...all[0],name:'other:abilities'}]});
assert.deepEqual(M.materialize(repeated,{namespace:'new'}).settings.map(s=>s.name),['new:abilities','new:abilities_2']);
for(const mutate of [
 o=>o.pack='SKINS',o=>o.settings.length=0,o=>o.settings.push(o.settings[0]),
 o=>o.settings[0].default=1,o=>o.settings[0].type='custom',o=>o.settings[0].path='private',
 o=>o.settings[0].text='<script>',o=>o.settings[0].name='example:folder/path',
 o=>o.settings.at(-1).options[0].script='x',o=>o.settings.at(-1).defaults=['nonexistent'],
 o=>o.settings.at(-1).options[0].text='../file',o=>o.settings.at(-1).defaults=[{}],
 o=>o.settings.at(-1).options[0].text='https://example.com'
]){
 const bad=structuredClone(t);
 mutate(bad.options);
 assert.throws(()=>M.parse(JSON.stringify(bad)));
}
const exported=M.parse(S.share(selection,'Creator','CC0'));
const gallery=S.gallery({format:'bridge-gallery/1',revision:2,templates:[...MobileTemplateStarters.community(),exported]});
assert.deepEqual(gallery.templates.at(-1),exported);
const data=new Map();
globalThis.localStorage={
 get length(){return data.size},key:i=>[...data.keys()][i],
 setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)
};
const saved=S.save(exported,'community');
assert.deepEqual(S.readLocal().rows[0].t,exported);
assert(S.save(exported,'community').exists);
S.remove(saved);
assert.equal(data.size,0);
// Localized names must still pass the same import and size checks.
const labels=Object.assign({},...['mobile','pack-settings-i18n','template-settings-i18n','flow-settings-i18n','rules-settings-i18n']
 .map(file=>require('./'+file+'.json')));
for(const lang of ['en','pt','fr','de','ru','zh']){
 globalThis.BridgeLocale={text:k=>k.replace(k.trim(),()=>labels[k.trim()][lang])};
 const file=require.resolve('../app/assets/template-starters.js');
 delete require.cache[file];
 require(file);
 for(const example of MobileTemplateStarters.settings()){
  const shared=M.parse(S.share(example,example.author,example.license));
  assert.equal(shared.name,example.name);
 }
}
delete globalThis.BridgeLocale;

// A setting ID can be reused in several nodes and can match a material ID.
const flow={v:1,nodes:[
 {type:'event',id:'n1',event:'packSettingChange',setting:'original:ability',kind:'toggle',next:'n2'},
 {type:'setting',id:'n2',setting:'original:ability',kind:'toggle',value:'on',next:'n3'},
 {type:'readSetting',id:'n3',setting:'original:ability',kind:'toggle',key:'on',next:'n4'},
 {type:'setting',id:'n4',setting:'original:effects',kind:'multiselect',value:'spark',next:'n5'},
 {type:'give',id:'n5',value:'original:ability',amount:1}
]};
FlowModel.arrange(flow);
const event=M.create('script',{name:'Event',flow});
const transfer=M.parse(S.share(event,'Creator','CC0'));
assert(!JSON.stringify(transfer).includes('original:'));
assert.equal(transfer.minVersion,'1.26.50');
assert.equal(M.settingRefs(transfer).length,2);
assert.equal(M.settingRefs(transfer)[0].nodes.length,3);
const bindings={'plantilla:objeto_1':'minecraft:diamond'};
assert.throws(()=>M.materialize(transfer,{bindings}));
const packBindings={'plantilla:setting_1':'new:ability','plantilla:setting_2':'new:effects'};
const next=M.materialize(transfer,{bindings,packBindings});
const {nodes}=next.flow;
assert(nodes.slice(0,3).every(n=>n.setting==='new:ability'));
assert.equal(nodes[3].setting,'new:effects');
assert.equal(nodes[4].value,'minecraft:diamond');
assert.equal(flow.nodes[0].setting,'original:ability');

// Exercise the same async selectors the library uses, including stale options.
(async()=>{
 const dest=[{...all[0],name:'new:ability'},{...multi,name:'new:effects'}];
 CreationFiles.settings=async()=>dest;
 const picks=new Map();
 const {read}=MobileTemplateControls.render({parent:{},t:transfer,pr:{},
  el:()=>({replaceChildren(){}}),combo:(box,label,choices,value,change)=>picks.set(label,{choices,change})});
 assert.throws(read);
 await new Promise(resolve=>setImmediate(resolve));
 picks.get('Objeto que se entrega · Objeto 1').change('minecraft:diamond');
 picks.get('plantilla:setting_1 · toggle').change('new:ability');
 picks.get('plantilla:setting_2 · multiselect').change('new:effects');
 assert.throws(read);
 const pick=[...picks.entries()].find(([key])=>key.endsWith(' · spark'))[1];
 pick.change('trails');
 const input=read(),copied=M.materialize(input.template,input);
 MobileFlowEngine.validateSettings(copied.flow,dest);
 assert.equal(copied.flow.nodes[3].value,'trails');
 assert.equal(transfer.options.flow.nodes[3].value,'spark');
 assert(!MobileFlowEngine.build(copied).includes('original:'));
 console.log('Pack settings templates passed. Nine samples, private copies, gallery, privacy, versions and event rebinding.');
})().catch(error=>{console.error(error);process.exitCode=1});
