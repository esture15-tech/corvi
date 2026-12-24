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
function route(){
  const m=location.hash.match(/^#chapter-(\d+)$/);
  if(m&&+m[1]>=1&&+m[1]<=links.length)location.replace(links[+m[1]-1].href);
  else if(['#archive','#early','#chapter-reader','#chapter-index'].includes(location.hash))location.replace('#chapters');
}
window.addEventListener('hashchange',route);
route();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();