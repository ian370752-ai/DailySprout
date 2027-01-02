'use strict'
function agenda(items,d){
 if(!items.length)return ''
 const pending=items.filter(h=>!h.log.includes(d)),done=items.filter(h=>h.log.includes(d))
 const total=items.reduce((n,h)=>n+times(h,d).length,0),n=items.reduce((n,h)=>n+marksOf(h,d).filter(v=>v!=null).length,0)
 const rows=a=>a.map(h=>row(h,d)).join('')
 return '<div class="meter"><b style="--p:'+n/total*100+'%">'+Math.round(n/total*100)+'%</b><span>已完成 '+done.length+'/'+items.length+' 项 · '+n+'/'+total+' 次<small>'+(pending.length?'下一项　'+nextSlot(pending[0],d)+' '+safe(pending[0].name):'都完成啦，好好休息吧')+'</small></span></div>'+rows(pending)+(done.length?'<details class="finishedList" '+(!pending.length||d!==today?'open':'')+'><summary>已完成 '+done.length+' 项</summary>'+rows(done)+'</details>':'')
}
function performanceOf(h){
 let monthMiss=0,miss=[],run=0,best=0,late=new Map(),done=new Set(h.log),points=[],since=add(today,-29)
 for(let d=h.start;d<=today&&!expired(h,d)&&(!h.stop||d<h.stop);d=add(d,1)){
  const a=at(h,d),quota=a.kind===4
  if(deferred(h,d)||paused(h,d))continue
  if(quota){
   if(period(a,d)===period(a,add(d,1)))continue
  }else if(!due(h,d))continue
  const hit=quota?count(a,d)>=a.goal:done.has(d)
  if(!hit&&d===today)continue
  if(!hit){
   miss.push(d)
   if(d.slice(0,7)===today.slice(0,7))monthMiss+=quota?a.goal-count(a,d):times(h,d).length-marksOf(h,d).filter(v=>v!=null).length
   if(!quota&&d>=since)times(h,d).forEach((t,i)=>{if(marksOf(h,d)[i]==null)late.set(t,(late.get(t)||0)+1)})
  }
  run=hit?run+1:0;best=Math.max(run,best)
  if(d>=since)points.push([d,hit])
 }
 function rate(n){let a=points.filter(([d])=>d>=add(today,1-n));return a.length?Math.round(100*a.filter(p=>p[1]).length/a.length)+'%':'—'}
 return {monthMiss,miss:miss.reverse(),run,best,late:[...late].sort((a,b)=>b[1]-a[1])[0]?.[0]||'—',week:rate(7),month:rate(30)}
}
function report(h,r,open){
 const until=h.breaks?.find(b=>b[1]>=today),unit=at(h,today).kind===4?'期':'天'
 const ticks=n=>Object.keys(h.water).filter(d=>d>=add(today,1-n)&&d<=today).reduce((sum,d)=>sum+marksOf(h,d).filter(v=>v!=null).length,0)
 const metric=(name,value,u='次')=>'<div><strong>'+value+'<small> '+u+'</small></strong><span>'+name+'</span></div>'
 const actions=h.removed?'<small>已移出清单</small>':'<div class="habitActions">'+
 (h.stop?'<small>已归档</small>':button('edit:'+h.id,'编辑','green')+button('archive:'+h.id,'归档'))+
 button('remove:'+h.id,'删除','danger')+(h.stop?'':button('pause:'+h.id,until?'恢复':'暂停'))+'</div>'
 const totals=new Map()
 for(const [key,n] of Object.entries(h.amounts||{})){
  const u=at(h,key.slice(0,10)).measure
  totals.set(u,(totals.get(u)||0)+n)
 }
 const current=at(h,today)
 if(current.measure&&!totals.has(current.measure))totals.set(current.measure,0)
 return actions+'<small>'+h.start+' 开始'+(h.until?' · '+h.until+' 结束':'')+' · '+label(at(h,today))+' · '+times(h,today).join(' / ')+'</small>'+
 (until&&!h.stop?'<small>'+until[0]+' 起暂停'+(until[1]==='2099-12-31'?'，手动恢复':'至 '+until[1])+'</small>':'')+
 (h.plans||[]).filter(p=>p.from>today&&!expired(h,p.from)).map(p=>'<small>'+p.from+' 起 · '+label(at(h,p.from))+' '+p.times.join(' / ')+'</small>').join('')+
 '<section class="metrics"><div class="counts">'+metric('当前连续',r.run,unit)+metric('最长连续',r.best,unit)+metric('累计打卡',waters(h).length)+'</div>'+
 [...totals].map(([u,n])=>'<p class="totalAmount">'+(u==='分钟'?'累计时长':'累计记录')+'　<strong>'+n+' '+u+'</strong>'+(current.measure===u?' · 每次目标 '+current.target+' '+u:'')+'</p>').join('')+
 '<details class="moreStats" '+(open?'open':'')+'><summary>近 7 天、30 天与本月漏打</summary><div class="counts">'+metric('近 7 天打卡',ticks(7))+metric('近 30 天打卡',ticks(30))+metric('本月漏打',r.monthMiss)+'</div>'+
 '<small>累计坚持 '+h.log.length+' 天 · 易漏时段 '+r.late+'</small><small>完成率　近 7 天 '+r.week+' · 近 30 天 '+r.month+'</small></details></section>'
}
function pause(h){
 const next=h.breaks?.find(b=>b[1]>=today)
 if(next)return confirmBox('恢复习惯？','结束当前或即将开始的暂停，保留过去的休息日。',()=>{next[1]=add(today,-1);h.breaks=h.breaks.filter(([a,b])=>a<=b);save()})
 let start=h.water[today]!=null||Object.keys(h.amounts||{}).some(k=>k.startsWith(today))?add(today,1):today
 if(h.start>start)start=h.start
 popup('<h2>休息一下</h2><p>暂停期间不提醒、不计漏打，结束后自动恢复。已有记录的今天会保留。</p><div class="choices">'+[1,3,7,0].map(n=>button('rest:'+n,n?n+' 天':'直到手动恢复')).join('')+'</div><label>开始<input id="begin" type="date" min="'+start+'" value="'+start+'"></label><label>结束（含当天）<input id="end" type="date" value="'+start+'"></label><footer>'+button('close','取消')+button('apply','暂停','green')+'</footer>')
 dlg.querySelectorAll('[data-a^="rest:"],[data-a=apply]').forEach(b=>b.onclick=()=>{
  let a=$('#begin').value,n=b.dataset.a.split(':')[1],end=n?n==='0'?'2099-12-31':add(a,+n-1):$('#end').value
  if(!validDate(a)||!validDate(end)||a<start||end<a)return toast('请检查起止日期')
  ;(h.breaks??=[]).push([a,end]);save()
 })
}
function effectiveField(h){
 if(!h)return ''
 const from=[h.start,h.water[today]!=null||Object.keys(h.amounts||{}).some(k=>k.startsWith(today))?add(today,1):today].sort().pop()
 const last=h.plans?.slice(-1)[0]?.from
 return '<label>新计划生效日<input type="date" name="effective" required min="'+from+'" max="2099-12-31" value="'+(last>from?last:from)+'"></label><small>推迟生效日，期间不安排、不提醒、不计漏打。已记录的日期保留。</small>'
}
function moreFields(h){
 const opt=(v,label,selected)=>'<option value="'+v+'" '+(selected===v?'selected':'')+'>'+label+'</option>'
 return '<label>每次奖励（金币）<input name="reward" type="number" inputmode="numeric" required min="0" max="9999" value="'+(h.reward??5)+'"></label><label>每次目标<select name="measure">'+['','毫升','分钟','步','页','次','公里'].map(v=>opt(v,v||'直接打卡',h.measure)).join('')+'</select></label><label id="targetBox">目标数值<input name="target" type="number" min="1" max="1000000" value="'+(h.target||1)+'"></label><label>浇给哪一盆<select name="bind">'+opt('','当前植物',h.bind)+db.owned.filter(isPlant).map(i=>opt(i,shop[i],h.bind)).join('')+'</select></label>'
}
function quantity(h,d,t){return h.measure?' · '+(h.amounts?.[d+'/'+t]||0)+'/'+h.target+h.measure:''}
function measureEntry(h,r,key,complete){
 const old=h.amounts?.[key]||0,left=r.target-old,max=r.measure==='分钟'?1000000-old:left
 popup('<h2>'+safe(h.name)+'</h2><p>'+key+' · 还差 '+left+r.measure+(r.measure==='分钟'?'，可超额记录':'')+'</p><input id="amount" type="number" min="1" max="'+max+'" value="'+left+'"><footer>'+button('close','取消')+button('amount','记录','green')+'</footer>')
 $('[data-a=amount]').onclick=()=>{
  let n=+$('#amount').value
  if(!Number.isInteger(n)||n<1||n>max)return toast('请输入 1 至 '+max+' 的整数')
  ;(h.amounts??={})[key]=old+n
  if(n>=left)complete();else if(save())toast('已记录 '+n+r.measure)
 }
}
const permissionNames={startup:'自启动',battery:'应用耗电管理'}
function optionsPanel(sw){
 const next=db.notify?host?.upcoming?.()||'暂无安排':'已关闭'
 const guideRow=key=>'<div class="accessRow">'+button(key,permissionNames[key]+' <span>›</span>')+button('guide:'+key,'查看指引')+'</div>'
 return '<h2>习惯提醒</h2><section>'+sw('notify','定时提醒')+sw('sound','提醒音效')+sw('buzz','提醒振动')+
 setting('delay','稍后提醒',(db.delay||10)+' 分钟')+
 '<div class="setting upcoming">下次提醒<span>'+safe(next)+'</span></div></section>'+
 '<h2>提醒权限设置</h2><section>'+setting('permission','系统通知',host?.enabled()?'已允许':'去设置')+
 guideRow('startup')+guideRow('battery')+'</section>'+
 '<details class="checkAlerts"><summary>测试通知</summary><section>'+setting('test','发送测试通知','立即测试')+setting('laterTest','后台提醒测试','1 分钟后')+'</section></details>'+
 '<h2>打卡反馈</h2><section>'+sw('effects','水滴音效')+sw('haptic','打卡轻振动')+'</section>'
}
function permissionGuide(key,unavailable=false){
 const start=key==='startup',title=permissionNames[key]
 const demo=(heading,item,end)=>'<div class="sample" aria-hidden="true"><div>‹　'+heading+'</div><div>'+item+'<span>'+end+'</span></div></div>'
 const app='<span class="guideApp">🌱 今天也浇水了</span>'
 const body=start?
  '<p>① 打开手机「设置」→「应用」→「自启动」。也可以在系统设置中搜索“自启动”。</p>'+
  demo('应用','自启动','›')+
  '<p>② 搜索「今天也浇水了」，打开它右边的开关。只需设置这一项。</p>'+
  demo('自启动',app,'<i class="demoSwitch"></i>'):
  '<p>① 在手机设置中搜索“应用耗电管理”，进入后搜索并点开「今天也浇水了」。</p>'+
  demo('应用耗电管理',app,'›')+
  '<p>② 如果锁屏后经常收不到提醒，可选择「完全允许后台行为」。部分手机叫“不受限制”，可能增加耗电。</p>'+
  demo('今天也浇水了','完全允许后台行为','◉')
 popup('<header><h2>'+title+'</h2>'+button('close','关闭')+'</header><div class="guide">'+
 '<small>'+(unavailable?'本机未能直达，请按下图手动设置。':'示意图 · 不同手机的菜单名称可能有差异。')+'</small>'+body+
 '<p>设置后可回到「测试通知」，选择「后台提醒测试」并锁屏等待。</p></div>'+
 button(unavailable?(start?'systemSettings':'appDetails'):key,unavailable?(start?'打开系统设置':'打开应用详情'):'尝试直达'+title,'green full'))
}
function recovery(){return setting('beforeBackup','导入前恢复点','查看 ›')+setting('daily','每日自动备份','查看 ›')}
function comparison(x){
 const brief=(o,n=totalTicks(o))=>o.items.length+' 个习惯 · '+n+' 次打卡 · '+wallet(o,n)+' 金币 · '+o.owned.filter(isPet).length+' 位伙伴 · '+o.owned.filter(isPlant).length+' 种植物'
 return '本机　'+(broken?'数据异常':brief(db))+'<br>导入　'+brief(x)+'<br><br>确认后替换全部数据，并保留导入前的恢复点。'
}
function syncDevice(){
 if(!host||broken)return
 if(host.changed?.()){db=read();dlg.close();render();toast('已同步通知栏打卡');celebrate(db.pet)}
 const loc=host.locationKey?.()
 if(!loc)return
 const [id,d,t]=loc.split('|')
 tab=0;shown=validDate(d)?d:today;dlg.close();render()
 const h=get(id)
 if(!h)return window.scrollTo(0,0)
 const el=$('[data-a="info:'+h.id+'"]')?.closest('article')
 if(!el)return
 if(el.closest('details'))el.closest('details').open=true
 const target=el.querySelectorAll('.slots button')[times(h,shown).indexOf(t)]||el
 target.scrollIntoView({block:'center'});target.animate([{outline:'4px solid #efa435'},{outline:'0px solid transparent'}],2200)
}
function extra(cmd,id,s,h){
 switch(cmd){
 case 'pause':return pause(h)
 case 'sound':case 'buzz':case 'fold':case 'effects':case 'haptic':
  db[cmd]=!(db[cmd]??['sound','buzz'].includes(cmd));save();break
 case 'beforeBackup':case 'daily':{
  const key=cmd==='daily'?'daily':'before',value=host?host.snapshot?.(key):localStorage[key]
  return value?restore(value):toast('暂无恢复点')
 }
 case 'guide':return permissionGuide(id)
 case 'startup':case 'battery':
  if(!host)return permissionGuide(cmd,true)
  return host.action(cmd)
 case 'systemSettings':case 'appDetails':case 'test':case 'laterTest':return host?.action(cmd)
 case 'delay':{
  const values=[5,10,15,30]
  popup('<h2>稍后提醒</h2>'+values.map((v,i)=>setting('choice:'+i,v+' 分钟',v===(db.delay??10)?'✓':'')).join('')+button('close','取消'))
  dlg.querySelectorAll('[data-a^="choice:"]').forEach((b,i)=>b.onclick=()=>{db[cmd]=values[i];save()});break
 }
 case 'memory':{
  const card=$('[data-a="memory:'+id+'"]')
  if(card.classList.contains('locked'))return toast(['打卡一次','累计坚持 7 天','让一株植物开花','解锁小狐狸','累计坚持 100 天','休息后再次打卡'][id])
  return popup('<header><h2>'+card.textContent+'</h2>'+button('close','关闭')+'</header>'+postcard(+id))
 }
 case 'park':tab=4;render();window.scrollTo(0,0);break
 case 'decor':if(+id<=unlocks()){db.decor=+id;if(save())toast('已使用'+decor[id])}else toast('亲密度达到 '+milestones[id-1]+' 点即可解锁');break
 case 'pet':main.querySelector('.scene').playHello?.();if(daysTogether()>=7){const plot=main.querySelector('.plot');plot.classList.remove('bond');plot.getBoundingClientRect();plot.classList.add('bond')};toast(['小兔子竖起耳朵听你说话','橘子猫发出呼噜声','小熊想给你一个拥抱','狐狸开心地摇了摇尾巴'][db.pet-3]||shop[db.pet]+'蹭了蹭你的手心');break
 }
}
