function botanical(i,stage){
 if(!stage)return `<g transform="translate(0 171)">
  <g class="huskLeft"><path d="M-1 1Q-12 -3 -4 -11Q-3 -13 2 -14L0 -8L2 -6Z" fill="#a55b2b" stroke="#754127"/>
  <path d="M-5 -5Q-6 -10 0 -12" fill="none" stroke="#ffcf7d" stroke-width="1.5"/></g>
  <g class="huskRight"><path d="M-1 1L2 -6L0 -8L2 -14Q12 -4 -1 1" fill="#cd8242" stroke="#834b2a"/></g>
 </g>`
 const p=species(i),art=[null,0,0,1,1,2,3][stage]
 const [top,base]=p.bounds[art],height=[0,28,39,56,72,99,124][stage]
 const size=Math.min(190,height*960/(base-top))
 // Pin the painted soil to the same bed for every stage.
 return `<g class="plantArt" filter="url(#paperKey)"><image x="${-size/2}" y="${176-size*base/960}" width="${size}" height="${size}" href="${img(p,art)}"/></g>`
}
let sceneNumber=0
function ornament(i){
 const ornaments=['',range(13).map(k=>`<path d="M${k*14-15} 169v-28l5-4 5 4v28" fill="#e0ad73" stroke="#9b6547"/>`).join('')+'<path d="M0 152H175" stroke="#ae714b" stroke-width="4"/>','<path d="M46 90v77" stroke="#94633d" stroke-width="3"/><g transform="translate(46 90)"><g class="mill">'+range(4).map(k=>`<path transform="rotate(${k*90})" d="M0 0L-10-21H10Z" fill="${k%2?'#f99175':'#ffe198'}"/>`).join('')+'</g></g>','<path d="M0 20Q100 54 192 0" fill="none" stroke="#743f34"/>'+range(9).map(k=>`<circle cx="${k*18}" cy="${23+5.8*k-.75*k*k}" r="4" fill="#fffbb2"/>`).join('')]
 return ornaments[i]
}
function meadow(pet,i,n,weak){
 // The floating celebration can coexist with a second garden.
 const clip='leafOpening'+(++sceneNumber)
 const stage=life.findIndex(([at])=>at>n)-1
 const plant=botanical(i,stage)
 const previous=stage>0&&life[stage][0]===n?botanical(i,stage-1):''
 const gradient=(id,colors)=>`<linearGradient id="${id}" x2=".28" y2="1">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const defs=`<defs>
 <clipPath id="${clip}"><circle class="leafRadius" cy="174" r="60"/></clipPath>
 <filter id="paperKey" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -5 -5 -5 14.45 0"/></filter>
 ${gradient('wing',['#fff9bb','#ffac35','#b54520'])}
 <radialGradient id="glint"><stop stop-color="#fffde4"/><stop offset=".35" stop-color="#ffef9d" stop-opacity=".9"/><stop offset="1" stop-color="#ffcc68" stop-opacity="0"/></radialGradient>
 <radialGradient id="loam" cy=".25"><stop stop-color="#bb7444"/><stop offset=".65" stop-color="#87502f"/><stop offset="1" stop-color="#573321"/></radialGradient>
 <radialGradient id="ground"><stop stop-color="#643833" stop-opacity=".68"/><stop offset="1" stop-color="#7a4829" stop-opacity="0"/></radialGradient>
 <g id="butter"><path d="M0 1C-6-16-14-10-10-4Q-9-2-4-1C-14-3-7 9 0 1" fill="url(#wing)" stroke="#fff5b9" stroke-width=".7"/><path d="M0 1L-9-7M-1 1L-5 3" stroke="#ab5125" stroke-width=".45"/></g>
 </defs>`
 const grass=range(23).map(k=>{
  const x=k<10?k*5:55+(k-10)*9,h=k<10?22+32*Math.sin(k*7)**2:9+13*Math.sin(k)**2
  return `<g transform="translate(${x} ${k<10?210:187+Math.sin(k)*5})"><g class="reed" style="animation-delay:-${k*.21}s"><path d="M0 0Q-3 -8 5 -${h}" stroke="#8d602f" stroke-width=".85" fill="none"/><ellipse cx="5" cy="-${h}" rx="1.5" ry="4" fill="${k%3?'#ffdc73':'#fff6cb'}" transform="rotate(20 5 -${h})"/></g></g>`
 }).join('')
 const pollen=range(20).map(k=>`<g transform="translate(${(k*83)%390} ${90+(k*51)%104})"><circle class="dust" style="animation-delay:-${k*.54}s" r="${k%4+2}" fill="url(#glint)"/></g>`).join('')
 const season=Math.floor(((new Date().getMonth()+1)%12)/3),hour=new Date().getHours()
 const sky=hour<6||hour>=20?'#28337666':hour>=17?'#ff864021':'#fff4ba0d'
 return `<svg class="scene" style="--opening:url(#${clip});background-image:url('${petImage(pet)}')" viewBox="0 0 400 205" role="img" aria-label="${shop[pet]}和${shop[i]}">${defs}<rect width="400" height="205" fill="${sky}"/>${ornament(db.decor||0)}
 ${range(9).map(k=>`<g transform="translate(${(k*47)%394} ${20+k*13})"><ellipse class="dust" rx="2.7" ry="${season?1.4:2.7}" fill="${['#fff','#ffbfd5','#fff686','#df7945'][season]}" style="animation-delay:-${k*.52}s"/></g>`).join('')}
 <ellipse cx="113" cy="175" rx="40" ry="8" fill="url(#ground)"/>
 <g transform="translate(113 0)" data-stage="${stage}" class="${weak?'parched':''}">
  <ellipse cy="173" rx="23" ry="5.4" fill="url(#loam)"/>
  <ellipse class="soil" cy="173" rx="23" ry="5" fill="#3b2219" opacity="0"/>
  ${previous?'<g class="beforeWater">'+previous+'</g>':''}
  ${stage===1?'<path class="shoot" d="M0 173 Q-1 169 1 165 T0 158 Q-5 155 -4 160" stroke="#859538" stroke-width="2.6" stroke-linecap="round" fill="none" pathLength="1"/>':''}
  <g transform="rotate(${weak?-9:0} 0 174)"><g class="${previous?'afterWater':''}">${plant}</g></g>
  ${range(47).map(j=>`<ellipse cx="${Math.sin(j*7)*21}" cy="${173+Math.cos(j*19)*1.8}" rx="${.6+j%4*.36}" ry="${.45+j%3*.33}" fill="${['#945032','#bf814e','#663e29','#e4a061','#583122'][j%5]}"/>`).join('')}
  ${range(7).map(k=>`<g transform="translate(${Math.sin(k*4)*37} ${166-(k%4)*8})"><path class="spark" style="animation-delay:${1.18+k*.12}s" fill="#fff9bd" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6"/></g>`).join('')}
 </g>${grass}
 <g class="wander"><circle r="17" fill="url(#glint)" opacity=".55"/><g class="flap"><use href="#butter"/><use href="#butter" transform="scale(-1 1)"/></g><path d="M0 4V-4L2-7M0-4L-2-7" fill="none" stroke="#8b4419"/></g>
 ${pollen}<ellipse class="ripple" cx="113" cy="171" rx="23" ry="5" fill="none" stroke="#fff4a9" stroke-width="2"/></svg>`
}
