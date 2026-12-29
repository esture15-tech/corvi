(() => {
  const q = s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s));
  const home=q('#home'), body=document.body, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>body.classList.contains('no-motion');
  const ease='cubic-bezier(.16,.76,.22,1)';
  function tween(el,frames,duration=510,delay=0){
    if(!el?.animate||still())return;
    if(el._flight)el._flight.cancel();
    el._flight=el.animate(frames,{duration,easing:ease,delay,fill:'backwards'});
  }
  function rise(el,d=0){
    tween(el,[{opacity:.04,translate:'0 24px'},{opacity:1,translate:'0 0'}],570,d);
  }
  function unfurl(el,d=0,reverse=false){
    tween(el,[{clipPath:reverse?'polygon(120% 0,120% 0,100% 100%,100% 100%)':'polygon(0 0,0 0,-20% 100%,-20% 100%)',opacity:.36},
      {clipPath:reverse?'polygon(0 0,120% 0,100% 100%,-20% 100%)':'polygon(0 0,120% 0,100% 100%,-20% 100%)',opacity:1}],690,d)
  }
  const watch=(el,fn,opts)=>{if(!el||!('MutationObserver' in window))return;new MutationObserver(fn).observe(el,opts)};
  if(!home){
    function readerMotion(){
      let saved;
      try{saved=localStorage.getItem('corvi-wind')}catch{}
      const enabled=saved==='on'||(saved!=='off'&&!reduced.matches);
      document.documentElement.dataset.motion=enabled?'on':'off';
      body.classList.toggle('no-motion',!enabled);
    }
    readerMotion();
    reduced.addEventListener?.('change',readerMotion);
    window.addEventListener('storage',readerMotion);
    window.addEventListener('pageshow',readerMotion);
    let chapter=Number(body.dataset.ch);
    function page(){
      const n=Number(body.dataset.ch),dir=n<chapter?-1:1;
      chapter=n;
      const title=q('.reader .title');
      tween(title,[{opacity:.15,translate:dir*28+'px 0',rotate:dir*1+'deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],485);
      rise(q('.reader article'),55);
      unfurl(q('.reader figure'),0,dir<0);
    }
    page();window.addEventListener('hashchange',page);
    return;
  }
  window.addEventListener('corvi:motion',()=>{
    if(still()){
      list('main *').forEach(el=>el._flight?.cancel());
      home.style.removeProperty('--tilt');home.style.removeProperty('--lift');
    }
  });
  const bird='<svg viewBox="0 0 110 75" aria-hidden="true"><path fill="#d55c4e" d="M4 13L50 35 60 60 30 47Z"/><path fill="#ffe2ad" d="M4 13L45 28 56 48Z"/><path fill="#b13a3b" d="M32 46L61 47 43 71Z"/><path fill="#ffb57d" d="M39 38L58 42 43 71Z"/><path fill="#fbe8ca" d="M45 42L70 21 104 6 79 42 43 71Z"/><path fill="#e17d59" d="M104 6L79 42 43 71Z"/><path fill="#fff0d6" d="M27 29L15 34 31 19 51 35 43 49Z"/><path fill="#b14b49" d="M31 19L27 29 15 34Z"/></svg>';
  window.corviFold=bird;
  // Slide between anchors while retaining native URLs, Back and keyboard navigation.
  const shutter=document.createElement('div');
  shutter.id='paper-cut';shutter.setAttribute('aria-hidden','true');
  shutter.innerHTML='<i></i><i></i><i></i><i></i><div>'+bird+'<span></span></div>';
  body.append(shutter);
  let moveTimer,hideTimer,destination;
  function cut(to,name){
    clearTimeout(moveTimer);clearTimeout(hideTimer);
    const reverse=to.getBoundingClientRect().top<0;
    shutter.className=reverse?'returning':'';
    shutter.querySelector('span').textContent=name;
    void shutter.offsetHeight;
    shutter.classList.add('take');
    destination=to;
    moveTimer=setTimeout(()=>{
      if(to!==destination)return;
      if(location.hash!=='#'+to.id)location.hash=to.id;
      to.scrollIntoView({block:'start',behavior:'instant'});
      if(!to.hasAttribute('tabindex'))to.tabIndex=-1;
      to.focus({preventScroll:true});
      const heading=to.querySelector('h2, h1');
      rise(heading,80);
    },315);
    hideTimer=setTimeout(()=>{shutter.className='';destination=null},840);
  }
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href^="#"]');
    if(!a||ev.defaultPrevented||ev.button||ev.altKey||ev.ctrlKey||ev.shiftKey||ev.metaKey||still()||a.target||a.hasAttribute('download'))return;
    const dest=document.getElementById(a.hash.slice(1));
    if(!dest||!dest.matches('main > section,#blackwing-series')||Math.abs(dest.getBoundingClientRect().top-68)<145)return;
    ev.preventDefault();
    cut(dest,dest.id==='home'?'CORVI':dest.querySelector('h2,h3')?.textContent||a.textContent.trim());
  });
  window.addEventListener('pagehide',()=>{
    clearTimeout(moveTimer);clearTimeout(hideTimer);shutter.className='';destination=null;
  });
  // Entry, parallax and cover changes.
  list('#home h1 path').forEach((path,i)=>tween(path,[{opacity:0,translate:'-14px 19px'},{opacity:1,translate:'0 0'}],720,i*82));
  list('#home .subtitle,#home .intro,#home .actions,#home .ph-extras').forEach((el,i)=>rise(el,250+i*80));
  const foam=document.createElement('div');foam.className='flight-air';foam.setAttribute('aria-hidden','true');
  for(let i=0;i<7;i++){
    const feather=document.createElement('i');
    feather.style.cssText='--w:'+(14+16*(i%3))+'px;--delay:-'+[2,17,9,4,13,22,6][i]+'s;--period:'+(18+i*2)+'s;--y:'+[4,56,35,12,65,41,20][i]+'%';
    foam.append(feather);
  }
  home.append(foam);
  let old=+home.dataset.cover;
  watch(home,()=>{
    const now=+home.dataset.cover;
    const selected=q('#home .scene.selected');
    if(old===now)return;
    unfurl(selected,0,(now-old+scenes.length)%scenes.length===scenes.length-1);
    rise(q('#sceneName'));
    old=now;
  },{attributes:true,attributeFilter:['data-cover']});
  let pending=false;
  const rail=q('.artwork');
  function drift(){
    pending=false;
    const dist=home.getBoundingClientRect().top-68;
    if(-dist>home.offsetHeight+80)return;
    rail.style.translate=still()?'none':'0 '+Math.max(0,Math.min(86,-dist*.13))+'px';
  }
  window.addEventListener('scroll',()=>{if(!pending&&scrollY<home.offsetHeight+250){pending=true;requestAnimationFrame(drift)}},{passive:true});
  window.addEventListener('corvi:motion',drift);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(events=>events.forEach(e=>{
      if(!e.isIntersecting)return;
      const el=e.target;
      observer.unobserve(el);
      const delay=Math.min(3,[...el.parentElement.children].indexOf(el))*55;
      if(el.matches('.art-frame,.ph-view,.profile-portrait,.atlas-paper,.desk-stack,.person-art'))unfurl(el,25);
      else rise(el,delay);
    }),{rootMargin:'0px 0px -3% 0px',threshold:.025});
    list('.ph-view,.ph-side,.profile-portrait,.profile-facts,.profile-details article,.world-grid article,.art-frame,.people-grid,.desk-stack,.memory-grid article,.atlas-paper,.archive-file,#gallery .gallery-item,#scale figure').forEach(el=>observer.observe(el));
    new IntersectionObserver(([e])=>home.classList.toggle('flight-far',!e.isIntersecting)).observe(home);
  }
  // Existing interactive controls keep their own event handlers and progress.
  watch(q('#lightbox-img'),()=>tween(q('#lightbox-img'),[{scale:'.954',opacity:.28},{scale:'1',opacity:1}],380),{attributes:true,attributeFilter:['src']});
  watch(q('#note-text'),()=>rise(q('#note-text')),{childList:true});
  watch(q('#timeline-detail'),()=>rise(q('#timeline-detail')),{childList:true});
  document.addEventListener('click',ev=>{
    const el=ev.target.closest('button');
    if(!el)return;
    if(el.matches('#people .cut-tabs button')){
      unfurl(q('.person-card:not([hidden]) .person-art'));
      rise(q('.person-card:not([hidden]) .person-copy'),75);
    }
    if(el.matches('.act-tabs button')){
      list('.volume:not([hidden])').forEach((v,i)=>unfurl(v,Math.min(6,i)*45));
    }
    if(el.matches('#gallery .cut-tabs button')){
      list('#gallery .gallery-item').filter(x=>!x.closest('[hidden]')).forEach((x,i)=>rise(x,Math.min(i,5)*48));
    }
    if(el.closest('.route-pins,#field-notes .cut-tabs'))rise(q('.field-card:not([hidden])'));
  });
})();
