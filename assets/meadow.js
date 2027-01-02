// Fixed botanical geometry keeps each leaf attached to its stem during gusts.
function meadow(pet,i,n,weak,portrait=false){
 const stage=n>=21?4:n>=14?3:n>=3?2:n?1:0
 const y=[170,144,n>=7?95:116,89,75][stage]
 const palettes=[['#fffdf0','#ffdda2','#d89264'],['#fff88b','#ffac20','#ac4a17'],['#ffc396','#f54731','#8d1926']]
 const [light,mid,dark]=palettes[i]
 const gradient=(id,colors)=>`<linearGradient id="${id}" x2=".28" y2="1">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const defs=`<defs>
 ${gradient('petal',[light,mid,dark])}
 ${gradient('green',weak?['#f8cb73','#ba7b3d','#804e2a']:['#fff39a','#94a64a','#43552a'])}
 ${gradient('heart',['#ffe578','#d37412','#823d23'])}
 ${gradient('wing',['#fff9bb','#ffac35','#b54520'])}
 <radialGradient id="glint"><stop stop-color="#fffde4"/><stop offset=".35" stop-color="#ffef9d" stop-opacity=".9"/><stop offset="1" stop-color="#ffcc68" stop-opacity="0"/></radialGradient>
 <radialGradient id="ground"><stop stop-color="#643833" stop-opacity=".68"/><stop offset="1" stop-color="#7a4829" stop-opacity="0"/></radialGradient>
 <g id="blade"><path d="M0 0C7-21 24-19 37-21Q24 2 0 0" fill="url(#green)"/><path d="M0 0Q17-11 34-19M12-7l4-6M19-11l6 1M24-14l3-4" fill="none" stroke="#ffed9e" stroke-width=".8"/></g>
 <g id="floret"><path d="M0 2C-6-8-8-31-1-33Q2-32 3-34C11-29 4-7 0 2" fill="url(#petal)" stroke="#ffeec4" stroke-width=".45"/><path d="M0-8Q-3-18-1-30M1-10L3-25" fill="none" stroke="#fffadc" opacity=".58" stroke-width=".7"/></g>
 <g id="butter"><path d="M0 1C-6-16-14-10-10-4Q-9-2-4-1C-14-3-7 9 0 1" fill="url(#wing)" stroke="#fff5b9" stroke-width=".7"/><path d="M0 1L-9-7M-1 1L-5 3" stroke="#ab5125" stroke-width=".45"/></g>
 </defs>`
 const petals=range(i?19:14).map(k=>`<use href="#floret" transform="rotate(${k*360/(i?19:14)}) scale(${i?.81:1} ${.96+.065*Math.sin(k*4)})"/>`).join('')
 const stamens=range(65).map(k=>`<circle cx="${1.35*Math.sqrt(k)*Math.cos(k*2.4)}" cy="${1.35*Math.sqrt(k)*Math.sin(k*2.4)}" r=".94" fill="${k%3?'#ffd758':'#a44e17'}"/>`).join('')
 const bloom=i===2?`<g transform="rotate(-12)"><path d="M0-18C-40-29-21 15 0 28C17 26 42-29 0-18" fill="url(#petal)"/>${range(22).map(k=>`<ellipse cx="${Math.sin(k*2.4)*Math.sqrt(k)*4}" cy="${Math.cos(k*2.4)*Math.sqrt(k)*4}" rx=".9" ry="1.5" fill="#ffdc76"/>`).join('')}<path d="M0-18Q-11-28-25-18L-10-16L-16-7L0-13L12-6L9-16L23-16Q10-26 0-18" fill="url(#green)"/></g>`:`<g transform="rotate(14) scale(1 .94)">${petals}<g transform="rotate(12) scale(.84)">${petals}</g><circle r="12" fill="url(#heart)"/>${stamens}</g>`
 const leaves=range(stage?stage+1:0).map(k=>{
  const h=160-(k-1)*(151-y)/Math.max(1,stage)
  return `<g transform="translate(${-4*Math.sin((168-h)/(168-y)*Math.PI)} ${h}) scale(${(k%2?-1:1)*(.99-.07*k)} ${.97-.06*k}) rotate(${10*Math.sin(k*7)})"><g class="unfold"><use href="#blade"/></g></g>`
 }).join('')
 if(portrait){
  const art=defs+'<path d="M0 101Q-7 44 0 0" stroke="#75834a" stroke-width="4" fill="none"/><use href="#blade" transform="translate(-2 72) scale(-1.2 1.3)"/><use href="#blade" transform="translate(-2 53) scale(1.25)"/>'+bloom
  return '<svg viewBox="-68 -45 136 130" aria-hidden="true">'+art.replace(/(id="|href="#|url\(#)/g,'$1plant'+i)+'</svg>'
 }
 const grass=range(23).map(k=>{
  const x=k<10?k*5:55+(k-10)*9,h=k<10?22+32*Math.sin(k*7)**2:9+13*Math.sin(k)**2
  return `<g transform="translate(${x} ${k<10?210:187+Math.sin(k)*5})"><g class="reed" style="animation-delay:-${k*.21}s"><path d="M0 0Q-3 -8 5 -${h}" stroke="#8d602f" stroke-width=".85" fill="none"/><ellipse cx="5" cy="-${h}" rx="1.5" ry="4" fill="${k%3?'#ffdc73':'#fff6cb'}" transform="rotate(20 5 -${h})"/></g></g>`
 }).join('')
 const pollen=range(20).map(k=>`<g transform="translate(${(k*83)%390} ${90+(k*51)%104})"><circle class="dust" style="animation-delay:-${k*.54}s" r="${k%4+2}" fill="url(#glint)"/></g>`).join('')
 const season=Math.floor(((new Date().getMonth()+1)%12)/3),hour=new Date().getHours()
 const sky=hour<6||hour>=20?'#28337666':hour>=17?'#ff864021':'#fff4ba0d'
 const ornaments=['',range(13).map(k=>`<path d="M${k*14-15} 169v-28l5-4 5 4v28" fill="#e0ad73" stroke="#9b6547"/>`).join('')+'<path d="M0 152H175" stroke="#ae714b" stroke-width="4"/>','<path d="M46 90v77" stroke="#94633d" stroke-width="3"/><g transform="translate(46 90)"><g class="mill">'+range(4).map(k=>`<path transform="rotate(${k*90})" d="M0 0L-10-21H10Z" fill="${k%2?'#f99175':'#ffe198'}"/>`).join('')+'</g></g>','<path d="M0 20Q100 54 192 0" fill="none" stroke="#743f34"/>'+range(9).map(k=>`<circle cx="${k*18}" cy="${23+5.8*k-.75*k*k}" r="4" fill="#fffbb2"/>`).join('')]
 return `<svg class="scene" style="background-image:url('pet${pet}.png')" viewBox="0 0 400 205" role="img" aria-label="${shop[pet]}和${shop[i]}">${defs}<rect width="400" height="205" fill="${sky}"/>${ornaments[db.decor||0]}
 ${range(9).map(k=>`<g transform="translate(${(k*47)%394} ${20+k*13})"><ellipse class="dust" rx="2.7" ry="${season?1.4:2.7}" fill="${['#fff','#ffbfd5','#fff686','#df7945'][season]}" style="animation-delay:-${k*.52}s"/></g>`).join('')}
 <ellipse class="soil" cx="113" cy="173" rx="31" ry="5" fill="#65311e" opacity="0"/>
 <ellipse cx="112" cy="175" rx="48" ry="9" fill="url(#ground)"/>
 <g transform="translate(113 0)"><g class="sway"><g transform="rotate(${weak?-23:0} 0 172)">
 ${stage?`<path class="stem" d="M0 174Q-9 141 0 ${y}" fill="none" stroke="#58652e" stroke-width="3.5"/>${leaves}<g transform="translate(0 ${y})"><g class="unfold">${stage===4?bloom:stage===3?'<path d="M0 5Q-22-24 1-23Q20-16 0 5" fill="url(#petal)"/><path d="M0 6L-12-12L0-4L10-14Z" fill="url(#green)"/>':''}</g></g>`:'<ellipse cy="170" rx="15" ry="6" fill="#7d4e39"/><ellipse cy="165" rx="7" ry="4" fill="#f5c374"/>'}
 </g></g></g>${n>=30?'<g transform="translate(145 108) scale(.52)">'+bloom+'</g>':''}${grass}
 <g class="wander"><circle r="17" fill="url(#glint)" opacity=".55"/><g class="flap"><use href="#butter"/><use href="#butter" transform="scale(-1 1)"/></g><path d="M0 4V-4L2-7M0-4L-2-7" fill="none" stroke="#8b4419"/></g>
 ${pollen}<ellipse class="ripple" cx="113" cy="171" rx="23" ry="5" fill="none" stroke="#fff4a9" stroke-width="2"/></svg>`
}
