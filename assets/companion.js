'use strict'
// Coordinates correspond to the visible 800 × 410 crop of each painting.
const wateringArt=new Image()
wateringArt.src='watering.png'
const lift=new Image()
lift.src='lift.png'
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const actors={
 3:{eye:[509,152,11,11,-.29],hold:[504,157,12,12,-.15],lid:'#f0c7a5'},
 4:{eye:[500,141,10,9,.36],hold:[493,155,11,10,.35],lid:'#e59942'},
 5:{eye:[517,159,11,8,.76],hold:[504,161,11,9,.65],lid:'#a65b2c'},
 6:{eye:[490,180,8,6,.27],hold:[498,166,9,8,.32],lid:'#d98b3d'}
}
// Eye centers and spout positions on the 800 × 410 canvas.
;[
 [448,174,441,183,301,318,'#bc652a'],[452,175,438,178,301,317,'#473128'],
 [446,177,431,186,300,310,'#eead63'],[494,192,494,202,368,312,'#f3cdab'],
 [525,164,515,182,365,313,'#f4cead'],[522,154,508,163,364,305,'#ffc24c'],
 [471,168,493,168,325,300,'#bd6728'],[483,146,486,158,316,311,'#dfa464'],
 [480,161,486,174,320,305,'#f4b294']
].forEach(([x,y,a,b,sx,sy,lid],i)=>actors[44+i]={eye:[x,y,10,10,0],hold:[a,b,9,9,0],sx,sy,lid})
const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
const wave=(s,a,b,c,d)=>ease((s-a)/(b-a))-ease((s-c)/(d-c))
function mountCompanion(scene,pet){
 if(!scene)return
 const canvas=document.createElement('canvas')
 canvas.className='companion';canvas.width=800;canvas.height=410;canvas.setAttribute('aria-hidden','true')
 canvas.style.backgroundImage=scene.style.backgroundImage
 scene.style.backgroundImage='none'
 scene.before(canvas)
 const c=canvas.getContext('2d'),actor=actors[pet]

 const pose=suffix=>{const img=new Image();img.src=petImage(pet,suffix);return img}
 const raised=actor.sx?pose('-lift'):lift,pouring=actor.sx?pose('-pour'):wateringArt
 function paint(img){
  if(actor.sx)return c.drawImage(img,0,0,800,410)
  const w=img.naturalWidth/2,h=img.naturalHeight/2
  c.drawImage(img,(pet-3)%2*w+1,pet>=5?h+1:1,w-2,h-2,0,0,800,410)
 }
 let start=-10000,last=-1000,hello=-10000,frame
 function wake(){if(!frame)frame=requestAnimationFrame(draw)}
 scene.playHello=()=>{hello=performance.now();wake()}
 scene.addEventListener('click',scene.playHello)
 const grad=(x,y,u,v,...colors)=>{
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 function oval(x,y,w,h,color,r=0){
  c.beginPath();c.ellipse(x,y,w,h,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function shape(path,fill,line,width=1){
  const p=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
 }
 function blink(t,action,holding){
  let [x,y,w,h,angle]=holding?actor.hold:actor.eye
  const b=Math.max(wave(t%5.8,1.53,1.63,1.68,1.83),wave(t%9.3,4.01,4.11,4.14,4.27),wave(action,.45,.59,.68,.84),wave(action,2.26,2.38,2.47,2.67))
  if(b<=0)return
  c.save();c.translate(x,y);c.rotate(angle);c.scale(w/10,h/10)
  const edge=-13+b*18
  const path='M-13 -13H13V'+(edge-5)+'Q0 '+(edge+6)+' -13 '+(edge-5)+'Z'
  c.beginPath();c.ellipse(0,0,13,13,0,0,Math.PI*2);c.clip()
  oval(0,15-7*b,13,11*b,actor.lid)
  shape(path,grad(0,-13,0,edge,actor.lid,actor.lid,'#a86136'))
  shape('M-12 '+(edge-5)+'Q0 '+(edge+6)+' 12 '+(edge-5),null,'#4b251b',2.3)
  c.restore()
 }
 // Paint the soft moving fringe, with a phase lag from the base to the tip.
 function tail(t,holding){
  if(pet!==4&&pet!==6)return
  const fox=pet===6
  const x=fox?(holding?540:554):(holding?525:559)
  const y=fox?(holding?362:343):(holding?350:314)
  const bend=(fox?14:10)*Math.sin(2.14*t)+5*Math.sin(4.28*t+.6)
  c.save();c.translate(x,y)
  for(let j=0;j<94;j++){
   const f=j/93,side=2*f-1,len=(fox?34:25)*(1-.64*side*side)+3*Math.sin(j*37)
   const v=side*(fox?11:14)
   c.lineWidth=1.6;c.strokeStyle=['#ffc686','#fff0d6','#ebaa73','#ffdfa9','#e6a96c'][j%5]
   c.beginPath();c.moveTo(14+Math.sin(j*19)*7,v-4)
   c.bezierCurveTo(3,v,-len*.7,v*.68+bend*.36,-len,v*.21+bend+2*Math.sin(j*2))
   c.stroke()
  }
  c.restore()
 }
 function twitch(t,greet){
  if(pet!==3)return
  // Short lag in the soft fringe at the lower edge of the ear.
  const u=greet<1?greet:t%4.8
  if(u>1)return
  const lift=wave(u,0,.17,.26,.47)+.55*wave(u,.48,.6,.65,.94)
  c.save();c.globalAlpha=lift
  for(let j=0;j<74;j++){
   const a=j/74,x=674+12*Math.cos(a*2.45),y=210+13*Math.sin(a*2.45)
   const up=lift*(5+6*a)
   c.strokeStyle=['#ffdfaa','#fff4cf','#eca178','#ffcc96'][j%4]
   c.lineWidth=1.1;c.beginPath();c.moveTo(x-6,y-4)
   c.quadraticCurveTo(x+5,y+3,x+9+Math.sin(j*9)*2,y-up+Math.cos(j)*2);c.stroke()
  }
  c.restore()
 }
 function stream(s){
  // Each row of holes has a distinct launch angle. Gravity curves the droplets.
  for(let hole=-1;hole<=1;hole++){
   for(let j=0;j<88;j++){
    const released=.65+j*.018+hole*.005,age=s-released
    if(age<0||age>.65)continue
    const speed=wave(released,.61,.84,2,2.29)
    const x=(actor.sx||336)+hole*6,y=(actor.sy||284)-hole*6
    const vx=(actor.sx?(198-x)/.5:-169)-speed*51+hole*11+5*Math.sin(j*.4+hole),vy=-77+hole*13+5*Math.cos(j*.41)
    const u=x+vx*age,v=y+vy*age+410*age*age
    if(v<349){
     const angle=Math.atan2(-vx,vy+820*age)
     oval(u,v,2.25,5.4,'#83d6f4ed',angle)
     if((j+hole)%3===0)oval(u-1,v-1,.93,2.6,'#fffbe3',angle)
    }else if(v<398&&j%3===0)oval(u+(j%2?1:-1)*(v-349)*.4,349-Math.sin((v-349)*.064)*13,1.6,2,'#fff5d4')
   }
  }
 }
 function draw(ms){
  frame=0
  if(!canvas.isConnected)return
  const s=(ms-start)/1000,active=s>=0&&s<3.25
  if(ms-last<(active?28:50)){wake();return}
  last=ms;c.clearRect(0,0,800,410);c.lineCap='round'
  if(quiet.matches&&!active&&ms-hello>1250)return
  const t=ms/1000
  const alpha=active?wave(s,.50,.62,2.64,2.75):0
  if(active&&raised.naturalWidth&&alpha<1){
   c.globalAlpha=wave(s,.04,.23,2.99,3.21)
   paint(raised)
   c.globalAlpha=1
  }
  if(alpha>0&&pouring.naturalWidth){
   c.globalAlpha=alpha
   paint(pouring)
   c.globalAlpha=1
   if(alpha<1){
    const wash=c.createRadialGradient(500,250,0,500,250,410)
    wash.addColorStop(0,'#ffefb9');wash.addColorStop(1,'#ffeba000')
    c.globalAlpha=Math.sin(alpha*Math.PI)*.24;c.fillStyle=wash;c.fillRect(0,0,800,410);c.globalAlpha=1
   }
   stream(s)
  }
  if(!active||alpha===1){
   const greet=(ms-hello)/1000
   if(!active)twitch(t,greet)
   blink(t,greet<1?greet:s,alpha===1);tail(t+(greet<1?greet*2:0),alpha===1)
   if(greet>=0&&greet<1.25){
    c.save();c.translate(420,145-greet*65);c.globalAlpha=wave(greet,0,.2,.86,1.25)
    shape('M0 15C-42 -7 -9 -26 0 -9C13 -28 36 -2 0 15','#f99386','#fff1ca',3);c.restore()
   }
  }
  wake()
 }
 draw(performance.now())
 scene.playPour=()=>{
  const begin=()=>{if(canvas.isConnected){start=performance.now();wake();scene.classList.remove('watering');scene.getBoundingClientRect();scene.classList.add('watering')}}
  if(pouring.naturalWidth)begin()
  else pouring.addEventListener('load',begin,{once:true})
 }
}
function celebrate(pet,plant=db.plant,reward=false,forceFloat=false){
 document.querySelector('.garden-float')?.remove()
 if(reward){
  host?.feedback?.(!!db.haptic)
  if(db.effects&&window.AudioContext){
   const ac=new AudioContext(),osc=ac.createOscillator(),gain=ac.createGain()
   osc.connect(gain).connect(ac.destination);osc.frequency.setValueAtTime(490,ac.currentTime);osc.frequency.exponentialRampToValueAtTime(990,ac.currentTime+.14)
   gain.gain.setValueAtTime(.08,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.25)
   osc.onended=()=>ac.close();osc.start();osc.stop(ac.currentTime+.28)
  }
 }
 let scene=main.querySelector('.scene'),r=scene?.getBoundingClientRect()
 if(forceFloat||!scene||plant!==db.plant||r.bottom<r.height*.75||r.top>innerHeight-r.height*.75){
  const box=document.createElement('section')
  box.className='plot garden-float';box.setAttribute('aria-hidden','true')
  box.innerHTML=meadow(pet,plant,cycle(plantCounts()[plant]),thirsty())
  document.body.append(box);scene=box.querySelector('.scene');mountCompanion(scene,pet)
  setTimeout(()=>box.remove(),3900)
 }
 const tag=document.createElement('strong')
 tag.className='bonus'
 tag.textContent=reward?'🪙 ✦':'♡'
 scene.parentElement.append(tag);setTimeout(()=>tag.remove(),3250)
 if(wateringArt.complete&&!wateringArt.naturalWidth){tag.textContent='💧 已浇水';wateringArt.src='watering.png'}
 scene.playPour?.()
 if(!forceFloat&&main.contains(scene)){
  const observer=new MutationObserver(()=>{
   if(scene.isConnected)return
   observer.disconnect()
   if(!dlg.open&&!document.querySelector('.garden-float')&&!main.querySelector('.watering'))celebrate(pet,plant,false,true)
  })
  observer.observe(main,{childList:true})
  setTimeout(()=>observer.disconnect(),2650)
 }
}

quiet.addEventListener?.('change',()=>{if(!dlg.open)render()})
