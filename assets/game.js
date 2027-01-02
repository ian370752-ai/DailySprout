const shop=['小雏菊','向日葵','草莓','奶油兔','橘子猫','可可熊','小狐狸']
const prices=[0,25,50,0,180,360,600]
function wallet(x){
 const n=totalTicks(x)
 return n*5+Math.floor(n/5)*10-x.owned.reduce((a,i)=>a+(x.legacy.includes(i)?(i===4?40:80):prices[i]),0)
}
function checkGarden(x){
 if(!Array.isArray(x.owned)||!x.owned.includes(0)||!x.owned.includes(3)||!x.owned.every(i=>Number.isInteger(i)&&i>=0&&i<shop.length)||new Set(x.owned).size!==x.owned.length||!x.owned.includes(x.plant)||x.plant>2||!x.owned.includes(x.pet)||x.pet<3)throw Error()
 if(x.schema==='DailySprout/1')x.legacy=x.owned.filter(i=>i===4||i===5)
 if(!Array.isArray(x.legacy)||!x.legacy.every(i=>(i===4||i===5)&&x.owned.includes(i)))throw Error()
 for(let h of x.items){
  if(!h.water||typeof h.water!=='object'||Array.isArray(h.water)||!h.log.every(s=>h.water[s]!=null))throw Error()
  let complete=new Set(h.log)
  for(let [s,value] of Object.entries(h.water)){
   if(!validDate(s)||!due(h,s))throw Error()
   const n=times(h,s).length,marks=n===1?[value]:value
   if(!Array.isArray(marks)||marks.length!==n||!marks.some(v=>v!=null)||!marks.every(v=>v===null||x.owned.includes(v)&&v<3)||complete.has(s)!==marks.every(v=>v!=null))throw Error()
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
 if(paused(h,s)||s<h.start||h.stop&&s>=h.stop)return false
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
const plantCount=i=>db.items.flatMap(waters).filter(v=>v===i).length
const cycle=n=>n%45
const daysTogether=()=>new Set(db.items.flatMap(h=>h.log)).size
const unlocks=()=>[3,7,30].filter(n=>daysTogether()>=n).length
const decor=['自然草地','木栅栏','风车','星光灯串']
function garden(full=false){
 const n=plantCount(db.plant),v=cycle(n),weak=thirsty(),next=life.find(([a])=>a>v)
 const progress=weak?'等你浇水':n&&!v?'已收获，新种子已种下':'再浇 '+(next[0]-v)+' 次'+next[1]
 const title=full?'<h1>我的花园</h1>':'<h1>今天也浇水了</h1>'+button('fold',db.fold?'展开':'收起')
 return '<header class="brand">'+title+button('shop','<span>'+wallet(db)+'</span> 商店 ›')+'</header>'+
 (db.fold&&!full?button('park','🌻 我的花园 · '+progress+' ›','setting'):'<section class="plot">'+meadow(db.pet,db.plant,v,weak)+'<header>'+(full?'<b>'+shop[db.plant]+' · '+v+'/45</b>':button('park','我的花园 · '+shop[db.plant]+' ›'))+'<small>'+progress+'</small></header></section>')
}
function postcard(i){return '<span class="postcard" style="background-position:'+i%3*50+'% '+(i>=3?100:0)+'%"></span>'}
function park(){
 const dates=[...new Set(db.items.flatMap(h=>h.log))].sort(),d=dates.length
 const badges=[['第一滴水',totalTicks(db)>0],['七日相伴',d>=7],['第一朵花',[0,1,2].some(i=>plantCount(i)>=21)],['狐狸来信',db.owned.includes(6)],['百日花园',d>=100],['欢迎回来',dates.some((s,i)=>i&&add(dates[i-1],1)<s)]]
 return garden(true)+setting('pet',shop[db.pet]+' · 亲密度 '+d,'摸摸它 ♡')+
 '<h2>植物图鉴</h2>'+shop.slice(0,3).map((name,i)=>{
  const n=plantCount(i),v=cycle(n)
  return setting('buy:'+i,name+' · 收藏 '+Math.floor(n/45)+' 盆',db.owned.includes(i)?life.filter(([a])=>a<=v).pop()[1]+' '+v+'/45':prices[i]+' 金币')
 }).join('')+'<p>每浇水 45 次自动收获一盆，重新播种。漏打只会暂时低头。</p><h2>花园装饰</h2><div class="choices">'+decor.map((t,i)=>button('decor:'+i,t+(i>unlocks()?' · '+[0,3,7,30][i]+' 天':(db.decor||0)===i?' ✓':''))).join('')+'</div><h2>成长纪念册</h2><div class="album">'+badges.map(([name,ok],i)=>button('memory:'+i,postcard(i)+(ok?'✦ ':'🔒 ')+name,ok?'unlocked':'locked')).join('')+'</div>'
}
function storeView(){
 popup('<header><h2>花园商店</h2>'+button('close','完成')+'</header><b>🪙 '+wallet(db)+' 金币</b><p>每次打卡 +5 金币，每满 5 次再奖 10 金币。漏打后暂时低头，打卡恢复。切换植物后，下一次打卡浇给新植物。每盆单独成长。撤销打卡会扣回奖励，余额可暂时为负。</p>'+shop.map((name,i)=>(i===0?'<h2>种子</h2>':i===3?'<h2>伙伴</h2>':'')+setting('buy:'+i,(i>=3?'<span class="portrait"><img alt="" src="pet'+i+'.png">'+name+'</span>':['🌼','🌻','🍓'][i]+' '+name),db.plant===i||db.pet===i?'已选':db.owned.includes(i)?'切换':prices[i]+' 金币')).join(''))
}
function buy(i){
 let unlock=!db.owned.includes(i)
 if(unlock&&wallet(db)<prices[i])return toast('还差 '+(prices[i]-wallet(db))+' 金币')
 function use(){if(unlock)db.owned.push(i);db[i<3?'plant':'pet']=i;if(save())toast('已选择'+shop[i])}
 if(unlock)confirmBox('解锁'+shop[i]+'？','将花费 '+prices[i]+' 金币。',use);else use()
}
