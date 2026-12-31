"use strict";
// Core site script (English only, small). Korean/Spanish/Portuguese text lives in i18n-tr.js and is fetched only when a visitor picks that language.
const JI_SRC=(document.currentScript&&document.currentScript.src)||'/i18n.js';
window.loadI18n=()=>window.__i18nP||(window.__i18nP=new Promise((ok,no)=>{const s=document.createElement('script');s.src=JI_SRC.replace(/i18n\.js/,'i18n-tr.js');s.onload=ok;s.onerror=()=>{window.__i18nP=null;no();};document.head.append(s);}));
// Flat tabs: on narrow screens tabs scroll sideways; show fade + arrow hints where more tabs exist.
window.addEventListener('load',()=>{
  const wrap=document.querySelector('.tabs-wrap'), row=document.getElementById('pagelinks'); if(!wrap||!row) return;
  const L=wrap.querySelector('.tab-arrow.left'), R=wrap.querySelector('.tab-arrow.right');
  const upd=()=>{const max=row.scrollWidth-row.clientWidth; const l=row.scrollLeft>4, r=row.scrollLeft<max-4 && max>4;
    wrap.classList.toggle('more-left',l); wrap.classList.toggle('more-right',r); L.hidden=!l; R.hidden=!r;};
  const cur=row.querySelector('[aria-current=page]');
  if(cur&&row.scrollWidth>row.clientWidth){ row.scrollLeft=Math.max(0,cur.offsetLeft-row.clientWidth/2+cur.offsetWidth/2); }
  L.addEventListener('click',()=>row.scrollBy({left:-row.clientWidth*.7,behavior:'smooth'}));
  R.addEventListener('click',()=>row.scrollBy({left:row.clientWidth*.7,behavior:'smooth'}));
  row.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); upd(); setTimeout(upd,300);
});
// Shared polish: last-updated badge, back-to-top button.
window.addEventListener('load',()=>{
  const h=document.querySelector('.site-header');
  const votingPage=/(?:^|[/])voting[.]html$/.test(location.pathname);
  const refreshed=votingPage&&typeof REFRESHED!=='undefined'?REFRESHED:(typeof UPDATED!=='undefined'?UPDATED:(typeof REFRESHED!=='undefined'?REFRESHED:undefined));
    const archived=document.querySelector('#wrapped[data-archive="2026"]');
  if(h&&archived&&!document.querySelector('.upd-badge')){
    const footer=archived.querySelector('.wr-src');
    const m=footer&&footer.textContent.match(/through (.+?)\. Source:/);
    if(m){const b=document.createElement('div');b.className='upd-badge';b.textContent=(UPDATED>='2027-01-01'?'Final results through ':'Data through ')+m[1];h.append(b);}
  }
  if(h&&!archived&&!document.getElementById('official-grid')&&typeof refreshed!=='undefined'&&!document.querySelector('.upd-badge')){const b=document.createElement('div');b.className='upd-badge';
    b.textContent='Data updated '+new Date(refreshed+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});const nx=document.createElement('span');nx.className='upd-next';nx.textContent='Next update about 5-6 AM KST';b.append(nx);h.append(b);}
  const t=document.createElement('button');t.type='button';t.className='to-top';t.setAttribute('aria-label','Back to top');t.textContent='↑';
  t.addEventListener('click',()=>window.scrollTo({top:0}));document.body.append(t);
  const f=()=>t.classList.toggle('show',window.scrollY>600);window.addEventListener('scroll',f,{passive:true});f();
});

window.addEventListener('load',()=>{
  let lang='en'; try{lang=localStorage.getItem('jimerica-lang')||'en';}catch{}
  const go=l=>{ if((l==='ko'||l==='es'||l==='pt')&&window.__i18nReady) window.applyLang(l); else if(l==='ko'||l==='es'||l==='pt') window.loadI18n().then(()=>{ if(window.__i18nReady) window.applyLang(l); else {window.__i18nReady=1; window.__i18nInit(l);} }).catch(()=>{}); else { document.documentElement.lang='en'; if(window.__i18nReady) window.applyLang('en'); const sel=document.getElementById('lang-select'); if(sel) sel.value='en'; } };
  const sel=document.getElementById('lang-select'); if(sel){ sel.value=['ko','es','pt'].includes(lang)?lang:'en'; sel.addEventListener('change',()=>{const l=['ko','es','pt'].includes(sel.value)?sel.value:'en';try{localStorage.setItem('jimerica-lang',l);}catch{}go(l);}); }
  document.querySelectorAll('.navgrp').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.navgrp').forEach(o=>o!==d&&(o.open=false));}));
  document.addEventListener('click',e=>{if(!e.target.closest('.navgrp')&&window.innerWidth>600)document.querySelectorAll('.navgrp').forEach(o=>o.open=false);});
  go(lang);
});
