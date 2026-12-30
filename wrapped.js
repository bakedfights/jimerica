"use strict";
// Wrapped-style recap page (wrapped.html and wrapped-2026.html). Nov 17, 2026 (branch features-1117); see FANSITE.md "Nov 17, 2026 (b)".
// Nov 17, 2026 (c): counts from Jan 1, 2026 via wrapped-base.js when present (see the baseline block below).
// Everything is computed in the browser from the same data as the Overview, so the page updates itself every daily refresh:
//  - data.js (UPDATED, TOTALS, SONGS), history.js (HIST_DATES/HIST_SONGS daily all-time totals; the site's snapshots start Nov 2, 2026,
//    so stream GAINS exist only from Nov 3, 2026 onward; the page says so and never claims full-year numbers),
//  - listeners.js (Jimin's monthly listeners from his Spotify profile), milestone-history.js MS_RECORDS (2026 crossings dated by reports).
// Uses node/format/longDate/songPageUrl (app.js), addDays/short/nextMilestone/dailyTotalOn/shortDate/coverImg (extra.js, pages2.js).
(function wrapped(){
  const root=document.getElementById('wrapped'); if(!root||typeof HIST_DATES==='undefined'||typeof SONGS==='undefined') return;
  const archive=root.dataset.archive==='2026';
  const currentYear=UPDATED>='2027-01-01'?UPDATED.slice(0,4):'2026';
  let YEAR=UPDATED.slice(0,4), H=HIST_DATES, HS=HIST_SONGS, tracks=SONGS.map(s=>s[0]);
  let records=typeof MS_RECORDS!=='undefined'?MS_RECORDS:[];
  let originalBase=typeof WRAPPED_BASE!=='undefined'?WRAPPED_BASE:null;
  let end=UPDATED;

  // The archive has its own copy of 2026 so later daily data cannot change it.
  if(archive){
    YEAR='2026';
    const saved=typeof WRAPPED_2026!=='undefined'?WRAPPED_2026:null;
    if(saved&&saved.frozen){
      H=saved.dates; HS=saved.history; tracks=saved.songs; records=saved.records; originalBase=saved.base; end=saved.end;
    }else{
      const rows=new Map();
      if(saved) saved.dates.forEach((d,i)=>{const row={};for(const t of Object.keys(saved.history))row[t]=saved.history[t][i];rows.set(d,row);});
      const cutoff=UPDATED<'2026-12-31'?UPDATED:'2026-12-31';
      HIST_DATES.forEach((d,i)=>{if(!d.startsWith('2026-')||d>cutoff)return;
        const row=rows.get(d)||{};
        for(const t of Object.keys(HIST_SONGS)){const v=HIST_SONGS[t][i];if(v!=null||!(t in row))row[t]=v;}
        rows.set(d,row);});
      H=[...rows.keys()].sort(); HS={};
      for(const row of rows.values())for(const t of Object.keys(row))HS[t]=[];
      H.forEach(d=>{const row=rows.get(d);for(const t of Object.keys(HS))HS[t].push(row[t]??null);});
      end=H[H.length-1];
      if(saved){tracks=[...saved.songs];if(UPDATED<'2027-01-01')for(const s of SONGS)if(!tracks.includes(s[0]))tracks.push(s[0]);
        records=saved.records;originalBase=saved.base;}
    }
  }

  const heading=document.querySelector('.site-header h1');
  if(heading)heading.textContent=YEAR+' Wrapped';
  document.querySelectorAll('.pagelinks a[href$="wrapped.html"]').forEach(a=>{a.textContent=currentYear+' Wrapped';});
  if(!archive){
    document.title=YEAR+" Wrapped · Archive of Jimin's Achievements | JIMERICA";
    const desc="Jimin's "+YEAR+" on Spotify: streams gained, top songs, best days and milestones from the JIMERICA daily archive. By @JIMERICA.";
    document.querySelectorAll('meta[name="description"],meta[property="og:description"]').forEach(m=>m.content=desc);
    const ot=document.querySelector('meta[property="og:title"]');if(ot)ot.content=document.title;
    const oa=document.querySelector('meta[property="og:image:alt"]');if(oa)oa.content='JIMERICA '+YEAR+' Wrapped page';
  }

  if(archive||YEAR>='2027'){
    const yearLink=document.createElement('p');yearLink.className='wr-year-link';
    const a=document.createElement('a');
    a.href=archive?'./wrapped.html':'./wrapped-2026.html';
    a.textContent=archive?(UPDATED>='2027-01-01'?'Back to '+currentYear+' Wrapped':'Back to current Wrapped'):'See Wrapped 2026';
    yearLink.append(a);root.before(yearLink);
  }
  if(!H.length)return;

  const previousEnd=(Number(YEAR)-1)+'-12-31';
  const newYear=!archive&&YEAR>='2027';
  let B=originalBase&&String(originalBase.date).startsWith(YEAR)&&originalBase.songs?originalBase:null;
  if(newYear){
    B=null;
    let prev=null;
    const j=H.indexOf(previousEnd);
    if(j>=0){
      const titles=originalBase&&originalBase.songs?Object.keys(originalBase.songs):tracks;
      prev={};for(const t of titles){const v=HS[t];if(v&&v[j]!=null)prev[t]=v[j];}
    }else if(YEAR==='2027'&&typeof WRAPPED_2026!=='undefined'&&WRAPPED_2026){
      const saved=WRAPPED_2026,k=saved.dates.indexOf(previousEnd);
      if(k>=0){prev={};for(const t of Object.keys(saved.base.songs)){const v=saved.history[t];if(v&&v[k]!=null)prev[t]=v[k];}}
    }
    if(prev&&Object.keys(prev).length)B={date:YEAR+'-01-01',previousEnd,songs:prev};
  }

  const d0=H.find(d=>d.startsWith(YEAR)); if(!d0)return;
  const prevIndex=newYear&&B?H.indexOf(previousEnd):-1;
  const i0=prevIndex>=0?prevIndex:H.indexOf(d0),i1=H.indexOf(end);
  if(i1<0||i1<=i0)return;
  const dailyOn=i=>{
    if(i<1||H[i-1]!==addDays(H[i],-1))return null;
    let sum=0,n=0;
    for(const t of Object.keys(HS)){const v=HS[t];if(v&&v[i]!=null&&v[i-1]!=null){sum+=v[i]-v[i-1];n++;}}
    return n?sum:null;
  };
  // Daily all-song gains on each date with a consecutive previous snapshot.
  const days=[];
  for(let i=i0+1;i<=i1;i++){const d=H[i];if(!d.startsWith(YEAR))continue;const v=dailyOn(i);if(v!=null)days.push([d,v]);}
  if(!days.length)return;
  const first=days[0][0],last=days[days.length-1][0],dailySum=days.reduce((a,x)=>a+x[1],0);
  const ia=newYear&&B?prevIndex:B?-1:H.indexOf(addDays(first,-1)),gains=[];
  for(const t of tracks){const v=HS[t];if(!v||v[i1]==null)continue;
    const b=B?B.songs[t]:v[ia];if(b==null)continue;gains.push([t,v[i1]-b,v[i1],b]);}
  gains.sort((a,b)=>b[1]-a[1]);
  const start=B?B.date:first,total=B?gains.reduce((a,g)=>a+g[1],0):dailySum;
  const diff=a=>Math.round((new Date(end+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
  const span=newYear&&B?diff(previousEnd):B?diff(start):Math.round((new Date(last+'T12:00:00')-new Date(first+'T12:00:00'))/864e5)+1;

  // Milestones crossed in the window.
  const crossed=[];
  for(const g of gains){const v=HS[g[0]];let n=g[3];
    while(true){const m=nextMilestone(n);if(m>g[2])break;n=m;
      let date=null,asOf=false,between=null;
      for(let i=Math.max(ia+1,1);i<=i1;i++){
        if(H[i].startsWith(YEAR)&&v[i]!=null&&v[i-1]!=null&&v[i-1]<m&&v[i]>=m){date=H[i];break;}}
      if(!date&&B){
        const r=records.find(r=>r.song===g[0]&&r.mark===m&&r.date.startsWith(YEAR)&&(!archive||r.date<=end));
        if(r){date=r.date;asOf=!!r.asOf;}
        else if(newYear){
          let lo=previousEnd,hi=end;
          for(let i=Math.max(prevIndex,0);i<=i1;i++){if(v[i]==null)continue;
            if(v[i]<m)lo=H[i];else{hi=H[i];break;}}
          between=[lo,hi];
        }else between=[B.date,H[0]];
      }
      crossed.push({song:g[0],mark:m,date,asOf,between});}}
  crossed.sort((a,b)=>(b.date||b.between[1]).localeCompare(a.date||a.between[1])||b.mark-a.mark);
  const best=[...days].sort((a,b)=>b[1]-a[1]).slice(0,3);
  const liveEnd=typeof liveAsOfDate==='function'?liveAsOfDate():end;
  const displayEnd=(archive||!liveEnd||liveEnd.slice(0,4)!==YEAR)?end:liveEnd;
  const dayRange=shortDate(first)+' – '+shortDate(last)+', '+last.slice(0,4);
  const range=shortDate(start)+' – '+shortDate(displayEnd)+', '+end.slice(0,4);
  const mk=(t,c,x)=>node(t,x,c);
  const card=(label,value,sub,cls)=>{const c=mk('div','wr-card'+(cls?' '+cls:''));c.append(mk('span','wr-label',label),mk('strong','wr-big',value));if(sub)c.append(mk('span','wr-sub',sub));return c;};
  const songLink=t=>{const a=mk('a','no-tr',t);a.href=songPageUrl(t)||('./song.html?id='+slug(t));return a;};
  const out=[];
  // Hero
  const hero=mk('section','wr-hero'); hero.id='wr-hero';
  hero.append(mk('p','wr-kicker',`${YEAR} Wrapped`),mk('h2','wr-title',`Jimin's ${YEAR} on Spotify`),
    mk('p','wr-range',`Streams gained ${range}`),mk('p','wr-hero-num',format(total)),
    mk('p','wr-hero-cap',`streams across his songs on Spotify in ${span} ${span===1?'day':'days'}`));
  out.push(hero);
  // Honest range note
  out.push(mk('p','caption wr-note',archive?
    `Counts run from ${longDate(start)} through ${longDate(end)}. Best day and Best days cover daily totals from ${dayRange}.`:
    newYear&&B?
    `Counts include every day from ${longDate(start)}, using each song's Spotify count on ${longDate(previousEnd)} as the starting point. The page updates every morning.`:
    B?`Counts start from each song's Spotify stream count on ${longDate(B.date)}, from an archived snapshot. JIMERICA's own daily totals begin ${longDate(first)} so Best day and Best days cover ${dayRange}. The page updates every morning.`
    :`JIMERICA started saving daily Spotify totals on ${longDate(d0)} so stream gains on this page start ${longDate(first)}. Earlier ${YEAR} days are not counted here. The page updates every morning.`));
  // Cards
  const grid=mk('section','wr-grid'); grid.id='wr-cards';
  const archiveTotals=archive?tracks.map(t=>HS[t]&&HS[t][i1]).filter(v=>v!=null):[];
  const archiveAsOf=`As of ${longDate(end)}`;
  grid.append(card('All-time streams',format(archive?archiveTotals.reduce((a,v)=>a+v,0):TOTALS.streams),archive?archiveAsOf:`As of ${liveAsOfLabel()}`,'gold'));
  // With the Jan 1 baseline the yearly average and the daily-snapshot cards cover different ranges, so each label names its range
  // and the Best day sits next to an average over the same Nov 3+ days (isaac found Best day < yearly average confusing).
  const addListeners=()=>{if(!archive&&typeof LISTENERS!=='undefined'&&LISTENERS.length){const L=LISTENERS[LISTENERS.length-1]; const P=LISTENERS.length>1&&LISTENERS[LISTENERS.length-2][0]===addDays(L[0],-1)?LISTENERS[LISTENERS.length-2]:null, dl=P?L[1]-P[1]:null;
    grid.append(card('Monthly listeners',format(L[1]),dl==null?`As of ${longDate(L[0])}`:`${dl>0?'+'+format(dl):dl<0?'−'+format(-dl):'No change'} since ${shortDate(P[0])}`));}};
  if(B){ grid.append(card(`${YEAR} daily average`,format(Math.round(total/span)),`${shortDate(start)} – ${shortDate(displayEnd)}`)); addListeners(); // keeps the same-range pair below on one row
    grid.append(card(`Daily average since ${shortDate(first)}`,format(Math.round(dailySum/days.length)),`${shortDate(first)} – ${shortDate(last)}`));
    if(best[0]) grid.append(card(`Best day since ${shortDate(first)}`,format(best[0][1]),longDate(best[0][0]))); }
  else{ grid.append(card('Daily average',format(Math.round(total/days.length)),`${shortDate(first)} – ${shortDate(last)}`));
    if(best[0]) grid.append(card('Best day',format(best[0][1]),longDate(best[0][0]))); addListeners(); }
  const billion=archive?archiveTotals.filter(v=>v>=1e9).length:SONGS.filter(s=>s[1]>=1e9).length; grid.append(card('Songs over 1B',String(billion),archive?archiveAsOf:`As of ${liveAsOfLabel()}`));
  if(crossed.length) grid.append(card('Milestones crossed',String(crossed.length),range));
  else if(!archive){const nx=msRows()[0]; if(nx){const c=card('Next milestone',short(nx[1]),null);const s=mk('span','wr-sub');s.append(songLink(nx[0][0]),` · est. ${longDate(estMilestoneDate(nx[2]))}`);c.append(s);grid.append(c);}}
  out.push(grid);
  // Top songs
  const top=mk('section','wr-top'); top.id='wr-top'; top.append(mk('h2',null,'Top songs'),mk('p','caption',`Most streams gained, ${range}`));
  const ol=mk('ol','wr-list');
  gains.slice(0,5).forEach((g,i)=>{const li=mk('li','wr-row');const im=typeof coverImg==='function'?coverImg(g[0],'cover-sm',44):null;
    const name=mk('span','wr-name');name.append(songLink(g[0]),mk('small',null,`${format(g[2])} total`));
    li.append(mk('span','wr-rank',String(i+1)));if(im)li.append(im);li.append(name,mk('strong','wr-val','+'+format(g[1])));ol.append(li);});
  top.append(ol); out.push(top);
  // Best days
  const bd=mk('section','wr-days'); bd.id='wr-days'; bd.append(mk('h2',null,'Best days'),mk('p','caption',`Biggest all-song days, ${dayRange}`));
  const ul=mk('ol','wr-list'); best.forEach((b,i)=>{const li=mk('li','wr-row');li.append(mk('span','wr-rank',String(i+1)),mk('span','wr-name',longDate(b[0])),mk('strong','wr-val','+'+format(b[1])));ul.append(li);});
  bd.append(ul);
  if(typeof svgChart==='function'){const w=mk('div','chart-wrap');w.append(svgChart(days.map(x=>x[0]),days.map(x=>x[1]),{kind:'bar',title:'Daily streams, all songs'}));bd.append(w);}
  out.push(bd);
  // Milestones
  const ms=mk('section','wr-ms'); ms.id='wr-ms'; ms.append(mk('h2',null,'Milestones'));
  const msl=mk('ul','wr-mlist');
  if(crossed.length) crossed.forEach(c=>{const li=mk('li');li.append(songLink(c.song),' ',mk('strong',null,'passed '+short(c.mark)),' ',mk('span','wr-date',c.date?(c.asOf?'as of ':'')+longDate(c.date):`between ${longDate(c.between[0])} and ${longDate(c.between[1])}`));msl.append(li);});
  else msl.append(mk('li','wr-none',`No round-number milestones were crossed ${range}.`));
  ms.append(mk('h3',null,`Crossed ${range}`),msl);
  if(typeof MS_RECORDS!=='undefined'||archive){const rec=records.filter(r=>r.date.startsWith(YEAR)&&(!archive||r.date<=end)&&(B?!r.song:r.date<first));
    if(rec.length){const rl=mk('ul','wr-mlist');rec.forEach(r=>{const li=mk('li');li.append(r.song?songLink(r.song):mk('span',null,r.artist),r.song?' ':': ',mk('strong',null,'passed '+short(r.mark)),' ',mk('span','wr-date',(r.asOf?'as of ':'')+longDate(r.date)));rl.append(li);});
      ms.append(mk('h3',null,B?`Also in ${YEAR}, as reported`:`Earlier in ${YEAR}, as reported`),rl);const p=mk('p','caption');p.append('Dated by news reports. Sources: ');const a=mk('a',null,'Achievements page');a.href='./achievements.html#milestone-history';p.append(a);ms.append(p);}}
  const nx=archive?null:msRows()[0]; if(nx){const p=mk('p','wr-next');p.append('Next up: ',songLink(nx[0][0]),` ${short(nx[1])}, est. ${longDate(estMilestoneDate(nx[2]))}`);ms.append(p);}
  out.push(ms);
  out.push(mk('p','caption wr-src',archive?(UPDATED>='2027-01-01'?`Final 2026 totals through ${longDate(end)}. Source: Spotify`:`2026 totals through ${longDate(end)}. Source: Spotify`):
    `Totals are live Spotify play counts as of ${liveAsOfLabel()}. Gains in this window use daily snapshots through ${longDate(displayEnd)}. Source: Spotify`));
  root.replaceChildren(...out);
})();
