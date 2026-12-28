(() => {
  const home=document.getElementById('home');
  if(!home||!window.corviFold)return;
  const stories=[
    {where:'#home',title:'Сгиб у крыла',hint:'На обложке над городом парит птица. Ищи золотой отблеск в небе.',line:'На сгибе Корви прочла своё имя. Билет был выписан на двоих, хотя у кассы она стояла одна.'},
    {where:'.ph-view',title:'Лампа в окне',hint:'В фонотеке кто-то греет крылья у настольной лампы.',line:'Проводник попросил назвать станцию. Корви описала окно, в котором Элиан забывал на ночь выключить лампу. Этого оказалось достаточно.'},
    {where:'.atlas-paper',title:'За краем карты',hint:'На карте памяти между горными вершинами прячется ещё одна птица.',line:'Карандашная линия уходила за край карты. Корви провела по ней пальцем и почувствовала, как под ногами тронулся вагон.'}
  ];
  const key='corvi-birds-v1';
  const collected=new Set();
  try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))a.forEach(i=>{if(Number.isInteger(i)&&stories[i])collected.add(i)})}catch{}
  const dialog=document.createElement('dialog');
  dialog.id='folded-pass';dialog.setAttribute('aria-labelledby','pass-title');
  dialog.innerHTML=`
    <div class="fold-shell"><button class="pass-close" aria-label="Закрыть билет">×</button>
    <div class="pass-paper">
     <div class="ticket-head">Северная железная дорога <b>00:07</b></div>
     <div class="ticket-body"><div class="ticket-stamps" aria-label="Найденные птицы"></div>
      <h2 id="pass-title"></h2><p class="pass-line"></p>
     </div>
     <div class="pass-tear"></div>
     <div class="pass-footer"><span></span><p></p><button class="pass-go"></button></div>
    </div>
    <div class="pass-stage" hidden>
      <div class="pass-window"><canvas aria-hidden="true"></canvas><div class="pass-glass"></div>
        <div class="pass-sign">Рейс 00:07 &nbsp; / &nbsp; Вагон № 7</div>
        <div class="pass-verse" aria-live="polite"></div>
      </div>
      <div class="pass-board"><button class="pass-run" aria-label="Остановить поезд">Ⅱ</button>
       <label><span>Ночь</span><input type="range" min="0" max="100" value="12" aria-label="От ночи до рассвета"><span>Рассвет</span></label>
       <button class="pass-back">К билету</button></div>
    </div></div>`;
  document.body.append(dialog);
  const el=s=>dialog.querySelector(s), paper=el('.pass-paper'),ride=el('.pass-stage'),title=el('h2'),action=el('.pass-go'),verse=el('.pass-verse'),slider=el('input'),run=el('.pass-run');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>document.body.classList.contains('no-motion')||media.matches;
  const buttons=stories.map((s,i)=>{
    const b=document.createElement('button');b.className='fold-bird bird-'+i;b.type='button';
    b.setAttribute('aria-label','Бумажная птица · '+s.title);b.setAttribute('aria-haspopup','dialog');
    b.innerHTML=window.corviFold+'<i aria-hidden="true"></i>';
    b.onclick=()=>open(i);
    document.querySelector(s.where).append(b);
    const seal=document.createElement('button');seal.innerHTML=window.corviFold;
    seal.setAttribute('aria-label','Фрагмент '+(i+1)+' · '+s.title);
    seal.onclick=()=>show(i);
    el('.ticket-stamps').append(seal);
    return b;
  });
  const seals=Array.from(el('.ticket-stamps').children);
  function paint(){
    buttons.forEach((b,i)=>{
      b.classList.toggle('bird-found',collected.has(i));
      b.title=collected.has(i)?'Открыть билет':'Развернуть птицу';
      seals[i].disabled=!collected.has(i);
    });
  }
  let active=0,frame=0,last=0,offset=0,running=false;
  function show(i){
    active=i;
    const next=[1,2].map(n=>(i+n)%3).find(n=>!collected.has(n));
    seals.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    title.textContent=stories[i].title;
    el('.pass-line').textContent=stories[i].line;
    el('.pass-footer span').textContent='Бумажные птицы · '+collected.size+' / 3';
    el('.pass-footer p').textContent=next==null?'Билет собран. В расписании появился поезд без конечной станции.':stories[next].hint;
    action.textContent=next==null?'Сесть в поезд →':'К следующей подсказке →';
    action.onclick=()=>{
      if(next==null)return onboard();
      dialog.close();
      const b=buttons[next];
      b.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'});
      b.focus({preventScroll:true});
    };
  }
  function open(i){
    collected.add(i);
    try{localStorage.setItem(key,JSON.stringify([...collected]))}catch{}
    paint();show(i);dialog.showModal();
  }
  paint();
  el('.pass-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{stop();ride.hidden=true;paper.hidden=false;dialog.classList.remove('aboard')});
  el('.pass-back').onclick=()=>{
    stop();ride.hidden=true;paper.hidden=false;dialog.classList.remove('aboard');
    show(active);action.focus();
  };
  const canvas=el('canvas'),ctx=canvas.getContext('2d');
  // The train window is painted in depth layers. The distance each layer travels depends on its depth.
  let seed=97021;
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const stars=Array.from({length:138},()=>[random(),random()*.55,random()*1.3+.32]);
  const village=Array.from({length:30},(_,i)=>[i*61,random()*40,random()*28+26,random()]);
  const forest=Array.from({length:112},(_,i)=>[i*19+random()*15,random()*105+22]);
  const lines=[
    '«Мы сели у окна. В стекле нас было четверо».',
    '«На первой остановке я спросила, где нам выходить».',
    '«Элиан проверил карманы. Потом ещё раз, уже для вида».',
    '«Кажется, я забыл купить обратные билеты».',
    '«Я спрятала оба поглубже в карман и кивнула».'
  ];
  const blend=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
  function draw(){
    const t=+slider.value/100,rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const px=Math.min(devicePixelRatio||1,1.65),w=Math.round(rect.width*px),h=Math.round(rect.height*px);
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    const W=w/h*540,H=540;
    ctx.setTransform(h/H,0,0,h/H,0,0);
    const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const poly=(p,c)=>{ctx.beginPath();for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.closePath();ctx.fillStyle=c;ctx.fill()};
    const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
    let sky=ctx.createLinearGradient(0,0,0,350);
    sky.addColorStop(0,blend([8,12,39],[102,111,164],t));
    sky.addColorStop(.58,blend([40,53,98],[251,145,113],t));
    sky.addColorStop(1,blend([130,85,128],[255,219,140],t));box(0,0,W,H,sky);
    for(const [x,y,r] of stars)disc(x*W,y*H,r,'rgba(255,230,210,'+((1-t)*(.56+.36*Math.sin(x*19+offset*.045)))+')');
    let mx=.72*W,my=122+t*106;
    const halo=ctx.createRadialGradient(mx,my,35,mx,my,180);
    halo.addColorStop(0,'#ffb78466');halo.addColorStop(1,'#ffbb7700');
    disc(mx,my,180,halo);disc(mx,my,52,blend([252,226,194],[255,242,173],t));
    for(let i=0;i<9;i++){
      const x=(W+520)-((i*179+offset*.15)%(W+520))-250,y=134+Math.sin(i*16)*79;
      poly([x-170,y+8,x-22,y-5,x+43,y+1,x+94,y-3,x+168,y+10],i%2?'#ffd0ab35':'#371c403d');
    }
    function ridge(base,amp,speed,color,step){
      const o=offset*speed;
      const pos=x=>base+(Math.sin(x*.71)+.5*Math.sin(x*1.72)+.32*Math.cos(x*3.13))*amp;
      const p=[-step,H];
      for(let j=Math.floor(o/step)-1;j<=Math.ceil((W+o)/step)+1;j++)p.push(j*step-o,pos(j));
      p.push(W+step,H);poly(p,color);
    }
    ridge(260,50,.32,blend([65,53,95],[181,100,107],t),75);
    ridge(305,37,.62,blend([39,35,73],[116,73,97],t),54);
    const water=ctx.createLinearGradient(0,321,0,540);water.addColorStop(0,blend([69,63,105],[243,153,119],t));water.addColorStop(1,'#140f26');
    box(0,323,W,217,water);
    for(let i=0;i<28;i++)box(mx+Math.sin(i*4+offset*.03)*25-30,328+i*4,24+i*2,1.5,'#ffdcac5c');
    function repeat(span,speed,fn){
      for(let x=-(offset*speed%span)-span;x<W+120;x+=span)if(x+span>-70)fn(x);
    }
    const ink=blend([22,22,47],[86,48,70],t);
    repeat(1830,1.24,base=>{
      for(const [xx,hh,b,k] of village){
        const x=base+xx;if(x< -70||x>W||k<.32)continue;
        const y=317-hh;
        box(x,y,b,327-y,ink);poly([x-5,y,x+b*.45,y-b*.4,x+b+6,y],ink);
        if(k>.87){box(x+12,y-37,10,38,ink);poly([x+9,y-37,x+17,y-62,x+25,y-37],ink)}
        for(let l=5;l<b-6;l+=11)if(Math.sin(l+hh)>-.2){
          box(x+l,y+4,4,6,'#ffd08e');box(x+l,333+Math.sin(l)*3,3,hh*.55,'#ffbd683b');
        }
      }
    });
    ridge(399,19,2.4,'#181628',41);
    repeat(2128,3.8,base=>{
      for(const [xx,b] of forest){
        const x=base+xx;if(x< -50||x>W+50)continue;
        const y=458-b;
        poly([x,y,x+b*.13,y+b*.38,x+b*.07,y+b*.36,x+b*.2,y+b*.68,x+b*.11,y+b*.65,x+b*.28,467,x-b*.26,467,x-b*.1,y+b*.65,x-b*.19,y+b*.7,x-b*.07,y+b*.38,x-b*.13,y+b*.41],'#100f20');
      }
    });
    box(0,449,W,91,'#100f20');
    repeat(610,8,base=>{
      box(base,176,12,365,'#0e0c19');box(base-18,190,52,7,'#0e0c19');
      ctx.strokeStyle='#151326';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(base,184);ctx.quadraticCurveTo(base+305,266,base+610,184);ctx.stroke();
    });
    box(0,466,W,9,'#342436');box(0,475,W,4,'#674150');
    repeat(132,9.3,x=>box(x,458,13,57,'#090916'));
    const s=lines[Math.min(4,Math.floor(t*5))];if(verse.textContent!==s)verse.textContent=s;
  }
  function loop(now){
    if(!running||document.hidden||!dialog.open)return;
    if(now-last>31){
      offset+=Math.min(64,now-last)*.047;last=now;draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function toggle(value){
    cancelAnimationFrame(frame);running=value;
    run.textContent=value?'Ⅱ':'▶';
    run.setAttribute('aria-label',value?'Остановить поезд':'Запустить поезд');
    if(value){last=performance.now();frame=requestAnimationFrame(loop)}
  }
  function stop(){toggle(false)}
  function onboard(){
    paper.hidden=true;ride.hidden=false;dialog.classList.add('aboard');
    run.hidden=still();slider.value='12';offset=0;
    draw();toggle(!still());slider.focus({preventScroll:true});
  }
  slider.oninput=draw;
  run.onclick=()=>toggle(!running);
  document.addEventListener('visibilitychange',()=>{if(running)toggle(true)});
  window.addEventListener('resize',()=>{if(!ride.hidden)draw()});
  media.addEventListener?.('change',()=>{if(!ride.hidden){run.hidden=still();if(still())stop()}});
})();
