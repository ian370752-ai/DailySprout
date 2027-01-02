let cleanupAtlas=()=>{}
function mountAtlas(){
  const root=document.getElementById('atlas').attachShadow({mode:'open'})
  const counts=Array(shop.length).fill(0)
  for(const h of db.items)for(const id of waters(h))counts[id]++
  root.addEventListener('error',retryPlant,true)
  root.innerHTML=`<style>
  *{box-sizing:border-box}
  button,input{font:inherit;color:inherit;border:0;border-radius:12px;background:#faecd5;min-width:0;padding:8px;font-size:14px}
  button{cursor:pointer}
  button:focus-visible,input:focus-visible{outline:2px solid var(--green)}
  header,.tools,#chips{display:flex;align-items:center;gap:6px}
  header{justify-content:space-between}
  h2{font-size:19px;margin:0}
  small,p{font-size:13px;color:var(--secondary)}
  .tools{margin:10px 0}
  .tools input{flex:1;background:var(--paper);border:1px solid var(--line)}
  #chips{overflow:auto;scrollbar-width:none;padding-bottom:10px}
  .chip{flex:none;border-radius:20px;padding:7px 10px}
  .active,.chip.active{background:var(--leaf);color:white}
  .gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 7px}
  .card,.matrix{background:var(--paper);border-radius:16px;box-shadow:var(--shade);text-align:center;overflow:hidden}
  .card{display:flex;flex-direction:column;padding:5px;gap:5px}
  .preview{padding:0;background:transparent;display:grid;gap:5px;justify-items:center;font-size:16px}
  img{width:100%;object-fit:contain;display:block;mix-blend-mode:multiply}
  .preview img{aspect-ratio:1;height:auto}
  .buy{padding:6px 0;min-height:36px;font-size:13px;background:#ffe0a2;color:#743e1d}
  .owned{background:var(--soft);color:var(--green)}
  .empty{grid-column:1/-1;padding:12px}
  .matrix-row,.matrix-head{display:grid;grid-template-columns:56px repeat(4,minmax(0,1fr));align-items:center;font-size:13px;padding:7px 3px;border-bottom:1px solid var(--line)}
  .matrix-head{background:var(--soft);color:var(--green)}
  .matrix img{aspect-ratio:3/4}
  .matrix-row button{background:transparent;padding:0;font-size:13px}
  @media(max-width:360px){.buy,.tools button{font-size:12px}.tools button{padding:8px 5px}.preview{font-size:15px}}
  </style>
  <header><h2>草木图鉴</h2><small>已解锁 ${db.owned.filter(isPlant).length} / ${PLANTS.length}　·　${wallet(db)} 金币</small></header>
  <div class="tools"><input id="search" type="search" placeholder="搜索植物" aria-label="搜索植物"><button id="viewBtn">生长矩阵</button><button id="playAll">生长演示</button></div>
  <div id="chips"></div><div id="gallery"></div>`
  const cats=['全部',...new Set(PLANTS.map(p=>p.cat))]
  const chips=root.getElementById('chips'),gallery=root.getElementById('gallery');
  const search=root.getElementById('search'),playAll=root.getElementById('playAll'),viewBtn=root.getElementById('viewBtn');
  let activeCat='全部',keyword='',matrixMode=false;
  let timer
  cleanupAtlas=()=>clearInterval(timer)

  cats.forEach(c=>{
    const b=document.createElement('button');
    b.className='chip'+(c==='全部'?' active':'');b.textContent=c;b.type='button';
    b.onclick=()=>{activeCat=c;root.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x.textContent===c));render();};
    chips.appendChild(b);
  });


  function setStage(card,p,stage){
    const main=card.querySelector('img')
    main.src=img(p,stage)
    main.alt=p.name+' · '+STAGES[stage]
    card.dataset.stage=stage
  }
  function stop(){
    clearInterval(timer);timer=null
    playAll.textContent='生长演示'
    playAll.classList.remove('active')
  }
  function plantDetail(p,stage=3){
    stop()
    const id=plantIDs[PLANTS.indexOf(p)]
    popup(`<div class="plantDetail"><header><h2>${p.name}</h2><button data-a="close" aria-label="关闭详情">✕</button></header>
      <small>${p.english} · ${p.latin}</small><img class="plantLarge">
      <div class="stages">${STAGES.map((name,i)=>'<button class="thumb"><img src="'+img(p,i)+'" alt="">'+name+'</button>').join('')}</div>
      <p>${p.desc}</p>${db.owned.includes(id)?'<small>浇水 '+cycle(counts[id])+'/45 · 已收获 '+Math.floor(counts[id]/45)+' 盆</small>':'<small>解锁需要 '+prices[id]+' 金币</small>'}</div>`)
    const main=dlg.querySelector('.plantLarge'),buttons=dlg.querySelectorAll('.thumb')
    function show(i){
      main.src=img(p,i)
      main.alt=p.name+' · '+STAGES[i]
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i))
    show(stage)
  }
  function renderCards(list){
    gallery.className='gallery'
    list.forEach(p=>{
      const card=document.createElement('article')
      card.className='card';card.dataset.id=p.id;card.dataset.stage='3'
      card.innerHTML=`<button class="preview" aria-haspopup="dialog" aria-label="查看${p.name}详情"><img loading="lazy" src="${img(p,3)}" alt="${p.name} · 成熟"><span>${p.name}</span></button>`
      card.querySelector('.preview').onclick=()=>plantDetail(p,+card.dataset.stage)
      const id=plantIDs[PLANTS.indexOf(p)], owned=db.owned.includes(id)
      const action=document.createElement('button')
      action.className='buy '+(owned?'owned':'')
      action.dataset.a='buy:'+id
      action.disabled=db.plant===id
      action.textContent=owned?(action.disabled?'✓ 种植中':'种植'):'解锁 '+prices[id]+' 金币'
      action.onclick=()=>buy(id)
      card.appendChild(action)
      gallery.appendChild(card);
    });
  }

  function render(){
    stop()
    gallery.innerHTML=''
    viewBtn.textContent=matrixMode?'返回图鉴':'生长矩阵'
    const list=PLANTS.filter(p=>(activeCat==='全部'||p.cat===activeCat)&&(p.name+p.english+p.latin+p.desc+p.cat).toLowerCase().includes(keyword))
    if(!list.length){gallery.className='gallery';gallery.innerHTML='<div class="empty">没有找到匹配的植物</div>';return}
    if(!matrixMode){renderCards(list);return}
    gallery.className='matrix'
    gallery.innerHTML='<div class="matrix-head"><span>植物</span>'+STAGES.map(s=>'<span>'+s+'</span>').join('')+'</div>'+
      list.map(p=>`<div class="matrix-row"><button>${p.name}</button>${STAGES.map((s,i)=>`<img loading="lazy" src="${img(p,i)}" alt="${p.name} · ${s}">`).join('')}</div>`).join('')
    gallery.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>plantDetail(list[i]))
  }
  search.oninput=()=>{keyword=search.value.trim().toLowerCase();render()}
  viewBtn.onclick=()=>{matrixMode=!matrixMode;render()}
  playAll.onclick=()=>{
    if(timer){stop();return}
    if(matrixMode){matrixMode=false;render()}
    const cards=gallery.querySelectorAll('.card')
    if(!cards.length)return
    playAll.classList.add('active');playAll.textContent='暂停演示'
    timer=setInterval(()=>cards.forEach(card=>{
      const r=card.getBoundingClientRect()
      if(r.bottom>=0&&r.top<=innerHeight)
        setStage(card,PLANTS.find(p=>p.id===card.dataset.id),(+card.dataset.stage+1)%4)
    }),1100)
  }
  render()
}
