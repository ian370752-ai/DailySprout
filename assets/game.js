const shop=['小雏菊','向日葵','草莓','奶油兔','橘子猫','可可熊']
const prices=[0,25,50,0,40,80]
function wallet(x){
 const n=x.items.reduce((a,h)=>a+h.log.length,0)
 return n*5+Math.floor(n/5)*10-x.owned.reduce((a,i)=>a+prices[i],0)
}
function checkGarden(x){
 if(!Array.isArray(x.owned)||!x.owned.includes(0)||!x.owned.includes(3)||!x.owned.every(i=>Number.isInteger(i)&&i>=0&&i<6)||new Set(x.owned).size!==x.owned.length||!x.owned.includes(x.plant)||x.plant>2||!x.owned.includes(x.pet)||x.pet<3)throw Error()
 for(let h of x.items){if(!h.water||typeof h.water!=='object'||Array.isArray(h.water)||Object.keys(h.water).length!==h.log.length||!h.log.every(s=>x.owned.includes(h.water[s])&&h.water[s]<3&&(h.kind===4||due(h,s))))throw Error()
 if(h.kind===4){let counts=new Map();for(let s of h.log){let key=period(h,s);let n=(counts.get(key)||0)+1;if(n>h.goal)throw Error();counts.set(key,n)}}
 }
}
function missed(h,s){
 if(s<h.start||h.stop&&s>=h.stop)return false
 if(h.kind!==4)return due(h,s)&&!h.log.includes(s)
 return period(h,s)!==period(h,add(s,1))&&count(h,s)<h.goal
}
function thirsty(){
 let last=db.items.flatMap(h=>h.log).sort().pop()
 if(!last)return false
 for(let s=add(today,-1);s>=last&&s>=add(today,-370);s=add(s,-1))
 if(db.items.some(h=>missed(h,s)))return true
 return false
}
function buddy(i){
 let fur=['#fffbeb','#ffc177','#b78260'][i-3]
 let ears=['M-22 -11C-42-69-9-65-7-19H6C7-65 39-69 22-11','M-28 -6L-26-34L-5-20H6L26-34L28-4','M-26 -4C-54-22-18-45-12-19H12C18-45 54-22 26-4'][i-3]
 return '<g transform="translate(244 140)" stroke="#65432f" stroke-width="2.3" fill="'+fur+'"><g class="bounce"><ellipse cy="30" rx="23" ry="19"/><path d="'+ears+'"/><ellipse rx="31" ry="25"/><path stroke-linecap="round" d="M-12-3v4M12-3v4M-6 6Q-3 11 0 6Q3 11 6 6M-18 27l7 5m29-5-7 5" fill="none"/><path stroke="#f29b7c" stroke-width="5" stroke-linecap="round" d="M-21 6h4m34 0h4"/><path fill="#ee795e" d="M-19 22Q0 28 19 22L4 37Z"/></g></g>'
}
function scene(i,n,weak,pet){
 let stage=n>=10?4:n>=6?3:n>=3?2:n?1:0,y=[156,129,99,79,66][stage]
 let petals=range(i===1?14:9).map(k=>'<ellipse transform="rotate('+k*360/(i===1?14:9)+')" cy="-18" rx="8" ry="15" fill="'+(i===1?'#ffb62e':'#fffef1')+'"/>').join('')
 let flower=i===2?'<path fill="#ed7156" d="M-24-6Q-25-25 0-20Q25-25 24-6Q20 18 0 29Q-20 18-24-6"/><path fill="#70a052" d="M0-17Q-18-32-23-19L-8-15L-14-6L0-11L14-6L8-15L23-19Q18-32 0-17"/><path stroke="#ffe498" stroke-width="4" stroke-linecap="round" d="M-11 0v2M10 0v2M0 12v2"/>':petals+'<circle r="13" fill="'+(i===1?'#995330':'#ffc654')+'"/>'
 let leaves=range(stage).map(k=>'<g transform="translate(0 '+(y+9+(k-1)*19)+') scale('+(k%2?1:-1)+' 1)"><path class="unfold" fill="'+(weak?'#ada765':'#8bb75e')+'" d="M0 0Q6-26 36-20Q30 7 0 0Z"/></g>').join('')
 return '<svg class="scene" viewBox="0 0 320 210"><circle cx="50" cy="41" r="22" fill="#ffe1a0"/><path fill="#fffaf0" d="M14 51q0-10 14-9 12-22 25-2 15 0 15 11zM222 49q0-10 16-10 15-26 30-2 20-1 20 12z"/><path fill="#cadb94" d="M0 148Q60 106 160 145T320 123V210H0"/><path fill="#a6c578" d="M0 154Q76 184 166 149T320 166V210H0"/><ellipse fill="#869e5b" cx="151" cy="192" rx="72" ry="7"/><g transform="translate(145 0)" stroke="#765034" stroke-width="2" stroke-linejoin="round"><g transform="rotate('+(weak?-24:0)+' 0 159)"><path class="stem" stroke="#608949" stroke-width="6" d="M0 163Q-10 145 0 '+y+'"/>'+leaves+'<g transform="translate(0 '+y+')"><g class="unfold">'+(stage===4?flower:stage===3?'<ellipse cy="-7" rx="11" ry="16" fill="#ff9b76"/>':stage?'':'<ellipse cy="-5" rx="8" ry="6" fill="#976444"/>')+'</g></g></g><path fill="#d8845e" d="M-35 154H35L27 192H-27Z"/><rect x="-40" y="151" width="80" height="12" rx="4" fill="#efa373"/><path fill="#ffe6ba" stroke="none" d="M0 183Q-15 170-5 169L0 172L5 169Q15 170 0 183"/></g>'+buddy(pet)+'</svg>'
}
function garden(){
 let n=db.items.flatMap(h=>Object.values(h.water)).filter(i=>i===db.plant).length
 let weak=thirsty(),next=[1,3,6,10].find(i=>n<i)
 let total=db.items.flatMap(h=>h.log)
 return '<header><h1>我的花园</h1><b>🪙 '+wallet(db)+' 金币</b></header><section class="plot">'+scene(db.plant,n,weak,db.pet)+'<header><b>'+shop[db.plant]+' · '+n+' 次浇水</b>'+button('shop','花园商店 ›')+'</header><p>'+(weak?'小苗有点蔫了，今天打卡就能恢复':next?'再浇 '+(next-n)+' 次就能'+({1:'发芽',3:'长叶',6:'结苞',10:db.plant===2?'结果':'开花'})[next]:'长大啦！换一盆继续种吧')+'</p></section><p>每次打卡 +5 金币，每满 5 次另奖 10 金币。<br>浇水 1 / 3 / 6 / 10 次，见证种子长大。漏打后会暂时低头，进度保留。</p><h2>已坚持 '+new Set(total).size+' 天 · '+total.length+' 次</h2>'
}
function storeView(){
 popup('<header><h2>花园商店</h2>'+button('close','完成')+'</header><b>🪙 '+wallet(db)+' 金币</b><p>切换植物后，下一次打卡浇给新植物。每盆单独成长。撤销打卡会扣回奖励，余额可暂时为负。</p>'+shop.map((name,i)=>(i===0?'<h2>种子</h2>':i===3?'<h2>伙伴</h2>':'')+setting('buy:'+i,['🌼','🌻','🍓','🐰','🐱','🐻'][i]+' '+name,db.plant===i||db.pet===i?'已选':db.owned.includes(i)?'切换':prices[i]+' 金币')).join(''))
}
function buy(i){
 let unlock=!db.owned.includes(i)
 if(unlock&&wallet(db)<prices[i])return toast('还差 '+(prices[i]-wallet(db))+' 金币')
 function use(){if(unlock)db.owned.push(i);db[i<3?'plant':'pet']=i;if(save())toast('已选择'+shop[i])}
 if(unlock)confirmBox('解锁'+shop[i]+'？','将花费 '+prices[i]+' 金币。',use);else use()
}
