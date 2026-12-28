(() => {
  const section = document.getElementById('blackwing');
  if (!section) return;
  const find = s => section.querySelector(s);
  const papers = find('.desk-paper');
  const pages = Array.from(papers.children);
  const pins = Array.from(section.querySelectorAll('.desk-pin'));
  const last = find('.desk-last');
  const tabs = find('.desk-tabs');
  const controls = find('.desk-controls');
  const key = 'corvi-desk-v1';
  const seen = new Set();
  let active = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Number.isInteger(saved?.active) && pages[saved.active]) active = saved.active;
    if (Array.isArray(saved?.seen)) for (const i of saved.seen) {
      if (Number.isInteger(i) && pages[i]) seen.add(i);
    }
  } catch {}
  const marks = pins.map((pin, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', pin.getAttribute('aria-label'));
    b.setAttribute('aria-controls', papers.id);
    tabs.append(b);
    for (const btn of [b, pin]) {
      btn.addEventListener('click', () => show(i));
      btn.addEventListener('keydown', e => {
        if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        show(i + (e.key === 'ArrowLeft' ? -1 : 1));
        (btn === b ? marks : pins)[active].focus({preventScroll:true});
      });
    }
    return b;
  });
  function show(index) {
    active = (index + pages.length) % pages.length;
    seen.add(active);
    pages.forEach((page,i) => {
      page.setAttribute('aria-hidden',String(active !== i));
      for (const btn of [marks[i],pins[i]]) btn.setAttribute('aria-pressed',String(i === active));
      pins[i].toggleAttribute('data-read',seen.has(i));
    });
    last.hidden = seen.size < pages.length;
    find('.desk-found').textContent = last.hidden ? 'Прочитано ' + seen.size + ' / ' + pages.length : 'Новое письмо ↓';
    try { localStorage.setItem(key,JSON.stringify({active,seen:[...seen]})) } catch {}
  }
  controls.firstElementChild.onclick = () => show(active-1);
  controls.lastElementChild.onclick = () => show(active+1);
  section.classList.add('desk-ready');
  show(active);
  for (const s of ['.desk-spots','.desk-caption','.desk-controls']) find(s).hidden=false;
  let start;
  papers.addEventListener('touchstart', e => {start = e.touches.length===1 ? e.touches[0] : null}, {passive:true});
  papers.addEventListener('touchend', e => {
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.6)) show(active+(dx<0?1:-1));
    start=null;
  }, {passive:true});
  const motes = find('.desk-motes');
  for(let i=0;i<32;i++){
    const dot = document.createElement('i');
    const size = 1+Math.random()*2;
    dot.style.cssText = 'left:'+(33+Math.random()*51)+'%;top:'+(Math.random()*83)+'%;width:'+size+'px;height:'+size+'px;--d:-'+Math.random()*16+'s;--t:'+(7+Math.random()*8)+'s';
    motes.append(dot);
  }
  const header = document.querySelector('.topbar');
  const line = document.createElement('span');
  line.className='page-thread';
  line.setAttribute('aria-hidden','true');
  header.append(line);
  function progress(){
    const total = document.documentElement.scrollHeight-innerHeight;
    line.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,total)))+')';
  }
  addEventListener('scroll',progress,{passive:true});
  addEventListener('resize',progress);
  progress();

  // Local ambient noise only. The audio context exists only while playing.
  const button = find('.window-rain');
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  button.hidden=false;
  let context;
  function stop(){
    const audio = context;
    context = null;
    button.setAttribute('aria-pressed','false');
    if (audio) audio.close().catch(()=>{});
  }
  button.addEventListener('click', async () => {
    if(context) return stop();
    try {
      const audio = context = new Context();
      button.setAttribute('aria-pressed','true');
      await audio.resume();
      if(context !== audio) return;
      const duration=9, rate=audio.sampleRate;
      const buffer = audio.createBuffer(2,rate*duration,rate);
      for(let c=0;c<2;c++){
        const samples=buffer.getChannelData(c);
        let low=0;
        for(let i=0;i<samples.length;i++){
          low+=.11*(Math.random()*2-1-low);
          samples[i]=low*.42;
        }
        for(let k=0;k<1100;k++){
          const start=Math.floor(Math.random()*(samples.length-rate*.07));
          const amp=.035+Math.random()**4*.22;
          const decay=rate*(.002+Math.random()*.009);
          let drop=0;
          for(let i=0;i<decay*6;i++){
            drop+=.42*(Math.random()*2-1-drop);
            samples[start+i]+=drop*amp*Math.exp(-i/decay);
          }
        }
      }
      const source=audio.createBufferSource(), gain=audio.createGain();
      source.buffer=buffer;
      source.loop=true;
      gain.gain.value=0;
      gain.gain.linearRampToValueAtTime(.42,audio.currentTime+.8);
      source.connect(gain).connect(audio.destination);
      source.start();
    } catch {stop();button.hidden=true}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  addEventListener('pagehide',stop);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      section.classList.toggle('desk-away',!entry.isIntersecting);
      if(!entry.isIntersecting)stop();
    }).observe(section);
  }
})();
