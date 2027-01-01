const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
 p.setDefaultTimeout(3000)
 let errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(pathToFileURL(__dirname+'/assets/index.html').href)
 const click=a=>p.locator('[data-a="'+a+'"]').first().click()
 const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})}
 await shot('empty')
 for(let i=0;i<3;i++){if(i===0)await click('seed:0');else {await click('new');await p.fill('[name=title]',i===1?'读书十分钟':'早点睡觉');await p.locator('[name=icon]').nth(i===1?0:5).check();await p.fill('[name=time]',i===1?'20:00':'22:30')};await p.click('.full')}
 await p.click('.tick');await p.waitForTimeout(2700)
 await shot('today')
 await p.evaluate(()=>{
  let scene=document.querySelector('.scene')
  for(let [type,x] of [['touchstart',280],['touchend',60]]){
   let t=new Touch({identifier:1,target:main,clientX:x,clientY:310})
   main.dispatchEvent(new TouchEvent(type,{touches:type==='touchstart'?[t]:[],changedTouches:[t]}))
  }
  if(shown!==add(today,1)||scene!==document.querySelector('.scene'))throw Error('swipe')
 })
 await click('reset')
 await click('after');assert.equal(await p.locator('.tick').count(),0)
 await click('new');assert(await p.evaluate(()=>$('[name=start]').value===add(today,1)));await click('close')
 await click('before');await click('before');assert(await p.evaluate(()=>shown===add(today,-1)))
 await click('reset');await click('tab:2');await shot('list')
 await click('info:1');await click('earlier:1:'+await p.evaluate(()=>today.slice(0,8)+'01'));await click('close')
 await p.evaluate(()=>{db.items[0].start=add(today,-12);save()})
 await click('info:1');await shot('history');assert.equal(await p.locator('.dates .lost').count(),6)
 await click('more:1:'+await p.evaluate(()=>today.slice(0,8)+'01'));assert.equal(await p.locator('.dates .lost').count(),12)
 await p.locator('.dates .lost').first().click();await p.click('.tick');await click('yes')
 assert(await p.evaluate(()=>gaps(get(1)).length===11))
 await p.click('.tick');await click('yes');await click('reset')
 await p.evaluate(()=>{db.items[0].start=today;save()})
 await click('tab:1');await shot('calendar')
 await click('tab:0');await p.waitForTimeout(1100);await shot('garden')
 await click('shop');await click('buy:1')
 assert.match(await p.textContent('.warn'),/还差/)
 await click('close')
 await p.reload()
 assert.equal(await p.evaluate(()=>wallet(db)),5)
 await p.click('.tick');await click('yes')
 assert.equal(await p.evaluate(()=>wallet(db)),0)
 await p.evaluate(()=>{
  function check(v){if(!v)throw Error('rule failed '+new Error().stack)}
  let h={...db.items[0],start:'2024-01-01',kind:2,dates:[31]}
  check(due(h,'2024-02-29')&&!due(h,'2024-02-28')&&due(h,'2025-02-28'))
  h.mode='back';h.dates=[2];check(due(h,'2024-02-28'))
  h.mode='rel';h.nth=6;h.dow=1;check(due(h,'2024-02-26')&&!due(h,'2024-02-19'))
  h.kind=1;h.days=[1,7];check(due(h,'2024-01-07')&&!due(h,'2024-01-06'))
  h.kind=3;check(due(h,'2024-01-03')&&!due(h,'2024-01-02'))
  h.kind=4;h.log=['2024-01-01','2024-01-02'];check(missed(h,'2024-01-07')&&!missed(h,'2024-01-06'))
  h.goal=2;check(!due(h,'2024-01-03')&&due(h,'2024-01-08'))
  h.unit='month';check(!due(h,'2024-01-31')&&due(h,'2024-02-01'))
  h.kind=0;h.log=range(10).map(i=>add(today,-i-1));h.water=Object.fromEntries(h.log.map(s=>[s,0]))
  check(save({...db,items:[h]}));check(thirsty());check(wallet(db)===70)
 })
 await click('tab:0');await p.waitForTimeout(1100);await shot('flower')
 await click('shop');await click('buy:4');await click('yes')
 assert.equal(await p.evaluate(()=>wallet(db)),30)
 await p.evaluate(()=>restore('{"schema":"DailySprout/1"}'))
 assert.equal(await p.evaluate(()=>db.pet),4)
 await p.evaluate(()=>restore(JSON.stringify(db)));await click('yes');await p.reload()
 assert.equal(await p.evaluate(()=>db.pet),4)
 await click('tab:0');await p.waitForTimeout(1200);await shot('grown');await click('tab:0');await p.click('.tick');await p.waitForTimeout(2700);await click('tab:0');await p.waitForTimeout(1200);await shot('happy')
 await click('tab:0');await click('new');await p.fill('[name=title]','新习惯');await p.selectOption('[name=kind]','2');await p.selectOption('[name=mode]','rel');await p.click('.full')
 for(let width of [320,390,480]){await p.setViewportSize({width,height:740});for(let i=0;i<4;i++){await click('tab:'+i);assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))}}
 
 if(process.env.SHOTS){
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>{
   db.items=['喝杯水','读书十分钟','散步半小时','早点睡觉','写一篇日记'].map((name,i)=>{
    let log=range([15,12,8,5,4][i]).map(j=>add(today,-j+(i<2?1:0)-(j>5?2:0)))
    return {...db.items[0],id:i+1,name,icon:icons[[1,0,2,5,9][i]],time:['08:00','10:30','17:00','22:30','21:00'][i],start:add(today,-18),log,water:Object.fromEntries(log.map(s=>[s,0]))}
   })
   db.pet=3;tab=0;shown=today;save()
  })
  await p.waitForTimeout(3100);await shot('cover');await click('tab:2');await shot('allhabits')
  await click('info:1');await click('earlier:1:'+await p.evaluate(()=>today.slice(0,8)+'01'));await shot('detail')
 }
 await p.addInitScript(()=>{
  window.Android={load:()=>localStorage.mock||'',save:s=>{localStorage.mock=s;return true},check:manual=>setTimeout(()=>updateResult(manual?'v1.1.1':'',manual),20),request:()=>window.requested=true,enabled:()=>true,exact:()=>true,download:v=>window.downloaded=v,action:cmd=>window.actionTaken=cmd}
 })
 await p.reload();await click('seed:1');await p.click('.full');await click('yes')
 assert(await p.evaluate(()=>db.notify&&window.requested))
 await click('tab:3');await click('export');assert.equal(await p.evaluate(()=>window.actionTaken),'export')
 await click('update');await click('yes');assert.equal(await p.evaluate(()=>window.downloaded),'v1.1.1')
 await p.reload();assert.equal(await p.evaluate(()=>db.items.length),1)
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
