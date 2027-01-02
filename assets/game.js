const shop=['','','','奶油兔','橘子猫','可可熊','小狐狸']
const prices=[0,25,50,0,300,360,600]
;['小熊猫','大熊猫','糖豆仓鼠','小刺猬','云朵羊','小黄鸭','栗子松鼠','金毛宝宝','蜜桃小猪'].forEach((name,i)=>{
 shop[44+i]=name
 prices[44+i]=[600,520,380,420,560,300,480,500,580][i]
})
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
 let base=n*5
 for(const h of x.items)if(h.rewards)for(const v of Object.values(h.rewards))base+=v-5
 return base+Math.floor(n/5)*10-x.owned.reduce((a,i)=>a+(x.legacy.includes(i)?(i===4?40:80):i===4&&!x.newCatPrice?180:prices[i]),0)
}
function checkGarden(x){
 if(!Array.isArray(x.owned)||!x.owned.includes(0)||!x.owned.includes(3)||!x.owned.every(i=>Number.isInteger(i)&&i>=0&&i<shop.length)||new Set(x.owned).size!==x.owned.length||!x.owned.includes(x.plant)||!isPlant(x.plant)||!x.owned.includes(x.pet)||!isPet(x.pet))throw Error()
 if(x.newCatPrice!==undefined&&typeof x.newCatPrice!=='boolean')throw Error()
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
 if(expired(h,s)||deferred(h,s)||paused(h,s)||s<h.start||h.stop&&s>=h.stop)return false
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
let gardenPage=0
const gardenNames=['花园商店','伙伴图鉴','草木图鉴','花园装饰','成长纪念册']
const gardenIcons=['M3 10v11h18V10M2 10l3-7h14l3 7q-2 4-5 0-2 4-5 0-3 4-5 0-3 4-5 0M9 21v-6h6v6','M8 12q4-6 8 0l3 4q2 6-7 4-9 2-7-4ZM4 9a1.5 2 0 1 0 .1 0M9 3a1.5 2 0 1 0 .1 0M15 3a1.5 2 0 1 0 .1 0M20 9a1.5 2 0 1 0 .1 0','M12 21V13Q12 4 21 3Q21 12 12 12M12 16Q3 16 3 7Q12 7 12 16M6 21H18','M12 12L4 5l5-3 3 10 8-8 2 5-10 3 8 7-5 3-3-10-8 8-2-5 10-3v10','M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14']
function gardenCard(name,art,cmd,label,style='unlock'){
 return '<div class="marketCard">'+art+'<div><strong>'+name+'</strong>'+button(cmd,label,style)+'</div></div>'
}
function catalogCard(i){
 const owned=db.owned.includes(i),pet=isPet(i),selected=i===(pet?db.pet:db.plant)
 const art=pet?'<img loading="lazy" alt="" src="'+petImage(i)+'">':'<img loading="lazy" class="sample" alt="" src="'+img(species(i),3)+'">'
 return gardenCard(shop[i],art,'buy:'+i,owned?(selected?'使用中':pet?'陪伴我':'种植'):prices[i]+' 金币',owned?'green':'unlock')
}
function postcard(i){return '<span class="postcard" style="background-position:'+i%3*50+'% '+(i>=3?100:0)+'%"></span>'}
function park(counts){
 const dates=[...new Set(db.items.flatMap(h=>h.log))].sort(),d=dates.length
 const badges=[['第一滴水',counts.some(Boolean)],['七日相伴',d>=7],['第一朵花',counts.some(n=>n>=21)],['狐狸来信',db.owned.includes(6)],['百日花园',d>=100],['欢迎回来',dates.some((s,i)=>i&&add(dates[i-1],1)<s)]]
 const tabs='<div class="gnav">'+gardenNames.map((n,i)=>'<button data-a="section:'+i+'" aria-pressed="'+(i===gardenPage)+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+gardenIcons[i]+'"/></svg>'+n+'</button>').join('')+'</div>'
 if(gardenPage===2)return tabs+'<div id="atlas"></div>'
 const placeholder=['伙伴、植物或装饰','伙伴','','装饰','纪念卡'][gardenPage]
 const search='<input id="gardenSearch" type="search" placeholder="搜索'+placeholder+'" aria-label="搜索'+placeholder+'">'
 let cards='',intro=''
 if(gardenPage===0||gardenPage===1){
  const ids=gardenPage?petIDs:[...petIDs.slice(4),...petIDs.slice(0,4),...plantIDs].filter(i=>!db.owned.includes(i))
  cards=ids.map(catalogCard).join('')
  if(gardenPage)intro=setting('pet',shop[db.pet]+' · 亲密度 '+d,'摸摸它 ♡')
 }
 if(gardenPage===0||gardenPage===3){
  if(gardenPage)intro='<details class="bondInfo"><summary>亲密度 '+d+' 点 · 查看解锁条件</summary><p>每天完成至少一个习惯的全部时段得 1 点，无需连续。木栅栏、风车和星光灯串分别需要 3、7、30 点。补打和撤销同步重算，不扣金币。</p></details>'
  cards+=decor.map((name,i)=>{
   const active=(db.decor||0)===i,left=(milestones[i-1]||0)-d
   const preview='<svg aria-hidden="true" viewBox="0 0 400 205" style="background-image:url('+petImage(db.pet)+')">'+ornament(i)+'</svg>'
   return gardenCard(name,preview,'decor:'+i,active?'使用中':left>0?'还差 '+left+' 天':'解锁使用',left>0?'':'green')
  }).join('')
 }
 if(gardenPage===4)cards=badges.map(([name,ok],i)=>button('memory:'+i,postcard(i)+(ok?'✦ ':'🔒 ')+name,ok?'unlocked':'locked')).join('')
 return tabs+search+intro+'<div id="gardenResults" class="'+(gardenPage===4?'album':'market')+'">'+cards+'</div><p id="noResults" hidden>没有找到，换个关键词试试吧</p>'
}
function filterGarden(){
 const input=$('#gardenSearch'),cards=[...$('#gardenResults').children]
 input.oninput=()=>{
  const q=input.value.trim()
  for(const card of cards)card.hidden=!card.textContent.includes(q)
  $('#noResults').hidden=cards.some(card=>!card.hidden)
 }
}
function buy(i){
 if(!Number.isInteger(i)||!shop[i])return
 const unlock=!db.owned.includes(i)
 if(unlock&&wallet(db)<prices[i])return toast('还差 '+(prices[i]-wallet(db))+' 金币')
 function use(){if(unlock){db.owned.push(i);if(i===4)db.newCatPrice=true}db[isPlant(i)?'plant':'pet']=i;if(save()){window.scrollTo(0,0);toast((unlock?'已解锁并使用':'已选择')+shop[i])}}
 if(unlock)confirmBox('解锁'+shop[i]+'？','将花费 '+prices[i]+' 金币，解锁后立即使用。',use);else use()
}
