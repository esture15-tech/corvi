(()=>{
"use strict";
const root=document.querySelector("#black-archive");
if(!root)return;
const KEY="corvi-black-archive-v1";
const ids=["birth","sera","elian","nora","corridor","seconds"];
const names={birth:"Реестр с двумя датами",sera:"Помета Серы Венн",elian:"Чертёж звуковой библиотеки",nora:"Катушка без названия",corridor:"Несовпадающие списки",seconds:"Семь секунд"};
const defaults={birth:false,sera:false,elian:false,nora:false,corridor:false,seconds:false,final:false};
function load(){try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch{return Object.assign({},defaults)}}
let state=load();
const countEl=root.querySelector("#archive-count");
const progress=root.querySelector("#archive-progress");
const track=root.querySelector("#archive-progress-track");
const status=root.querySelector("#archive-status");
const puzzle=root.querySelector("#archive-puzzle");
const finalFile=root.querySelector("#archive-final");
const toast=root.querySelector("#archive-toast");
let toastTimer=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function notify(message){
 if(!toast)return;
 toast.textContent=message;
 toast.classList.add("show");
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toast.classList.remove("show"),2600);
}
function render(){
 const count=ids.filter(id=>state[id]).length;
 countEl.textContent=state.final?"7 / 7":count+" / 6";
 progress.style.width=(count/6*100)+"%";
 track.setAttribute("aria-valuenow",String(count));
 root.querySelectorAll("[data-record]").forEach(card=>{
  const id=card.dataset.record;
  const opened=!!state[id];
  card.classList.toggle("is-open",opened);
  const lock=card.querySelector(".archive-lock");
  const body=card.querySelector(".file-body");
  if(lock)lock.textContent=opened?"ВОССТАНОВЛЕНО ✓":"ЗАПЕЧАТАНО";
  if(body)body.hidden=!opened;
 });
 puzzle.hidden=count!==ids.length||state.final;
 finalFile.hidden=!state.final;
 if(state.final)status.textContent="Архив восстановлен. Седьмой лист открыт.";
 else if(count===ids.length)status.textContent="Все шесть документов восстановлены. Последний замок ждёт ответа.";
 else status.textContent="Восстановлено "+count+" из 6 документов. Остальные записи пока недоступны.";
}
function unlock(id){
 if(!ids.includes(id)||state[id])return;
 state[id]=true;
 save();
 render();
 notify("Восстановлен файл: "+names[id]);
}
function bindCounter(selector,needed,id,windowMs){
 const el=document.querySelector(selector);
 if(!el)return;
 let count=0,timer=0;
 el.addEventListener("click",()=>{
  count++;
  clearTimeout(timer);
  timer=setTimeout(()=>{count=0},windowMs||6500);
  if(count>=needed){count=0;clearTimeout(timer);unlock(id)}
 });
}
bindCounter(".brand",5,"birth",8000);
const subtitle=document.querySelector(".hero .subtitle");
if(subtitle){subtitle.tabIndex=0;subtitle.setAttribute("aria-label","Подзаголовок истории");bindCounter(".hero .subtitle",3,"sera",6000)}
const quote=document.querySelector("#blackwing .quote-band");
if(quote){
 quote.tabIndex=0;
 quote.setAttribute("role","button");
 quote.setAttribute("aria-label","Скрытая запись Blackwing");
 bindCounter("#blackwing .quote-band",3,"elian",6000);
 quote.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();quote.click()}});
}
bindCounter("#next-note",6,"nora",12000);
const combo=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
let typed=[];
document.addEventListener("keydown",e=>{
 const target=e.target;
 if(target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 typed.push(key);
 if(typed.length>combo.length)typed.shift();
 if(typed.length===combo.length&&typed.every((v,i)=>v===combo[i])){
  typed=[];
  unlock("corridor");
 }
});
const wingOrder=["wing-northern.webp","wing-outpost.webp","wing-thunder.webp","wing-station.webp"];
let wingStep=0;
document.addEventListener("click",e=>{
 const button=e.target.closest&&e.target.closest("#blackwing-series .wing-prints .gallery-item");
 if(!button)return;
 const src=button.dataset.src||"";
 if(src.endsWith(wingOrder[wingStep]))wingStep++;
 else wingStep=src.endsWith(wingOrder[0])?1:0;
 if(wingStep===wingOrder.length){
  wingStep=0;
  unlock("seconds");
 }
},true);
const codeForm=root.querySelector("#archive-code-form");
const codeInput=root.querySelector("#archive-code");
const feedback=root.querySelector("#archive-code-feedback");
if(codeForm)codeForm.addEventListener("submit",e=>{
 e.preventDefault();
 if(ids.every(id=>state[id])&&codeInput.value.trim()==="7"){
  state.final=true;
  save();
  render();
  feedback.textContent="Совпадение подтверждено. Седьмой лист восстановлен.";
  notify("Последний документ открыт.");
 }else{
  feedback.textContent=ids.every(id=>state[id])?"Не сходится. Между отметками ровно семь секунд.":"Сначала восстанови все шесть документов.";
 }
});
window.addEventListener("storage",e=>{if(e.key===KEY){state=load();render()}});
render();
})();