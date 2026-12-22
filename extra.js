"use strict";
// Extra features: search, song detail, trends charts, milestones, share. Reads data.js (+ history.js where present). Uses slug() from app.js.
const addDays = (iso, n) => { const d = new Date(iso+'T12:00:00'); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
// Estimated date for an unreached milestone: LIVE_AS_OF date + ceil(remaining / daily pace). Not the daily-gain date (UPDATED).
const estMilestoneDate = days => addDays(typeof liveAsOfDate==='function'?liveAsOfDate():UPDATED, days);
const short = n => n>=1e9 ? (n/1e9).toFixed(2)+'B' : n>=1e6 ? (n/1e6).toFixed(n>=1e8?0:1)+'M' : n>=1e3 ? Math.round(n/1e3)+'K' : String(n);
const el = id => document.getElementById(id);
// Average daily streams over the last up-to-7 snapshot days (history.js); falls back to the latest daily gain.
// Dec 7, 2026: pace = streams gained over the last 7 CALENDAR days / 7 (history.js snapshots), so a multi-day gap between
// snapshots (e.g. Dec 3 -> Dec 6) is spread over the days it covers instead of counting as one day. Falls back to the per-day
// snapshot steps (each divided by the days it covers) when the snapshot from exactly 7 days earlier is missing.
function avg7(s){
  const dates=(typeof HIST_DATES!=='undefined'&&HIST_DATES)||[]; const v=(typeof HIST_SONGS!=='undefined'&&HIST_SONGS[s[0]])||[];
  if(dates.length&&v.length===dates.length){
    const last=dates.length-1, j=dates.indexOf(addDays(dates[last],-7));
    if(j>=0&&v[last]!=null&&v[j]!=null&&v[last]>=v[j]) return {rate:Math.round((v[last]-v[j])/7+1e-9),n:7};
  }
  const steps=histDailySteps(v,dates).filter(x=>x.perDay!=null&&x.perDay>=0); const pick=[]; let cov=0;
  for(let k=steps.length-1;k>=0&&cov<7;k--){pick.push(steps[k]);cov+=steps[k].gap;}
  if(pick.length){const g=pick.reduce((a,x)=>a+x.delta,0), c=pick.reduce((a,x)=>a+x.gap,0); return {rate:Math.round(g/c+1e-9),n:c};}
  return {rate:s[2],n:s[2]>0?1:0};
}
function interactive(svg,wrap,labels,values){ // hover/tap tooltip on line points
  const tip=document.createElement('div');tip.className='chart-tip';tip.hidden=true;wrap.append(tip);
  svg.querySelectorAll('circle.dotc').forEach((c,i)=>{const idx=values.map((v,j)=>v==null?null:j).filter(j=>j!=null)[i];
    const show=()=>{svg.querySelectorAll('.hov').forEach(x=>x.classList.remove('hov'));c.classList.add('hov');const r=svg.getBoundingClientRect(),w=wrap.getBoundingClientRect(),k=r.width/640;
      tip.textContent=labels[idx]+': '+format(values[idx]);tip.style.left=(r.left-w.left+(+c.getAttribute('cx'))*k)+'px';tip.style.top=(r.top-w.top+(+c.getAttribute('cy'))*k)+'px';tip.hidden=false;};
    c.setAttribute('r',6);c.setAttribute('tabindex','0');c.addEventListener('mouseenter',show);c.addEventListener('focus',show);c.addEventListener('click',show);});
  svg.addEventListener('mouseleave',()=>tip.hidden=true);
}
function nextMilestone(n){ const step = n<1e8?1e7 : n<1e9?5e7 : 1e8; return Math.floor(n/step)*step+step; }
// Simple accessible SVG chart. series: [{label, values}] ; kind 'line' or 'bar'
function svgChart(labels, values, {kind='bar', title='', fmt=format}={}) {
  const W=640,H=220,P={l:56,r:12,t:12,b:28}; const vs=values.filter(v=>v!=null);
  const ns='http://www.w3.org/2000/svg'; const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.setAttribute('role','img'); svg.setAttribute('class','chart');
  const t=document.createElementNS(ns,'title'); t.textContent=title+': '+labels.map((l,i)=>`${l} ${values[i]==null?'n/a':fmt(values[i])}`).join(', '); svg.append(t);
  if(!vs.length) return svg;
  let lo=kind==='bar'?0:Math.min(...vs), hi=Math.max(...vs); if(hi===lo){hi+=1;lo=Math.max(0,lo-1);} if(kind!=='bar'){const pad=(hi-lo)*.15;lo-=pad;hi+=pad;}
  const x=i=>kind==='bar'||labels.length===1?P.l+(i+.5)*(W-P.l-P.r)/labels.length:P.l+16+i*(W-P.l-P.r-32)/(labels.length-1), y=v=>P.t+(H-P.t-P.b)*(1-(v-lo)/(hi-lo));
  const add=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;svg.append(e);return e;};
  for(let g=0;g<=3;g++){const v=lo+(hi-lo)*g/3;add('line',{x1:P.l,x2:W-P.r,y1:y(v),y2:y(v),class:'grid'});add('text',{x:P.l-8,y:y(v)+4,'text-anchor':'end',class:'axis'},v>=1e9&&hi-lo<1e8?(v/1e9).toFixed(3)+'B':short(Math.round(v)));}
  labels.forEach((l,i)=>add('text',{x:x(i),y:H-8,'text-anchor':'middle',class:'axis'},l.slice(5).replace('-','/')));
  if(kind==='bar'){const bw=Math.min(48,(W-P.l-P.r)/labels.length*.6);values.forEach((v,i)=>{if(v==null)return;const r=add('rect',{x:x(i)-bw/2,y:y(v),width:bw,height:y(0)-y(v),rx:4,class:'barc'});const tt=document.createElementNS(ns,'title');tt.textContent=`${labels[i]}: ${fmt(v)}`;r.append(tt);});}
  else{const pts=values.map((v,i)=>v==null?null:[x(i),y(v)]).filter(Boolean);add('polyline',{points:pts.map(p=>p.join(',')).join(' '),class:'linec'});pts.forEach(p=>add('circle',{cx:p[0],cy:p[1],r:4,class:'dotc'}));}
  return svg;
}
// daily gains derived from consecutive snapshot totals. Each step carries the calendar days it covers (gap).
// Dec 7, 2026: daily charts use the PER-DAY average of each step, so a multi-day gap is not drawn as a fake spike.
function snapshotGapDays(dates,i){ if(!dates||!dates[i]||!dates[i-1]) return 1; return Math.max(1,Math.round((new Date(dates[i]+'T12:00:00')-new Date(dates[i-1]+'T12:00:00'))/86400000)); }
function histDailySteps(vals,dates){ dates=dates||(typeof HIST_DATES!=='undefined'?HIST_DATES:null); return vals.slice(1).map((v,i)=>{const gap=snapshotGapDays(dates,i+1);const delta=v!=null&&vals[i]!=null?v-vals[i]:null;return {gap,delta,perDay:delta==null?null:delta/gap};}); }
function histDaily(vals,dates){ return histDailySteps(vals,dates).map(x=>x.perDay==null?null:Math.round(x.perDay)); }
function histGapNote(dates){ dates=dates||(typeof HIST_DATES!=='undefined'?HIST_DATES:[]); const g=[]; for(let i=1;i<dates.length;i++){const k=snapshotGapDays(dates,i); if(k>1) g.push(`${dates[i-1]} to ${dates[i]} (${k} days)`);} return g.length?` No snapshot for some days (${g.join('; ')}); those points show the average per day across the gap.`:''; }
// PT calendar date of the site refresh (LIVE_AS_OF / REFRESHED), else today in America/Los_Angeles.
function songBestAsOf(){
  if(typeof liveAsOfDate==='function'){ const d=liveAsOfDate(); if(d) return d; }
  return new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
}
// Kind of "best day" window for a PT calendar date: month in 2026, year from 2027.
function songBestPeriod(iso){
  const year=+iso.slice(0,4);
  if(year>=2027) return {kind:'year', key:iso.slice(0,4)};
  return {kind:'month', key:iso.slice(0,7)};
}
// Biggest single-day gain in the current period. Counts a gain only when the previous
// snapshot is the immediately previous calendar day (a skipped refresh is never one "day").
// In 2026 the window is the current calendar month; from Jan 1, 2027 it is the current year.
// asOf (YYYY-MM-DD, a PT calendar date) is for tests; the page uses the refresh date.
// If that period has no eligible day (first-day refresh skipped), keep the previous period.
function songBestDay(title, asOf, hist){
  const dates=(hist&&hist.dates)||(typeof HIST_DATES!=='undefined'?HIST_DATES:null);
  const songs=(hist&&hist.songs)||(typeof HIST_SONGS!=='undefined'?HIST_SONGS:null);
  if(!dates||!songs||!songs[title]) return null;
  const vals=songs[title], gains=[];
  for(let i=1;i<dates.length;i++){
    if(vals[i]==null||vals[i-1]==null) continue;
    if(dates[i-1]!==addDays(dates[i],-1)) continue;
    gains.push({gain:vals[i]-vals[i-1], date:dates[i]});
  }
  if(!gains.length) return null;
  const ref=asOf||songBestAsOf();
  const inPeriod=(date,p)=>p.kind==='year'?date.slice(0,4)===p.key:date.slice(0,7)===p.key;
  let p=songBestPeriod(ref);
  let pool=gains.filter(g=>inPeriod(g.date,p));
  if(!pool.length){
    const prev=gains.filter(g=>g.date<=ref).at(-1);
    if(!prev) return null;
    p=songBestPeriod(prev.date);
    pool=gains.filter(g=>inPeriod(g.date,p));
  }
  let best=null;
  for(const g of pool){ if(!best||g.gain>best.gain) best=g; }
  return best?{gain:best.gain, date:best.date, period:p.kind}:null;
}
function songRanks(s){
  const byStreams=SONGS.slice().sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const withDaily=SONGS.filter(x=>x[2]!=null).slice().sort((a,b)=>b[2]-a[2]||b[1]-a[1]||a[0].localeCompare(b[0]));
  return {streams:byStreams.indexOf(s)+1, daily:s[2]==null?null:withDaily.indexOf(s)+1, total:SONGS.length};
}

function sparkline(title){
  if(typeof HIST_SONGS==='undefined'||!HIST_SONGS[title]) return null;
  const d=histDaily(HIST_SONGS[title]).slice(-30);
  const nums=d.filter(v=>v!=null); if(nums.length<2) return null;
  const W=120,H=28,P=2, ns='http://www.w3.org/2000/svg';
  let lo=Math.min(...nums), hi=Math.max(...nums); if(hi===lo){hi+=1;lo=Math.max(0,lo-1);}
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.setAttribute('class','spark'); svg.setAttribute('role','img');
  const t=document.createElementNS(ns,'title'); t.textContent='Daily streams, last 30 days'; svg.append(t);
  const x=i=>P+i*(W-2*P)/Math.max(1,d.length-1), y=v=>H-P-(H-2*P)*((v-lo)/(hi-lo));
  const pts=d.map((v,i)=>v==null?null:x(i)+','+y(v)).filter(Boolean).join(' ');
  const pl=document.createElementNS(ns,'polyline'); pl.setAttribute('points',pts); pl.setAttribute('class','spark-line'); svg.append(pl);
  const last=d.map((v,i)=>v==null?null:i).filter(i=>i!=null).at(-1);
  if(last!=null){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x(last));c.setAttribute('cy',y(d[last]));c.setAttribute('r','2');c.setAttribute('class','spark-dot');svg.append(c);}
  return svg;
}
function msRing(s, large){
  if(!s) return null;
  const m=nextMilestone(s[1]), step=m<=1e8?1e7:m<=1e9?5e7:1e8, start=m-step;
  const pct=Math.min(100,Math.max(0,(s[1]-start)/step*100));
  const size=large?72:32, sw=large?6:3, rad=(size/2)-sw-0.5, circ=2*Math.PI*rad;
  const ns='http://www.w3.org/2000/svg';
  const wrap=document.createElement(large?'div':'span'); wrap.className=large?'ms-ring ms-ring-lg':'ms-ring';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 '+size+' '+size);
  svg.setAttribute('width',size); svg.setAttribute('height',size);
  svg.setAttribute('role','img');
  const t=document.createElementNS(ns,'title'); t.textContent=Math.round(pct)+'% toward '+short(m); svg.append(t);
  const bg=document.createElementNS(ns,'circle'); bg.setAttribute('class','ms-ring-bg');
  const fg=document.createElementNS(ns,'circle'); fg.setAttribute('class','ms-ring-fg');
  [bg,fg].forEach(c=>{c.setAttribute('cx',size/2);c.setAttribute('cy',size/2);c.setAttribute('r',rad);c.setAttribute('fill','none');c.setAttribute('stroke-width',sw);});
  fg.setAttribute('stroke-dasharray',String(circ)); fg.setAttribute('stroke-dashoffset',String(circ*(1-pct/100)));
  svg.append(bg,fg); wrap.append(svg);
  if(large){wrap.append(node('span',Math.round(pct)+'% toward '+short(m),'ms-ring-label'));}
  return wrap;
}
function share(){
  document.querySelectorAll('[data-share]').forEach(b=>{
    b.addEventListener('click',async()=>{
      const url=b.dataset.shareUrl||location.href, text=b.dataset.share||document.title;
      if(b.dataset.kind==='x'){window.open('https://x.com/intent/post?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url),'_blank','noopener');return;}
      try{await navigator.clipboard.writeText(url);b.textContent='Link copied ✓';}catch{b.textContent='Copy failed';}
      setTimeout(()=>b.textContent='Copy link',2000);
    });
  });
}
function songsPage(){
  const q=el('song-search'); if(!q) return;
  const apply=()=>{const v=q.value.trim().toLowerCase();let n=0;document.querySelectorAll('#song-rows tr').forEach(tr=>{const name=tr.cells[0].querySelector('a.song-link')||tr.cells[0].querySelector('a')||tr.cells[0];const show=!v||name.textContent.toLowerCase().includes(v);tr.hidden=!show;if(show)n++;});el('search-count').textContent=v?`${n} match${n===1?'':'es'}`:'';};
  q.addEventListener('input',apply);
  const link=()=>{const MS=new Map(msRows().map(r=>[r[0][0],r]));document.querySelectorAll('#song-rows tr').forEach(tr=>{const td=tr.cells[0];const nameEl=td.querySelector('.song-title-text')||td;if(!td.querySelector('a.song-link')){const src=[...nameEl.childNodes].find(n=>n.nodeType===3||(n.nodeType===1&&!n.classList.contains('feature-label')));if(!src)return;const t=src.textContent;const a=node('a',t,'song-link');a.href='./song/'+slug(t)+'.html';src.replaceWith(a);}const a=td.querySelector('a.song-link');if(!a)return;if(!td.querySelector('.ms-badge')){const r=MS.get(a.textContent);if(r){const b=node('span',null,'ms-badge');b.append(node('span','Next Milestone'),' ',node('b',short(r[1])),' ',node('span','≈ '+longDate(estMilestoneDate(r[2]))));td.append(b);}}if(!td.querySelector('.song-viz')){const viz=node('div',null,'song-viz');const sp=sparkline(a.textContent);const song=typeof SONGS!=='undefined'&&SONGS.find(x=>x[0]===a.textContent);const ring=msRing(song);if(sp)viz.append(sp);if(ring)viz.append(ring);if(viz.childNodes.length)td.append(viz);}if(!td.querySelector('.trend-link')){const v=node('a','View trend →','trend-link');v.href=a.getAttribute('href')+'#song-chart';td.append(v);}});document.querySelectorAll('#song-rows tr').forEach(tr=>['Song','Streams','Total plays','Daily','Change'].forEach((l,i)=>tr.cells[i]&&(tr.cells[i].dataset.label=l)));apply();};
  new MutationObserver(link).observe(el('song-rows'),{childList:true}); link();
}

function debutRecord(title){
  if(typeof CHART_COUNTRIES==='undefined'||!title) return null;
  if(CHART_COUNTRIES[title]) return CHART_COUNTRIES[title];
  if(typeof displayTitle==='function'){
    const alt=Object.keys(CHART_COUNTRIES).find(k=>displayTitle(k)===title||displayTitle(k)===displayTitle(title));
    if(alt) return CHART_COUNTRIES[alt];
  }
  return null;
}
function chartCountriesAsof(){
  // Display the PT refresh/post date, same convention as other site "as of" labels.
  if (typeof liveAsOfDate==='function' && liveAsOfDate()) return longDate(liveAsOfDate());
  return (typeof CHART_COUNTRIES_ASOF==='undefined'||!CHART_COUNTRIES_ASOF)?'':longDate(CHART_COUNTRIES_ASOF);
}
function debutCountryLabel(code){
  return (typeof COUNTRY_NAMES!=='undefined'&&COUNTRY_NAMES[code])||code;
}
function debutSortName(code){
  const label=debutCountryLabel(code);
  return label.replace(/^[^\p{L}\p{N}]+/u,'').trim()||label;
}
function debutCountryOrder(rec,a,b){
  const pa=rec.peaks&&rec.peaks[a], pb=rec.peaks&&rec.peaks[b];
  if(pa!=null&&pb!=null&&pa!==pb) return pa-pb;
  if(pa!=null&&pb==null) return -1;
  if(pa==null&&pb!=null) return 1;
  const sa=rec.streams&&rec.streams[a], sb=rec.streams&&rec.streams[b];
  const both=sa!=null&&sb!=null, either=sa!=null||sb!=null;
  // Same peak: streams (highest first) when both sides have them; otherwise alphabetical.
  if(both&&sa!==sb) return sb-sa;
  if(!both&&either) return debutSortName(a).localeCompare(debutSortName(b),'en');
  return debutSortName(a).localeCompare(debutSortName(b),'en');
}
function renderSongDebut(title){
  const rec=debutRecord(title);
  const box=el('debut-charts');
  if(!box) return;
  if(!rec){ box.replaceChildren(); box.hidden=true; return; }
  const h=node('h2','Countries charted (all time)');
  const asof=chartCountriesAsof();
  const cap=node('p',`Every country this song has entered on Spotify's Daily country charts, with its all-time peak.${asof?` As of ${asof}.`:''} Source: Spotify Charts.`,'caption');
  const count=node('p',null,'debut-count');
  count.append(node('strong',String(rec.countries.length),'gold'), document.createTextNode(' countries'));
  const ul=document.createElement('ul');
  ul.className='debut-countries';
  ul.setAttribute('aria-label','Countries charted (all time)');
  rec.countries.slice().sort((a,b)=>debutCountryOrder(rec,a,b)).forEach(code=>{
    const li=document.createElement('li');
    li.append(document.createTextNode(debutCountryLabel(code)));
    const peak=rec.peaks&&rec.peaks[code];
    if(peak!=null){
      const pk=document.createElement('span');
      pk.className='peak';
      pk.textContent=' Peak #'+peak;
      li.append(pk);
    }
    ul.append(li);
  });
  box.replaceChildren(h, cap, count, ul);
  if(rec.global){
    const gline=rec.globalPeak!=null
      ? `It also entered the Global Daily chart, with an all-time peak of #${rec.globalPeak}.`
      : 'It also entered the Global Daily chart.';
    box.append(node('p',gline,'caption'));
  }
  box.hidden=false;
}
function renderDebutSummary(){
  const tb=el('debut-rows'); if(!tb||typeof CHART_COUNTRIES==='undefined') return;
  const cap=el('debut-cap');
  if(cap){
    const asof=chartCountriesAsof();
    cap.textContent=`Every country each song has entered on Spotify's Daily country charts, with its all-time peak. The full country list is on each song's page.${asof?` As of ${asof}.`:''} Source: Spotify Charts.`;
  }
  const rows=Object.entries(CHART_COUNTRIES).map(([title,rec])=>({title,rec})).sort((a,b)=>b.rec.countries.length-a.rec.countries.length||a.title.localeCompare(b.title,'en'));
  tb.replaceChildren();
  rows.forEach(({title,rec})=>{
    const tr=document.createElement('tr');
    const songTd=document.createElement('td');
    const a=document.createElement('a');
    a.className='no-tr';
    a.textContent=title;
    a.href=(typeof songPageUrl==='function'&&songPageUrl(title))||('./song/'+slug(title)+'.html');
    songTd.append(a);
    const n=document.createElement('td'); n.textContent=String(rec.countries.length);
    n.dataset.label='Countries';
    const best=document.createElement('td');
    const countryPeaks=rec.countries.map(c=>rec.peaks&&rec.peaks[c]).filter(v=>v!=null);
    best.textContent=countryPeaks.length?'#'+Math.min(...countryPeaks):'–';
    best.dataset.label='Best peak';
    const g=document.createElement('td');
    g.textContent=rec.globalPeak!=null?'#'+rec.globalPeak:'–';
    g.dataset.label='Global peak';
    songTd.dataset.label='Song';
    tr.append(songTd, n, best, g);
    tb.append(tr);
  });
}

function songPage(){
  if(!el('song-detail')) return;
  const id=new URLSearchParams(location.search).get('id'); const s=SONGS.find(r=>slug(r[0])===id);
  if(!s){el('song-detail').replaceChildren(node('p','Song not found. ','caption'));const a=node('a','Browse all songs →');a.href='./songs.html';el('song-detail').append(a);return;}
  document.title=s[0]+' · JIMERICA'; el('song-title').textContent=s[0];
  {const cu='https://jimerica.wiki/song/'+id+'.html'; let c=document.querySelector('link[rel=canonical]'); if(!c){c=document.createElement('link');c.rel='canonical';document.head.append(c);} c.href=cu; let ou=document.querySelector('meta[property="og:url"]'); if(!ou){ou=document.createElement('meta');ou.setAttribute('property','og:url');document.head.append(ou);} ou.setAttribute('content',cu); const md=document.querySelector('meta[name=description]'); if(md) md.content=`${typeof displayTitle==='function'?displayTitle(s[0]):s[0]} by Jimin: ${s[1].toLocaleString('en-US')} Spotify streams as of ${liveAsOfLabel()}. Daily gains and next milestone on JIMERICA.`;} // SEO: canonical and og:url = this song's static share page (song/<slug>.html)
  const ranks=songRanks(s), share=s[1]/TOTALS.streams*100;
  el('song-sub').textContent=`${s[3]?'Featured':'Solo'} song · data as of ${liveAsOfLabel()}`;
  const chips=el('song-ranks');
  if(chips){
    chips.hidden=false;
    chips.replaceChildren();
    chips.append(node('span',`#${ranks.streams} of ${ranks.total} by total streams`,'rank-chip'));
    if(ranks.daily!=null) chips.append(node('span',`#${ranks.daily} by daily gain`,'rank-chip'));
  }
  const hero=el('song-hero');
  if(hero&&!hero.querySelector('.cover-lg')){
    const im=typeof coverImg==='function'?coverImg(s[0],'cover-lg',200):null;
    if(im){im.loading='eager'; hero.prepend(im);}
    const ring=msRing(s,true); if(ring) hero.append(ring);
  }
  const nm=nextMilestone(s[1]), a7=avg7(s), days=a7.rate>0?Math.ceil((nm-s[1])/a7.rate):null;
  renderMetrics('song-metrics',[[format(s[1]),'Total streams'],[s[2]==null?'–':signedGain(s[2]),'Daily gain',(()=>{const c=dailyChange(s[0]);return c?`${c.delta>0?'▲ +':c.delta<0?'▼ ':''}${format(c.delta)} vs day before`:'';})(),s[2]==null?'chg-zero':gainClass(s[2])],[share.toFixed(1)+'%','Share of all Jimin streams'],[short(nm),'Next milestone',days?`≈ ${longDate(estMilestoneDate(days))} (estimate)`:'No daily data']]);
  {const c=dailyChange(s[0]);const sm=document.querySelectorAll('#song-metrics .metric')[1]?.querySelector('small');if(sm&&c)sm.className=c.delta>0?'chg-up':c.delta<0?'chg-down':'chg-zero';}
  {const best=songBestDay(s[0]), line=el('song-best');
    if(line){ if(best){ line.hidden=false; const kind=best.period==='year'?'Best day of the year':'Best day of the month'; line.textContent=`${kind}: ${signedGain(best.gain)} on ${longDate(best.date)}`; } else { line.hidden=true; line.textContent=''; } }}
  const vals=(typeof HIST_SONGS!=='undefined'&&HIST_SONGS[s[0]])||[]; const d=histDaily(vals);
  if(d.some(v=>v!=null)){const sv=svgChart(HIST_DATES.slice(1),d,{kind:'line',title:'Daily streams'});el('song-chart').replaceChildren(sv);interactive(sv,el('song-chart'),HIST_DATES.slice(1),d);el('song-chart-cap').textContent=`Daily streams ${HIST_DATES[1]} to ${HIST_DATES.at(-1)}. Hover or tap a point for the exact figure.${histGapNote()}`;}
  else el('song-chart-cap').textContent='Not enough history yet for a chart.';
  const shareUrl='https://jimerica.wiki/song/'+slug(s[0])+'.html';
  document.querySelectorAll('#song-detail [data-share]').forEach(b=>b.dataset.shareUrl=shareUrl);
  el('share-x').dataset.share=`"${s[0]}" by Jimin has ${format(s[1])} streams on Spotify${s[2]?` (+${format(s[2])} on ${longDate(liveAsOfDate())})`:''}. Next: ${short(nm)}${days?` in ~${format(days)} days`:''}. via @JIMERICA`;
  songYouTube(s);
  renderSongDebut(s[0]);
}
function ytSongKey(t){ return String(t).replace(/^Who(?=$| - | \()/,'WHO'); }
function songYouTube(s){
  const box=el('song-yt'); if(!box) return;
  const lang=document.documentElement.lang==='pt-BR'?'pt':document.documentElement.lang==='ko'||document.documentElement.lang==='es'?document.documentElement.lang:'en';
  const T={
    en:{h:'YouTube',views:'YouTube views',all:'All official videos →',none:'No official upload on the channels this page tracks, so this song is not listed on the YouTube page.',total:'Total plays',combo:'Spotify + YouTube',k:{mv:'Official MV',lyric:'Official lyric video',audio:'Official audio'}},
    ko:{h:'유튜브',views:'유튜브 조회수',all:'모든 공식 영상 보기 →',none:'이 페이지가 추적하는 채널에 공식 영상이 없어 유튜브 페이지 목록에 없습니다.',total:'총 재생',combo:'Spotify + 유튜브',k:{mv:'공식 뮤직비디오',lyric:'공식 가사 영상',audio:'공식 오디오'}},
    es:{h:'YouTube',views:'Vistas en YouTube',all:'Todos los videos oficiales →',none:'No hay una subida oficial en los canales que sigue esta página, así que esta canción no aparece en la página de YouTube.',total:'Reproducciones combinadas',combo:'Spotify + YouTube',k:{mv:'Videoclip oficial',lyric:'Video con letra oficial',audio:'Audio oficial'}},
    pt:{h:'YouTube',views:'visualizações no YouTube',all:'Todos os vídeos oficiais →',none:'Não há upload oficial nos canais que esta página acompanha, então esta música não aparece na página do YouTube.',total:'Reproduções combinadas',combo:'Spotify + YouTube',k:{mv:'MV oficial',lyric:'Lyric video oficial',audio:'Áudio oficial'}}
  }[lang];
  box.textContent='';
  box.append(node('h2',T.h));
  const missing=['Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up'].includes(s[0]);
  const vids=(typeof YT_VIDEOS==='undefined'?[]:YT_VIDEOS).filter(v=>ytSongKey(v.song)===s[0]||ytSongKey(v.title)===s[0]);
  const yt=vids.reduce((n,v)=>n+(v.views||0),0);
  const tot=(s[1]||0)+yt;
  const tp=node('div',null,'song-yt-total');
  tp.append(node('span',T.total,'song-yt-kind'), node('strong',tot.toLocaleString('en-US')), node('span',' '+T.combo,'song-yt-unit'));
  box.append(tp);
  if(vids.length){
    const list=node('div',null,'song-yt-list');
    for(const v of vids){
      const a=node('a',null,'song-yt-row'); a.href='https://www.youtube.com/watch?v='+v.id; a.target='_blank'; a.rel='noopener';
      a.append(node('span',T.k[v.kind]||v.kind,'song-yt-kind'), node('strong',v.views==null?'–':Number(v.views).toLocaleString('en-US')), node('span',' '+T.views,'song-yt-unit'));
      list.append(a);
    }
    box.append(list);
  } else if(missing){
    box.append(node('p',T.none,'caption'));
  }
  const more=node('a',T.all); more.href='./youtube.html'; box.append(more);
  if(!box.dataset.wired){ box.dataset.wired='1'; new MutationObserver(()=>songYouTube(s)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']}); }
}

function trendsPage(){
  if(!el('trend-total')) return;
  const titles=Object.keys(HIST_SONGS); const sum=HIST_DATES.map((_,i)=>titles.reduce((n,t)=>n+(HIST_SONGS[t][i]??0),0));
  const daily=histDaily(sum);
  el('trend-total').replaceChildren(svgChart(HIST_DATES.slice(1),daily,{title:'All songs daily streams'}));
  el('trend-cum').replaceChildren(svgChart(HIST_DATES,sum,{kind:'line',title:'All-time total streams',fmt:format}));
  el('trend-cap').textContent=`${HIST_DATES.length} daily snapshots, ${HIST_DATES[0]} to ${HIST_DATES.at(-1)}. Daily = change in total play counts since the previous snapshot. History grows by one point each day.${histGapNote()}`;
  const top=SONGS.slice().sort((a,b)=>b[1]-a[1]).slice(0,6);
  el('trend-songs').replaceChildren(...top.map(s=>{const c=node('div',null,'metric chart-card');const h=node('a',s[0]);h.href='./song/'+slug(s[0])+'.html';c.append(h);c.append(svgChart(HIST_DATES.slice(1),histDaily(HIST_SONGS[s[0]]||[]),{title:s[0]+' daily streams'}));return c;}));
  if(typeof WHO_HIST!=='undefined'){const tot=WHO_HIST_DATES.map((_,i)=>Object.values(WHO_HIST).reduce((n,v)=>n+(v[i]??0),0));const cnt=WHO_HIST_DATES.map((_,i)=>Object.values(WHO_HIST).filter(v=>v[i]!=null).length);
    el('trend-who').replaceChildren(svgChart(WHO_HIST_DATES,tot,{title:'WHO daily streams across charting countries'}));
    el('trend-who-cap').textContent=`"WHO" daily streams summed over the country charts it appears on (${cnt.map((c,i)=>WHO_HIST_DATES[i].slice(5)+': '+c+' countries').join(', ')}).`;}
}
function msRows(){ return SONGS.map(s=>[s,avg7(s)]).filter(([s,a])=>a.rate>0).map(([s,a])=>{const m=nextMilestone(s[1]);const d=Math.ceil((m-s[1])/a.rate);return [s,m,d,a];}).sort((a,b)=>a[2]-b[2]); }
function milestonesPage(){
  if(!el('ms-rows')) return;
  const rows=msRows();
  const msDays=Math.max(...rows.map(r=>r[3].n),1); // Dec 17, 2026: drop "(up to 7)" when a snapshot gap makes the window span more than 7 days
  el('ms-cap').textContent=`Current streams are live Spotify play counts as of ${liveAsOfLabel()}. Projected from each song's average daily streams over the last ${msDays} days${msDays>7?'':' (up to 7)'} as of ${longDate(liveAsOfDate())}, assuming that pace continues. These are estimates, not predictions or official figures. Songs without a daily figure are left out.`;
  el('ms-rows').replaceChildren(...rows.map(([s,m,d])=>{const tr=node('tr');const a=node('a',s[0]);a.href='./song/'+slug(s[0])+'.html';const td=node('td');td.append(a);
    const pct=Math.min(100,(s[1]-(m-(m<=1e8?1e7:m<=1e9?5e7:1e8)))/(m<=1e8?1e7:m<=1e9?5e7:1e8)*100);
    const prog=node('td',null,'prog');const bar=node('div',null,'pbar');const f=node('span');f.style.width=pct+'%';bar.append(f);prog.append(bar);
    tr.append(td,node('td',format(s[1]),'gold'),node('td',short(m),'gold'),node('td',format(m-s[1])),node('td',format(d)),node('td','≈ '+longDate(estMilestoneDate(d))),prog);
    ['Song','Current streams','Milestone','Streams to go','Days','Est. date','Progress'].forEach((l,i)=>tr.cells[i].dataset.label=l);return tr;}));
  const soon=rows[0]; if(soon) renderMetrics('ms-metrics',[[short(soon[1]),'Next milestone to fall',soon[0][0]],['≈ '+longDate(estMilestoneDate(soon[2])),'Estimated date'],[String(rows.filter(r=>r[2]<=30).length),'Estimated within 30 days']]);
}
function whoLabels(){ document.querySelectorAll('#who-rows tr').forEach(tr=>['Country','Rank','Move','Peak','Daily streams','Change'].forEach((l,i)=>tr.cells[i]&&(tr.cells[i].dataset.label=l))); }
songsPage(); songPage(); renderDebutSummary(); trendsPage(); milestonesPage(); whoLabels(); share();
function showSwitch(show){document.querySelectorAll('.upd-switch [data-show]').forEach(a=>{const on=(a.dataset.show||null)===(show||null);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');a.classList.toggle('on',on);});const j=el('jimin-posts'),o=el('official-posts'),t=el('tt-section');if(j)j.hidden=show==='official';if(t)t.hidden=show==='official';if(o)o.hidden=show==='jimin';}
function feedPage(){
  const g=el('feed-grid'); if(!g||typeof FEED==='undefined') return;
  const QS=new URLSearchParams(location.search),SHOW=QS.get('show');const filter=SHOW==='jimin'?QS.get('p'):null;showSwitch(SHOW);
  const items=FEED.filter(f=>!filter||f.platform===filter);
  document.querySelectorAll('[data-feed-filter]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.feedFilter||null)===filter)));
  el('feed-cap').textContent=`${items.length} post${items.length===1?'':'s'} · newest ${items[0]?longDate(items[0].date):'–'}. Each card links to the original Instagram, TikTok or X post.`;
  g.innerHTML='';
  const PAGE=9; let shown=0; const more=document.createElement('button'); more.type='button'; more.className='cta show-more'; more.textContent='Show more';
  const renderNext=()=>{ const batch=items.slice(shown,shown+PAGE); shown+=batch.length; renderItems(batch); more.hidden=shown>=items.length; };
  more.addEventListener('click',renderNext); g.after(more);
  function renderItems(list){
  for(const f of list){
    const card=node('div',null,'feed-card'); const meta=node('div',null,'feed-meta');
    const who=f.platform==='instagram'?'Instagram · @j.m':f.platform==='x'?'X · @bts_bighit':'TikTok · @jimin';
    meta.append(node('span',who,'feed-tag '+f.platform),node('span',longDate(f.date)));
    const a=document.createElement('a');a.href=f.url;a.target='_blank';a.rel='noopener';a.className='feed-link';
    const title=f.title||(f.platform==='instagram'?'New Instagram post':f.platform==='tiktok'?'New TikTok video':f.platform==='x'?'New X post':'Post');
    const sum=f.summary||f.text||f.caption||'';
    if(title) a.append(node('strong',title));
    if(sum) a.append(node('p',sum, f.platform==='x'?'x-text':'x-text no-tr'));
    // Photos only when a stable image URL is already in the data (none are stored for Jimin's Instagram/TikTok posts).
    if(f.image){const im=document.createElement('img');im.src=f.image;im.alt=title||('Image from '+who);im.loading='lazy';im.decoding='async';a.append(im);}
    a.append(node('span','Open post ↗','feed-open'));
    card.append(meta,a);g.append(card);
  }
  }
  renderNext();
}
feedPage();

"use strict";
// Official updates are kept separate from personal SNS.
// Depends on site helpers: el/node/longDate from app.js+extra.js, and OFFICIAL from official.js.
function officialPage(){
  const g = typeof el === "function" ? el("official-grid") : document.getElementById("official-grid");
  if (!g || typeof OFFICIAL === "undefined") return;
  const params = new URLSearchParams(location.search);
  const comb = !!document.getElementById("jimin-posts"); const sub = !comb || params.get("show")==="official";
  const p = sub ? params.get("p") : null; // platform
  const c = sub ? params.get("c") : null; // category
  const items = OFFICIAL.filter(f => (!p || f.platform === p) && (!c || f.category === c))
    .slice().sort((a,b) => b.date.localeCompare(a.date) || (a.created_at_utc && b.created_at_utc ? b.created_at_utc.localeCompare(a.created_at_utc) : 0));
  document.querySelectorAll("[data-official-filter]").forEach(b => {
    const key = b.dataset.officialFilter || "";
    const on = (!key && !p && !c) || key === p || key === c;
    b.setAttribute("aria-pressed", String(on));
  });
  const cap = document.getElementById("official-cap");
  g.replaceChildren();
  if (!items.length) g.append(node("p", "No verified posts in this category yet.", "caption"));
  const CAT = {brand:"Brand partner", label:"Label", bts:"BTS official", press:"Press"};
  const PAGE = 9; let shown = 0;
  const more = document.createElement("button"); more.type="button"; more.className="cta show-more"; more.textContent="Show more";
  const pick = (f, base) => f[base] || "";
  const renderNext = () => {
    const batch = items.slice(shown, shown+PAGE); shown += batch.length;
    for (const f of batch) {
      const card = node("div", null, "feed-card");
      const meta = node("div", null, "feed-meta");
      const plat = f.platform === "instagram" ? "Instagram" : "X";
      meta.append(
        node("span", `${plat} · @${f.account}`, "feed-tag "+(f.platform==="x"?"x":f.platform)),
        node("span", longDate(f.date))
      );
      const a = document.createElement("a");
      a.href = f.url; a.target = "_blank"; a.rel = "noopener"; a.className = "x-post";
      const cat = node("span", CAT[f.category] || f.category, "feed-tag");
      cat.style.display = "inline-block"; cat.style.marginBottom = "6px";
      a.append(cat);
      const title = pick(f, "title");
      if (title) a.append(node("strong", title));
      const sum = pick(f, "summary");
      if (sum) a.append(node("p", sum, "x-text"));
      if (f.image) {
        const im = document.createElement("img");
        im.src = f.image; im.alt = title || ("Image from @"+f.account); im.loading = "lazy"; im.decoding = "async";
        a.append(im);
      }
      a.append(node("span", "Open source ↗", "x-open"));
      card.append(meta, a); g.append(card);
    }
    more.hidden = shown >= items.length;
  };
  more.addEventListener("click", renderNext);
  if (!g.nextElementSibling || !g.nextElementSibling.classList.contains("show-more")) g.after(more);
  renderNext();
}

officialPage();

// All-song daily total for a snapshot date (change from the previous calendar day).
// Returns null if that day or the day before is missing or not consecutive — never guess.
function dailyTotalOn(date){
  if(typeof HIST_DATES==='undefined'||typeof HIST_SONGS==='undefined') return null;
  const i=HIST_DATES.indexOf(date);
  if(i<1) return null;
  if(HIST_DATES[i-1]!==addDays(date,-1)) return null;
  let sum=0,n=0;
  for(const t of Object.keys(HIST_SONGS)){
    const v=HIST_SONGS[t];
    if(!v||v[i]==null||v[i-1]==null) continue;
    sum+=v[i]-v[i-1]; n++;
  }
  return n?sum:null;
}
function shortDate(iso){
  return new Date(iso+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
}

// Overview: today at a glance + new this week (trial, Nov 9 2026)
function glance(){
  const g=el('glance'); if(!g) return;
  const item=(label,value,cls,...sub)=>{const d=node('div',null,'g-item');d.append(node('span',label,'g-label'),node('strong',value,cls||''));if(sub.length){const s=node('span',null,'g-sub');sub.forEach((x,i)=>{if(i)s.append(' · ');s.append(x);});d.append(s);}return d;};
  const card=node('div',null,'g-item');
  card.append(node('span','Streams yesterday (All songs)','g-label'));
  card.append(node('strong','+'+short(TOTALS.daily),'green'));
  const prevDate=addDays(UPDATED,-1);
  const prev=dailyTotalOn(prevDate);
  if(prev!=null){
    const delta=TOTALS.daily-prev;
    const pct=prev>0?delta/prev*100:null;
    const row=node('span',null,'g-sub g-compare');
    const a=node('span',shortDate(UPDATED)+': +'+short(TOTALS.daily),'g-day'+(delta>0?' g-ahead':''));
    const b=node('span',shortDate(prevDate)+': +'+short(prev),'g-day'+(delta<0?' g-ahead':''));
    row.append(a,document.createTextNode(' vs '),b);
    let cmp;
    if(delta>0) cmp=node('span','▲ +'+short(delta)+(pct!=null?` (${pct>0?'+':''}${pct.toFixed(1)}%)`:''),'g-cmp g-cmp-up');
    else if(delta<0) cmp=node('span','▼ −'+short(Math.abs(delta))+(pct!=null?` (${pct.toFixed(1).replace('-','−')}%)`:''),'g-cmp g-cmp-down');
    else cmp=node('span','Same as the day before','g-cmp g-cmp-eq');
    row.append(cmp);
    row.title=delta===0?'Both days were equal':shortDate(delta>0?UPDATED:prevDate)+' was bigger';
    card.append(row);
  }
  const todayPT=new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
  const goalLine=node('span',`Today's goal (${shortDate(todayPT)}): ${format(TOTALS.daily+1)}+ streams to beat ${shortDate(UPDATED)}`,'g-sub g-goal');
  card.append(goalLine);
  // Streams per minute (Nov 17, 2026 b): yesterday's all-songs total spread over the 1,440 minutes of that day.
  if(TOTALS.daily>0) card.append(node('span',`About ${format(Math.round(TOTALS.daily/1440))} streams a minute on ${shortDate(liveAsOfDate())}`,'g-sub g-spm'));
  const items=[card];
  const r=msRows()[0];
  if(r){const sub=[];const im=typeof coverImg==='function'?coverImg(r[0][0],'cover-sm',28):null;if(im)sub.push(im);sub.push(node('span',r[0][0],'no-tr'),node('span','≈ '+longDate(estMilestoneDate(r[2]))));const it=item('Next milestone',short(r[1]),'',...sub);
    const m=r[1],cur=r[0][1],days=r[2],step=m<=1e8?1e7:m<=1e9?5e7:1e8,pct=Math.max(0,Math.min(100,(cur-(m-step))/step*100));
    const togo=m-cur, needed=days>0?Math.ceil(togo/days):null;
    it.append(node('span',`${format(togo)} streams to go`,'g-sub g-togo'));
    const bar=node('div',null,'g-bar');bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(Math.round(pct)));
    const fill=node('span',null,'g-bar-fill');fill.style.width=pct.toFixed(1)+'%';bar.append(fill);it.append(bar);
    it.append(node('span',`${pct.toFixed(1)}% of the way from ${short(m-step)} to ${short(m)}`,'g-sub g-bar-cap'));
    if(needed!=null) it.append(node('span',`About ${format(needed)} streams a day needed`,'g-sub g-pace'));
    items.push(it);}
  const lc=listenersCard(); if(lc) items.push(lc);
  g.replaceChildren(...items);
}
// Monthly listeners (Nov 17, 2026): LISTENERS from listeners.js (generated by /workspace/jimin/listeners.py from Jimin's Spotify artist profile,
// one reading per Pacific date). Change is shown only against the previous calendar day's reading; the chart appears once 2+ readings exist.
function listenersCard(){
  if(typeof LISTENERS==='undefined'||!Array.isArray(LISTENERS)||!LISTENERS.length) return null;
  const rows=LISTENERS.filter(r=>r&&typeof r[1]==='number'), last=rows[rows.length-1]; if(!last) return null;
  const d=node('div',null,'g-item g-listeners');
  d.append(node('span','Monthly listeners','g-label'),node('strong',format(last[1]),'gold'));
  const prev=rows.length>1&&rows[rows.length-2][0]===addDays(last[0],-1)?rows[rows.length-2]:null;
  const sub=node('span',null,'g-sub');
  if(prev){const delta=last[1]-prev[1];
    sub.append(delta>0?node('span','▲ +'+format(delta),'g-cmp g-cmp-up'):delta<0?node('span','▼ −'+format(-delta),'g-cmp g-cmp-down'):node('span','Same as the day before','g-cmp g-cmp-eq'),
      document.createTextNode(' '),node('span','vs '+shortDate(prev[0])));}
  else sub.append(node('span','As of '+longDate(last[0])));
  d.append(sub);
  if(rows.length>1){
    const W=200,H=40,P=3,vals=rows.map(r=>r[1]),lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1;
    const t0=new Date(rows[0][0]+'T12:00:00')/864e5,t1=new Date(last[0]+'T12:00:00')/864e5,tx=t=>P+(t1>t0?(t-t0)/(t1-t0):1)*(W-2*P);
    const pts=rows.map(r=>[tx(new Date(r[0]+'T12:00:00')/864e5),H-P-(r[1]-lo)/span*(H-2*P)]);
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','g-spark');svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('role','img');svg.setAttribute('aria-label',`Monthly listeners, ${shortDate(rows[0][0])} to ${shortDate(last[0])}`);
    const pl=document.createElementNS(ns,'polyline');pl.setAttribute('points',pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' '));pl.setAttribute('fill','none');pl.setAttribute('vector-effect','non-scaling-stroke');svg.append(pl);
    
    d.append(svg,node('span',`${shortDate(rows[0][0])} – ${shortDate(last[0])} · Source: Spotify`,'g-sub g-spark-cap'));
  } else d.append(node('span','The chart builds as a new reading is added each day.','g-sub g-spark-cap'),node('span','Source: Spotify','g-sub g-spark-cap'));
  return d;
}
function newThisWeek(){
  const box=el('new-list'); if(!box) return;
  const lang=()=>{let l=null;try{l=localStorage.getItem('jimerica-lang');}catch{}if(!l)l=el('lang-select')?.value;return ['ko','es','pt'].includes(l)?l:'en';};
  const all=[...(typeof FEED!=='undefined'?FEED:[]).map(f=>({date:f.date,url:f.url,src:f.platform==='tiktok'?'Jimin on TikTok':f.platform==='x'?'Jimin on X':'Jimin on Instagram',title:{en:f.title||(f.platform==='tiktok'?'New TikTok video':f.platform==='x'?'New X post':'New Instagram post'),ko:f.title_ko,es:f.title_es,pt:f.title_pt},kind:'sns'})),
    ...(typeof OFFICIAL!=='undefined'?OFFICIAL:[]).map(f=>({date:f.date,url:f.url,src:(f.platform==='x'?'X':'Instagram')+' · @'+f.account,title:{en:f.title,ko:f.title_ko,es:f.title_es,pt:f.title_pt},kind:'official',ts:f.created_at_utc||''}))]
    .sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||'').localeCompare(a.ts||''));
  const today=new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
  const weekAgo=addDays(today,-7); const fresh=all.filter(x=>x.date>=weekAgo);
  const list=(fresh.length?fresh:all).slice(0,3);
  el('new-cap').textContent=fresh.length?'The newest posts from Jimin and official accounts in the last 7 days.':'Nothing new this week, so here are the latest posts.';
  const render=()=>{const L=lang();box.replaceChildren(...list.map(x=>{const a=node('a',null,'new-item');a.href=x.url;a.target='_blank';a.rel='noopener';
    const meta=node('span',null,'new-meta');meta.append(node('span',x.src),' · ',node('span',longDate(x.date)));
    const t=node('strong',x.title[L]||x.title.en, x.kind==='official'||x.title.ko||x.title.es||x.title.pt?'no-tr':null);
    a.append(meta,t,node('span','Open ↗','new-open'));return a;}));};
  render(); const sel=el('lang-select'); if(sel) sel.addEventListener('change',()=>setTimeout(render,0));
}

// Overview "What changed today" banner: biggest rise/drop vs the day before (all songs, same logic as #movers)
// plus any round-number milestone crossed on the data day, plus temporary notices from notices.js
// (not overwritten by the daily data refresh; each notice expires on its `until` date).
// Hidden when there is nothing to show (no prior calendar day, no movers, and no active notice).
function crossedMilestones(dates){
  dates=dates||(typeof HIST_DATES!=='undefined'?HIST_DATES:null);
  if(!dates||typeof HIST_SONGS==='undefined'||typeof SONGS==='undefined'||typeof nextMilestone!=='function') return [];
  const i=dates.indexOf(UPDATED);
  if(i<1||dates[i-1]!==addDays(UPDATED,-1)) return [];
  const out=[];
  for(const s of SONGS){
    const v=HIST_SONGS[s[0]];
    if(!v||v[i]==null||v[i-1]==null) continue;
    let n=v[i-1], curr=v[i];
    while(true){
      const m=nextMilestone(n);
      if(m>curr) break;
      out.push({song:s[0], mark:m});
      n=m;
    }
  }
  return out;
}
function todayChangeData(dates){
  dates=dates||(typeof HIST_DATES!=='undefined'?HIST_DATES:null);
  const i=dates?dates.indexOf(UPDATED):-1;
  const hasPrev=!!dates&&typeof addDays==='function'&&i>=1&&dates[i-1]===addDays(UPDATED,-1);
  const notices=typeof activeTodayNotices==='function'?activeTodayNotices():[];
  if(!hasPrev) return {hasPrev:false, up:null, dn:null, crossed:[], notices};
  const movers=typeof biggestMovers==='function'?biggestMovers():{up:null,dn:null};
  return {hasPrev:true, up:movers.up, dn:movers.dn, crossed:crossedMilestones(dates), notices};
}
function todayChange(dates){
  const box=el('today-change'); if(!box) return;
  const data=todayChangeData(dates);
  box.replaceChildren();
  const hasMovers=!!(data.hasPrev&&(data.up||data.dn||(data.crossed&&data.crossed.length)));
  const hasNotice=!!(data.notices&&data.notices.length);
  if(!hasMovers&&!hasNotice){ box.hidden=true; return; }
  const title=node('strong','What changed today','today-change-label');
  const line=node('p',null,'today-change-line');
  const songLink=name=>{const a=node('a',name,'no-tr');a.href=(typeof songPageUrl==='function'&&songPageUrl(name))||('./song.html?id='+slug(name));return a;};
  const mover=(lbl,x,cls)=>{const s=node('span',null,'mover');s.append(node('span',lbl),' ',songLink(x[0]),' ',node('strong',(x[1].delta>0?'▲ +':'▼ ')+format(x[1].delta),cls));return s;};
  const bits=[];
  if(data.up) bits.push(mover('Biggest rise vs day before',data.up,'chg-up'));
  if(data.dn) bits.push(mover('Biggest drop vs day before',data.dn,'chg-down'));
  for(const c of data.crossed){const s=node('span',null,'today-ms');s.append(songLink(c.song),' ',node('span','passed '+short(c.mark)));bits.push(s);}
  for(const n of (data.notices||[])){
    const s=node('span',null,'today-notice');
    s.append(node('span',n.text.en));
    if(n.href){
      s.append(document.createTextNode(' · '));
      const a=node('a',n.link||'Song credits');
      a.href=n.href;
      s.append(a);
    }
    bits.push(s);
  }
  bits.forEach((b,i)=>{if(i) line.append(node('span',' · ','today-change-sep')); line.append(b);});
  box.append(title,line);
  box.hidden=false;
}
window.todayChangeData=todayChangeData; window.todayChange=todayChange;
glance(); todayChange(); newThisWeek();
