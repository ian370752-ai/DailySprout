const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=['plants','game','meadow','app'].map(file=>fs.readFileSync(__dirname+'/assets/'+file+'.js','utf8')).join('\n')
vm.runInNewContext(code.slice(0,code.indexOf('let broken'))+`
let db=blank()
assert.equal(new Set(PLANTS.map(p=>p.id)).size,40)
assert.equal(plantIDs.length,40)
assert.equal(wallet(validate({...db,schema:'DailySprout/1',owned:[0,3,4,5]})),-120)
assert.throws(()=>validate({...db,plant:3}))
assert.throws(()=>validate({...db,pet:0}))
assert.equal(wallet(validate({...db,owned:[0,3,4]})),-180)
assert.equal(wallet(validate({...db,owned:[0,3,4],newCatPrice:true})),-300)
assert.equal(new Set([...plantIDs,...petIDs]).size,53)
for(const id of plantIDs){
 const p=species(id)
 assert(!isPet(id)&&shop[id]===p.name)
 assert(Number.isInteger(prices[id])&&(id===0?prices[id]===0:prices[id]>0))
 for(const [stage,n] of [1,7,21,30].entries()){
  const file=img(p,stage)
  const [top,base]=p.bounds[stage]
  assert(top>0&&base>top&&base<960)
  const [,y,h]=botanical(id,[1,3,5,6][stage]).match(/ y="([^"]+)" width="([^"]+)"/)
  assert(Math.abs(Number(y)+h*base/960-176)<.01)
  assert(fs.existsSync(dir+'/assets/'+file))
  assert(meadow(3,id,n,false).includes('href="'+file+'"'))
 }
 const h={id:1,name:'阅读',icon:'📖',start:today,kind:0,time:'08:00',stop:null,days:[1],dates:[1],
  gap:1,mode:'abs',nth:1,dow:1,unit:'week',goal:1,log:[today],bind:id,water:{[today]:id}}
 const record={...db,items:[h],plant:id,owned:[...new Set([0,3,id])]}
 const saved=validate(JSON.parse(JSON.stringify(record)))
 assert.equal(wallet(saved),5-prices[id])
 assert.equal(saved.items[0].water[today],id)
 assert.throws(()=>validate({...record,items:[{...h,bind:3}]}))
 assert.throws(()=>validate({...record,items:[{...h,water:{[today]:3}}]}))
}
`,{assert,fs,dir:__dirname,window:{},document:{querySelector(){}}})
console.log('40 plants, 160 stages, prices, binding and backup checks passed')
