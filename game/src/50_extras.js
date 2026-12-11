// ---------- extras: end-of-game summary + rematch, saved-game slots, phone board zoom ----------
{const st=document.createElement('style');st.textContent=`
.mod.xwide{max-width:min(1040px,100%)}
.sm-ban{display:flex;align-items:center;justify-content:center;gap:14px;padding:14px 16px;border-radius:14px;background:linear-gradient(160deg,#0d5a48,#0a3a2f);color:#fff;margin-bottom:14px}
.sm-ban .pc{width:54px;height:54px;flex:none}.sm-ban h3{color:#fff;margin:0}.sm-ban p{margin:2px 0 0;opacity:.85;font-size:14px}.sm-ban .trophy{font-size:34px;line-height:1}
.sm-grid{display:grid;gap:14px}
.sm-box{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.sm-box h4{margin:0 0 8px;font-size:14px;letter-spacing:.02em}
@media (min-width:860px){.sm-grid{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:stretch}.sm-r{display:flex;flex-direction:column}.sm-r .sm-ch{flex:1;display:flex;flex-direction:column;justify-content:center}}
.sm-l{display:flex;flex-direction:column;gap:14px}
.mod.xwide .sm-mb{position:sticky;bottom:-18px;background:var(--card);margin:14px -18px -18px;padding:12px 18px;border-top:1px solid var(--line);z-index:1}
.mod.xwide .sm-mb button{flex:0 1 auto;min-width:140px}.mod.xwide .sm-mb button:first-child{margin-inline-end:auto}
@media (max-width:600px){.mod.xwide .sm-mb{flex-wrap:nowrap;gap:6px}.mod.xwide .sm-mb button{min-width:0;flex:1 1 0;padding:6px 8px;font-size:13px;margin:0}.sm-ban .trophy{display:none}.mod .sm-aw{grid-template-columns:1fr 1fr}.mod.xwide .sm-mb button .ar{display:block;margin:0!important;font-size:.9em}.sm-box{padding:10px}}
.sm-t{width:100%;border-collapse:collapse;font-size:14px}.sm-t th{font-size:12px;color:var(--mute);font-weight:700;text-align:start;padding:4px 6px;border-bottom:1px solid var(--line)}
.sm-t td{padding:6px;border-bottom:1px solid var(--line);vertical-align:middle}.sm-t td.n{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}
.sm-t .who2{display:flex;align-items:center;gap:6px;font-weight:700}.sm-t .pc{width:24px;height:24px;flex:none}
.sm-t tr.out td{opacity:.5}
@media (max-width:520px){.sm-t th:nth-child(4),.sm-t td:nth-child(4),.sm-t th:nth-child(6),.sm-t td:nth-child(6){display:none}}.sm-rk{font:900 16px/1 "Playfair Display",serif}
.sm-ch svg{width:100%;height:auto;display:block}
.sm-aw{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.chip2{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border-radius:10px;background:var(--card);border:1px solid var(--line);border-inline-start:4px solid var(--c,#999);font-size:13px;line-height:1.3}
.chip2 .aw{font-size:11px;color:var(--mute);font-weight:700;text-transform:uppercase;letter-spacing:.04em}.chip2 .aw .ar{text-transform:none}.chip2 b{font-size:14px}
.sv-row{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
@media (max-width:480px){.sv-row{grid-template-columns:1fr}.sv-row .bt{justify-content:flex-start}}
.sv-row b{display:block}.sv-row small{color:var(--mute)}.sv-row .bt{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.sv-row .bt button{min-height:44px;padding:4px 12px;font-size:13px;background:#0d5a48;color:#fff}.sv-row .bt button.warn{background:var(--red)}
.sv-row .bt button.alt{background:transparent;color:var(--ink);border:2px solid var(--line)}
.sv-new{display:flex;gap:8px;margin-top:12px}.sv-new input{flex:1;font:inherit;font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);min-height:44px}
.sv-new button{background:var(--felt);color:#fff}.sv-cur{background:var(--bg);border-radius:12px;padding:8px 12px;margin-bottom:6px}
main.table{position:relative}
.bzw{width:min(100%,780px);display:flex;justify-content:center}
main.table.zm .bzw{overflow:auto;-webkit-overflow-scrolling:touch;max-height:78vh;display:block;border-radius:6px;overscroll-behavior:contain}
main.table.zm .board{width:220%;max-width:none}
.zbtn{flex:none;margin-inline-start:auto;display:none;align-items:center;gap:6px;min-height:44px;padding:4px 14px;border-radius:999px;background:var(--gold);color:#1b1404;box-shadow:0 4px 12px rgba(0,0,0,.3);font-size:13px}
.zbtn svg{width:20px;height:20px;display:block}.zbtn[aria-pressed=true]{background:#fff;color:#0d5a48}
@media (max-width:760px){.zbtn{display:flex}}
`;document.head.appendChild(st)}

// ---- summary ----
const AWARDS=[['rentIn','Biggest landlord','أكبر مالك'],['rentOut','Unlucky','الأقل حظًا'],['builds','Builder','البنّاء'],['jail','Jailbird','زبون السجن'],['trades','Deal maker','صانع الصفقات']];
function chartSVG(){
 const hist=(S.hist||[]).slice();hist.push(S.pl.map(q=>q.out?0:worth(q)));
 const W=520,H=300,L=40,R=86,Tp=12,B=26,n=hist.length,mx=Math.max(1500,...hist.flat())*1.08;
 const x=i=>L+(n<2?0:i*(W-L-R)/(n-1)),y=v=>Tp+(H-Tp-B)*(1-v/mx);
 let g='';
 for(let k=0;k<=4;k++){const v=mx*k/4,yy=y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-opacity=".12"/><text x="${L-4}" y="${yy+3}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${Math.round(v/100)/10}k</text>`}
 const step=Math.max(1,Math.ceil((n-1)/6));
 for(let i=0;i<n;i+=step)g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${lang==='ar'?a(i):i}</text>`;
 g+=`<text x="${(L+W-R)/2}" y="${H}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".55">${tl('Round','الجولة')}</text>`;
 const ends=[];
 S.pl.forEach((p,k)=>{const pts=hist.map((r,i)=>`${x(i).toFixed(1)},${y(r[k]||0).toFixed(1)}`).join(' ');
  g+=`<polyline points="${pts}" fill="none" stroke="${p.col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
  ends.push({k,y:y(hist[n-1][k]||0)})});
 ends.sort((p,q)=>p.y-q.y);for(let i=1;i<ends.length;i++)if(ends[i].y-ends[i-1].y<12)ends[i].y=ends[i-1].y+12;for(let i=ends.length-1;i>=0;i--)ends[i].y=Math.min(ends[i].y,i<ends.length-1?ends[i+1].y-12:H-B);
 ends.forEach(e=>{const p=S.pl[e.k],nmx=String(p.n).slice(0,11);g+=`<circle cx="${x(n-1)}" cy="${y(hist[n-1][e.k]||0)}" r="3" fill="${p.col}"/><text x="${x(n-1)+6}" y="${Math.min(H-B,e.y)+3}" font-size="12" font-weight="700" fill="${p.col}">${esc(nmx)}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${tl('Net worth by round','الثروة عبر الجولات')}">${g}</svg>`}
function showSummary(win,quiet){
 if(ANIM.on)return setTimeout(()=>showSummary(win,quiet),150); // open after the last move/money/bankrupt animation
 if(!quiet){SFX.play('win');confetti()}
 const rows=S.pl.map((p,k)=>({p,k,w:p.out?0:worth(p),props:S.own.filter(o=>o===k).length,
  hs:S.own.reduce((t,o,i)=>o===k&&S.h[i]<5?t+S.h[i]:t,0),ht:S.own.reduce((t,o,i)=>o===k&&S.h[i]===5?t+1:t,0)}))
  .sort((u,v)=>(u.p===win?-1:v.p===win?1:0)||(u.p.out-v.p.out)||(v.w-u.w));
 const tb=rows.map((r,i)=>`<tr class="${r.p.out?'out':''}"><td class="sm-rk">${i+1}</td><td><span class="who2">${tokHTML(r.p)}${nm(r.p)}</span></td>
  <td class="n">${r.p.out?T('Bankrupt','مفلس'):M(Math.round(r.w))}</td><td class="n">${M(Math.round(r.p.cash))}</td><td class="n">${r.props}</td><td class="n">${r.hs} / ${r.ht}</td></tr>`).join('');
 const aw=AWARDS.map(([key,en,ar])=>{let best=-1,bv=0;(S.stat||[]).forEach((s,k)=>{const v=(s&&s[key])||0;if(v>bv){bv=v;best=k}});
  if(best<0)return '';const p=S.pl[best],val=key==='rentIn'||key==='rentOut'?M(bv):T(bv,a(bv));
  return `<div class="chip2" style="--c:${p.col}"><span class="aw">${T(en,ar)}</span><b>${nm(p)}</b><span class="meta">${val}</span></div>`}).join('');
 const rd=S.limit?Math.min(S.round,S.limit):S.round;  // endTurn counts the round past the limit before timeUp
 open(`<div class="sm-ban"><span class="trophy" aria-hidden="true">🏆</span>${tokHTML(win)}<div><h3>${T(nm(win)+' wins!','فاز '+nm(win)+'!')}</h3>
  <p>${T(`After ${rd} round${rd>1?'s':''} · net worth ${sr(Math.round(worth(win)))}`,`بعد ${a(rd)} جولة · صافي الثروة ${sa(Math.round(worth(win)))}`)}</p></div></div>
  <div class="sm-grid"><div class="sm-l"><div class="sm-box"><h4>${T('Final standings','الترتيب النهائي')}</h4><table class="sm-t"><thead><tr><th>#</th><th>${T('Player','اللاعب')}</th><th class="n">${T('Net worth','الثروة')}</th><th class="n">${T('Cash','النقد')}</th><th class="n">${T('Lands','عقارات')}</th><th class="n">${T('Houses / hotels','منازل / فنادق')}</th></tr></thead><tbody>${tb}</tbody></table></div>
  ${aw?`<div class="sm-box"><h4>${T('Awards','الجوائز')}</h4><div class="sm-aw">${aw}</div></div>`:''}</div>
  <div class="sm-r"><div class="sm-box sm-ch"><h4>${T('Net worth by round','الثروة عبر الجولات')}</h4>${chartSVG()}</div></div></div>
  <div class="mb sm-mb"><button data-act="xrematch">${T('Rematch','مباراة جديدة بنفس اللاعبين')}</button><button class="alt" data-act="newgame">${T('New game','لعبة جديدة')}</button><button class="alt" data-act="close">${T('Close','إغلاق')}</button></div>`,'summary');$('mod').scrollTop=0}
const winner=()=>S.pl.filter(p=>!p.out).sort((x,y)=>worth(y)-worth(x))[0];
EXT_ACTS.push(x=>{if(x!=='xresults'||!S||!S.over)return false;const w=winner();if(w)showSummary(w,1);return true});
function rematch(){if(NET.on){showLobby();const er=$('nerr');if(er)er.innerHTML=T('Leave the room first to start a local game.','غادر الغرفة أولًا لبدء لعبة محلية.');return} // same as New game in a room
 const cfg=S.pl.map(p=>({n:p.n,cpu:p.cpu,lvl:p.cpu?p.lvl:undefined,dev:p.dev||null,k:Math.max(0,PCOL.indexOf(p.col)),t:p.tok}));
 S=newState(cfg,S.limit||0,rl());syncVis();UNDO=null;setActive('spg-state');close();
 say(`Rematch! ${nm(P())} goes first.`,`مباراة جديدة! يبدأ ${nm(P())}.`);busy=false;go()}

// ---- saved-game slots ----
const SLOT_IDX='spg-slots',MAXSLOT=6;
const slots=()=>{try{const v=JSON.parse(localStorage.getItem(SLOT_IDX)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}};
const setSlots=v=>{try{localStorage.setItem(SLOT_IDX,JSON.stringify(v))}catch(e){}};
try{const k=localStorage.getItem('spg-active');if(k&&k.startsWith('spg-slot-')&&slots().some(s=>s.key===k))SAVE_KEY=k}catch(e){}
const setActive=k=>{SAVE_KEY=k;try{localStorage.setItem('spg-active',k)}catch(e){}};
const fmtDate=t=>{try{return new Date(t).toLocaleString(lang==='ar'?'ar-SA':'en-GB',{dateStyle:'medium',timeStyle:'short'})}catch(e){return ''}};
let svConfirm=null;
function showSaves(){
 if(NET.on)return open(`<h3>${T('Saved games','الألعاب المحفوظة')}</h3><p>${T('Saved games are off during an online room — the room keeps its own save.','الحفظ متوقف أثناء الغرفة الأونلاين — الغرفة تحفظ اللعبة بنفسها.')}</p><div class="mb"><button data-act="close">${T('Close','إغلاق')}</button></div>`,'saves');
 const list=slots(),curName=SAVE_KEY==='spg-state'?T('Autosave','الحفظ التلقائي'):esc((list.find(s=>s.key===SAVE_KEY)||{}).name||'');
 const rows=list.map(s=>{const act=s.key===SAVE_KEY;
  const bt=svConfirm===s.key?`<button class="warn" data-act="xsdelok:${esc(s.key)}">${T('Delete','حذف')}</button><button class="alt" data-act="xsdelno">${T('Keep','إبقاء')}</button>`
   :`<button data-act="xsload:${esc(s.key)}" ${act?'disabled':''}>${act?T('Playing','قيد اللعب'):T('Load','تحميل')}</button><button class="alt" data-act="xsdel:${esc(s.key)}">${T('Delete','حذف')}</button>`;
  return `<div class="sv-row"><div><b>${esc(s.name)}</b><small>${esc(s.players||'')} · ${T('round '+(+s.round||1),'الجولة '+a(+s.round||1))} · ${esc(fmtDate(s.updated))}</small>${svConfirm===s.key?`<small><b>${T('Delete this saved game?','حذف هذه اللعبة المحفوظة؟')}</b></small>`:''}</div><div class="bt">${bt}</div></div>`}).join('');
 const def=tl('Game · ','لعبة، ')+fmtDate(Date.now());
 open(`<h3>${T('Saved games','الألعاب المحفوظة')}</h3>
  <div class="sv-cur">${T('Now playing','اللعبة الحالية')}: <b>${curName}</b>${S?` · ${T('round '+S.round,'الجولة '+a(S.round))}`:''}${SAVE_KEY!=='spg-state'?` <button class="tgl" style="min-height:34px;margin-inline-start:6px" data-act="xsauto">${T('Back to autosave','العودة للحفظ التلقائي')}</button>`:''}</div>
  ${rows||`<p class="meta">${T('No saved games yet.','لا توجد ألعاب محفوظة بعد.')}</p>`}
  ${S&&!S.over?`<div class="sv-new"><input id="svname" maxlength="30" value="${esc(def)}" aria-label="${tl('Save name','اسم الحفظ')}"><button data-act="xssave" ${list.length>=MAXSLOT?'disabled':''}>${T('Save','حفظ')}</button></div>
  <p class="meta">${list.length>=MAXSLOT?T('All 6 slots are full — delete one first.','جميع الخانات الست ممتلئة — احذف واحدة أولًا.'):T('Saves a copy you can come back to. Up to 6 slots.','يحفظ نسخة يمكنك العودة إليها. حتى ٦ خانات.')}</p>`:''}
  <div class="mb"><button class="alt" data-act="close">${T('Close','إغلاق')}</button></div>`,'saves')}
function slotSave(){const list=slots();if(list.length>=MAXSLOT||!S)return;const el=$('svname'),name=((el&&el.value)||'').trim()||tl('Game','لعبة');
 const key='spg-slot-'+Date.now().toString(36);
 try{localStorage.setItem(key,JSON.stringify(S))}catch(e){return}
 list.unshift({key,name,players:S.pl.map(p=>p.n).join(', '),round:S.round,updated:Date.now()});setSlots(list);setActive(key);showSaves()}
function slotLoad(key){let s=null;try{s=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
 if(!s||!s.pl)return showSaves();
 S=s;S.trade=null;S.seq=S.seq||0;S.stat=S.stat||S.pl.map(()=>({}));S.hist=S.hist||[S.pl.map(q=>q.cash)];S.decl=S.decl||{};
 setActive(key);syncVis();UNDO=null;busy=false;close();say(`Loaded saved game.`,`تم تحميل اللعبة المحفوظة.`);go()}
function slotTouch(){if(SAVE_KEY==='spg-state'||!S)return;const list=slots(),s=list.find(x=>x.key===SAVE_KEY);if(!s)return;
 s.round=S.round;s.updated=Date.now();s.players=S.pl.map(p=>p.n).join(', ');setSlots(list)}
const toAuto=()=>{setActive('spg-state');let s=null;try{s=JSON.parse(localStorage.getItem('spg-state')||'null')}catch(e){}
 if(s&&s.pl){S=s;S.trade=null;syncVis();UNDO=null;busy=false;close();go();return true}return false};
EXT_ACTS.push((x)=>{
 if(x==='xrematch'){rematch();return true}
 if(x==='xsaves'){svConfirm=null;showSaves();return true}
 if(x==='xssave'){slotSave();return true}
 if(x==='xsauto'){if(!toAuto())showSaves();return true}
 if(x==='xsdelno'){svConfirm=null;showSaves();return true}
 if(x.startsWith('xsload:')){slotLoad(x.slice(7));return true}
 if(x.startsWith('xsdel:')){svConfirm=x.slice(6);showSaves();return true}
 if(x.startsWith('xsdelok:')){const k=x.slice(8);try{localStorage.removeItem(k)}catch(e){}setSlots(slots().filter(s=>s.key!==k));
  svConfirm=null;if(SAVE_KEY===k&&toAuto())return true;showSaves();return true}
 if(x==='xzoom'){zoomOn=!zoomOn;try{localStorage.setItem('spg-zoom',zoomOn?'1':'0')}catch(e){}applyZoom();return true}
 return false});

// ---- phone board zoom ----
let zoomOn=false,zLast='';try{zoomOn=localStorage.getItem('spg-zoom')==='1'}catch(e){}
function applyZoom(){const t=document.querySelector('main.table'),b=$('zbtn');if(!t)return;t.classList.toggle('zm',zoomOn);
 if(b){b.setAttribute('aria-pressed',zoomOn);b.title=zoomOn?'Zoom out · تصغير':'Zoom in · تكبير'}if(zoomOn)followToken(false)}
function followToken(smooth){if(!zoomOn)return;const w=document.querySelector('.bzw'),c=document.querySelector('#board .cell.here');if(!w||!c)return;
 const wr=w.getBoundingClientRect(),cr=c.getBoundingClientRect();
 w.scrollTo({left:w.scrollLeft+cr.left-wr.left-(wr.width-cr.width)/2,top:w.scrollTop+cr.top-wr.top-(wr.height-cr.height)/2,behavior:smooth?'smooth':'auto'})}
(()=>{const bd=$('board'),t=document.querySelector('main.table');if(!bd||!t)return;
 const w=document.createElement('div');w.className='bzw';bd.parentNode.insertBefore(w,bd);w.appendChild(bd);
 const zb=document.createElement('button');zb.id='zbtn';zb.className='zbtn';zb.dataset.act='xzoom';
 zb.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>${T('Zoom','تكبير')}`;
 (document.querySelector('.bstrip')||t).appendChild(zb);
 const row=document.querySelector('.row2');if(row){const sb=document.createElement('button');sb.dataset.act='xsaves';sb.innerHTML=`${T('Saved games','الألعاب المحفوظة')}`;row.appendChild(sb)}
 applyZoom()})();
EXT_RENDER.push(()=>{slotTouch();const sb=document.querySelector('.row2 [data-act=xsaves]');if(sb){sb.disabled=!!NET.on;sb.title=NET.on?tlb('Not available in online rooms','غير متاح في الغرف الأونلاين'):''}
 const h=document.querySelector('#board .cell.here'),hk=h?h.id:'';if(hk!==zLast){zLast=hk;followToken(true)}}); // recentre only when the token moves, so a panned board stays put
