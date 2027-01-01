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
 if(h.kind===4){let counts=new Map();for(let s of h.log){let key=period(h,s);let n=(counts.get(key)||0)+1;if(n>h.goal)throw Error();counts.set(key,n)}}
 }
}
function missed(h,s){
 if(s<h.start||h.stop&&s>=h.stop)return false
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
function garden(){
 let n=db.items.flatMap(waters).filter(i=>i===db.plant).length
 let weak=thirsty(),next=[1,3,6,10].find(i=>n<i)

 let progress=weak?'等你浇水':next?'再浇 '+(next-n)+' 次'+({1:'发芽',3:'长叶',6:'结苞',10:db.plant===2?'结果':'开花'})[next]:'已长大'
 return '<header class="brand"><h1>今天也浇水了</h1>'+button('shop','<span>🪙 '+wallet(db)+'</span> 花园商店 ›')+'</header><section class="plot">'+meadow(db.pet,db.plant,n,weak)+'<header><b>'+shop[db.plant]+' · '+n+' 次浇水</b><small>'+progress+'</small></header></section>'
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
