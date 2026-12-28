(() => {
  const home=document.getElementById('home'), q=s=>home.querySelector(s);
  const sceneArt=q('.scene'), pass=q('.birds-pass'), vista=q('.vista'), sound=q('.whistle');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>document.body.classList.contains('no-motion')||media.matches;
  const birds=Array.from(document.querySelectorAll('.fold-bird'));
  const found=b=>b.classList.contains('bird-found');
  if(birds.length===3){
    pass.insertAdjacentHTML('afterbegin',window.corviFold);
    let timer;
    function stamps(){
      const n=birds.filter(found).length;
      pass.querySelector('b').textContent=n+' / 3';
      pass.querySelector('span').textContent=n===3?'Рейс 00:07':'Бумажные птицы';
      pass.setAttribute('aria-label',n===3?'Открыть билет на рейс 00:07':'Бумажные птицы · '+n+' из 3. '+(n?'Открыть билет':'Показать подсказку'));
    }
    const observer=new MutationObserver(stamps);
    birds.forEach(b=>observer.observe(b,{attributes:true,attributeFilter:['class']}));
    stamps();
    pass.onclick=()=>{
      const first=birds.find(found);
      if(first){first.click();return}
      const b=birds[0];
      if(b.classList.contains('here'))return b.click();
      clearTimeout(timer);b.classList.add('here');b.focus({preventScroll:true});
      timer=setTimeout(()=>b.classList.remove('here'),4800);
    };
    birds[0].addEventListener('click',()=>birds[0].classList.remove('here'));
  }else pass.hidden=true;
  function showArt(only){
    home.classList.toggle('view-only',only);
    vista.setAttribute('aria-pressed',String(only));
    vista.title=only?'Вернуть интерфейс':'Скрыть интерфейс';
    vista.setAttribute('aria-label',vista.title);
    if(only)home.scrollIntoView({block:'start',behavior:'instant'});
  }
  vista.onclick=()=>showArt(!home.classList.contains('view-only'));
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&home.classList.contains('view-only'))showArt(false);
  });
  const lines=[
    'Вчера на перроне её ждал Элиан. Сегодня Корви встречает поезд одна.',
    'В окне горела гирлянда. Корви посчитала огоньки, пока не нашла перегоревший.',
    'Ещё вчера здесь была улица. Корви узнала её по калитке, за которой больше не было дома.',
    'В дождь стук по стеклу легко принять за условный сигнал. Она всё равно открыла окно.',
    'В день эвакуации разрешили взять по одной вещи. Корви взяла пустую клетку.'
  ];
  const intro=q('.intro');
  const train=new Audio();
  train.preload='none';train.src='assets/reel-1.mp3';
  const coaches=document.createElement('div');
  coaches.className='night-express';coaches.setAttribute('aria-hidden','true');
  coaches.innerHTML=Array.from({length:7},()=>'<i></i>').join('');
  home.append(coaches);
  function hush(){
    train.pause();home.classList.remove('calling');
    sound.setAttribute('aria-pressed','false');
    sound.querySelector('span').textContent='Гудок поезда';
  }
  train.onended=hush;
  function play(){
    if(!train.paused){hush();return}
    document.querySelectorAll('audio').forEach(a=>a.pause());
    train.currentTime=0;
    home.classList.remove('calling');void coaches.offsetWidth;
    home.classList.add('calling');sound.setAttribute('aria-pressed','true');
    sound.querySelector('span').textContent='Остановить звук';
    train.play().catch(()=>{hush();sound.querySelector('span').textContent='Звук недоступен'});
  }
  sound.onclick=play;
  document.addEventListener('play',e=>{if(e.target!==train&&!train.paused)hush()},true);
  q('#watch').addEventListener('click',hush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
  addEventListener('pagehide',hush);
  let start;
  home.addEventListener('touchstart',e=>{
    start=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null;
  },{passive:true});
  home.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))changeScene(dx<0?1:-1);
    start=null;
  },{passive:true});
  const weather=q('.weather'),canvas=q('.weather canvas'),ctx=canvas.getContext('2d');
  let w,h,flakes=[],visible=true,frame=0,last=0;
  const position=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px'};
  function fit(){
    w=weather.clientWidth;h=weather.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(1.5,window.devicePixelRatio||1);
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    // Keep the steam, headlight and interactive cue on the locomotive after object-fit cropping.
    const [px,py]=getComputedStyle(sceneArt).objectPosition.split(' ').map(x=>parseFloat(x)/100);
    const f=Math.max(w/1672,h/941);
    const x=u=>w*.5+((w-1672*f)*px+u*f-w*.5)*1.02;
    const y=v=>h*.5+((h-941*f)*py+v*f-h*.5)*1.02;
    position(q('.light-beam'),x(875),y(577));
    position(q('.vapor'),x(911),y(467));
    position(sound,Math.max(33,x(875)),Math.min(h*.725,y(577)+Math.min(83,h*.095)));
    flakes=Array.from({length:Math.min(185,Math.ceil(w*h/7600)+38)},()=>{
      const z=Math.random()**2;
      return {x:Math.random()*w,y:Math.random()*h,z,r:.65+z*2.35,a:.18+Math.random()*.56,phi:Math.random()*6.28}
    });
  }
  function snow(now){
    const dt=Math.min(.06,(now-last)/1000);
    if(dt>.027){
      ctx.clearRect(0,0,w,h);
      const gust=home.classList.contains('calling')?200:0;
      for(const p of flakes){
        p.x-=(22+gust+18*Math.sin(p.phi+now*.0012)+12*Math.sin(now*.0008))*(p.z+.4)*dt;
        p.y+=(26+61*p.z)*dt;
        if(p.x<-6)p.x+=w+12;
        if(p.y>h+6){p.y=-4;p.x=Math.random()*w}
        ctx.fillStyle=p.z>.84?'#ffebc1':'#ddf5ff';
        ctx.globalAlpha=p.a*(p.x<w*.4?.37:1);
        ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*.66,p.r*1.3,Math.PI*.18,0,Math.PI*2);ctx.fill();
      }
      last=now;
    }
    frame=requestAnimationFrame(snow);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(!visible||document.hidden||home.dataset.cover!=='0'||still()){
      ctx.clearRect(0,0,w,h);return;
    }
    last=performance.now();frame=requestAnimationFrame(snow);
  }
  new MutationObserver(()=>{
    const i=+home.dataset.cover;
    if(intro.textContent!==lines[i]){
      intro.textContent=lines[i];
      if(!still())intro.animate([{opacity:0,translate:'0 13px'},{opacity:1,translate:'0 0'}],{duration:540,easing:'ease-out'});
    }
    if(i!==0)hush();
    sync();
  }).observe(home,{attributes:true,attributeFilter:['data-cover']});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;if(!visible)hush();sync();
  }).observe(home);
  if('ResizeObserver' in window)new ResizeObserver(fit).observe(weather);
  addEventListener('resize',fit);
  addEventListener('pageshow',sync);
  media.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
  document.getElementById('motion-toggle').addEventListener('click',sync);
  intro.textContent=lines[0];fit();sync();
})();
