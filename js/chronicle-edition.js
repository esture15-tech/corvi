(()=>{const map={"81":81,"82":89,"83":103,"84":108,"85":116,"86":130,"87":135,"88":143,"89":151,"90":158,"91":170,"92":176,"93":182,"94":187,"95":199,"96":208,"97":215,"98":225,"99":235,"100":241,"101":246,"102":258,"103":262,"104":273},m=n=>map[n]||n;
try{if(localStorage.getItem('corvi-edition')!=='273'){
 const saved=localStorage.getItem('corvi-novel');if(saved!==null)localStorage.setItem('corvi-novel',m(Number(saved)));
 const marks=Object.keys(map).map(n=>[Number(n),localStorage.getItem('corvi-ruins-'+n)]);for(const [n] of marks)localStorage.removeItem('corvi-ruins-'+n);for(const [n,value] of marks){if(value!==null)localStorage.setItem('corvi-ruins-'+m(n),value)}
 try{const stars=JSON.parse(localStorage.getItem('cv-stars')||'[]');if(Array.isArray(stars))localStorage.setItem('cv-stars',JSON.stringify([...new Set(stars.map(m))]))}catch{}
 localStorage.setItem('corvi-edition','273');
}}catch{}
if(location.pathname.endsWith('/book.html')||location.protocol==='file:'&&location.pathname.endsWith('book.html')){const u=new URL(location.href);if(u.searchParams.get('edition')!=='2'){const match=u.hash.match(/^#chapter-(\d+)$/);if(match&&map[match[1]])u.hash='chapter-'+map[match[1]];u.searchParams.set('edition','2');try{history.replaceState(null,'',u.href)}catch{}}}
})();