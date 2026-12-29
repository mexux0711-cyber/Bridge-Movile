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
