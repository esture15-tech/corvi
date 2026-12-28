(() => {
  const room = document.getElementById('phonotheque');
  const get = s => room.querySelector(s);
  const all = s => Array.from(room.querySelectorAll(s));
  const tapes = all('[data-tape]'), spots = all('[data-thing]');
  const play = get('.ph-play'), audio = get('audio'), wave=get('.ph-wave');
  const next = get('.ph-next'), reply = get('.ph-answer'), tip = get('.ph-tip');
  const message = get('.ph-msg'), scene = get('.ph-set'), photo=get('.ph-sun');
  const bonus=get('.ph-gift'), label=get('.ph-meta span'), status=get('.ph-stamp span');
  const key='corvi-sound-room-1', signals=[{"duration":7.6,"peaks":[4,5,26,39,52,69,71,73,68,71,70,53,43,42,47,56,47,47,61,50,51,62,47,60,63,60,68,68,68,81,80,79,100,84,73,89,82,82,81,80,74,81,74,63,64,74,66,61,66,66,64,72,57,58,78,68,59,58,50,42,53,42,39,46,35,32,39,32,35,27,20,9]},{"duration":3.2,"peaks":[4,8,9,10,10,27,57,15,19,7,22,20,25,96,30,14,10,7,9,8,100,45,44,11,13,74,47,37,11,11,44,28,12,12,29,11,7,7,7,8,52,31,13,7,6,44,24,44,15,23,8,28,24,9,9,40,30,12,10,7,18,10,9,7,8,9,9,8,7,6,4,4]},{"duration":7.8,"peaks":[19,20,26,28,19,25,40,36,36,44,54,77,71,73,100,54,84,65,76,66,85,55,74,76,46,68,61,55,48,89,64,46,53,74,64,64,49,70,61,48,56,55,44,55,52,50,44,40,53,47,48,41,62,50,66,49,45,42,47,46,49,46,44,36,35,34,35,30,28,32,30,13]},{"duration":2.9,"peaks":[5,8,19,19,12,11,10,10,10,11,10,9,10,9,47,39,90,58,25,18,14,10,11,10,10,12,21,29,40,67,64,16,88,38,17,11,11,11,10,10,21,21,100,25,69,18,11,10,11,11,10,11,9,10,10,10,11,11,11,10,10,10,10,10,10,10,10,8,7,6,4,4]}];
  const stories=[
    {file:2,title:'Две ложки', clue:'Тонкий звон. Кто-то мешает сахар и задевает фарфор.',
     text:'«Я пила чай без сахара. Элиан всё равно ставил мне ложку. Если я звякала ею два раза, он снимал наушники и придвигал стул поближе».'},
    {file:3,title:'Кривое крыло', clue:'Шуршит лист. Ногтем проводят по сгибу. Что из него получилось?',
     text:'«Он испортил семь листов, прежде чем у птицы получился клюв. А на восьмом я узнала свой почерк. Это был мой список покупок. Мы так и не купили соль».'},
    {file:1,title:'Последний вагон', clue:'Гудок вдали. Колёса стучат по стыкам всё тише.',
     text:'«От первого вагона до последнего можно было успеть сказать что угодно. Однажды я сказала, что люблю его. А поезд оказался на два вагона короче».'},
    {file:4,title:'На обороте плёнки', clue:'За дверью слышен знакомый стук.',
     text:'«В ту ночь я опять засиделась у него до рассвета. Вышла на лестницу. Дошла до поворота и вдруг услышала, как Элиан стучит в дверь. Изнутри».'}
  ];
  const end=[
    '«Он стоял на пороге с двумя чашками. Сказал, что чай всё равно уже заварен. Утром я нашла в его каталоге новую запись. „Как Корви осталась на завтрак“».',
    '«Я постучала дважды. За дверью звякнула ложка. Тоже два раза. Мы оба рассмеялись. На плёнке слышно, как я первой не выдержала и открыла дверь».'
  ];
  let state={found:[],ending:-1,track:0};
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved?.found))state.found=[0,1,2].filter(i=>saved.found.includes(i));
    if(state.found.length===3&&[0,1].includes(saved?.ending))state.ending=saved.ending;
    if(Number.isInteger(saved?.track)&&saved.track>=0&&saved.track<=(state.found.length===3?3:2))state.track=saved.track;
  }catch{}
  let active=state.track, revealed=false, hint=false;
  const found=i=>state.found.includes(i);
  const missing=()=>[0,1,2].find(i=>!found(i))??3;
  const pad=i=>'0'+(i+1);
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  }
  function progress(){
    const n=state.found.length;
    get('.ph-score strong').textContent=n+' / 3';
    all('.ph-score i').forEach((el,i)=>el.classList.toggle('earned',i<n));
    const link=document.querySelector('.ph-in small');
    link.lastChild.nodeValue=state.ending>=0?'Воспоминание':n===3?'Секретная запись':n?'Найдено '+n+' из 3':'Угадай звук';
    tapes[3].disabled=n<3;
    tapes.forEach((b,i)=>{
      const solved=i===3?state.ending>=0:found(i);
      b.classList.toggle('ph-done',solved);
      b.setAttribute('aria-pressed',String(i===active));
      b.setAttribute('aria-label',(i===3?'Секретная запись':'Запись '+pad(i))+(solved?' · '+stories[i].title:''));
    });
    for(const b of spots){
      const i=+b.dataset.thing;
      b.classList.toggle('ph-done',found(i));
      b.classList.toggle('ph-chosen',i===active&&found(active));
    }
  }
  const clock=t=>'0:'+String(Math.max(0,Math.floor(t))).padStart(2,'0');
  function updateTime(){
    const full=audio.duration||signals[stories[active].file-1].duration;
    const pos=audio.ended?full:audio.currentTime;
    Array.from(wave.children).forEach((bar,i)=>bar.classList.toggle('lit',i<pos/full*72));
    get('time').textContent=clock(pos)+' / '+clock(full);
  }
  function playing(on){
    room.classList.toggle('ph-playing',on);
    play.setAttribute('aria-label',on?'Пауза':'Слушать запись');
    if(!revealed)status.textContent=on?'Идёт запись '+pad(active):'Ночная смена';
  }
  function stop(){
    audio.pause();playing(false);
  }
  function failed(){
    playing(false);
    message.textContent='Звук недоступен. '+stories[active].clue;
  }
  audio.onplaying=()=>playing(true);
  audio.onpause=()=>playing(false);
  audio.ontimeupdate=updateTime;
  audio.onended=()=>{playing(false);updateTime()};
  audio.onerror=failed;
  function listen(){
    if(!audio.paused){stop();return}
    if(audio.ended)audio.currentTime=0;
    audio.play().catch(err=>{if(err.name!=='AbortError')failed()});
  }
  play.onclick=listen;
  function display(){
    const record=stories[active], secret=active===3;
    const done=secret||found(active);
    room.classList.toggle('ph-final',revealed);
    scene.hidden=revealed;
    photo.hidden=!revealed;
    status.textContent=revealed?'Утро на двоих':'Ночная смена';
    label.textContent=secret?'Сторона Б':'Запись '+pad(active);
    get('.ph-copy h3').textContent=revealed?'Ещё пять минут':done?record.title:'Что звучит?';
    get('.ph-copy p').textContent=revealed?end[state.ending]:done?record.text:
      hint?record.clue:'Включи запись и нажми на рисунке на то, что слышишь. Найди три звука, чтобы открыть оборотную сторону плёнки.';
    message.textContent='';
    tip.hidden=done;tip.textContent=hint?'Как играть':'Подсказка без звука';
    next.hidden=!done;
    next.textContent=revealed?'Другой ответ':secret?'Открыть дверь':missing()===3?'Перевернуть плёнку →':'Следующая запись →';
    reply.hidden=!secret||revealed;
    bonus.hidden=!revealed;
    progress();
  }
  function select(index,restore=false){
    if(index===3&&state.found.length<3)return;
    stop();hint=false;active=state.track=index;
    revealed=restore&&index===3&&state.ending>=0;
    const file=stories[index].file;
    audio.src='assets/reel-'+file+'.mp3';
    wave.replaceChildren(...signals[file-1].peaks.map(v=>{
      const bar=document.createElement('i');bar.style.height=v+'%';return bar;
    }));
    updateTime();display();save();
  }
  tapes.forEach((b,i)=>b.onclick=()=>select(i));
  for(const pin of spots){
    pin.onclick=()=>{
      const i=+pin.dataset.thing;
      if(found(active)||active===3){
        if(found(i)){select(i);listen()}
        else message.textContent='Сначала выбери следующую запись.';
        return;
      }
      if(i===active){
        state.found.push(i);
        display();save();
        if(!audio.paused)playing(true);
        if(missing()===3)message.textContent='Все три звука найдены. Открыта запись 04.';
      }else{
        message.textContent='Попробуй ещё раз. '+stories[active].clue;
      }
    };
  }
  function finish(ending){
    stop();state.ending=ending;revealed=true;
    display();save();
  }
  next.onclick=()=>{
    if(revealed)select(3);
    else if(active===3)finish(0);
    else select(missing());
  };
  reply.onclick=()=>{finish(1);next.focus({preventScroll:true})};
  tip.onclick=()=>{hint=!hint;display();if(!audio.paused)playing(true)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  addEventListener('pagehide',stop);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    room.classList.toggle('ph-away',!entry.isIntersecting);
    if(!entry.isIntersecting)stop();
  }).observe(room);
  select(active,true);
})();
