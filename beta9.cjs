// Exercise the shipped Monaco JSON worker without network or a mock schema resolver.
'use strict';
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const dir = process.argv[2] || 'app/assets';
const pack = file => JSON.parse(execFileSync(process.platform==='win32'?'tar.exe':'unzip',
    [process.platform==='win32'?'-xOf':'-p', dir+'/packages.zip', 'packages/'+file+'.json'],
    {encoding:'utf8',maxBuffer:32*1024*1024}));
const worker = fs.readFileSync(dir+'/assets/json.worker-f2d70086.js', 'utf8');
const ctx = vm.createContext({self:{},console,setTimeout,clearTimeout,URL,TextEncoder,TextDecoder,
    performance,navigator:{userAgent:'Node'},queueMicrotask});
vm.runInContext(worker+';globalThis.createJSON=(c,s)=>new Xo(c,s);',ctx);
const prefix = 'file:///data/packages/minecraftBedrock/schema/';
const dict = {...pack('common/schemas'), ...pack('minecraftBedrock/schemas')};
const {formatVersions, currentStable} = pack('minecraftBedrock/formatVersions');
dict[prefix+'project/formatVersionEnum.json'] = {type:'string',enum:formatVersions};
const additions = require('./changes/components.json');
const toTuple = v => v.split('.').map(Number);
function cmp(a,b) {
    const x = toTuple(a), y = toTuple(b);
    return x[0]-y[0] || x[1]-y[1] || x[2]-y[2];
}
const [major,minor,patch] = toTuple(currentStable);
const future = [[major,minor,patch+1],[major,minor,patch+10],[major,minor,patch+100],
    [major,minor+1,0],[major,100,0],[major+1,0,0]].map(v=>v.join('.'));
const targets = [...new Set([...formatVersions.filter(v=>cmp(v,'1.26.10')>=0),
    '1.26.30','1.26.40','1.26.45','1.26.50','1.26.60','1.26.70',...future])];
for (const text of ['1.26.30','1.26.40','1.26.50','1.26.60','1.26.70'])
    assert(formatVersions.includes(text), 'Missing target '+text);

async function check(kind,folder,basic,minCount) {
    const path = 'file:///projects/sample/BP/'+folder+'/autotest.json';
    const schemas = Object.entries(dict).map(([uri,schema])=>({uri,schema,
        fileMatch:uri===prefix+kind+'/main.json'?[path]:undefined}));
    let value,version=0;
    const w = ctx.createJSON({getMirrorModels:()=>[{uri:path,getValue:()=>value,version}]},
        {languageId:'json',languageSettings:{validate:true,schemas}});
    async function suggest(fmt,body) {
        const input = {format_version:fmt,['minecraft:'+kind]:{description:{identifier:'test:test'},...body}};
        const [left,right] = JSON.stringify(input).split('"slot":"|"');
        value = left+'  '+right;
        version++;
        const out = await w.doComplete(path,{line:0,character:left.length+1});
        return new Set(Array.from(out?.items||[],x=>x.label));
    }
    const at = (fmt,name) => suggest(fmt,{components:{['minecraft:'+name]:{slot:'|'}}});
    const components = fmt => suggest(fmt,{components:{slot:'|'}});
    for (const fmt of (kind==='item' ? ['1.21.130','1.26.0',...targets] : targets)) {
        const keys = await components(fmt);
        const count = [...keys].filter(k=>k.startsWith('minecraft:')).length;
        const title = kind+' '+fmt;
        assert(count >= minCount && keys.has('minecraft:'+basic),title+' lost core completions, count '+count);
        for (const [name,entry] of Object.entries(additions[kind].components))
            assert.equal(keys.has(name),cmp(fmt,entry.since)>=0,title+' '+name);
        if (kind==='item') {
            const use = await at(fmt,'use_modifiers');
            assert.equal(use.has('start_using'),cmp(fmt,'1.26.30')>=0,title+' start_using');
            assert((await at(fmt,'cooldown')).has('type'),title+' cooldown type');
        }
        if (kind==='block') {
            const fields = await at(fmt,'destructible_by_mining');
            assert.equal(fields.has('base_time_to_destroy'),cmp(fmt,'1.26.70')>=0,title+' ticks');
            assert.equal(fields.has('seconds_to_destroy'),cmp(fmt,'1.26.70')<0,title+' seconds');
            const perm = await suggest(fmt,{permutations:[{condition:'true',components:{slot:'|'}}]});
            assert(perm.has('minecraft:geometry') && !perm.has('minecraft:block_entity'),title+' permutations');
            if (cmp(fmt,'1.26.30')>=0) {
                const geom = await at(fmt,'geometry');
                assert(geom.has('culling_shape'),title+' culling shape');
                assert.equal(geom.has('n_way_visual_rotation'),cmp(fmt,'1.26.40')>=0,title+' visual rotation');
            }
        }
        if (kind==='entity') {
            const group = await suggest(fmt,{component_groups:{'test:group':{slot:'|'}}});
            assert(group.has('minecraft:health'),title+' component groups');
            const trail = await at(fmt,'trail');
            assert.equal(trail.has('radius'),cmp(fmt,'1.26.60')>=0 && cmp(fmt,'1.26.70')<0,title+' radius');
            assert.equal(trail.has('shape'),cmp(fmt,'1.26.70')>=0,title+' trail shape');
            const impact = await suggest(fmt,{components:{'minecraft:projectile':{on_hit:{impact_damage:{slot:'|'}}}}});
            assert.equal(impact.has('death_message_override'),cmp(fmt,'1.26.70')>=0,title+' projectile');
        }
        if (fmt===currentStable) console.log(title, count, 'component and behavior keys');
    }
    for (const bad of ['broken','1.26.70x','1.27','1.26.080','0.90.1'])
        assert(!(await components(bad)).has('minecraft:'+basic),kind+' accepted '+bad);
    assert((await components('1.21.90')).has('minecraft:'+basic),kind+' legacy regression');
    assert.deepEqual(await components(future[0]),await components(currentStable),kind+' fallback');
}
(async()=>{
    await check('block','blocks','geometry',34);
    await check('item','items','icon',43);
    await check('entity','entities','health',370);
    console.log('JSON completions passed for',targets.length,'formats, including',future.length,'simulated targets');
})().catch(err=>{console.error(err);process.exitCode=1});
