const assert=require('node:assert/strict')
require('./app/assets/compat.js')
const check=MobileChecks.inspect
const doc={'format_version':'1.21.90','minecraft:block':{description:{identifier:'a:b'},components:{'minecraft:destructible_by_mining':{seconds_to_destroy:1}}}}
assert.deepEqual(check(doc,'block'),[])
doc.format_version='1.26.70'
assert.equal(check(doc,'block').length,1)
doc['minecraft:block'].permutations=[{components:{'minecraft:unit_cube':{}}}]
assert.equal(check(doc,'block').length,2)
assert.equal(check({'minecraft:item':{description:{identifier:'a:b'},components:{'minecraft:weapon':{}}}},'item').length,1)
console.log('Compatibility tests OK')
const entity={'format_version':'1.27.0','minecraft:entity':{description:{identifier:'a:b'},components:{'minecraft:health':{value:20}}}}
const original=JSON.stringify(entity)
assert.equal(check(entity,'entity').length,1)
assert.equal(JSON.stringify(entity),original)
entity.format_version='1.26.70'
assert.deepEqual(check(entity,'entity'),[])
