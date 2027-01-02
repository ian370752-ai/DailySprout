function botanical(i,stage){
 if(!stage)return `<g transform="translate(0 172)">
  <ellipse cy="1" rx="29" ry="6" fill="#673a27"/>
  ${range(44).map(j=>`<ellipse cx="${Math.sin(j*7)*25}" cy="${Math.cos(j*19)*4-3}" rx="${1+j%4}" ry="2" fill="${['#945032','#bf7546','#663e29','#e4a061'][j%4]}"/>`).join('')}
  <path d="M-10 -7 Q-14 -18 7 -23 Q17 -5 0 -5 Q-8 -4 -10 -7" fill="#ac5c30" stroke="#ffdb89" stroke-width="1.2"/>
  <path d="M-9 -9 Q-7 -17 6 -22 Q2 -14 -9 -9" fill="#ffd68a"/>
  <path d="M-18 -3q-4-10-13-11q3 8 13 11M18 -4q3-13 12-12q-2 8-12 12" fill="#a9bb53"/>
 </g>`
 // Two intermediate milestones enlarge the current illustration.
 const size=[0,55,72,94,112,135,152][stage]
 const src=img(species(i),[null,0,0,1,1,2,3][stage])
 return '<g class="plantArt" filter="url(#paperKey)"><image x="'+(-size/2)+'" y="'+(174-size*.92)+'" width="'+size+'" height="'+size+'" href="'+src+'"/></g>'
}
function meadow(pet,i,n,weak){
 const stage=life.findIndex(([at])=>at>n)-1
 const plant=botanical(i,stage)
 const previous=stage>0&&life[stage][0]===n?botanical(i,stage-1):''
 const gradient=(id,colors)=>`<linearGradient id="${id}" x2=".28" y2="1">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const defs=`<defs>
 <filter id="paperKey" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -5 -5 -5 14.45 0"/></filter>
 ${gradient('wing',['#fff9bb','#ffac35','#b54520'])}
 <radialGradient id="glint"><stop stop-color="#fffde4"/><stop offset=".35" stop-color="#ffef9d" stop-opacity=".9"/><stop offset="1" stop-color="#ffcc68" stop-opacity="0"/></radialGradient>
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
 const ornaments=['',range(13).map(k=>`<path d="M${k*14-15} 169v-28l5-4 5 4v28" fill="#e0ad73" stroke="#9b6547"/>`).join('')+'<path d="M0 152H175" stroke="#ae714b" stroke-width="4"/>','<path d="M46 90v77" stroke="#94633d" stroke-width="3"/><g transform="translate(46 90)"><g class="mill">'+range(4).map(k=>`<path transform="rotate(${k*90})" d="M0 0L-10-21H10Z" fill="${k%2?'#f99175':'#ffe198'}"/>`).join('')+'</g></g>','<path d="M0 20Q100 54 192 0" fill="none" stroke="#743f34"/>'+range(9).map(k=>`<circle cx="${k*18}" cy="${23+5.8*k-.75*k*k}" r="4" fill="#fffbb2"/>`).join('')]
 return `<svg class="scene" style="background-image:url('pet${pet}.png')" viewBox="0 0 400 205" role="img" aria-label="${shop[pet]}和${shop[i]}">${defs}<rect width="400" height="205" fill="${sky}"/>${ornaments[db.decor||0]}
 ${range(9).map(k=>`<g transform="translate(${(k*47)%394} ${20+k*13})"><ellipse class="dust" rx="2.7" ry="${season?1.4:2.7}" fill="${['#fff','#ffbfd5','#fff686','#df7945'][season]}" style="animation-delay:-${k*.52}s"/></g>`).join('')}
 <ellipse class="soil" cx="113" cy="173" rx="31" ry="5" fill="#65311e" opacity="0"/>
 <ellipse cx="112" cy="175" rx="48" ry="9" fill="url(#ground)"/>
 <g transform="translate(113 0)" data-stage="${stage}" class="${weak?'parched':''}">
  ${previous?'<g class="beforeWater">'+previous+'</g>':''}
  <g class="${previous?'afterWater':''}" transform="rotate(${weak?-9:0} 0 172)">${plant}</g>
  ${range(7).map(k=>`<g transform="translate(${Math.sin(k*4)*37} ${166-(k%4)*8})"><path class="spark" style="animation-delay:${1.18+k*.12}s" fill="#fff9bd" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6"/></g>`).join('')}
 </g>${grass}
 <g class="wander"><circle r="17" fill="url(#glint)" opacity=".55"/><g class="flap"><use href="#butter"/><use href="#butter" transform="scale(-1 1)"/></g><path d="M0 4V-4L2-7M0-4L-2-7" fill="none" stroke="#8b4419"/></g>
 ${pollen}<ellipse class="ripple" cx="113" cy="171" rx="23" ry="5" fill="none" stroke="#fff4a9" stroke-width="2"/></svg>`
}
