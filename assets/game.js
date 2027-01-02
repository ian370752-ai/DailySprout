const shop=['','','','奶油兔','橘子猫','可可熊','小狐狸']
const prices=[0,25,50,0,180,360,600]
const plantPrices={
 tulip:100,rose:360,lavender:140,tomato:120,mint:45,blueberry:180,dandelion:85,
 lily:240,lotus:420,bellflower:150,cornflower:100,hydrangea:480,cactus:65,
 ginkgo:90,maple:180,wheat:40,lilyvalley:200,sakura:480,peony:600,iris:300,
 carnation:220,jasmine:240,wisteria:600,poppy:160,dahlia:360,calla:170,
 forgetmenot:220,grape:180,cherry:150,lemon:140,pomegranate:280,pumpkin:240,
 rosemary:65,basil:45,aloe:75,fern:100,corn:60
}
for(const id of plantIDs){
 const p=species(id)
 shop[id]=p.name
 prices[id]??=plantPrices[p.id]
}
function wallet(x,n=totalTicks(x)){
 return n*5+Math.floor(n/5)*10-x.owned.reduce((a,i)=>a+(x.legacy.includes(i)?(i===4?40:80):prices[i]),0)
}
function checkGarden(x){
 if(!Array.isArray(x.owned)||!x.owned.includes(0)||!x.owned.includes(3)||!x.owned.every(i=>Number.isInteger(i)&&i>=0&&i<shop.length)||new Set(x.owned).size!==x.owned.length||!x.owned.includes(x.plant)||!isPlant(x.plant)||!x.owned.includes(x.pet)||!isPet(x.pet))throw Error()
 if(x.schema==='DailySprout/1')x.legacy=x.owned.filter(i=>i===4||i===5)
 if(!Array.isArray(x.legacy)||!x.legacy.every(i=>(i===4||i===5)&&x.owned.includes(i)))throw Error()
 for(let h of x.items){
  if(!h.water||typeof h.water!=='object'||Array.isArray(h.water)||!h.log.every(s=>h.water[s]!=null))throw Error()
  let complete=new Set(h.log)
  for(let [s,value] of Object.entries(h.water)){
   // A one-day pause may follow a completed slot, but never a completed day.
   const partialRest=!complete.has(s)&&h.breaks?.some(([a,b])=>a===s&&b===s)
   if(!validDate(s)||!due(h,s,partialRest))throw Error()
   const n=times(h,s).length,marks=n===1?[value]:value
   if(!Array.isArray(marks)||marks.length!==n||!marks.some(v=>v!=null)||!marks.every(v=>v===null||x.owned.includes(v)&&isPlant(v))||complete.has(s)!==marks.every(v=>v!=null))throw Error()
  }
 let counts=new Map()
 for(let s of h.log.sort()){
  const a=at(h,s)
  for(let unit of ['week','month']){
   let key=unit+period({unit},s),n=(counts.get(key)||0)+1
   if(a.kind===4&&unit===a.unit&&n>a.goal)throw Error()
   counts.set(key,n)
  }
 }
 }
}
function missed(h,s){
 h=at(h,s)
 if(deferred(h,s)||paused(h,s)||s<h.start||h.stop&&s>=h.stop)return false
 if(h.kind!==4)return due(h,s)&&!h.log.includes(s)
 return period(h,s)!==period(h,add(s,1))&&count(h,s)<h.goal
}
function thirsty(){
 let last=db.items.flatMap(h=>Object.keys(h.water)).sort().pop()
 if(!last)return false
 for(let s=add(today,-1);s>=last&&s>=add(today,-370);s=add(s,-1))
 if(db.items.some(h=>missed(h,s)))return true
 return false
}
const life=[[0,'种子'],[1,'发芽'],[3,'长叶'],[7,'枝繁叶茂'],[14,'花苞'],[21,'盛开'],[30,'成熟'],[45,'收获']]
function plantCounts(){
 const counts=Array(shop.length).fill(0)
 for(const h of db.items)for(const id of waters(h))counts[id]++
 return counts
}
const cycle=n=>n%45
const daysTogether=()=>new Set(db.items.flatMap(h=>h.log)).size
const milestones=[3,7,30]
const unlocks=(days=daysTogether())=>milestones.filter(n=>days>=n).length
const decor=['自然草地','木栅栏','风车','星光灯串']
function garden(n,coins,full){
 const v=cycle(n),weak=thirsty(),next=life.find(([a])=>a>v)
 const progress=weak?'等你浇水':n&&!v?'已收获，新种子已种下':'再浇 '+(next[0]-v)+' 次'+next[1]
 const coin=button('shop','<span>'+coins+'</span> 金币','coins')
 const fold=full?'':button('fold',(db.fold?'展开':'收起')+'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(db.fold?'M3 6l5 5 5-5':'M3 10l5-5 5 5')+'"/></svg>','fold')
 return '<header class="brand"><h1>'+(full?'我的花园':'今天也浇水了')+'</h1>'+coin+fold+'</header>'+
 (db.fold&&!full?button('park','🌻 我的花园 · '+progress+' ›','setting'):'<section class="plot">'+meadow(db.pet,db.plant,v,weak)+'<header>'+(full?'<b>'+shop[db.plant]+' · '+v+'/45</b>':button('park','我的花园 · '+shop[db.plant]+' ›'))+'<small>'+progress+'</small></header></section>')
}
function catalogCard(i){
 const owned=db.owned.includes(i),selected=i===db.pet
 const art='<img alt="" src="pet'+i+'.png">'
 const caption=['轻轻抖耳朵','懒洋洋地甩尾','一起照顾花园','蓬松的大尾巴'][i-3]
 const title=owned?(selected?'✓ 使用中':'陪伴我'):'解锁 · '+prices[i]+' 金币'
 return '<div class="specimen">'+art+'<strong>'+shop[i]+'</strong><small>'+caption+'</small>'+
 (selected?'<span>'+title+'</span>':button('buy:'+i,title,owned?'green':'unlock'))+'</div>'
}
function postcard(i){return '<span class="postcard" style="background-position:'+i%3*50+'% '+(i>=3?100:0)+'%"></span>'}
function park(counts,coins){
 const dates=[...new Set(db.items.flatMap(h=>h.log))].sort(),d=dates.length
 const badges=[['第一滴水',counts.some(Boolean)],['七日相伴',d>=7],['第一朵花',counts.some(n=>n>=21)],['狐狸来信',db.owned.includes(6)],['百日花园',d>=100],['欢迎回来',dates.some((s,i)=>i&&add(dates[i-1],1)<s)]]
 const level=unlocks(d),goal=milestones[level]
 return setting('pet',shop[db.pet]+' · 亲密度 '+d,'摸摸它 ♡')+
 '<details class="bondInfo"><summary>'+(goal?'再坚持 '+(goal-d)+' 天，解锁'+decor[level+1]:'装饰已全部解锁')+' · 亲密度说明</summary><p>所有伙伴共享亲密度。当天完成任意一个习惯的全部时段，加 1 点。同一天完成多个习惯也只加 1 点，无需连续。补打与撤销按实际完成日期重算。</p><p>3 点解锁木栅栏，7 点解锁风车和爱心互动，30 点解锁星光灯串。亲密度不会消耗金币。</p></details>'+
 '<div id="catalog"><header><h2>花园商店</h2><b>'+coins+' 金币</b></header><p>打卡一次得 5 金币，每满 5 次再得 10 金币。解锁后可随时免费切换。撤销会扣回奖励，余额可能暂时为负。</p>'+
 button('atlas','草木图鉴 · 已解锁 '+db.owned.filter(isPlant).length+'/'+PLANTS.length+' 种 ›','setting')+
 '<h3>伙伴图鉴</h3><div class="pets">'+[3,4,5,6].map(catalogCard).join('')+'</div></div><h2>花园装饰</h2><div class="choices">'+decor.map((t,i)=>button('decor:'+i,t+(i>level?' · '+milestones[i-1]+' 天':(db.decor||0)===i?' ✓':''))).join('')+'</div><h2>成长纪念册</h2><div class="album">'+badges.map(([name,ok],i)=>button('memory:'+i,postcard(i)+(ok?'✦ ':'🔒 ')+name,ok?'unlocked':'locked')).join('')+'</div><p>每盆独立成长，浇水 45 次自动收获再播种。已绑定植物的习惯仍浇给原来的植物。</p><div id="atlas"></div>'
}
function buy(i){
 if(!Number.isInteger(i)||!shop[i])return
 const unlock=!db.owned.includes(i)
 if(unlock&&wallet(db)<prices[i])return toast('还差 '+(prices[i]-wallet(db))+' 金币')
 function use(){if(unlock)db.owned.push(i);db[isPlant(i)?'plant':'pet']=i;if(save()){window.scrollTo(0,0);toast((unlock?'已解锁并使用':'已选择')+shop[i])}}
 if(unlock)confirmBox('解锁'+shop[i]+'？','将花费 '+prices[i]+' 金币，解锁后立即使用。',use);else use()
}
