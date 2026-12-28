/* Corvi · московский Новый год. Работает и в офлайн-режиме. */
(() => {
  const HOME = document.querySelector('#home');
  const place = HOME ? HOME.querySelector('.subtitle') : document.querySelector('.title .contents');
  if (!place) return;
  const offset = 3 * 3600000;
  const mainArt = HOME?.querySelector('.seasonal') || HOME?.querySelector('.scene');
  const oldArt = mainArt && [mainArt.getAttribute('src'), mainArt.alt];
  const wind = document.querySelector('#motion-toggle');
  const clock = document.createElement('div');
  clock.className = 'winter-clock' + (HOME ? '' : ' winter-mini');
  clock.hidden = true;
  clock.innerHTML = '<div class="winter-label"></div><div class="winter-time" role="timer" aria-live="off"></div><div class="winter-wish" role="status"></div>';
  if (HOME?.querySelector('.clock-slot')) HOME.querySelector('.clock-slot').append(clock);
  else place.before(clock);
  const title = clock.firstElementChild, timer = title.nextElementSibling, wish = clock.lastElementChild;
  const units = ['Дни','Часы','Минуты','Секунды'];
  const numbers = units.map(label => {
    const pair = document.createElement('span');
    const digit = document.createElement('b');
    const unit = document.createElement('small');
    unit.textContent = label;
    pair.append(digit, unit);
    timer.append(pair);
    return digit;
  });

  // Все декоративные элементы находятся вне текста книги.
  function season(enabled) {
    document.documentElement.classList.toggle('winter', enabled);
    clock.hidden = !enabled;
    if (!HOME) return;
    const frame = document.querySelector('#sceneName');
    const [src,alt] = enabled ? ['assets/winter-night.webp','Корви с золотой бумажной птицей и Blackwing у новогодней ели'] : oldArt;
    mainArt.src = src;
    mainArt.alt = alt;
    if (mainArt.classList.contains('selected')) frame.textContent = enabled ? '02  /  Зимняя ночь' : '02  /  Чёрное крыло';
    wind.setAttribute('aria-label', enabled ? 'Снегопад' : 'Анимация пепла');
    if (!enabled) {
      HOME.querySelectorAll('.solstice').forEach(el => el.remove());
      return;
    }
    const decor = document.createElement('div');
    decor.className = 'solstice fairy-lights';
    decor.setAttribute('aria-hidden','true');
    HOME.append(decor);
    const flakes = document.createDocumentFragment();
    for(let i=0;i<50;i++){
      const flake = document.createElement('i');
      flake.className = 'solstice';
      const depth = Math.random();
      flake.style.cssText = 'left:'+(Math.random()*106-3)+'%;width:'+(1.5+3.4*depth)+'px;animation-duration:'+(17-10*depth)+'s;animation-delay:-'+Math.random()*18+'s;opacity:'+(.34+depth*.55);
      flakes.append(flake);
    }
    HOME.querySelector('.dust').append(flakes);
  }

  let task, state = '';
  function update() {
    clearTimeout(task);
    const now = Date.now(), moscow = new Date(now + offset);
    const month = moscow.getUTCMonth();
    const phase = month===11 ? 'count' : month===0 && moscow.getUTCDate()<=14 ? 'greet' : 'off';
    const year = moscow.getUTCFullYear() + Number(phase==='count');
    const active = phase !== 'off';
    if (state !== phase + year) {
      if (active !== document.documentElement.classList.contains('winter')) season(active);
      clock.classList.toggle('celebrate',phase==='greet');
      title.textContent = 'До Нового года · '+year+' · МСК';
      title.setAttribute('title','До 00:00 1 января '+year+' года по Москве');
      wish.textContent = phase==='greet' ? 'С Новым '+year+' годом!' : '';
      state = phase + year;
    }
    if (phase==='count') {
      const remaining = Math.max(0, Math.ceil((Date.UTC(year,0,1)-offset-now)/1000));
      const values = [Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];
      values.forEach((value,i)=>{
        const str = String(value).padStart(2,'0');
        if (numbers[i].textContent!==str) numbers[i].textContent = str;
      });
    }
    if (!document.hidden) task = setTimeout(update,phase==='count' ? 1000-now%1000 : 60000-now%60000);
  }
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
  update();
})();
