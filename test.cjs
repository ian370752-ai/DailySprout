const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
 p.setDefaultTimeout(3000)
 let errors=[]
 p.on('requestfailed',r=>errors.push(r.url()))
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(pathToFileURL(__dirname+'/assets/index.html').href)
 const click=a=>p.locator('[data-a="'+a+'"]').first().click()
 const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})}
 await p.evaluate(()=>document.fonts.ready)
 await p.evaluate(()=>{
  let h={...blank(),items:[],owned:[0,3,4,5],pet:5,schema:'DailySprout/1'}
  if(wallet(validate(h))!==-120)throw Error('price migration')
  if(normalizeTime('730')!=='07:30'||normalizeTime('2359')!=='23:59'||normalizeTime('2400')!=='')throw Error('time boundaries')
 })
 assert(await p.evaluate(()=>[...document.fonts].some(f=>f.family==='KuaiLe'&&f.status==='loaded')))
 assert.equal(await p.locator('.empty .templates button').count(),9)
 await p.waitForTimeout(1050);await shot('empty')
 await p.setViewportSize({width:320,height:680})
 assert(await p.evaluate(()=>document.querySelectorAll('.templates button')[8].getBoundingClientRect().right<=innerWidth))
 await p.setViewportSize({width:390,height:844})
 await click('new');await p.click('.preset summary');await p.locator('dialog [data-a="seed:7"]').click()
 assert.equal(await p.inputValue('[name=title]'),'练琴');await click('close')
 for(let i=0;i<9;i++){
  await click('seed:'+i)
  assert(await p.evaluate(i=>{
   const [name,,values,days]=presets[i],f=document.querySelector('form').elements
   return name===f.title.value&&+f.frequency.value===values.length&&Array.from(document.querySelectorAll('.typed')).every((el,j)=>el.value===values[j])&&(!days||(+f.kind.value===1&&days.includes(day(f.start.value)+1)))
  },i))
  await click('close')
 }
 await click('seed:3')
 assert(await p.evaluate(()=>['dialog h2','input.typed','select','form label','.full'].every(q=>getComputedStyle(document.querySelector(q)).fontFamily.startsWith('KuaiLe'))))
 assert.equal(await p.inputValue('[name=frequency]'),'2')
 await p.fill('[name=time]','0730')
 assert.equal(await p.inputValue('[name=time]'),'07:30')
 await p.fill('[name=extra1]','2560');await p.click('.full');assert.match(await p.textContent('.warn'),/有效时间/)
 await p.fill('[name=extra1]','0730');await p.click('.full');assert.match(await p.textContent('.warn'),/重复/)
 await p.fill('[name=extra1]','2130');await p.click('.full')
 await p.locator('.slots button').first().click()
 assert(await p.evaluate(()=>get(1).log.length===0&&wallet(db)===5))
 await p.reload()
 assert.equal(await p.locator('.slots .hit').count(),1)
 await p.evaluate(()=>restore(JSON.stringify(db)));await click('yes')
 await p.locator('.slots button').last().click()
 assert(await p.evaluate(()=>get(1).log.length===1&&wallet(db)===10))
 await p.locator('.slots button').first().click();await click('yes')
 assert(await p.evaluate(()=>get(1).log.length===0&&wallet(db)===5))
 await click('info:1');await click('edit:1');await p.selectOption('[name=frequency]','1');await p.click('.full')
 assert(await p.evaluate(()=>times(get(1),today).length===2&&times(get(1),add(today,1)).length===1))
 await click('tab:2');await click('info:1');await click('remove:1');await click('close')
 assert(await p.evaluate(()=>!get(1).removed))
 await click('info:1');await click('remove:1');await click('yes')
 assert(await p.evaluate(()=>get(1).removed&&wallet(db)===5&&waters(get(1)).length===1&&list(today).length===1&&!due(get(1),add(today,1))))
 assert.equal(await p.locator('article').count(),0)
 await click('tab:1')
 assert.equal(await p.locator('.slots .hit').count(),1)
 await click('tab:2')
 await p.click('.undo button');await click('tab:0')
 assert(await p.evaluate(()=>!get(1).removed&&wallet(db)===5))
 await p.evaluate(()=>{
  const old={...blank(),schema:'DailySprout/1',items:[{...get(1),plans:undefined,log:[today],water:{[today]:0}}]}
  if(!save(old)||wallet(db)!==5)throw Error('legacy')
  const h=get(1)
  h.plans=[{from:today,times:['07:30','22:00']}]
  let rejected=false
  try{validate(db)}catch{rejected=true}
  if(!rejected)throw Error('invalid multi')
  save(blank())
 });await p.reload()
 for(let i=0;i<3;i++){if(i===0){await click('seed:0');await p.selectOption('[name=frequency]','1')}else {await click('new');await p.fill('[name=title]',i===1?'读书十分钟':'早点睡觉');await p.locator('[name=icon]').nth(i===1?0:5).check();await p.fill('[name=time]',i===1?'20:00':'22:30')};await p.click('.full')}
 await p.click('.tick');await p.waitForTimeout(1540)
 assert(await p.evaluate(()=>document.querySelector('.scene.watering')&&wateringArt.naturalWidth>0&&document.querySelector('.companion').width===800))
 await shot('watering');await p.waitForTimeout(1700)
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
 await click('shop');await click('buy:4');assert.match(await p.textContent('.warn'),/110/);await click('close')
 await p.evaluate(()=>{
  if(!save({...db,schema:'DailySprout/1',owned:[0,3,4],pet:4}))throw Error('legacy pet')
 })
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
  await p.waitForTimeout(3100);await p.evaluate(()=>{
   let h={...get(1),id:6,name:'早晚刷牙',icon:'🦷',start:today,time:'07:30',plans:[{from:today,times:['07:30','21:30']}],log:[],water:{[today]:[0,null]}}
   db.items.pop();db.items.push(h);save()
  })
  await p.waitForTimeout(1200);await shot('cover')
  await p.evaluate(()=>{
   const h=get(2)
   h.start=add(today,-140)
   h.log=range(130).map(i=>add(today,-i))
   h.water=Object.fromEntries(h.log.map(s=>[s,0]))
   save()
  })
  await click('shop');await click('buy:6');await click('yes')
  assert(await p.evaluate(()=>db.pet===6&&prices[6]===600))
  await p.waitForTimeout(2700);await shot('fox');await click('shop');await click('buy:3');await p.waitForTimeout(2600)
  await click('info:6');await click('edit:6');await shot('times');await p.setViewportSize({width:320,height:640});assert(await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth));await p.setViewportSize({width:390,height:844});await click('close');await click('tab:2');await shot('allhabits')
  await click('info:1');await click('earlier:1:'+await p.evaluate(()=>today.slice(0,8)+'01'));await shot('detail')
 }
 await p.addInitScript(()=>{
  window.Android={load:()=>localStorage.mock||'',save:s=>{localStorage.mock=s;return true},check:manual=>setTimeout(()=>updateResult(manual?'v1.3.2':'',manual),20),request:()=>window.requested=true,enabled:()=>true,exact:()=>true,download:v=>window.downloaded=v,action:cmd=>window.actionTaken=cmd}
 })
 await p.reload();await click('seed:1');await p.click('.full');await click('yes')
 assert(await p.evaluate(()=>db.notify&&window.requested))
 await click('tab:3');await shot('settings')
 assert(await p.evaluate(()=>getComputedStyle(document.querySelector('.preferences h2')).fontWeight==='700'&&getComputedStyle(document.querySelector('.preferences .setting')).fontWeight==='400'))
 assert(await p.evaluate(()=>['h1','h2','.setting','.setting b','p','nav button'].every(q=>getComputedStyle(document.querySelector(q)).fontFamily.startsWith('KuaiLe'))))
 await click('export');assert.equal(await p.evaluate(()=>window.actionTaken),'export')
 await click('update');await click('yes');assert.equal(await p.evaluate(()=>window.downloaded),'v1.3.2')
 await p.reload();assert.equal(await p.evaluate(()=>db.items.length),1)
 await p.evaluate(async()=>{
  for(let id=3;id<=6;id++){
   let img=new Image();img.src='pet'+id+'.png';await img.decode()
   if(img.naturalWidth<1000)throw Error('missing art')
  }
  for(let i=0;i<3;i++){
   for(let n of [0,1,3,6,10]){
    const container=document.createElement('div');container.innerHTML=meadow(3,i,n,false)
    if(!container.querySelector('.scene'))throw Error('missing stage')
   }
  }
 })
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.reload();await p.click('.tick')
 assert.equal(await p.locator('.watering').count(),0)
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
