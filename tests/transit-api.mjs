import assert from 'node:assert/strict'
import handler, {groupTransit} from '../api/nearby-transit.js'
const elements = [
 {type:'node',id:1,lat:6.91,lon:79.86,tags:{highway:'bus_stop'}},
 {type:'way',id:1,center:{lat:6.92,lon:79.87},tags:{railway:'station'}},
 {type:'way',id:2,center:{lat:6.93,lon:79.88},tags:{aeroway:'aerodrome'}},
 {type:'way',id:3,center:{lat:6.94,lon:79.89},tags:{amenity:'parking'}},
]
const grouped=groupTransit([...elements,elements[0]],{lat:6.91,lng:79.86})
for(const mode of ['bus','train','air','road']) assert.equal(grouped[mode].length,1)
const invoke=async(url)=>{const res={setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler({method:'GET',url},res);return res}
assert.equal((await invoke('/?lat=bad&lng=1')).code,400)
let calls=0
globalThis.fetch=async()=>{calls++;if(calls===1)throw new Error('timeout');return {ok:true,json:async()=>({elements})}}
assert.equal((await invoke('/?lat=6.91&lng=79.86')).code,200)
assert.equal(calls,2)
globalThis.fetch=async()=>({ok:true,json:async()=>({elements:[],remark:'runtime timeout'})})
assert.equal((await invoke('/?lat=6.91&lng=79.86')).code,502)
console.log('PASS: all modes, way centers, deduplication, invalid coordinates, backup server, incomplete data rejection')
