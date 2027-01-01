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
 const fur=['#fff9ec','#ffbe73','#c58d69'][i-3]
 const ear=['<ellipse cy="-45" rx="12" ry="31"/><ellipse cy="-48" rx="5" ry="20" fill="#ffc1af" stroke="none"/>','<path d="M-16-17L-12-49Q-10-54-5-51L16-26Z"/><path fill="#f08867" stroke="none" d="M-10-26L-8-43L6-28Z"/>','<circle cy="-28" r="16"/><circle cy="-28" r="9" stroke="none" fill="#9f694b"/>'][i-3]
 return `<g transform="translate(266 104)" fill="${fur}" stroke="#704533" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="6" cy="75" rx="55" ry="7" fill="#8da158" stroke="none" opacity=".55"/>
 <circle cx="37" cy="48" r="12"/><ellipse cx="-16" cy="66" rx="16" ry="9"/><ellipse cx="23" cy="66" rx="16" ry="9"/>
 <path fill="#ec9655" d="M-24 19Q-42 47-29 61Q-3 69 34 61Q44 51 26 14Z"/>
 <path fill="#78a883" d="M-18 24L-14 40H11L15 24H23L20 40Q33 47 35 61Q4 71-26 62L-27 41L-23 25Z"/>
 <path fill="#ffe5ae" d="M-9 46H12Q12 64-8 56Z"/>
 <g class="nod">
 <g transform="translate(-21 0) rotate(-14)">${ear}</g><g transform="translate(21 0) scale(-1 1) rotate(-9)">${ear}</g>
 <path d="M-43 4C-45-19-27-33-4-33Q37-36 42-4C54 42-42 44-43 4Z"/>
 ${i===4?'<path stroke="#cd7542" d="M-9-21l1 7M0-23v8M9-21l-2 6M-36 6l-13-3m14 12-13 3M34 6l13-4M33 13l14 4"/>':''}
 <ellipse cx="-6" cy="13" rx="19" ry="13" fill="#fff5df" stroke="none"/>
 <path stroke="#ffb29a" stroke-width="9" d="M-33 9h7m42 0h7"/>
 <g class="blink" stroke="none" fill="#563628"><ellipse cx="-23" cy="0" rx="4" ry="5.6"/><ellipse cx="11" cy="0" rx="4" ry="5.6"/><g fill="white"><circle cx="-24" cy="-2" r="1.7"/><circle cx="10" cy="-2" r="1.7"/></g></g>
 <path fill="#7b4939" d="M-9 7h6l-3 3z"/><path fill="none" stroke-width="2" d="M-13 12q4 6 7-2 3 8 7 2"/>
 <path fill="#f8c852" d="M-35-19Q-35-42-3-43Q23-45 31-24Q47-20 42-15Q11-23-36-17Q-48-17-35-19Z"/>
 <path fill="#e87855" d="M-34-26Q-7-32 30-27L33-21Q-1-25-36-20Z"/>
 <path fill="#84b773" d="M-2-42Q-19-43-20-56Q-5-55-2-42Q-1-58 16-57Q15-44-2-42Z"/>
 </g>
 <g class="can"><path fill="#71b5b8" d="M-48 37Q-15 20-12 44Q-10 65-44 60L-42 52Q-18 55-21 43Q-24 34-44 44Z"/>
 <path fill="#9ed8d1" d="M-36 35L-43 69Q-64 71-82 56L-83 42L-103 30L-97 23L-76 35L-70 23Z"/>
 <path fill="#66a8aa" d="M-109 32L-98 16L-93 27L-99 35Z"/>
 <path stroke="none" fill="#fff4bf" d="M-61 56Q-77 41-65 40L-60 45Q-46 37-49 47Z"/>
 <ellipse cx="-15" cy="43" rx="10" ry="9"/><path fill="none" stroke="#5eabd0" stroke-width="4" class="drops" d="M-112 31q-14 8-17 23m21-18q-8 7-8 16m-1-25q-17 5-20 16"/></g>
 <path d="M30 33Q43 49 25 52Q13 53 16 42"/>
 </g>`
}
function scene(i,n,weak,pet){
 let stage=n>=10?4:n>=6?3:n>=3?2:n?1:0,y=[156,129,99,79,66][stage]
 let petals=range(i===1?14:9).map(k=>'<ellipse transform="rotate('+k*360/(i===1?14:9)+')" cy="-18" rx="8" ry="15" fill="'+(i===1?'#ffb62e':'#fffef1')+'"/>').join('')
 let flower=i===2?'<path fill="#ed7156" d="M-24-6Q-25-25 0-20Q25-25 24-6Q20 18 0 29Q-20 18-24-6"/><path fill="#70a052" d="M0-17Q-18-32-23-19L-8-15L-14-6L0-11L14-6L8-15L23-19Q18-32 0-17"/><path stroke="#ffe498" stroke-width="4" stroke-linecap="round" d="M-11 0v2M10 0v2M0 12v2"/>':petals+'<circle r="13" fill="'+(i===1?'#995330':'#ffc654')+'"/>'
 let leaves=range(stage).map(k=>'<g transform="translate(0 '+(y+9+(k-1)*19)+') scale('+(k%2?1:-1)+' 1)"><path class="unfold" fill="'+(weak?'#ada765':'#8bb75e')+'" d="M0 0Q6-26 36-20Q30 7 0 0Z"/></g>').join('')
 return '<svg class="scene" viewBox="0 0 400 205" role="img" aria-label="'+shop[pet]+'和'+shop[i]+'"><g class="flutter" fill="#ff995d" stroke="#ba6a3f" stroke-width="1.5"><path d="M0 0Q-14-17-14-6Q-12 6 0 4Q15 8 13-6Q12-16 0 0Z"/><path d="M0-3V5"/></g><ellipse fill="#95ad62" cx="119" cy="181" rx="54" ry="8"/><g transform="translate(119 -11)" stroke="#765034" stroke-width="2" stroke-linejoin="round"><g class="sway"><g transform="rotate('+(weak?-24:0)+' 0 159)"><path class="stem" stroke="#608949" stroke-width="6" d="M0 163Q-10 145 0 '+y+'"/>'+leaves+'<g transform="translate(0 '+y+')"><g class="unfold">'+(stage===4?flower:stage===3?'<ellipse cy="-7" rx="11" ry="16" fill="#ff9b76"/>':stage?'':'<ellipse cy="-5" rx="8" ry="6" fill="#976444"/>')+'</g></g></g></g><path fill="#d8845e" d="M-35 154H35L27 192H-27Z"/><rect x="-40" y="151" width="80" height="12" rx="4" fill="#efa373"/><path fill="#ffe6ba" stroke="none" d="M0 183Q-15 170-5 169L0 172L5 169Q15 170 0 183"/></g>'+buddy(pet)+'</svg>'
}
function garden(){
 let n=db.items.flatMap(h=>Object.values(h.water)).filter(i=>i===db.plant).length
 let weak=thirsty(),next=[1,3,6,10].find(i=>n<i)

 let progress=weak?'等你浇水':next?'再浇 '+(next-n)+' 次'+({1:'发芽',3:'长叶',6:'结苞',10:db.plant===2?'结果':'开花'})[next]:'已长大'
 return '<header class="brand"><h1>今天也浇水了</h1>'+button('shop','<span>🪙 '+wallet(db)+'</span> 花园商店 ›')+'</header><section class="plot">'+scene(db.plant,n,weak,db.pet)+'<header><b>'+shop[db.plant]+' · '+n+' 次浇水</b><small>'+progress+'</small></header></section>'
}
function storeView(){
 popup('<header><h2>花园商店</h2>'+button('close','完成')+'</header><b>🪙 '+wallet(db)+' 金币</b><p>每次打卡 +5 金币，每满 5 次再奖 10 金币。漏打后暂时低头，打卡恢复。切换植物后，下一次打卡浇给新植物。每盆单独成长。撤销打卡会扣回奖励，余额可暂时为负。</p>'+shop.map((name,i)=>(i===0?'<h2>种子</h2>':i===3?'<h2>伙伴</h2>':'')+setting('buy:'+i,['🌼','🌻','🍓','🐰','🐱','🐻'][i]+' '+name,db.plant===i||db.pet===i?'已选':db.owned.includes(i)?'切换':prices[i]+' 金币')).join(''))
}
function buy(i){
 let unlock=!db.owned.includes(i)
 if(unlock&&wallet(db)<prices[i])return toast('还差 '+(prices[i]-wallet(db))+' 金币')
 function use(){if(unlock)db.owned.push(i);db[i<3?'plant':'pet']=i;if(save())toast('已选择'+shop[i])}
 if(unlock)confirmBox('解锁'+shop[i]+'？','将花费 '+prices[i]+' 金币。',use);else use()
}
