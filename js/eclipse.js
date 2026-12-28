(() => {
  const one = (sel,parent=document) => parent.querySelector(sel);
  const all = (sel,parent=document) => [...parent.querySelectorAll(sel)];
  function btn(label,handle) {
    const b=document.createElement('button');
    b.type='button'; b.textContent=label; b.onclick=handle;
    return b;
  }
  function group(label,classes='cut-tabs') {
    const div=document.createElement('div');
    div.className=classes;
    div.setAttribute('role','group');
    div.setAttribute('aria-label',label);
    return div;
  }
  function pick(buttons,i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  }
  const cover=one('#home');
  scenes.forEach((img,i)=>{
    const b=btn('',()=>changeScene(i-scene));
    function setPreview(){
      b.style.backgroundImage='url("'+img.getAttribute('src')+'")';
      b.setAttribute('aria-label',img.alt);
    }
    setPreview();
    img.addEventListener('load',setPreview);
    one('.previews').append(b);
  });
  changeScene(0);
  const reduce=()=>document.body.classList.contains('no-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  cover.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduce())return;
    const rect=cover.getBoundingClientRect();
    cover.style.setProperty('--tilt',((e.clientX-rect.left)/rect.width-.5)*16+'px');
    cover.style.setProperty('--lift',((e.clientY-rect.top)/rect.height-.5)*10+'px');
  });
  cover.addEventListener('pointerleave',()=>{cover.style.removeProperty('--tilt');cover.style.removeProperty('--lift')});

  const film=one('#prologue'),pause=one('.pause-film'), caption=one('.story-end p',film);
  const shots=[
    ['city','Накануне шестого дня рождения Корви по радио велели покинуть нижние улицы.'],
    ['cage','На каждого разрешили взять по одной вещи. Корви взяла клетку.'],
    ['cage','— Там же никого нет, — сказал отец.\n— А если он прилетит?'],
    ['door','— Тогда давай оставим ему дверь открытой.\nУ него тоже должно быть место, куда вернуться.']
  ];
  let frame=0,timer,playing=false;
  const stills=shots.map(([src],i)=>{
    const pic=document.createElement('img');pic.alt='';pic.dataset.src='assets/'+src+'.webp';one('.stills',film).append(pic);
    const line=btn('',()=>cut(i));line.setAttribute('aria-label','Кадр '+(i+1));one('.reel-lines',film).append(line);
    return pic;
  });
  const lines=all('.reel-lines button',film);
  function schedule(){
    clearTimeout(timer);
    pause.setAttribute('aria-label',playing?'Пауза':'Воспроизвести');
    pause.textContent=playing?'Ⅱ':'▶';
    if(playing)timer=setTimeout(()=>cut(frame+1),6200);
  }
  function cut(n){
    frame=(n+shots.length)%shots.length;
    stills.forEach((pic,i)=>pic.classList.toggle('on',i===frame));
    caption.textContent=shots[frame][1];
    pick(lines,frame);
    one('.story-end a',film).hidden=frame!==shots.length-1;
    if(frame===shots.length-1)playing=false;
    schedule();
  }
  one('#watch').onclick=()=>{
    for(const pic of stills) if(!pic.src)pic.src=pic.dataset.src;
    film.showModal(); playing=!reduce();cut(0);
  };
  one('.exit-film').onclick=()=>film.close();
  film.onclose=()=>{clearTimeout(timer);playing=false};
  pause.onclick=()=>{playing=!playing;if(playing&&frame===shots.length-1)cut(0);else schedule()};
  one('.reel').firstElementChild.onclick=()=>cut(frame-1);
  one('.reel').lastElementChild.onclick=()=>cut(frame+1);
  film.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();cut(frame+(e.key==='ArrowRight'?1:-1))}
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&film.open){playing=false;schedule()}});

  const shelf=one('#book-shelf'),volumes=all('.volume'),shelfTabs=group('Выбрать акт','act-tabs');
  const search=document.createElement('input'),status=document.createElement('div');
  search.type='search';search.placeholder='Название или номер главы';search.setAttribute('aria-label','Поиск главы');
  status.className='matches';status.setAttribute('role','status');
  shelf.append(shelfTabs,search,status);
  const tabButtons=[];
  let current=volumes.findIndex(v=>one('[aria-current]',v));
  if(current<0)current=0;
  function showBook(i) {
    current=i;search.value='';status.textContent='';
    pick(tabButtons,i<0?volumes.length:i);
    volumes.forEach((vol,j)=>{
      vol.hidden=i!==-1&&i!==j;
      vol.open=i===j;
      all('.links a',vol).forEach(a=>a.hidden=false);
    });
  }
  volumes.forEach((vol,i)=>{
    const button=btn(one('small',vol).textContent.split(' ').pop(),()=>showBook(i));
    button.style.setProperty('--tone',vol.style.getPropertyValue('--tone'));
    button.title=one('strong',vol).textContent;
    button.setAttribute('aria-label','Акт '+(i+1)+' · '+button.title);
    tabButtons.push(button);
  });
  tabButtons.push(btn('Все акты',()=>showBook(-1)));
  shelfTabs.append(...tabButtons);
  showBook(current);
  const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ').trim();
  search.oninput=()=>{
    const q=normalize(search.value);
    if(!q){showBook(current);return}
    pick(tabButtons,-1);
    let total=0;
    for(const vol of volumes){
      let count=0;
      for(const a of all('.links a',vol)){
        const ok=/^\d+$/.test(q)?Number(q)===Number(one('em',a).textContent):normalize(a.textContent).includes(q);
        a.hidden=!ok;
        if(ok)count++;
      }
      vol.hidden=!count;vol.open=count>0;total+=count;
    }
    status.textContent=total?'Найдено глав · '+total:'Совпадений нет. Попробуй другое название.';
  };
  search.onkeydown=e=>{if(e.key==='Enter')one('.volume:not([hidden]) .links a:not([hidden])')?.click()};
  window.addEventListener('pageshow',()=>{if(!search.value&&current!==-1) volumes.forEach((vol,i)=>{if(i!==current)vol.open=false})});

  one('.back-to-acts').addEventListener('click',()=>showBook(-1));
  const people=all('#people .person-card');
  const peopleTabs=group('Открыть досье');
  one('.people-grid').before(peopleTabs);
  function cast(i){
    people.forEach((p,j)=>p.hidden=j!==i);
    pick([...peopleTabs.children],i);
  }
  people.forEach((p,i)=>peopleTabs.append(btn(one('h3',p).textContent,()=>cast(i))));
  cast(0);
  const album=one('#gallery'),prints=one('#blackwing-series');
  const groups=[[prints],[one('.corvi-scenes',album)],[one('#art-gallery')]];
  for(const g of groups.slice(1))g.push(g[0].previousElementSibling);
  const filters=group('Раздел галереи');
  prints.before(filters);
  function collection(i){
    groups.forEach((nodes,j)=>nodes.forEach(n=>n.hidden=i!==0&&j!==i-1));
    pick([...filters.children],i);
  }
  ['Все работы','Blackwing','Из книги','Воспоминания'].forEach((label,i)=>filters.append(btn(label,()=>collection(i))));
  collection(0);
  addEventListener('hashchange',()=>{if(location.hash==='#blackwing-series')collection(0)});
  all('a[href="#blackwing-series"]').forEach(a=>a.addEventListener('click',()=>collection(0)));

  const cards=all('.field-card'),points=[[18,69],[40,42],[69,64],[86,27]];
  const stops=group('Остановки на карте'),pins=one('.route-pins');
  one('.atlas').before(stops);
  function travel(index){
    pick([...stops.children],index);pick([...pins.children],index);
    cards.forEach((card,i)=>card.hidden=index!==i);
  }
  cards.forEach((card,i)=>{
    const name=one('h3',card).textContent;
    const pin=btn('0'+(i+1),()=>travel(i));
    pin.style.left=points[i][0]+'%';pin.style.top=points[i][1]+'%';
    pin.setAttribute('aria-label',name);pin.title=name;
    pins.append(pin);stops.append(btn(name,()=>travel(i)));
  });
  travel(0);
  one('.field-grid').setAttribute('aria-live','polite');
  const observer='IntersectionObserver' in window && new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) if(isIntersecting){
      target.classList.add('ink-arrived');observer.unobserve(target);
    }
  },{threshold:0.06});
  if(observer)all('main>.section').forEach(section=>observer.observe(section));
})();
