(()=>{const q=s=>document.querySelector(s),status=t=>q('#reading-status').textContent=t;const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){status('Хранилище недоступно')}};const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};function update(){const n=(window.currentChapter||0)+1;q('.reading-progress i').style.width=n/16*100+'%';q('.reading-progress').setAttribute('aria-valuenow',n)}window.addEventListener('corvi-chapter',update);update();function go(i){openChapter(i);q('#chapter-reader').scrollIntoView({block:'start',behavior:'auto'})}q('#resume-reading').onclick=()=>go(Number(get('corvi-bookmark')??get('corvi-progress')??0));q('#bookmark-reading').onclick=()=>{save('corvi-bookmark',window.currentChapter||0);status('Закладка: глава '+((window.currentChapter||0)+1))};q('#share-chapter').onclick=async()=>{const u=new URL(location.href);u.hash='chapter-'+((window.currentChapter||0)+1);try{await navigator.clipboard.writeText(u.href);status('Ссылка скопирована')}catch(e){prompt('Скопируйте ссылку:',u.href)}};q('#reading-mode').onclick=()=>{const on=document.body.classList.toggle('reading-only');q('#reading-mode').textContent=on?'Выйти из режима чтения':'Режим чтения';q('#archive').scrollIntoView()};function hash(){const m=location.hash.match(/^#chapter-(\d+)$/);if(m){const n=Number(m[1]);if(n>=1&&n<=16){q("#early").open=true;go(n-1)}else if(n>16&&n<=80)location.replace("ruins-01.html#chapter-"+n)}}window.addEventListener('hashchange',hash);if(location.hash.startsWith('#chapter-'))requestAnimationFrame(hash);if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});})();
;(()=>{
const hero=document.querySelector('#readHero'),resume=document.querySelector('#continue'),links=[...document.querySelectorAll('.links a')];
function sync(){
 let n;try{n=Number(localStorage.getItem('corvi-novel'))}catch{}
 if(!Number.isInteger(n)||n<1||n>links.length)return;
 const link=links[n-1];
 for(const item of links)item.removeAttribute('aria-current');
 link.setAttribute('aria-current','page');
 if(location.hash==='#chapters'||!location.hash)link.closest('details').open=true;
 for(const button of [hero,resume]){button.href=link.href;button.textContent='Продолжить · глава '+n;button.hidden=false}
}
sync();window.addEventListener('pageshow',sync);window.addEventListener('storage',sync);
document.querySelector('#early').addEventListener('toggle',e=>{if(!e.target.open){document.body.classList.remove('reading-only');document.querySelector('#reading-mode').textContent='Режим чтения'}});
})();