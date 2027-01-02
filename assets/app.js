'use strict'
const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog'),host=window.Android
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const pad=n=>String(n).padStart(2,'0'), date=s=>new Date(s+'T12:00:00')
function add(s,n){let d=date(s);d.setDate(d.getDate()+n);return iso(d)}
const day=s=>(date(s).getDay()+6)%7, week='一二三四五六日'
const range=n=>Array.from({length:n},(_,i)=>i+1)
const end=s=>new Date(date(s).getFullYear(),date(s).getMonth()+1,0).getDate()
const icons=['📖','💧','🏃','🌱','🎨','🌙','🥕','🎸','🧘','📝','🦷','💪']
const presets=[
 ['喝杯水','💧',['08:00','12:30','16:00','19:00']],
 ['读书十分钟','📖',['20:30']],
 ['早点睡觉','🌙',['22:30']],
 ['早晚刷牙','🦷',['07:30','22:00']],
 ['饭后散步','🚶',['12:45','19:15']],
 ['拉伸一下','🤸',['10:30','15:30'],[1,2,3,4,5]],
 ['写日记','📝',['21:30']],
 ['练琴','🎹',['19:30'],[2,4,6]],
 ['冥想','🧘',['08:30'],[1,3,5,7]]
]
function presetStart(days){
 let start=!tab&&shown>today?shown:today
 while(days&&!days.includes(day(start)+1))start=add(start,1)
 return validDate(start)?start:today
}
for(let [,icon] of presets)if(!icons.includes(icon))icons.push(icon)
const kinds=['每天','每周','每月','隔几天','累计次数']
const validDate=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&iso(date(s))===s
const isTime=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
function normalizeTime(raw){
 let v=raw.trim().replace('：',':')
 if(/^\d{3,4}$/.test(v))v=v.slice(0,-2)+':'+v.slice(-2)
 if(/^\d:\d\d$/.test(v))v='0'+v
 return isTime(v)?v:''
}
function times(h,s){
 for(let i=(h.plans||[]).length-1;i>=0;i--)if(h.plans[i].from<=s)return h.plans[i].times
 return [h.time]
}
const waters=h=>Object.values(h.water).flat().filter(v=>v!=null)
const totalTicks=x=>x.items.reduce((a,h)=>a+waters(h).length,0)
const latest=h=>h.plans?.length?h.plans[h.plans.length-1].times:[h.time]
const deferred=(h,s)=>h.plans?.some(p=>p.skipFrom<=s&&s<p.from)
const paused=(h,s)=>h.breaks?.some(([a,b])=>s>=a&&s<=b)
const keys='kind days dates gap mode nth dow unit goal measure target'.split(' ')
function rule(h){return Object.fromEntries(keys.map(k=>[k,h[k]]))}
function at(h,s){
 for(let j=(h.plans?.length||0)-1;j>=0;j--){
  const p=h.plans[j]
  if(p.from<=s&&p.rule)return {...h,...p.rule,anchor:p.anchor||h.start}
 }
 return h
}
const validReward=n=>Number.isInteger(n)&&n>=0&&n<=9999
const expired=(h,d)=>h.until&&d>h.until
function validate(x){
 const num=(n,m)=>Number.isInteger(n)&&n>=1&&n<=m
 const arr=(a,m)=>Array.isArray(a)&&a.length&&a.length<=m&&a.every(i=>num(i,m))&&new Set(a).size===a.length
 if(!x||!['DailySprout/1','DailySprout/2','DailySprout/3'].includes(x.schema)||typeof x.notify!=='boolean'||typeof x.auto!=='boolean'||!Array.isArray(x.items))throw Error()
 if(x.delay!=null&&![5,10,15,30].includes(x.delay)||x.decor!=null&&(!Number.isInteger(x.decor)||x.decor<0||x.decor>3))throw Error()
 for(let k of ['sound','buzz','fold','effects','haptic'])if(x[k]!=null&&typeof x[k]!=='boolean')throw Error()
 let ids=new Set()
 for(let h of x.items){
 if(!num(h.id,2147483646)||ids.has(h.id)||typeof h.name!=='string'||!h.name.trim()||h.name.length>40||
 !icons.includes(h.icon)||!validDate(h.start)||(h.stop!==null&&(!validDate(h.stop)||h.stop<h.start))||
 typeof h.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(h.time)||!Array.isArray(h.log)||!h.log.every(s=>validDate(s)&&s>=h.start&&(!h.stop||s<h.stop))||new Set(h.log).size!==h.log.length)throw Error()
 const validRule=h=>{if(!num(h.kind+1,5)||typeof h.kind!=='number'||
 !arr(h.days,7)||!arr(h.dates,31)||!num(h.gap,365)||!['abs','rel','back'].includes(h.mode)||
 !num(h.nth,6)||!num(h.dow,7)||!['week','month'].includes(h.unit)||!num(h.goal,h.unit==='week'?7:31)||h.measure!=null&&(!['','毫升','分钟','步','页','次','公里'].includes(h.measure)||!num(h.target,1000000)))throw Error()}
 validRule(h)
 if(h.bind!=null&&(!x.owned.includes(h.bind)||!isPlant(h.bind)))throw Error()
 if(h.breaks!==undefined&&(!Array.isArray(h.breaks)||!h.breaks.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(validDate)&&pair[0]<=pair[1])))throw Error()
 if(h.until!=null&&(!validDate(h.until)||h.until<h.start))throw Error()
 if(h.reward!==undefined&&!validReward(h.reward))throw Error()
 if(h.rewards!==undefined){
  if(!h.rewards||typeof h.rewards!=='object'||Array.isArray(h.rewards))throw Error()
  for(const [key,v] of Object.entries(h.rewards)){
   const d=key.slice(0,10),i=times(h,d).indexOf(key.slice(11))
   if(!validReward(v)||!validDate(d)||key[10]!=='/'||i<0||marksOf(h,d)[i]==null)throw Error()
  }
 }
 if(h.amounts!==undefined){
  if(!h.amounts||typeof h.amounts!=='object'||Array.isArray(h.amounts))throw Error()
  for(let [key,v] of Object.entries(h.amounts)){
   let [d,t]=key.split('/'),a=at(h,d)
   if(!validDate(d)||d<h.start||key!==d+'/'+t||!times(h,d).includes(t)||!a.measure||expired(h,d)||!num(v,a.measure==='分钟'?1000000:a.target)||((marksOf(h,d)[times(h,d).indexOf(t)]!=null)!==(v>=a.target)))throw Error()
  }
 }
 if(h.removed!==undefined&&(h.removed!==true||!h.stop))throw Error()
 if(h.plans!==undefined){
  if(!Array.isArray(h.plans)||h.plans.length===0)throw Error()
  let previous=''
  for(let plan of h.plans){
   let a=plan.times
   if(!validDate(plan.from)||plan.from<=previous||!Array.isArray(a)||!a.length||a.length>24||!a.every((v,i)=>isTime(v)&&(!i||v>a[i-1])))throw Error()
   if(plan.skipFrom!==undefined&&(!validDate(plan.skipFrom)||plan.skipFrom>=plan.from||Object.keys(h.amounts||{}).some(k=>k.slice(0,10)>=plan.skipFrom&&k.slice(0,10)<plan.from)))throw Error()
   if(plan.rule!==undefined){
    if(Object.keys(plan.rule).some(k=>!keys.includes(k))||!validDate(plan.anchor))throw Error()
    validRule(plan.rule)
   }
   previous=plan.from
  }
 }
 ids.add(h.id)
 }
 delete x.motion
 checkGarden(x);x.schema='DailySprout/3';return x
}
function period(h,s){return h.unit==='week'?add(s,-day(s)):s.slice(0,8)+'01'}
function count(h,s){let p=period(h,s);return h.log.filter(t=>t>=p&&t<=s).length}
function due(h,s,ignorePause=false){
 h=at(h,s)
 if(expired(h,s)||deferred(h,s)||(!ignorePause&&paused(h,s))||s<h.start||h.stop&&s>=h.stop)return false
 let n=+s.slice(-2)
 switch(h.kind){
 case 0:return true
 case 1:return h.days.includes(day(s)+1)
 case 2:if(h.mode==='rel')return day(s)+1===h.dow&&(h.nth===6?n+7>end(s):Math.ceil(n/7)===h.nth)
 return h.dates.some(i=>h.mode==='back'?end(s)-i+1===n:Math.min(i,end(s))===n)
 case 3:return (Date.parse(s)-Date.parse(h.anchor||h.start))%((h.gap+1)*86400000)===0
 case 4:return h.water[s]!=null||count(h,s)<h.goal
 }
}
const label=h=>['每天','每周'+h.days.map(i=>week[i-1]).join('、'),h.mode==='rel'?'每月'+(h.nth===6?'最后一个':'第'+h.nth+'个')+'周'+week[h.dow-1]:'每月'+(h.mode==='back'?'倒数第':'')+h.dates.join('、')+(h.mode==='back'?'天':'日'),'隔'+h.gap+'天','每'+(h.unit==='week'?'周':'月')+h.goal+'次'][h.kind]
let today=iso(new Date()),selected=today,shown=today,tab=0,timer
const blank=()=>({schema:'DailySprout/3',legacy:[],items:[],owned:[0,3],plant:0,pet:3,notify:false,auto:true})
const read=()=>validate(JSON.parse((host?host.load():localStorage.data)||JSON.stringify(blank())))
let broken=false,db
try{db=read()}catch{broken=true;db=blank()}
function toast(msg){if(dlg.open){let w=dlg.querySelector('.warn')||document.createElement('div');w.className='warn';w.textContent=msg;dlg.prepend(w);return}let a=$('aside');a.textContent=msg;a.className='show';clearTimeout(timer);timer=setTimeout(()=>a.className='',2600)}
function save(x=db,importing=false){
 if(broken&&!importing)return false
 try{const str=JSON.stringify(validate(x));if(host){if(!(host.persist?host.persist(str,importing,broken):host.save(str)))throw Error()}else {
 const old=localStorage.data
 if(old&&importing)localStorage.before=old
 if(!broken&&old&&localStorage.snapshotDay!==today){localStorage.daily=old;localStorage.snapshotDay=today}
 localStorage.data=str
 }
 broken=false
 db=x;dlg.close();render();return true
 }catch{try{db=read();render()}catch{broken=true;render()}toast('保存失败，原记录已保留');return false}
}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(a,t,c='')=>'<button type="button" class="'+c+'" data-a="'+a+'">'+t+'</button>'
const get=id=>db.items.find(h=>h.id===+id)
function marksOf(h,s){return times(h,s).length===1?[h.water[s]]:h.water[s]||[]}
const nextSlot=(h,s)=>times(h,s).find((t,i)=>marksOf(h,s)[i]==null)||'99:99'
const list=s=>db.items.filter(h=>due(h,s)).sort((a,b)=>nextSlot(a,s).localeCompare(nextSlot(b,s)))
function row(h,s){
 h=at(h,s)
 const done=h.log.includes(s),flex=h.kind===4,full=flex&&!done&&h.log.filter(t=>period(h,t)===period(h,s)).length>=h.goal
 const rest=tab===0&&s===today&&!done&&!full?button('restToday:'+h.id,'今日暂停','restToday'):''
 let slots=times(h,s)
 if(slots.length>1){
  const marks=h.water[s]||[],n=marks.filter(x=>x!=null).length
  const buttons=slots.map((t,i)=>{
   let hit=marks[i]!=null,caption=(hit?'✓ ':'')+t+quantity(h,s,t)
   return s>today||full&&!hit?'<small>'+caption+'</small>':button('tick:'+h.id+':'+s+':'+i,caption+(hit?'':' 打卡'),hit?'hit':'')
  }).join('')
  return '<article class="multi"><div class="habitTop">'+button('info:'+h.id,'<i>'+h.icon+'</i><span><strong>'+safe(h.name)+'</strong><small>'+label(h)+' · 坚持 '+h.log.length+' 天</small></span><b>'+(full?'本期达标':n+'/'+slots.length+' 次')+'</b>','detail')+rest+'</div><div class="slots">'+buttons+'</div></article>'
 }
 let status=!done&&h.measure?'记录':done?'✓ 已完成':s>today?'待安排':flex?(s<today&&missed(h,s)?'未达标':'可打卡'):s===today?'打卡':'未完成'
 return '<article class="'+(done?'finished':'')+'">'+button('info:'+h.id,'<i>'+h.icon+'</i><span><strong>'+safe(h.name)+'</strong><small>'+slots[0]+quantity(h,s,slots[0])+' · '+label(h)+(flex?' · '+count(h,s)+'/'+h.goal:'')+'</small><small>已坚持 '+h.log.length+' 天</small></span>','detail')+ (full?'<small>本期已达标</small>':s<=today?button('tick:'+h.id+':'+s,status,'tick'):'<small>未到期</small>')+rest+'</article>'
}
function shiftDay(delta){
 let next=add(shown,delta)
 if(validDate(next)){
  shown=next
  main.querySelector('.swipe').outerHTML=dayPanel()
  window.scrollTo(0,0)
 }
}
function dayTitle(s){
 return (s===today?'今天':s===add(today,-1)?'昨天':s===add(today,1)?'明天':s.slice(0,4)+'年')+' · '+Number(s.slice(5,7))+'月'+Number(s.slice(-2))+'日 周'+week[day(s)]
}
function templates(){
 return '<div class="templates">'+presets.map(([name,icon,slots,days],i)=>{
  let cycle=!days?'每天':days.length===5?'周一至五':'周'+days.map(d=>week[d-1]).join('')
  return button('seed:'+i,'<span>'+icon+'</span>'+name+'<small>'+cycle+' · '+slots.length+' 次</small>')
 }).join('')+'</div>'
}
function restToday(h,restore){
 if(shown!==today||iso(new Date())!==today)return refresh()
 if(!h||h.removed||h.stop||h.log.includes(today))return
 if(restore){
  h.breaks=(h.breaks||[]).filter(([a,b])=>a!==today||b!==today)
 }else{
  if(!due(h,today))return
  ;(h.breaks??=[]).unshift([today,today])
 }
 if(save())toast(restore?'今日已恢复':'今日已暂停，不计漏打，不打断连续记录')
}
function restingRows(s){
 return db.items.filter(h=>!h.removed&&!h.stop&&h.breaks?.some(([a,b])=>a===s&&b===s)&&due(h,s,true)).map(h=>{
  const n=marksOf(h,s).filter(v=>v!=null).length
  return '<article class="resting">'+button('info:'+h.id,'<i>'+h.icon+'</i><span><strong>'+safe(h.name)+'</strong><small>今日已暂停'+(n?' · 已打卡 '+n+' 次':'')+'</small></span>','detail')+button('resumeToday:'+h.id,'恢复','restToday')+'</article>'
 }).join('')
}
function dayPanel(){
 let items=list(shown).filter(h=>!h.removed||shown<today),n=items.filter(h=>h.log.includes(shown)).length
 const resting=shown===today?restingRows(shown):''
 let empty=db.items.some(h=>!h.removed&&!h.stop)?'这天没有安排，休息一下吧':'<p>选择一个习惯，或点右上角自行添加</p>'+templates()
 return '<div class="swipe"><header class="datebar">'+button('before','‹ <span>前一天</span>')+button('pick',dayTitle(shown))+button('after','<span>后一天</span> ›')+'</header>'+
 '<header class="pin"><b>'+(shown===today?'今日习惯':'当日习惯')+' <em>'+n+' / '+items.length+'</em></b>'+(shown!==today?button('reset','回今天'):'')+button('new','＋ 添加','green')+'</header>'+
 (agenda(items,shown)||(resting?'':'<section class="empty">'+empty+'</section>'))+resting+'</div>'
}
let touch
main.addEventListener('touchstart',e=>{touch=!tab&&!dlg.open&&e.touches.length===1?e.touches[0]:null},{passive:true})
main.addEventListener('touchend',e=>{
 if(!touch||tab||dlg.open)return
 const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY
 touch=null
 if(Math.abs(dx)>Math.max(52,Math.abs(dy)*1.8))shiftDay(dx<0?1:-1)
},{passive:true})
const stickers={
 '🦷':'<path fill="#fff" d="M20 9C5 0 2 15 8 23c1 5 1 13 6 12 4-1 2-11 6-11s2 10 6 11c5 1 5-7 6-12C39 11 32 2 20 9Z"/><path d="M16 7q4 4 9 4M12 17v1m15-1v1m-9 1q2 3 4 0"/><path stroke="#ffaaa2" stroke-width="3" d="M11 21h2m14 0h2"/>',
 '📖':'<path fill="#e8876f" d="M3 11h34v21Q28 30 20 34 11 30 3 32Z"/><path fill="#fffaf1" d="M20 11Q13 6 5 7v21q8-1 15 4 7-5 15-4V7q-8-1-15 4Z"/><path d="M20 11v20M9 13l7 2m-7 3 7 2m9-5 6-2"/><path fill="#f5be56" d="M25 9v13l2-2 3 1V8Z"/>',
 '🏃':'<path fill="#f8a451" d="M5 14q2-5 5-2 5 7 12 1l8 8q8 1 7 9H8q-6 0-3-16Z"/><path fill="#fff9e7" d="M4 25h33v5q0 2-4 2H8q-4 0-4-3Z"/><path d="M16 20l4-4m1 5 4-4m-19 1q4 0 5 6"/>',
 '🌱':'<path fill="#c87d4f" d="M10 23h20l-3 12H13Z"/><rect x="8" y="20" width="24" height="5" rx="2" fill="#f4b276"/><path fill="#9ece67" d="M20 20Q17 6 5 8q1 11 15 12Zm0-3Q20 3 34 4q-1 11-14 13Z"/><path d="M20 19v-5"/>',
 '🌙':'<path fill="#ffd878" d="M25 5C7 0-3 26 14 34q16 6 22-10Q16 28 25 5Z"/><path fill="#fff4a0" d="M31 5l2 5 5 1-5 2-2 5-2-5-5-2 5-1Z"/><path d="M11 21q3 3 6 0"/>',
}
function habitCard(h){
 const date=h.plans?.find(p=>p.skipFrom<=today&&p.from>today)?.from||(h.start>today?h.start:today)
 const plan=at(h,date),slots=times(h,date)
 const status=h.stop?'已归档':expired(h,today)?'已结束':paused(h,today)?'暂停中':'已坚持 '+h.log.length+' 天'
 const frequency=label(plan)+(plan.kind===0||slots.length>1?' '+slots.length+' 次':'')
 const schedule=frequency+'　'+slots.slice(0,2).join(' / ')+(slots.length>2?' …':'')
 const art=stickers[h.icon],color=art?Object.keys(stickers).indexOf(h.icon):icons.indexOf(h.icon)%5
 const icon=art?`<svg viewBox="0 0 40 40">${art}</svg>`:h.icon
 const content=`<i>${icon}</i><span class="habitMeta"><span class="habitName"><strong>${safe(h.name)}</strong><span>${status}</span></span><small>${schedule}</small></span>`
 const remove=button('remove:'+h.id,'删除','danger')
 const actions=h.stop?remove:`<button data-a="edit:${h.id}" aria-label="编辑${safe(h.name)}"><svg viewBox="0 0 24 24"><path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/></svg></button>
 <details><summary aria-label="更多操作"><svg viewBox="0 0 24 24"><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/></svg></summary><div>${button('pause:'+h.id,h.breaks?.some(b=>b[1]>=today)?'恢复':'暂停')}${button('archive:'+h.id,'归档')}${remove}</div></details>`
 return `<article class="manage tint${color}">${button('info:'+h.id,content,'detail')}<div class="quick">${actions}</div></article>`
}
function collection(){
 const habits=db.items.filter(h=>!h.removed).sort((a,b)=>Number(!!a.stop)-Number(!!b.stop)||latest(a)[0].localeCompare(latest(b)[0]))
 return `<header class="pin"><h1>习惯清单</h1>${button('new','＋ 添加','green')}</header>
 <div class="stats"><div><small>累计坚持</small><b>${daysTogether()}</b>天</div><div><small>累计打卡</small><b>${totalTicks(db)}</b>次</div></div>
 <header><h2>我的习惯</h2><small>共 ${habits.length} 项</small></header>`+
 (habits.map(habitCard).join('')||'<section class="empty">从「＋ 添加」开始吧</section>')
}
function render(){
 cleanupAtlas();cleanupAtlas=()=>{}
 const scroll=main.className==='home'&&tab===0?main.querySelector('.swipe')?.scrollTop||0:0
 if(broken){$('nav').innerHTML='';main.innerHTML='<h1>找回小花园</h1><p>记录校验失败，已停止写入。请先导出原始数据。</p>'+setting('export','导出原始记录','JSON')+recovery()+setting('import','从文件恢复','选择');return}
 main.className=['home','cal','collection','preferences','park'][tab]
 const tabs=[
  [0,'首页','M3 10L12 3L21 10V21H15V14H9V21H3Z'],
  [4,'我的花园','M12 21V13Q12 4 21 3Q21 12 12 12M12 16Q3 16 3 7Q12 7 12 16M6 21H18'],
  [2,'习惯清单','M3 5L5 7L8 3M12 5H21M3 12L5 14L8 10M12 12H21M3 19L5 21L8 17M12 19H21'],
  [1,'日历','M3 6H21V21H3ZM7 3V8M17 3V8M3 11H21M9 16L11 18L15 14'],
  [3,'设置','M3 6H8M14 6H21M3 17H12M18 17H21M8 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0']
 ]
 $('nav').innerHTML=tabs.map(([id,name,path])=>button('tab:'+id,'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name,id===tab?'active':'')).join('')
 $('nav .active').setAttribute('aria-current','page')
 if(!tab||tab===4){
  const counts=plantCounts(),coins=wallet(db,counts.reduce((a,b)=>a+b,0))
  main.innerHTML=garden(counts[db.plant],coins,tab===4)+(tab===4?park(counts):dayPanel())
  if(tab===0){const swipe=main.querySelector('.swipe');if(swipe)swipe.scrollTop=scroll}
  if(tab===4)gardenPage===2?mountAtlas(counts):filterGarden()
  mountCompanion(main.querySelector('.scene'),db.pet)
 }
 if(tab===1)calendar()
 if(tab===2)main.innerHTML=collection()
 if(tab===3)main.innerHTML=preferences()
}
function preferences(){
 const sw=(key,title)=>'<button type="button" class="setting" role="switch" aria-checked="'+(db[key]??['sound','buzz'].includes(key))+'" data-a="'+key+'">'+title+'<span class="switch"></span></button>'
 return '<h1>设置</h1>'+optionsPanel(sw)+
 '<h2>数据与备份</h2><section>'+setting('export','导出全部数据','JSON')+setting('import','导入备份','选择文件')+recovery()+
 '</section><p>仅存本机。备份含习惯、打卡、花园、金币和设置。</p>'+
 '<h2>关于应用</h2><section>'+sw('auto','启动时自动检查更新')+
 setting('update','检查更新','v1.6.11')+setting('site','开源项目','GitHub')+'</section>'
}
function setting(a,t,v){return button(a,t+'<b>'+v+'</b>','setting')}
function calendar(){
 let first=selected.slice(0,8)+'01'
 main.innerHTML='<header><h1>打卡日历</h1>'+button('now','回今天')+'</header><section class="month"><header>'+button('prev','‹')+'<b>'+selected.slice(0,4)+' 年 '+Number(selected.slice(5,7))+' 月</b>'+button('next','›')+'</header><div class="grid">'+[...week].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(day(first))+range(end(first)).map(i=>{
 let s=first.slice(0,8)+pad(i),a=list(s),done=a.length&&a.every(h=>h.log.includes(s)),part=!done&&a.some(h=>h.water[s]!=null),miss=s<today&&a.some(h=>missed(h,s))
 return button('day:'+s,i+'<div>'+(db.items.some(h=>paused(h,s)&&!h.removed)?'<span class="rest">●</span>':'')+(done?'<u>●</u>':'')+(part?'<b class="blue">●</b>':'')+(miss?'<del>●</del>':'')+'</div>',s===selected?'green':s===today?'today':'')
 }).join('')+'</div><small><u>●</u> 已完成　<b class="blue">●</b> 部分　<del>●</del> 有漏打　<span class="rest">● 暂停</span></small></section><h2>'+selected.slice(5).replace('-',' 月 ')+' 日</h2>'+ (list(selected).map(h=>row(h,selected)).join('')||'<p>这天没有安排</p>')+'<p>点击「未完成」可补打。累计目标按整周或整月计算，可打卡日不算漏打。</p>'
}
// A drag beginning inside the sheet should never discard a form.
function outside(e){
 const r=dlg.getBoundingClientRect()
 return e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
let backdrop=false
dlg.addEventListener('pointerdown',e=>{backdrop=outside(e)})
dlg.addEventListener('click',e=>{if(backdrop&&outside(e))dlg.close();backdrop=false})
function popup(html){dlg.innerHTML=html; if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function confirmBox(title,msg,fn){popup('<h2>'+title+'</h2><p>'+msg+'</p><footer>'+button('close','取消')+button('yes','确认','green')+'</footer>');$('[data-a=yes]').onclick=()=>{dlg.close();fn()}}
function info(h,month,all=false){
 let stats=performanceOf(h),missing=stats.miss,flex=at(h,today).kind===4
 let first=month||((h.stop&&h.stop<=today?add(h.stop,-1):h.start>today?h.start:today).slice(0,8)+'01')
 let done=new Set(h.log),lost=new Set(missing)
 let days=range(end(first)).map(i=>{
  let s=first.slice(0,8)+pad(i),c=paused(h,s)?'rest':done.has(s)?'hit':h.water[s]!=null?'partial':lost.has(s)?'lost':due(h,s)?'planned':''
  return c?button('record:'+h.id+':'+s,i,c):'<span>'+i+'</span>'
 }).join('')
 let dates=missing.slice(0,all?missing.length:6).map(s=>button('record:'+h.id+':'+s,at(h,s).kind===4?(period(at(h,s),s)<h.start?h.start:period(at(h,s),s))+' 至 '+s:s,'lost')).join('')
 popup('<header><h2>'+h.icon+' '+safe(h.name)+'</h2>'+button('close','✕')+'</header>'+report(h,stats,month&&dlg.querySelector('.moreStats')?.open)+
 '<header>'+button('earlier:'+h.id+':'+first,'‹')+'<b>'+first.slice(0,7)+'</b>'+button('later:'+h.id+':'+first,'›')+'</header><div class="grid history">'+[...week].map(t=>'<small>'+t+'</small>').join('')+'<span></span>'.repeat(day(first))+days+'</div><small>绿：完成　黄：部分　蓝：暂停　橙：'+(flex?'当期未达标':'漏打')+'</small>'+
 (missing.length?'<h3>'+(flex?'未达标周期':'漏打日期')+'</h3><div class="dates">'+dates+(missing.length>6&&!all?button('more:'+h.id+':'+first,'查看全部'):'')+'</div>':''))
}
function removeHabit(h){
 if(!h||h.removed)return
 confirmBox('从清单删除「'+safe(h.name)+'」？','停止后续安排和提醒。保留 '+waters(h).length+' 次打卡和日历记录，金币、植物和伙伴不变。',()=>{
  const removed={...h,removed:true,stop:h.stop||(h.start>today?h.start:h.water[today]!=null?add(today,1):today)}
  if(!save({...db,items:db.items.map(item=>item===h?removed:item)}))return
  host?.dismiss?.(h.id)
  const bar=document.createElement('div')
  bar.className='undo';bar.setAttribute('role','status')
  bar.innerHTML='<span>已移出清单，记录保留</span><button type="button">撤销</button>'
  document.querySelector('.undo')?.remove()
  document.body.append(bar)
  bar.querySelector('button').onclick=()=>{
   if(get(h.id)===removed){
    const restored={...removed,stop:h.stop}
    delete restored.removed
    if(!save({...db,items:db.items.map(item=>item===removed?restored:item)}))return
    toast('已恢复到清单')
   }
   bar.remove()
  }
  setTimeout(()=>bar.remove(),10000)
 })
}
function clockFields(values){
 return values.map((v,i)=>'<div class="clock"><label>第 '+(i+1)+' 次<input name="'+(i?'extra'+i:'time')+'" class="typed" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="0730" value="'+safe(v)+'"></label><label class="picker">选时间<input aria-label="时钟选择第 '+(i+1)+' 次" type="time" value="'+normalizeTime(v)+'"></label>'+
 (values.length>1?'<button type="button" class="minus" aria-label="移除第 '+(i+1)+' 次">−</button>':'')+
 (i===values.length-1&&values.length<24?'<button type="button" class="plus" aria-label="添加提醒时刻">＋</button>':'')+'</div>').join('')
}
function changeStart(h,start,recorded){
 if(start===h.start)return h
 const next={...h,start},plans=(h.plans||[]).map(p=>({...p}))
 if(plans[0]?.from===h.start&&start<h.start)plans[0].from=start
 // Keep the cadence of recorded interval days when extending the calendar.
 if(h.kind===3&&recorded){
  if(!plans.length||plans[0].from>start)plans.unshift({from:start,times:times(h,start)})
  for(const p of plans){
   if(p.rule)break
   p.rule=rule(h);p.anchor=h.start
  }
 }else if(!recorded)for(const p of plans)if(p.anchor===h.start)p.anchor=start
 if(plans.length)next.plans=plans
 return next
}
function editor(h,seed){
 let preset=presets[seed]
 let start=presetStart(preset?.[3])
 let a=h||{id:Math.max(0,...db.items.map(x=>x.id))+1,icon:preset?.[1]||icons[3],name:preset?.[0]||'',start,stop:null,time:preset?.[2][0]||'08:00',kind:preset?.[3]?1:0,days:preset?.[3]||[day(start)+1],dates:[+start.slice(-2)],mode:'abs',gap:1,nth:1,dow:1,unit:'week',goal:3,log:[],water:{}}
 let opts=(arr,selected,offset=0)=>arr.map((t,i)=>'<option value="'+(i+offset)+'" '+(selected===i+offset?'selected':'')+'>'+t+'</option>').join('')
 let multi=(key,arr)=>arr.map((v,i)=>'<label class="chip"><input type="checkbox" name="'+key+'" value="'+(i+1)+'" '+(a[key].includes(i+1)?'checked':'')+'><span>'+v+'</span></label>').join('')
 const lock=!!h
 const firstRecord=h&&Object.keys(h.water).concat(Object.keys(h.amounts||{}).map(k=>k.slice(0,10))).sort()[0]
 const startField='<label>开始日期<input name="start" required type="date" min="2000-01-01" max="'+(firstRecord||'2099-12-31')+'" value="'+a.start+'"></label>'+
 (firstRecord?'<small>最早记录在 '+firstRecord+'，开始日期可选当天或更早。'+(h.kind===3?'原有间隔节奏保留。':'')+'</small>':'')
 if(h)a=at(h,'2099-12-31')
 let initial=preset?preset[2]:latest(a)
 popup('<header><h2>'+(h?'编辑习惯':'种下新习惯')+'</h2>'+button('close','✕')+'</header><form><input aria-label="习惯名称" name="title" maxlength="40" required placeholder="想坚持做什么？" value="'+safe(a.name)+'">'+(!h&&seed==null?'<details class="preset"><summary>从 9 个常用习惯中选择</summary>'+templates()+'</details>':'')+(preset?'<p class="preset-note">'+a.start+' 起 · '+label(a)+' · '+initial.join('、')+'</p>':'')+'<div class="icons">'+icons.map(t=>'<label class="chip"><input type="radio" name="icon" value="'+t+'" '+(a.icon===t?'checked':'')+'><span>'+t+'</span></label>').join('')+'</div>'+startField+'<label>结束日期<input type="date" name="until" min="2000-01-01" max="2099-12-31" value="'+(a.until||'')+'"></label><small>留空永不结束，结束当天仍可打卡</small>'+effectiveField(h)+'<b class="rowTitle">提醒时刻</b><small>输入 0730 即 07:30，点 ＋ 添加下一次</small><div id="clocks">'+clockFields(initial)+'</div>'+(h&&h.water[today]!=null?'<small>今天已有打卡，修改后明天生效。</small>':'')+moreFields(a)+'<fieldset><label>重复方式<select name="kind">'+opts(kinds,a.kind)+'</select></label><div id="weekly">'+multi('days',[...week])+'</div><div id="monthly"><select name="mode"><option value="abs">按日期（可多选）</option><option value="back">倒数第几天（可多选）</option><option value="rel">第几个星期几</option></select><div id="dates">'+multi('dates',range(31))+'<p>固定日期超出当月时取月末，倒数日期不存在时跳过。</p></div><div id="relative"><select name="nth">'+opts(['第一个','第二个','第三个','第四个','第五个','最后一个'],a.nth,1)+'</select><select name="dow">'+opts([...week].map(t=>'星期'+t),a.dow,1)+'</select></div></div><div id="interval"><label>间隔天数<input name="gap" type="number" value="'+a.gap+'"></label><p>隔 1 天即每 2 天一次，最多隔 365 天。</p></div><div id="quota"><select name="unit"><option value="week">每周</option><option value="month">每月</option></select><label>目标次数<input name="goal" type="number" value="'+a.goal+'"></label><p>完成当天所有时段计 1 次，周一开始新一周。首期与短月请留足天数。</p></div></fieldset>'+(lock?'<p>修改计划不会影响已有记录。</p>':'')+'<button class="green full">保存习惯</button></form>')
 let f=$('form'),e=f.elements
 e.title.addEventListener('input',()=>{let preset=f.querySelector('.preset');if(preset)preset.hidden=!!e.title.value})
 let clocks=$('#clocks')
 const fields=()=>Array.from(clocks.querySelectorAll('.typed'))
 clocks.onclick=ev=>{
  const b=ev.target.closest('button')
  if(!b)return
  const values=fields().map(input=>input.value)
  const i=Array.from(clocks.children).indexOf(b.closest('.clock'))
  if(b.classList.contains('plus'))values.push('')
  else values.splice(i,1)
  clocks.innerHTML=clockFields(values)
  fields()[Math.min(i+1,values.length-1)].focus()
 }
 if(h)e.effective.oninput=()=>e.effective.dataset.edited='1'
 if(h)e.start.onchange=()=>{
  const min=[today,e.start.value,firstRecord&&firstRecord>=today?add(firstRecord,1):today].sort().pop()
  if(e.effective.value===e.effective.min||e.effective.value<min)e.effective.value=min
  e.effective.min=min
  if(!e.effective.dataset.edited)e.effective.defaultValue=e.effective.value
 }
 clocks.addEventListener('focusin',ev=>{if(ev.target.matches('.typed'))ev.target.select()})
 clocks.addEventListener('input',ev=>{
  let input=ev.target
  if(input.type==='time'){input.closest('.clock').querySelector('.typed').value=input.value;return}
  if(input.value.length===4&&/^[0-9]{4}$/.test(input.value)&&normalizeTime(input.value))input.value=normalizeTime(input.value)
 })
 clocks.addEventListener('focusout',ev=>{
  let input=ev.target,v=normalizeTime(input.value)
  if(v){input.value=v;input.closest('.clock').querySelector('[type=time]').value=v}
 })
 e.mode.value=a.mode;e.unit.value=a.unit
 f.onchange=()=>{$('#targetBox').hidden=!e.measure.value;let k=+e.kind.value;['weekly','monthly','interval','quota'].forEach((id,i)=>$('#'+id).hidden=k!==i+1)
 $('#dates').hidden=e.mode.value==='rel';$('#relative').hidden=!$('#dates').hidden}
 f.onchange()
 f.onsubmit=ev=>{
 ev.preventDefault()
 const slots=fields().map(input=>normalizeTime(input.value))
 const invalid=slots.findIndex(t=>!t)
 if(invalid>=0){fields()[invalid].focus();return toast('第 '+(invalid+1)+' 次请输入有效时间，如 0730')}
 if(new Set(slots).size!==slots.length)return toast('提醒时刻重复，请为每次选择不同时间')
 slots.sort()
 let next={...a,measure:e.measure.value,target:+e.target.value,bind:e.bind.value===''?null:+e.bind.value,name:e.title.value.trim(),icon:e.icon.value}
 if(!next.name)return toast('写下习惯名称吧')
 {
 let k=+e.kind.value
 Object.assign(next,{kind:k,start:e.start.value,mode:e.mode.value,nth:+e.nth.value,dow:+e.dow.value})
 if(k===1||k===2&&next.mode!=='rel'){
 let field=k===1?'days':'dates'
 next[field]=new FormData(f).getAll(field).map(Number)
 if(!next[field].length)return toast('请至少选一天')
 }
 if(k===3)next.gap=+e.gap.value
 if(k===4){next.unit=e.unit.value;next.goal=+e.goal.value;if(next.goal>(next.unit==='week'?7:31))return toast('每周最多 7 次，每月最多 31 次')}
 }
 if(!lock){
  next.time=slots[0]
  if(slots.length>1)next.plans=[{from:next.start,times:slots}]
  else delete next.plans
 }else{
  if(!validDate(next.start)||firstRecord&&next.start>firstRecord)return toast('开始日期不能晚于第一笔记录')
  const base=changeStart(h,next.start,firstRecord),from=e.effective.value
  const moved=from!==e.effective.defaultValue
  const changed=slots.join()!==initial.join()||JSON.stringify(rule({...a,measure:a.measure||'',target:a.target||1}))!==JSON.stringify(rule(next))
  const edited={...base,name:next.name,icon:next.icon,bind:next.bind}
  if(changed||moved){
   if(e.until.value&&from>e.until.value)return toast('结束日期不能早于新计划生效日')
   if(!validDate(from)||from<base.start||from<today||Object.keys(h.water).some(d=>d>=from)||Object.keys(h.amounts||{}).some(d=>d.slice(0,10)>=from))return toast('请选择最后一次记录之后的日期')
   const earliest=e.effective.min,old=at(base,from)
   const pending=base.plans?.find(p=>p.from>=earliest&&p.skipFrom)
   const plan={from,times:slots,rule:rule(next),anchor:!moved&&old.kind===next.kind&&old.gap===next.gap?old.anchor||base.start:from}
   // A postponed start suspends unrecorded days. Keep the elapsed portion when moving it again.
   const keep=(base.plans||[]).filter(p=>p.from<(moved?earliest:from))
   const skip=pending?.skipFrom||earliest
   if((moved||pending)&&skip<from)plan.skipFrom=skip
   edited.plans=keep.concat(plan)
  }
  next=edited
 }
 next.reward=+e.reward.value
 next.until=e.until.value||null
 if(next.until&&(next.until<next.start||Object.keys(next.water).some(d=>expired(next,d))||Object.keys(next.amounts||{}).some(k=>expired(next,k.slice(0,10)))))return toast('结束日期不能早于开始日期或已有记录')
 try{validate({...db,items:[next]})}catch{return toast('请检查日期、间隔或次数范围')}
 if(save({...db,items:h?db.items.map(i=>i===h?next:i):db.items.concat(next)})){if(host&&!db.notify&&db.items.length===1&&!h)confirmBox('要开启提醒吗？','习惯已保存。允许通知后，按设置的时刻提醒你打卡。',()=>{db.notify=true;if(save())host.request()});else toast(h&&e.effective.value>today?'新计划于 '+e.effective.value+' 生效':db.notify?'习惯已保存':'已保存，可在设置中开启提醒')}
 }
}
function toggle(h,s,index){
 if(s>today||!due(h,s))return
 if(iso(new Date())!==today){refresh();return toast('日期已更新，请重新选择')}
 let a=times(h,s),multi=a.length>1
 if(!Number.isInteger(index)||index<0||index>=a.length)return
 let marks=multi?[...(h.water[s]||Array(a.length).fill(null))]:[h.water[s]??null]
 let done=marks[index]!=null
 const r=at(h,s),key=s+'/'+a[index],plant=h.bind??db.plant
 if(!done&&r.kind===4&&h.log.filter(t=>period(r,t)===period(r,s)).length>=r.goal)return toast('本期已达标')
 function commit(){
  let before=wallet(db)
  if(done&&h.amounts)delete h.amounts[key]
  if(done&&h.rewards)delete h.rewards[key]
  if(!done&&(h.reward??5)!==5)(h.rewards??={})[key]=h.reward
  marks[index]=done?null:plant
  const n=marks.filter(v=>v!=null).length
  if(!n)delete h.water[s];else h.water[s]=multi?marks:marks[0]
  h.log=h.log.filter(t=>t!==s)
  if(n===a.length)h.log.push(s)
  if(save()){
   toast(done?'已撤销 '+a[index]:'浇水成功 · +'+(wallet(db)-before)+' 金币 · '+(n===a.length?'坚持 '+h.log.length+' 天':n+'/'+a.length+' 次'))
   if(!done)celebrate(db.pet,plant,true)
  }
 }
 if(!done&&r.measure)return measureEntry(h,r,key,commit)
 if(done||s!==today)confirmBox(done?'撤销这次打卡？':'补打这一次？',safe(h.name)+' · '+s+' '+a[index],commit);else commit()
}
function restore(str){
 try{let x=validate(JSON.parse(str))
 confirmBox('替换本机全部记录？',comparison(x),()=>{if(save(x,true)){document.querySelector('.undo')?.remove();toast('已恢复全部数据');if(x.notify)host?.request()}})
 }catch{toast('备份无效，未更改本机记录')}
}
function updateResult(version,manual){
 if(version==='error'){if(manual)toast('检查失败，请稍后重试');return}
 if(!version){if(manual)toast('已是最新版本');return}
 if(!dlg.open)confirmBox('发现新版 '+safe(version),'前往 GitHub 下载 APK，下载后打开文件确认安装。',()=>host.download(version))
}
function back(){if(dlg.open)dlg.close();else if(tab){tab=0;render()}else return false;return true}
document.addEventListener('click',ev=>{
 let a=ev.target.closest('[data-a]');if(!a)return
 let [cmd,id,s,index]=a.dataset.a.split(':'),h=get(id)
 switch(cmd){
 case 'section':gardenPage=+id;render();return
 case 'shop':return popup('<header><h2>金币规则</h2>'+button('close','关闭')+'</header><p>每个时段完成后获得该习惯设置的金币，默认 5 枚。累计每满 5 次再奖励 10 枚。超额完成只奖励一次。</p><p>修改奖励不改变已有记录。撤销会退回对应奖励，已消费的金币可能导致负余额。</p>'+button('market','逛逛花园商店','green'))
 case 'market':dlg.close();gardenPage=0;tab=4;render();$('.gnav').scrollIntoView();return
 case 'buy':return buy(+id)
 case 'before':return shiftDay(-1)
 case 'after':return shiftDay(1)
 case 'reset':return shiftDay((Date.parse(today)-Date.parse(shown))/86400000)
 case 'pick':selected=shown;tab=1;window.scrollTo(0,0);break
 case 'more':return info(h,s,true)
 case 'earlier':case 'later':{let next=cmd==='earlier'?add(s,-1).slice(0,8)+'01':add(s,end(s));if(validDate(next))info(h,next);return}
 case 'record':dlg.close();shown=selected=s;tab=h.removed?1:0;render();main.querySelector('[data-a="info:'+id+'"]')?.scrollIntoView({block:'center'});return
 case 'tab':if(+id===0)shown=today;tab=+id;window.scrollTo(0,0);break
 case 'close':return dlg.close()
 case 'new':case 'seed':return editor(null,id)
 case 'edit':return editor(h)
 case 'info':return info(h)
 case 'remove':return removeHabit(h)
 case 'archive':return confirmBox('归档这个习惯？','保留已有打卡，停止后续提醒。',()=>{h.stop=h.start>today?h.start:h.water[today]!=null?add(today,1):today;save()})
 case 'restToday':return restToday(h,false)
 case 'resumeToday':return restToday(h,true)
 case 'tick':return toggle(h,s,Number(index||0))
 case 'day':selected=id;break
 case 'now':selected=today;break
 case 'prev':case 'next':{let d=date(selected);d.setMonth(d.getMonth()+(cmd==='next'?1:-1),1);if(validDate(iso(d)))selected=iso(d);break}
 case 'notify':case 'auto':db[cmd]=!db[cmd];if(save()&&cmd==='notify'&&db.notify)host?.request();return
 case 'permission':case 'site':case 'import':case 'export':return host?.action(cmd)
 case 'update':toast('正在检查更新…');return host?.check(true)
 default:return extra(cmd,id,s,h)
 }
 render()
})
function refresh(){syncDevice();let now=iso(new Date());if(now!==today){dlg.close();if(shown===today)shown=now;if(selected===today)selected=now;today=now;render()}else if(tab===3)render()}
setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh)
document.addEventListener("error",retryPlant,true)
render();syncDevice();if(!broken&&db.auto)host?.check(false)

