'use strict'
// Coordinates correspond to the visible 800 × 410 crop of each painting.
const wateringArt=new Image()
wateringArt.src='watering.png'
const actors={
 3:{eye:[509,152,11,11,-.29],hold:[504,157,12,12,-.15],lid:'#f0c7a5'},
 4:{eye:[500,141,10,9,.36],hold:[493,155,11,10,.35],lid:'#e59942'},
 5:{eye:[517,159,11,8,.76],hold:[504,161,11,9,.65],lid:'#a65b2c'},
 6:{eye:[490,180,8,6,.27],hold:[498,166,9,8,.32],lid:'#d98b3d'}
}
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
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let start=-10000,last=-1000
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
 function stream(s){
  // Each row of holes has a distinct launch angle. Gravity curves the droplets.
  for(let hole=-1;hole<=1;hole++){
   for(let j=0;j<88;j++){
    const released=.65+j*.018+hole*.005,age=s-released
    if(age<0||age>.65)continue
    const speed=wave(released,.61,.84,2,2.29)
    const x=336+hole*6,y=284-hole*6
    const vx=-169-speed*51+hole*11+5*Math.sin(j*.4+hole),vy=-77+hole*13+5*Math.cos(j*.41)
    const u=x+vx*age,v=y+vy*age+410*age*age
    if(v<349){
     const angle=Math.atan2(-vx,vy+820*age)
     oval(u,v,1.45,4.5,'#a4e2f3c9',angle)
     if((j+hole)%3===0)oval(u-1,v-1,.93,2.6,'#fffbe3',angle)
    }else if(v<398&&j%3===0)oval(u+(j%2?1:-1)*(v-349)*.4,349-Math.sin((v-349)*.064)*13,1.6,2,'#fff5d4')
   }
  }
 }
 function draw(ms){
  if(!canvas.isConnected)return
  const s=(ms-start)/1000,active=s>=0&&s<3.25&&!quiet.matches
  if(ms-last<(active?28:50)){requestAnimationFrame(draw);return}
  last=ms;c.clearRect(0,0,800,410);c.lineCap='round'
  if(quiet.matches)return
  const t=ms/1000
  const alpha=active?wave(s,.11,.42,2.74,3.08):0
  if(alpha>0&&wateringArt.naturalWidth){
   const w=wateringArt.naturalWidth/2,h=wateringArt.naturalHeight/2
   c.globalAlpha=alpha
   c.drawImage(wateringArt,(pet-3)%2*w+1,pet>=5?h+1:1,w-2,h-2,0,0,800,410)
   c.globalAlpha=1
   if(alpha<1){
    const wash=c.createRadialGradient(500,250,0,500,250,410)
    wash.addColorStop(0,'#ffefb9');wash.addColorStop(1,'#ffeba000')
    c.globalAlpha=Math.sin(alpha*Math.PI)*.87;c.fillStyle=wash;c.fillRect(0,0,800,410);c.globalAlpha=1
   }
   stream(s)
  }
  if(alpha===0||alpha===1){blink(t,s,alpha===1);tail(t,alpha===1)}
  requestAnimationFrame(draw)
 }
 draw(performance.now())
 scene.playPour=()=>{
  if(quiet.matches)return
  const begin=()=>{if(canvas.isConnected){start=performance.now();scene.classList.add('watering')}}
  if(wateringArt.naturalWidth)begin()
  else wateringArt.addEventListener('load',begin,{once:true})
 }
}
function celebrate(pet){
 let scene=main.querySelector('.scene')
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(!scene||scene.getBoundingClientRect().bottom<scene.getBoundingClientRect().height*.75){
  document.querySelector('.garden-float')?.remove()
  const box=document.createElement('section')
  box.className='plot garden-float';box.setAttribute('aria-hidden','true')
  box.innerHTML=meadow(pet,db.plant,db.items.flatMap(waters).filter(i=>i===db.plant).length,thirsty())
  document.body.append(box);scene=box.querySelector('.scene');mountCompanion(scene,pet)
  setTimeout(()=>box.remove(),3300)
 }
 scene.playPour?.()
}
