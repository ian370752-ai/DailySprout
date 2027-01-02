let cleanupAtlas=()=>{}
function mountAtlas(){
  const root=document.getElementById('atlas').attachShadow({mode:'open'})
  const counts=Array(shop.length).fill(0)
  for(const h of db.items)for(const id of waters(h))counts[id]++
  root.innerHTML=`<style>
  :host{
    --paper:#faf7f0;--card:#fafaf8;--ink:#2f3b2c;--ink-soft:#6e7866;
    --line:#e2dac8;--green:#4d7a3d;--green-soft:#eef4e6;--gold:#c79a44;
    --shadow:0 10px 30px rgba(78,66,40,.07),0 1px 3px rgba(78,66,40,.04);
  }
  *{box-sizing:border-box}
  :host{display:block;line-height:normal;
    margin:0;color:var(--ink);
    font-family:"Noto Serif SC","Songti SC","STSong","SimSun",Georgia,serif;
    background:radial-gradient(circle at 12% 6%,rgba(232,214,151,.16),transparent 34%),
               radial-gradient(circle at 88% 14%,rgba(163,193,118,.12),transparent 32%),var(--paper);
    min-height:100vh;
  }
  :host::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.3;
    background-image:radial-gradient(rgba(120,100,60,.09) .6px,transparent .6px);background-size:7px 7px}
  .wrap{position:relative;z-index:1;max-width:1440px;margin:0 auto;padding:0 28px 70px}

  header.hero{text-align:center;padding:48px 0 26px}
  .kicker{font-family:Georgia,serif;letter-spacing:.32em;font-size:11px;color:var(--gold)}
  .hero h1{margin:12px 0 10px;font-size:clamp(34px,4.4vw,52px);font-weight:600;letter-spacing:.18em;color:#2b3a28}
  .hero .sub{max-width:720px;margin:0 auto;color:var(--ink-soft);font-size:13.5px;line-height:1.9;letter-spacing:.04em}
  .divider{display:flex;align-items:center;justify-content:center;gap:14px;margin:22px auto 0;max-width:400px}
  .divider::before,.divider::after{content:"";height:1px;flex:1;background:linear-gradient(90deg,transparent,var(--line),transparent)}
  .divider span{color:var(--green);font-size:15px}

  .toolbar{position:sticky;top:0;z-index:30;display:flex;flex-wrap:wrap;align-items:center;gap:9px;
    padding:11px 14px;margin:8px 0 24px;background:rgba(250,247,240,.92);backdrop-filter:blur(10px);
    border:1px solid var(--line);border-radius:14px;box-shadow:0 4px 18px rgba(78,66,40,.04)}
  .chips{display:flex;flex-wrap:wrap;gap:6px}
  .chip{border:1px solid var(--line);background:transparent;color:var(--ink-soft);padding:5px 11px;
    border-radius:999px;font-family:inherit;font-size:12.5px;cursor:pointer;transition:.18s;letter-spacing:.04em}
  .chip:hover{border-color:#9bbb79;color:var(--green)}
  .chip.active{background:var(--green);border-color:var(--green);color:#fff}
  .spacer{flex:1;min-width:8px}
  .search{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:6px 13px;
    font-family:inherit;font-size:12.5px;color:var(--ink);width:150px;outline:none}
  .search:focus{border-color:#9bbb79;box-shadow:0 0 0 3px rgba(143,178,90,.16)}
  .btn{border:1px solid var(--line);background:var(--card);color:var(--ink-soft);border-radius:999px;
    padding:6px 13px;font-family:inherit;font-size:12.5px;cursor:pointer;transition:.18s;white-space:nowrap}
  .btn:hover{border-color:#9bbb79;color:var(--green)}
  .btn.active{background:var(--green);border-color:var(--green);color:#fff}
  .btn.gold{border-color:var(--gold);color:#8d6826;background:#fdf8eb}
  .btn.gold:hover,.btn.gold.active{background:var(--gold);color:#fff;border-color:var(--gold)}

  .gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;
    box-shadow:var(--shadow);display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}
  .card:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(78,66,40,.11)}
  .card-head{display:flex;align-items:center;justify-content:space-between;padding:12px 15px 4px}
  .cat{font-size:11px;letter-spacing:.1em;color:var(--green);background:var(--green-soft);
    border:1px solid #dbe8cc;padding:2px 9px;border-radius:999px}
  .head-right{display:flex;align-items:center;gap:8px}
  .idx{font-family:Georgia,serif;font-size:11px;color:#b3a88e;letter-spacing:.08em}
  .card-play{border:1px solid var(--line);background:var(--card);color:var(--green);width:25px;height:25px;
    border-radius:50%;cursor:pointer;font-size:11px;line-height:1;display:inline-flex;align-items:center;
    justify-content:center;transition:.2s;padding:0}
  .card-play:hover,.card-play.on{background:var(--green);border-color:var(--green);color:#fff}
  .stage-main{position:relative;display:flex;align-items:center;justify-content:center;padding:2px 10px 0}
  .stage-main img{width:100%;max-width:224px;aspect-ratio:3/4;object-fit:contain;display:block;
    transition:opacity .22s ease}
  .stage-main img.fade{opacity:.25}
  .stage-badge{position:absolute;right:12px;bottom:10px;font-size:11px;letter-spacing:.08em;color:#8d7c5d;
    background:rgba(255,253,248,.9);border:1px solid var(--line);padding:2px 9px;border-radius:999px}
  .info{padding:9px 16px 8px}
  .info h2{margin:0;font-size:19px;font-weight:600;letter-spacing:.08em;color:#2d3b29}
  .latin{margin:2px 0 7px;font-family:Georgia,serif;font-style:italic;font-size:11.5px;color:#a3967b}
  .desc{margin:0;font-size:12.5px;line-height:1.75;color:var(--ink-soft);min-height:44px}
  .stages{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:10px 12px 13px;
    border-top:1px dashed var(--line);margin-top:auto}
  .thumb{border:1px solid transparent;background:transparent;border-radius:10px;padding:4px 2px 3px;
    cursor:pointer;transition:.18s;text-align:center}
  .thumb:hover{border-color:#cfdcc0}
  .thumb.active{border-color:var(--green);box-shadow:0 0 0 2px rgba(77,122,61,.1)}
  .thumb img{width:100%;aspect-ratio:3/4;object-fit:contain;display:block}
  .th-label{display:block;font-size:10px;letter-spacing:.06em;color:#8b8a76;margin-top:2px}
  .thumb.active .th-label{color:var(--green);font-weight:600}

  /* 生长矩阵视图 */
  .matrix{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:var(--shadow)}
  .matrix-head,.matrix-row{display:grid;grid-template-columns:155px repeat(4,minmax(0,1fr));align-items:center;gap:8px}
  .matrix-head{padding:13px 16px;background:#f5f1e5;border-bottom:1px solid var(--line);font-size:12px;
    letter-spacing:.14em;color:#8a7e63;text-align:center}
  .matrix-head .mh-name{text-align:left}
  .matrix-row{padding:10px 16px;border-bottom:1px solid #f0eadc}
  .matrix-row:last-child{border-bottom:none}
  .matrix-row:hover{background:#fdfbf5}
  .mr-name b{display:block;font-size:15px;letter-spacing:.06em}
  .mr-name span{font-family:Georgia,serif;font-style:italic;font-size:10.5px;color:#a3967b}
  .matrix-row img{width:100%;max-width:130px;aspect-ratio:3/4;object-fit:contain;display:block;margin:0 auto}
  .empty{grid-column:1/-1;text-align:center;padding:60px 0;color:var(--ink-soft);font-size:14px}
  footer{margin-top:48px;text-align:center;color:#a39780;font-size:12px;letter-spacing:.08em;line-height:2}
  @media(max-width:1180px){.gallery{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media(max-width:860px){.gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.wrap{padding:0 16px 50px}
    .matrix-head,.matrix-row{grid-template-columns:100px repeat(4,minmax(0,1fr));gap:4px;padding-left:8px;padding-right:8px}}
  @media(max-width:540px){.gallery{grid-template-columns:1fr}.search{width:130px}}

  .card>.btn{margin:0 16px 16px;align-self:center}
  .card>.btn:disabled{cursor:default}
  </style>

<div class="wrap">
  <header class="hero">
    <div class="kicker">Botanical Atlas · 40 Species × 4 Growth Stages</div>
    <h1>草木图鉴</h1>
    <p class="sub">40 种植物，160 幅水彩手绘插画。统一保留白底、泥土与细草基座、暖金受光叶缘、细密叶脉与露珠质感，完整记录「萌芽 · 生长 · 开花 · 成熟」四个阶段。</p>
    <div class="divider"><span>✿</span></div>
  </header>

  <nav class="toolbar">
    <div class="chips" id="chips"></div>
    <div class="spacer"></div>
    <input class="search" id="search" placeholder="搜索植物…" aria-label="搜索植物">
    <button class="btn" id="viewBtn" type="button">▦ 生长矩阵</button>
    <button class="btn gold" id="playAll" type="button">▶ 全部生长演示</button>
  </nav>

  <main class="gallery" id="gallery"></main>

  <footer>40 种植物 · 160 幅水彩插画 · 点击缩略条切换阶段，点击 ↻ 观看生长动画<br>可切换「生长矩阵」横向对照全部 160 幅插画</footer>
</div>

`
  const cats=['全部','卷一 (1-20)','卷二 (21-40)',...Array.from(new Set(PLANTS.map(p=>p.cat)))];
  const chips=root.getElementById('chips'),gallery=root.getElementById('gallery');
  const search=root.getElementById('search'),playAll=root.getElementById('playAll'),viewBtn=root.getElementById('viewBtn');
  let activeCat='全部',keyword='',matrixMode=false;
  const timers=new Map();
  cleanupAtlas=()=>{timers.forEach(t=>clearInterval(t));timers.clear()};

  cats.forEach(c=>{
    const b=document.createElement('button');
    b.className='chip'+(c==='全部'?' active':'');b.textContent=c;b.type='button';
    b.onclick=()=>{activeCat=c;root.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x.textContent===c));render();};
    chips.appendChild(b);
  });

  function setStage(card,p,stage){
    const main=card.querySelector('.stage-main img');
    main.classList.add('fade');
    const next=new Image();
    next.onload=()=>{if(+card.dataset.stage!==stage)return;main.alt=p.name+"·"+STAGES[stage]+"期";main.src=next.src;main.classList.remove('fade');};
    next.src=img(p,stage);
    card.querySelector('.stage-badge').textContent=STAGES[stage]+'期';
    card.querySelectorAll('.thumb').forEach((t,i)=>{
      t.classList.toggle('active',i===stage);
      t.setAttribute('aria-pressed',i===stage?'true':'false');
    });
    card.dataset.stage=stage;
  }
  function stopTimer(id){
    if(timers.has(id)){clearInterval(timers.get(id));timers.delete(id);}
    const btn=root.querySelector(`.card[data-id="${id}"] .card-play`);
    if(btn) btn.classList.remove('on');
  }
  function startTimer(id){
    stopTimer(id);
    const card=root.querySelector(`.card[data-id="${id}"]`);
    if(!card) return;
    const p=PLANTS.find(x=>x.id===id);
    let st=parseInt(card.dataset.stage||'3',10);
    card.querySelector('.card-play').classList.add('on');
    const tm=setInterval(()=>{st=(st+1)%4;setStage(card,p,st);},1100);
    timers.set(id,tm);
  }
  function renderCards(list){
    gallery.className='gallery';
    list.forEach((p,idx)=>{
      const card=document.createElement('article');
      card.className='card';card.dataset.id=p.id;card.dataset.stage='3';
      let html=`<div class="card-head"><span class="cat">${p.cat}</span>
        <div class="head-right"><span class="idx">No.${String(PLANTS.indexOf(p)+1).padStart(2,'0')}</span>
        <button class="card-play" type="button" title="播放生长动画" aria-label="播放${p.name}生长动画">↻</button></div></div>
        <div class="stage-main"><img src="${img(p,3)}" alt="${p.name}·成熟期" loading="${idx<8?'eager':'lazy'}"><span class="stage-badge">成熟期</span></div>
        <div class="info"><h2>${p.name}</h2><div class="latin">${p.latin}</div><p class="desc">${p.desc}</p></div>
        <div class="stages">`;
      for(let s=0;s<4;s++) html+=`<button class="thumb${s===3?' active':''}" type="button" aria-pressed="${s===3}" title="${p.name} · ${STAGES[s]}"><img src="${img(p,s)}" alt="${p.name}·${STAGES[s]}" loading="lazy"><span class="th-label">${STAGES[s]}</span></button>`;
      html+='</div>';
      card.innerHTML=html;
      card.querySelector('.card-play').onclick=()=>timers.has(p.id)?stopTimer(p.id):startTimer(p.id);
      card.querySelectorAll('.thumb').forEach((t,s)=>t.onclick=()=>{stopTimer(p.id);setStage(card,p,s);});
      const id=plantIDs[PLANTS.indexOf(p)], owned=db.owned.includes(id)
      const action=document.createElement('button')
      action.className='btn '+(owned?'active':'gold')
      action.dataset.a='buy:'+id
      action.disabled=db.plant===id
      action.textContent=owned?(action.disabled?'✓ 种植中':'种植')+' · '+cycle(counts[id])+'/45 · 收藏 '+Math.floor(counts[id]/45)+' 盆':'解锁 · '+prices[id]+' 金币'
      action.onclick=()=>buy(id)
      card.appendChild(action)
      gallery.appendChild(card);
    });
  }
  function renderMatrix(list){
    gallery.className='matrix';
    let html=`<div class="matrix-head"><div class="mh-name">植物 / 阶段</div>${STAGES.map(s=>`<div>${s}</div>`).join('')}</div>`;
    list.forEach(p=>{
      html+=`<div class="matrix-row"><div class="mr-name"><b>${p.name}</b><span>${p.latin}</span></div>`;
      for(let s=0;s<4;s++) html+=`<img src="${img(p,s)}" alt="${p.name}·${STAGES[s]}" loading="lazy" title="${p.name} · ${STAGES[s]}">`;
      html+='</div>';
    });
    gallery.innerHTML=html;
  }
  function render(){
    Array.from(timers.keys()).forEach(stopTimer);
    playAll.classList.remove('active');playAll.textContent='▶ 全部生长演示';
    gallery.innerHTML='';
    const inVol=p=>activeCat.startsWith('卷一')?p.vol===1:activeCat.startsWith('卷二')?p.vol===2:true;
    const byCat=p=>activeCat==='全部'||activeCat.startsWith('卷')||p.cat===activeCat;
    const list=PLANTS.filter(p=>inVol(p)&&byCat(p)&&(!keyword||(p.name+p.latin+p.desc+p.cat).toLowerCase().includes(keyword)));
    if(!list.length){gallery.className='gallery';gallery.innerHTML='<div class="empty">没有找到匹配的植物，换个关键词试试。</div>';return;}
    matrixMode?renderMatrix(list):renderCards(list);
  }
  search.addEventListener('input',()=>{keyword=search.value.trim().toLowerCase();render();});
  viewBtn.onclick=()=>{matrixMode=!matrixMode;viewBtn.classList.toggle('active',matrixMode);
    viewBtn.textContent=matrixMode?'▤ 卡片视图':'▦ 生长矩阵';render();};
  playAll.onclick=()=>{
    if(matrixMode){matrixMode=false;viewBtn.classList.remove('active');viewBtn.textContent='▦ 生长矩阵';render();}
    if(timers.size){
      Array.from(timers.keys()).forEach(stopTimer);
      playAll.classList.remove('active');playAll.textContent='▶ 全部生长演示';
    }else{
      root.querySelectorAll('.card').forEach(c=>startTimer(c.dataset.id));
      playAll.classList.add('active');playAll.textContent='❚❚ 暂停全部演示';
    }
  };
  render();
}
