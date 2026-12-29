const $=s=>document.querySelector(s);const nav=$('#nav');const menu=$('.menu-toggle');function menuState(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'×':'☰'}menu.onclick=()=>menuState(!nav.classList.contains('open'));nav.onclick=()=>menuState(false);document.addEventListener('keydown',e=>{if(e.key==='Escape')menuState(false)});
const timeline=[[0,"Две даты","Тарен и Управление записывают рождение Корви в разные дни.",1],[6,"Школьный подвал","Семья уходит с Мельничной. В школьном журнале Корви замечает странный след.",1],[6,"Последний урок","После обстрела Корви ищет контрольную работу Лиса.",3],[6,"Пропавшая колонна","Тарен уходит с восьмой бригадой. К воротам никого не пускают.",4],[7,"Десять воскресений","После смерти Леи у Корви остаются вырезанные из календаря дни, которые они хотели провести вместе.",5],[8,"Переправа","Мира обещает догнать автобус с детьми к ужину. Через шесть дней на вокзале вывешивают список погибших.",7],[9,"Чёрное крыло","В затопленном узле связи Сера Венн передаёт Корви чехол с винтовкой и семейную книгу.",11],[13,"Воскресная встреча","На четвёртой ступени разрушенного дома Корви находит Рема. Он всё ещё ждёт Тарена.",14],[15,"Первый разговор","Элиан узнаёт на рисунке руки отца. Вместе с Корви он слушает старую запись вокзала.",17],[18,"Планы на двоих","У Корви и Элиана появляется чертёж звуковой библиотеки и два читательских билета.",23],[19,"Северная дуга","Элиан находит документы о закрытии «Тихого коридора». Вечером дома Корви встречает пустая комната.",25],[19,"Семь секунд","На часах над дверью приёмного покоя 06:12:09. Последняя запись врача сделана в 06:12:02.",31],[19,"Письмо","Корви и Нора узнают, где искать Нулевую палату.",44],[20,"Слушания","В день рождения Корви Лига добивается открытых слушаний. Орс даёт показания.",49],[20,"Белый Бор","В архиве стёртого с карт города Корви встречает врача Элиана.",56],[20,"Вторая жизнь","Записка пекаря приводит Корви к дверце в школьной раздевалке.",65]];
const tl=$('#timeline-list'),td=$('#timeline-detail');timeline.forEach((v,i)=>{const b=document.createElement('button');b.className='timeline-node'+(!i?' active':'');b.innerHTML=`<small>${v[0]===0?"РОЖДЕНИЕ":v[0]+" "+(v[0]===1?"год":v[0]<5?"года":"лет")}</small><b>${v[1]}</b>`;b.addEventListener('click',()=>{document.querySelectorAll('.timeline-node').forEach(x=>x.classList.remove('active'));b.classList.add('active');td.innerHTML=`<span>ХРОНОЛОГИЯ · ${String(i+1).padStart(2,'0')}</span><h3>${v[1]}</h3><p>${v[2]}</p><a class="bookref" href="book.html#chapter-${v[3]}">К главе ${v[3]} →</a>`});tl.appendChild(b)});
const notes=[['ЗАПИСЬ 01 / БЕЗ ДАТЫ','Сегодня я услышала мелодию, которую Элиан пытался восстановить. Он всегда ошибался в третьей ноте. Я поймала себя на том, что ждала его смешка.'],['ЗАПИСЬ 02 / ПОСЛЕ ДОЖДЯ','Мама говорила, что нужно искать маленькие тихие места. Я думала, она говорит о комнате. Теперь понимаю, что иногда это может быть скамейка, чашка чая или человек, который не торопит тебя отвечать.'],['ЗАПИСЬ 03 / АРХИВ','Сегодня в списке вернули три имени. Это не вернуло людей. Но теперь их нельзя будет так легко вычеркнуть.'],['ЗАПИСЬ 04 / НОЧЬ','Я злюсь на Вейра. Я злюсь на тех, кто знал и молчал. И иногда я злюсь на Элиана за то, что он не вернулся. Потом мне становится стыдно. Я знаю, что это несправедливо.'],['ЗАПИСЬ 05 / БИЛЕТ','Синий билет стал почти белым на сгибе. У меня теперь их два. На его билете всё ещё стоит дата возврата. Пятница.'],['ЗАПИСЬ 06 / УТРО','Сегодня купила бумагу для рисунков. Не для архива. Не для списка. Просто потому, что захотела. Маленькое дело. Моё.']];let ni=0;function showNote(){$('#note-meta').textContent=notes[ni][0];$('#note-text').textContent=notes[ni][1];$('#note-count').textContent=String(ni+1).padStart(2,'0')+' / '+String(notes.length).padStart(2,'0')}$('#prev-note').addEventListener('click',()=>{ni=(ni+notes.length-1)%notes.length;showNote()});$('#next-note').addEventListener('click',()=>{ni=(ni+1)%notes.length;showNote()});
const lb=$('#lightbox'),li=$('#lightbox-img');
const triggers=[...document.querySelectorAll('.gallery-item')];
const images=[...new Map(triggers.map(button=>[button.dataset.src,button])).values()];

let index=0, touchStart;
// Keep the original URL on the button for the sequence in the archive.
function showBackup(img,button){
 const backup=button?.dataset.fallback;
 if(backup && img.getAttribute('src')===button.dataset.src) img.src=backup;
}
for(const button of triggers){
 if(!button.dataset.fallback)continue;
 const thumb=button.querySelector('img');
 thumb.addEventListener('error',()=>showBackup(thumb,button));
 if(thumb.complete && !thumb.naturalWidth)showBackup(thumb,button);
}
li.addEventListener('error',()=>showBackup(li,images[index]));
function displayImage(i){
 index=(i+images.length)%images.length;
 const target=images[index];
 const thumb=target.querySelector("img");
 li.width=Number(thumb.getAttribute("width"));li.height=Number(thumb.getAttribute("height"));
 li.src=thumb.getAttribute('src')===target.dataset.fallback ? target.dataset.fallback : target.dataset.src;
 li.alt=target.querySelector('img').alt;
 $('#imageTitle').textContent=(index+1)+' / '+images.length+' · '+li.alt;
}
triggers.forEach(b=>b.onclick=()=>{displayImage(images.findIndex(x=>x.dataset.src===b.dataset.src));lb.showModal()});
$('#backImage').onclick=()=>displayImage(index-1);
$('#nextImage').onclick=()=>displayImage(index+1);
$('.lightbox-close').onclick=()=>lb.close();
lb.onclick=e=>{if(e.target===lb)lb.close()};
lb.onkeydown=e=>{
 if(e.key==='ArrowRight')displayImage(index+1);
 if(e.key==='ArrowLeft')displayImage(index-1);
};
li.ontouchstart=e=>{touchStart=e.touches.length===1?e.touches[0]:null};
li.ontouchend=e=>{
 if(!touchStart)return;
 const dx=e.changedTouches[0].clientX-touchStart.clientX, dy=e.changedTouches[0].clientY-touchStart.clientY;
 if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5))displayImage(index+(dx<0?1:-1));
 touchStart=null;
};
const topBtn=$('#top-button');window.addEventListener('scroll',()=>topBtn.classList.toggle('show',scrollY>450));topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
let scene=0;
const scenes=[...document.querySelectorAll('.scene')];
function changeScene(by){
 const names=['Ночной перрон',document.documentElement.classList.contains('winter')?'Зимняя ночь':'Чёрное крыло','Среди обломков','Тишина','Алая луна'];
 scene=(scene+by+scenes.length)%scenes.length;
 scenes.forEach((img,i)=>{img.classList.toggle('selected',scene===i);img.setAttribute('aria-hidden',scene!==i)});
 $('#sceneName').textContent='0'+(scene+1)+'  /  '+names[scene];
 $('#home').dataset.cover=scene;
 document.querySelectorAll('.previews button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===scene)));
}
$('#prevScene').onclick=()=>changeScene(-1);$('#nextScene').onclick=()=>changeScene(1);
(() => {
  const button = document.getElementById('motion-toggle');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'corvi-wind';
  const read = () => { try { return localStorage.getItem(key) } catch { return null } };
  let saved = read();
  // A shared preview URL only affects this page. Only the button saves a preference.
  let preview = new URL(location.href).searchParams.get('motion') === 'on';
  function apply(){
    const enabled = preview || saved === 'on' || (saved !== 'off' && !media.matches);
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    document.body.classList.toggle('no-motion', !enabled);
    button.setAttribute('aria-pressed',String(enabled));
    button.setAttribute('aria-label','Анимации сайта');
    button.title = (enabled ? 'Выключить' : 'Включить') + ' анимации' +
      (!enabled && saved !== 'off' ? ' · в браузере включено уменьшение движения' : '');
    const label=button.querySelector('span');
    if(label) label.textContent = enabled ? 'Эффекты вкл.' : 'Эффекты выкл.';
    window.dispatchEvent(new Event('corvi:motion'));
  }
  button.addEventListener('click',()=>{
    saved = document.body.classList.contains('no-motion') ? 'on' : 'off';
    if(preview){
      preview = false;
      const url = new URL(location.href);
      url.searchParams.delete('motion');
      try {history.replaceState(history.state,'',url.href)} catch {}
    }
    try {localStorage.setItem(key,saved)} catch {}
    apply();
  });
  media.addEventListener?.('change',apply);
  window.addEventListener('storage',e=>{
    if(e.key===key || e.key===null){ saved=read();apply() }
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted){ saved=read();apply() }
  });
  apply();
})();
for(let i=0;i<24;i++){
 const p=document.createElement('i');p.style.cssText='left:'+Math.random()*110+'%;width:'+(1+Math.random()*3)+'px;animation-duration:'+(10+Math.random()*22)+'s;animation-delay:-'+Math.random()*32+'s';$('.dust').append(p)
}


const sections=[...nav.querySelectorAll('a')].map(a=>[a,document.querySelector(a.hash)]);
let previousLink;
function showActive(){
 const selected=sections.filter(([,el])=>el.getBoundingClientRect().top<=112).sort((a,b)=>b[1].offsetTop-a[1].offsetTop)[0];
 if(previousLink===selected)return;
 previousLink=selected;
 for(const pair of sections){
   if(selected===pair)pair[0].setAttribute('aria-current','location');
   else pair[0].removeAttribute('aria-current');
 }
}
addEventListener('scroll',showActive,{passive:true});
showActive();
