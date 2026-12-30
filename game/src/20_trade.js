// ===== Auctions + trading (owned by the auction/trade helper) =====
const sfx=n=>{try{SFX.play(n)}catch(e){}};
const ownsIn=(pid,g)=>grp(g).filter(j=>S.own[j]===pid).length;
const pname=i=>({en:D.sp[i].en,ar:D.sp[i].ar});
const humans=()=>S.pl.filter(q=>!q.out&&!q.cpu).length;
const LVL=pid=>(S.pl[pid]&&S.pl[pid].lvl)||'normal';
const mfee=ids=>ids.reduce((t,i)=>t+(S.m[i]?Math.ceil(D.sp[i].price/2*0.1):0),0); // official 10% fee when a mortgaged property changes hands
const st_=(pid,k)=>{try{stat(pid,k)}catch(e){}};
const waitTxt=pid=>T(`Waiting for ${nm(S.pl[pid])}…`,`بانتظار ${nm(S.pl[pid])}…`);
let aucSig='',trSig='';
const tradable=(pid,i)=>S.own[i]===pid&&(D.sp[i].t!=='p'||grp(D.sp[i].g).every(j=>!S.h[j]));
(()=>{const st=document.createElement('style');st.textContent=`
.auc-st{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:10px 0;padding:10px 12px;border-radius:12px;background:var(--bg)}
.auc-st .big{font:900 24px/1.1 Cairo;font-variant-numeric:tabular-nums;white-space:nowrap}
.auc-who{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.auc-who span{padding:4px 10px;border-radius:20px;font-size:13px;font-weight:700;border:2px solid var(--line)}
.auc-who span.now{border-color:var(--gold);background:#fff3cf;color:#3a2a00}.auc-who span.gone{opacity:.4;text-decoration:line-through}
.auc-deed .dic{display:none!important}.auc-cash{font-size:14px;color:var(--mute)}
.auc-grid{display:grid;gap:14px;align-items:start}
@media (min-width:720px){.auc-grid{grid-template-columns:270px minmax(0,1fr)}}
@media (max-width:719px){.auc-side{order:-1}} /* phones: bidding first, deed below */
.auc-deed .deed td{padding:3px 8px;font-size:13px}.auc-deed .dh{padding:6px}.auc-deed .dh .n{font-size:19px}.auc-deed .df{font-size:12px;padding:6px 8px}
.auc-side .auc-st{margin-top:0}.auc-side .mb button{min-width:70px}
.auc-tm{margin:10px 0 0}.auc-tm .bar{height:8px;border-radius:6px;background:var(--line);overflow:hidden}.auc-tm .bar i{display:block;height:100%;background:#0d5a48;transition:width .25s linear}
.auc-tm.low .bar i{background:var(--red)}.auc-tm .t{font-size:13px;font-weight:700;margin-bottom:4px;font-variant-numeric:tabular-nums}
.tb-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;margin-top:8px}
.tb-col{border:1px solid var(--line);border-radius:12px;padding:10px}
.tb-col h4{margin:0 0 6px;font-size:15px}
.tb-p{display:flex;align-items:center;gap:8px;width:100%;text-align:start;background:transparent;color:var(--ink);border:2px solid var(--line);margin:4px 0;padding:6px 10px;min-height:44px;font-weight:600}
.tb-p[aria-pressed=true]{border-color:#0d5a48;background:light-dark(#e3f2ea,#14352b)}
.tb-p .sw{width:10px;height:26px;border-radius:2px;flex:none}.tb-p small{display:block;color:var(--mute);font-weight:400}
.tb-cash{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:8px}
.tb-cash b{min-width:86px;font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-cash input{font-size:16px;min-height:44px}  /* under 16px iOS zooms the page */
.tb-cash button{min-height:44px;min-width:44px;padding:2px 8px;font-size:13px;background:var(--line);color:var(--ink)}
.tr-sum{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start;margin:10px 0}
.tr-sum>div{border:1px solid var(--line);border-radius:12px;padding:8px 10px;font-size:14px}
.tr-sum .arrow{align-self:center;font-weight:900;font-size:20px}
.tr-sum ul{margin:4px 0 0;padding-inline-start:18px}`;document.head.appendChild(st)})();

// ---------- AUCTIONS ----------
let aucTimer=null;
const AUC_SECS=15;let aucClock=null,aucClockSig='',aucDeadline=0; // per-bidder countdown for humans; auto-pass at 0
function aucClockStop(){clearInterval(aucClock);aucClock=null;aucClockSig=''}
function aucClockStart(pid){if(aucClockSig===aucSig&&aucClock)return;aucClockStop();aucClockSig=aucSig;aucDeadline=Date.now()+AUC_SECS*1000;
 const tick=()=>{const el=$('auct');const left=Math.max(0,aucDeadline-Date.now());
  if(el){const sec=Math.ceil(left/1000);el.classList.toggle('low',sec<=5);el.querySelector('i').style.width=(left/(AUC_SECS*10))+'%';el.querySelector('.t').innerHTML=T(`${sec}s left to bid`,`${a(sec)} ث متبقية للمزايدة`)}
  if(left<=0){const sig=aucClockSig;aucClockStop();if(S&&S.auc&&aucSig===sig&&aucBidder()===pid&&NET.mine(pid)&&!srv())aucAct(pid,0)}};
 tick();aucClock=setInterval(tick,250)}
function aucValue(pid,i){const s=D.sp[i];let v=s.price;
 const L=LVL(pid);
 if(s.t==='p'){const mine=ownsIn(pid,s.g);if(mine>0)v*=L==='hard'?1.6*1.3:1.6;if(S.pl.some((q,k)=>k!==pid&&!q.out&&ownsIn(k,s.g)>=2))v*=L==='hard'?1.5:1.25}
 else if(s.t==='st')v*=1+.3*cnt(pid,'st');else if(s.t==='ut')v*=1+.4*cnt(pid,'ut');
 if(L==='easy')v*=.8;
 return Math.round(v*(0.9+Math.random()*0.2))}
function startAuction(i){
 const order=[];for(let k=1;k<=S.pl.length;k++){const id=(S.cur+k)%S.pl.length;if(!S.pl[id].out)order.push(id)}
 const val={};order.forEach(id=>{if(S.pl[id].cpu)val[id]=aucValue(id,i)});
 S.auc={i,bid:0,lead:-1,in:order,turn:0,val};S.ph='auction';S.offer=null;
 const s=D.sp[i];say(`Auction for ${s.en} — bidding starts.`,`مزاد على ${s.ar} — بدأت المزايدة.`);sfx('bid');
 go();}
const aucBidder=()=>{const A=S.auc;return A.in[A.turn%A.in.length]};
const aucOver=()=>{const A=S.auc;return !A.in.length||(A.in.length===1&&A.lead===A.in[0])};
function aucAct(pid,step){const A=S.auc;if(!A||aucBidder()!==pid)return;const s=D.sp[A.i],q=S.pl[pid],idx=A.turn%A.in.length;
 if(step>0&&A.bid+step<=q.cash){A.bid+=step;A.lead=pid;A.turn=idx+1;sfx('bid');
  say(`${nm(q)} bids ${sr(A.bid)} for ${s.en}.`,`${nm(q)} يزايد بـ${sa(A.bid)} على ${s.ar}.`)}
 else{A.in.splice(idx,1);A.turn=idx;say(`${nm(q)} passes.`,`${nm(q)} ينسحب.`)}
 save();aucNext()}
function aucNext(){const A=S.auc;if(!A)return;
 if(aucOver())return aucEnd();
 if(A.in.length&&aucBidder()===A.lead)A.turn++;  // safety: the leader never bids against themself
 go()}
function aucSchedule(){const A=S.auc;if(!A||aucTimer||aucOver()||!NET.runsCpu())return;const pid=aucBidder();if(!S.pl[pid].cpu)return;
 aucTimer=setTimeout(()=>{aucTimer=null;if(!S.auc||aucBidder()!==pid||!S.pl[pid].cpu)return;aucAct(pid,cpuBidStep(pid))},pace(humans()?650:220))}
function cpuBidStep(pid){const A=S.auc,q=S.pl[pid];let max=Math.min(A.val[pid]??aucValue(pid,A.i),q.cash-80);
 for(const st of [100,50,10]){const nb=A.bid+st;if(nb<=max&&(st===10||nb<=max*(st===100?.7:.85)))return st}return 0}
function aucEnd(){const A=S.auc,s=D.sp[A.i];clearTimeout(aucTimer);aucTimer=null;
 if(A.lead>=0){const w=S.pl[A.lead];w.cash-=A.bid;S.own[A.i]=A.lead;sfx('sold');
  say(`${nm(w)} wins the auction: ${s.en} for ${sr(A.bid)}.`,`${nm(w)} فاز بالمزاد: ${s.ar} بـ${sa(A.bid)}.`)}
 else say(`No bids — ${s.en} stays with the bank.`,`لا مزايدات — تبقى ${s.ar} مع البنك.`);
 if(A.lead>=0)st_(A.lead,'auctions');S.auc=null;aucSig='';aucClockStop();if(['auction'].includes($('ov').dataset.k))close();
 if(S.aucQ){if(S.aucQ.length)return startAuction(S.aucQ.shift());delete S.aucQ;return endTurn()} // bankrupt player's lands: next one, then the next turn
 finish()}
function showAuc(){const A=S.auc;if(!A)return;const s=D.sp[A.i],pid=aucBidder(),q=S.pl[pid],me=!q.cpu&&NET.mine(pid)&&!aucOver();aucSig=JSON.stringify([A.i,A.bid,A.lead,A.in,A.turn]);
 const ord=[];for(let k=1;k<=S.pl.length;k++){const id=(S.cur+k)%S.pl.length;if(!S.pl[id].out)ord.push(id)}
 const chips=ord.map(id=>`<span class="${id===pid?'now':''} ${A.in.includes(id)?'':'gone'}">${nm(S.pl[id])}${id===A.lead?' ★':''}</span>`).join('');
 const hand=!NET.on&&me&&pid!==S.cur&&humans()>1?`<p class="meta">${T(`Hand the device to ${nm(q)}.`,`أعطِ الجهاز لـ${nm(q)}.`)}</p>`:'';
 const steps=[10,50,100].map(st=>`<button data-act="aub${st}" ${me&&A.bid+st<=q.cash?'':'disabled'}>${T('+'+st,'+'+a(st))}</button>`).join('');
 open(`<h3>${T('Auction','مزاد')}</h3><div class="auc-grid"><div class="auc-deed">${deedHTML(A.i)}</div><div class="auc-side">
 <div class="auc-st"><div><div class="meta">${T('High bid','أعلى عرض')}</div><div class="big">${M(A.bid)}</div></div><div style="text-align:end"><div class="meta">${T('Leader','المتصدّر')}</div><b>${A.lead>=0?nm(S.pl[A.lead]):T('No bids yet','لا عروض بعد')}</b></div></div>
 <div class="auc-who">${chips}</div>
 <div style="margin:8px 0"><b>${T(`${nm(q)}'s turn to bid`,`دور ${nm(q)} في المزايدة`)}</b><div class="auc-cash">${q.cpu?T('Thinking…','يفكّر…'):me?`<b>${M(q.cash)}</b> ${T('available','متاح')}`:waitTxt(pid)}</div></div>${hand}
 ${me?`${NET.on?'<div class="auc-tm" id="auct"><div class="t"></div><div class="bar"><i></i></div></div>':''}<div class="mb">${steps}<button class="alt" data-act="aupass">${T('Pass','انسحاب')}</button></div>`:''}</div></div>`,'auction');
 if(me&&NET.on)aucClockStart(pid);else aucClockStop()}  // countdown only online, where others wait on this bidder

// ---------- TRADING ----------
const ownAfter=t=>{const o=S.own.slice();t.give.forEach(i=>o[i]=t.to);t.get.forEach(i=>o[i]=t.from);return o};
function propVal(pid,i,receiving,after){const s=D.sp[i],L=LVL(pid);let v=S.m[i]?s.price/2:s.price;
 if(s.t==='p'){const g=grp(s.g);
  if(receiving){if(g.every(j=>after[j]===pid))v*=L==='hard'?3.9:3}
  else{if(ownsIn(pid,s.g)>=2)v*=2.5;const other=after[i];if(g.every(j=>after[j]===other))v*=L==='hard'?4.5:3}}  // completing a rival's set: worth far more than its price
 else if(s.t==='st')v*=receiving?1+.25*S.own.filter((o,j)=>after[j]===pid&&D.sp[j].t==='st').length:1+.25*(cnt(pid,'st')-1);
 return v}
// evaluate trade t from the point of view of CPU player `pid` (either side)
function cpuEval(pid,t){const after=ownAfter(t),isTo=pid===t.to;
 const recvIds=isTo?t.give:t.get,giveIds=isTo?t.get:t.give,cashIn=isTo?t.cashGive:t.cashGet,cashOut=isTo?t.cashGet:t.cashGive;
 const L=LVL(pid),fee=mfee(recvIds);
 const gain=recvIds.reduce((s,i)=>s+propVal(pid,i,true,after),0)+cashIn,lose=giveIds.reduce((s,i)=>s+propVal(pid,i,false,after),0)+cashOut+fee;
 if((cashOut>0||fee>0)&&S.pl[pid].cash-cashOut+cashIn-fee<50)return{ok:false,why:['That would leave me short of cash.','هذا سيتركني بلا نقد كافٍ.']};
 if(giveIds.some(i=>D.sp[i].t==='p'&&ownsIn(pid,D.sp[i].g)>=2)&&gain<lose*1.1)return{ok:false,why:['That breaks up a colour set I\'m building.','هذا يفكّك مجموعة أبنيها.']};
 if(gain-lose>=lose*(({easy:0,normal:0.1,hard:0.25}[L]??0.1)+(Math.sin(pid*12.9898+S.round*78.233)*43758.5453%1+1)%1*.15))return{ok:true}; // hidden margin, fixed per computer per round: resending a declined offer can't roll a yes
 return{ok:false,why:['Not enough value for me.','العرض غير كافٍ بالنسبة لي.']}}
const liq=ids=>ids.reduce((s,i)=>s+(S.m[i]?0:D.sp[i].price/2),0); // what the lands would raise (as in worth())
function tradeValid(t){const a1=S.pl[t.from],b1=S.pl[t.to];if(!a1||!b1||a1.out||b1.out)return false;
 // a player in debt may only trade if it doesn't lower what they can raise, so they can't gift it all away from the creditor
 if(S.ph==='debt'&&(t.from===S.cur?t.cashGet-t.cashGive-mfee(t.get)+liq(t.get)-liq(t.give):t.to===S.cur?t.cashGive-t.cashGet-mfee(t.give)+liq(t.give)-liq(t.get):0)<0)return false;
 return t.give.every(i=>tradable(t.from,i))&&t.get.every(i=>tradable(t.to,i))&&a1.cash>=t.cashGive&&b1.cash>=t.cashGet
  &&a1.cash-t.cashGive+t.cashGet>=mfee(t.get)&&b1.cash-t.cashGet+t.cashGive>=mfee(t.give)}
const listNames=(ids,ar)=>ids.length?ids.map(i=>ar?D.sp[i].ar:D.sp[i].en).join(ar?'، ':', '):'';
function tradeText(t){const parts=(ids,c,ar)=>[listNames(ids,ar),c?(ar?sa(c):sr(c)):''].filter(Boolean).join(ar?' + ':' + ')||(ar?'لا شيء':'nothing');
 return [`${nm(S.pl[t.from])} gives ${parts(t.give,t.cashGive)} ⇄ ${nm(S.pl[t.to])} gives ${parts(t.get,t.cashGet)}.`,
  `${nm(S.pl[t.from])} يعطي ${parts(t.give,t.cashGive,1)} ⇄ ${nm(S.pl[t.to])} يعطي ${parts(t.get,t.cashGet,1)}.`]}
function feeLine(t){const fa=mfee(t.get),fb=mfee(t.give);if(!fa&&!fb)return '';
 const one=(pid,f)=>f?T(`${nm(S.pl[pid])} pays ${sr(f)}`,`${nm(S.pl[pid])} يدفع ${sa(f)}`):'';
 return `<p class="meta"><b>${T('Mortgage fee (10% to the bank)','رسوم الرهن (١٠٪ للبنك)')}:</b> ${[one(t.from,fa),one(t.to,fb)].filter(Boolean).join(' · ')}</p>`}
function applyTrade(t){const fa=mfee(t.get),fb=mfee(t.give);t.give.forEach(i=>S.own[i]=t.to);t.get.forEach(i=>S.own[i]=t.from);
 S.pl[t.from].cash+=t.cashGet-t.cashGive-fa;S.pl[t.to].cash+=t.cashGive-t.cashGet-fb;UNDO=null;sfx('coin');st_(t.from,'trades');st_(t.to,'trades');
 const [en,ar]=tradeText(t);say('Trade done: '+en,'تمّت الصفقة: '+ar);
 if(fa||fb)say(`Mortgage fees paid to the bank: ${[fa?nm(S.pl[t.from])+' '+sr(fa):'',fb?nm(S.pl[t.to])+' '+sr(fb):''].filter(Boolean).join(', ')}.`,`رسوم رهن مدفوعة للبنك: ${[fa?nm(S.pl[t.from])+' '+sa(fa):'',fb?nm(S.pl[t.to])+' '+sa(fb):''].filter(Boolean).join('، ')}.`)}
function transfer(i,from,to,price){applyTrade({from:to,to:from,give:[],get:[i],cashGive:price,cashGet:0})}
// resolve a proposal: returns true if it waits for a human answer
function proposeTrade(t){
 if(!tradeValid(t))return false;
 const tgt=S.pl[t.to];
 if(tgt.cpu&&!NET.runsCpu()){S.trade=t;sfx('click');go();return true}
 if(tgt.cpu){const r=cpuEval(t.to,t);
  if(!t.cpuInit)toast(r.ok?`${nm(tgt)} accepted your trade.`:`${nm(tgt)} declined: ${r.why[0]}`,r.ok?`${nm(tgt)} قبل صفقتك.`:`${nm(tgt)} رفض: ${r.why[1]}`);  // the dialog closes, so say how it went
  if(r.ok){applyTrade(t)}else{if(t.cpuInit)S.decl[t.from+'-'+t.key]=S.round+(LVL(t.from)==='hard'?2:4);
   say(`${nm(tgt)} declined the trade: ${r.why[0]}`,`${nm(tgt)} رفض الصفقة: ${r.why[1]}`);sfx('click')}
  return false}
 S.trade=t;sfx('click');go();return true}
function cpuTradeTurn(){const pid=S.cur,me=S.pl[pid],L=LVL(pid);if(!NET.runsCpu())return false;if(L==='easy'&&Math.random()>.15)return false;
 const extra=L==='hard'?80:200,cool=L==='hard'?2:4;
 for(let g=0;g<8;g++){const ids=grp(g),miss=ids.filter(j=>S.own[j]!==pid);if(ids.length<2||miss.length!==1)continue;
  const i=miss[0],o=S.own[i];if(o<0||o===pid||S.pl[o].out||ids.some(j=>S.h[j])||(S.decl[pid+'-'+i]||0)>=S.round)continue;
  const want=Math.ceil(D.sp[i].price*(S.pl[o].cpu?3.8:2)/10)*10+50;let t=null; // a computer seller wants ~3.3-3.75x for a set-completing lot (propVal)
  if(me.cash>=want+extra)t={from:pid,to:o,give:[],get:[i],cashGive:want,cashGet:0};
  else{const spare=S.own.map((ow,j)=>ow===pid&&tradable(pid,j)&&!(D.sp[j].t==='p'&&(D.sp[j].g===g||ownsIn(pid,D.sp[j].g)>=2||grp(D.sp[j].g).every(k=>k===j||S.own[k]===o)))?j:-1).filter(j=>j>=0).sort((x,y)=>D.sp[y].price-D.sp[x].price)[0];
   if(spare!==undefined){const c=Math.max(0,Math.ceil((want-D.sp[spare].price)/10)*10);if(me.cash>=c+150)t={from:pid,to:o,give:[spare],get:[i],cashGive:c,cashGet:0}}}
  if(!t)continue;t.cpuInit=true;t.key=i;
  if(S.pl[o].cpu){proposeTrade(t);return false}
  return proposeTrade(t)}
 return false}
function showTrade(){const t=S.trade;if(!t)return;const A=S.pl[t.from],B=S.pl[t.to],me=!B.cpu&&NET.mine(t.to);trSig=JSON.stringify(t);
 const box=(p,ids,c)=>`<div><b>${nm(p)}</b> ${T('gives','يعطي')}<ul>${ids.map(i=>`<li>${D.sp[i].en} <span class="ar">${D.sp[i].ar}</span>${S.m[i]?' · '+T('mortgaged','مرهون'):''}</li>`).join('')}${c?`<li>${M(c)}</li>`:''}${!ids.length&&!c?`<li>${T('nothing','لا شيء')}</li>`:''}</ul></div>`;
 open(`<h3>${T('Trade offer','عرض تبادل')}</h3><p>${T(`${nm(A)} proposes a trade to ${nm(B)}.`,`${nm(A)} يعرض صفقة على ${nm(B)}.`)}</p>
 <div class="tr-sum">${box(A,t.give,t.cashGive)}<div class="arrow">⇄</div>${box(B,t.get,t.cashGet)}</div>
 ${peekBtn()}${feeLine(t)}${me?(NET.on?'':`<p class="meta">${T(`Hand the device to ${nm(B)} to decide.`,`أعطِ الجهاز لـ${nm(B)} ليقرّر.`)}</p>`)+`<div class="mb"><button data-act="tyes">${T('Accept','قبول')}</button><button class="alt" data-act="tcounter">${T('Counter-offer','عرض مضاد')}</button><button class="alt" data-act="tno">${T('Decline','رفض')}</button></div>`:`<p><b>${B.cpu?T(`${nm(B)} is thinking…`,`${nm(B)} يفكّر…`):waitTxt(t.to)}</b></p>${!A.cpu&&NET.mine(t.from)?`<div class="mb"><button class="alt" data-act="tcancel">${T('Withdraw offer','اسحب العرض')}</button></div>`:''}`}`,'trade')}

// trade builder for the current human player
let TB=null;
const canTradeNow=()=>S&&!S.over&&!P().cpu&&NET.mine(S.cur)&&['roll','end','debt'].includes(S.ph)&&!S.trade&&!S.auc;
// builder still usable? (a counter-offer is built by the player who received the offer, possibly off-turn)
const builderOk=()=>TB&&S&&!S.over&&(TB.counter?S.trade&&S.trade.ctr:!S.trade)&&!S.auc&&!S.pl[TB.from].out&&!S.pl[TB.from].cpu&&NET.mine(TB.from)&&(TB.from!==S.cur||['roll','end','debt'].includes(S.ph));
const ctrTB=t=>({from:t.to,to:t.from,give:new Set(t.get),get:new Set(t.give),cg:t.cashGet,ct:t.cashGive,counter:true}); // counter-offer starts from the offer, sides swapped
function openBuilder(partner,getIds){const me=S.cur;const others=S.pl.map((q,k)=>k).filter(k=>k!==me&&!S.pl[k].out);if(!others.length)return;
 TB={from:me,to:others.includes(partner)?partner:others[0],give:new Set(),get:new Set(getIds||[]),cg:0,ct:0};showBuilder()}
function showBuilder(){const me=TB.from,P0=S.pl[me],Q=S.pl[TB.to];
 const others=TB.counter?[TB.to]:S.pl.map((q,k)=>k).filter(k=>k!==me&&!S.pl[k].out);
 const rows=(pid,set,pre)=>{const ids=S.own.map((o,i)=>tradable(pid,i)?i:-1).filter(i=>i>=0);
  return ids.length?ids.map(i=>`<button class="tb-p" data-act="${pre}${i}" aria-pressed="${set.has(i)}"><span class="sw" style="background:${D.sp[i].color||'#333'}"></span><span>${D.sp[i].en} <span class="ar">${D.sp[i].ar}</span><small>${M(D.sp[i].price)}${S.m[i]?' · '+T('mortgaged','مرهون'):''}</small></span></button>`).join(''):`<p class="meta">${T('No tradable properties.','لا عقارات قابلة للتبادل.')}</p>`};
 const cash=(side,v,max)=>`<div class="tb-cash"><b>${T('Cash','نقد')}</b><input type="number" inputmode="numeric" min="0" max="${max}" step="10" value="${v}" data-cash="${side}" aria-label="Cash amount · مبلغ النقد" style="width:6.5em">${[-100,-50,-10,10,50,100].map(d=>`<button data-act="trc${side}${d}" ${v+d<0||v+d>max?'disabled':''}>${d>0?'+':''}${d}</button>`).join('')}</div>`;
 const empty=!TB.give.size&&!TB.get.size&&!TB.cg&&!TB.ct,fl=feeLine({from:me,to:TB.to,give:[...TB.give],get:[...TB.get]});
 open(`<h3>${TB.counter?T('Counter-offer','عرض مضاد'):T('Propose a trade','اقترح صفقة')}</h3>${TB.counter?`<p class="meta">${T(`Edit the deal, then send it back to ${nm(Q)}.`,`عدّل الصفقة ثم أرسلها إلى ${nm(Q)}.`)}</p>`:''}
 <p class="meta">${T('Trade with','التبادل مع')}</p><div class="mb">${others.map(k=>`<button class="tgl" data-act="trp${k}" aria-pressed="${k===TB.to}">${nm(S.pl[k])}</button>`).join('')}</div>
 <div class="tb-cols"><div class="tb-col"><h4>${T('You give','تعطي')}</h4>${rows(me,TB.give,'trg')}${cash('g',TB.cg,P0.cash)}</div>
 <div class="tb-col"><h4>${T(`${nm(Q)} gives`,`${nm(Q)} يعطي`)}</h4>${rows(TB.to,TB.get,'trt')}${cash('t',TB.ct,Q.cash)}</div></div>
 ${fl}<p class="meta">${T('Properties in colour sets with buildings can\'t be traded. Mortgages stay with the property; whoever receives a mortgaged property pays the bank 10% of its mortgage.','لا يمكن تبادل عقارات من مجموعة فيها مبانٍ. يبقى الرهن مع العقار، ومن يستلم عقارًا مرهونًا يدفع للبنك ١٠٪ من قيمة رهنه.')}</p>
 ${peekBtn()}<div class="mb"><button data-act="trgo" ${empty?'disabled':''}>${TB.counter?T('Send counter-offer','أرسل العرض المضاد'):T('Propose','اعرض الصفقة')}</button><button class="alt" data-act="trx">${T('Cancel','إلغاء')}</button></div>`,'tradeb')}

EXT_ACTS.push((x,b)=>{
 if(!S)return false;
 // auction
 if(x.startsWith('au')){const A=S.auc;if(!A)return true;const pid=aucBidder();if(S.pl[pid].cpu||!NET.mine(pid))return true;
  if(x==='aupass')aucAct(pid,0);else{const st=+x.slice(3);if(st)aucAct(pid,st)}return true}
 // trade answer
 if((x==='tyes'||x==='tno'||x==='tcounter')&&S.trade&&(S.pl[S.trade.to].cpu||!NET.mine(S.trade.to)))return true;
 if(x==='tcancel'&&S.trade){const t=S.trade;if(S.pl[t.from].cpu||!NET.mine(t.from))return true;S.trade=null;close();say(`${nm(S.pl[t.from])} withdrew the trade offer.`,`${nm(S.pl[t.from])} سحب عرض التبادل.`);busy=false;go();return true}
 if(x==='tyes'&&S.trade){const t=S.trade;S.trade=null;close();if(tradeValid(t))applyTrade(t);else say('That trade is no longer possible.','لم تعد هذه الصفقة ممكنة.');busy=false;go();return true}
 if(x==='tno'&&S.trade){const t=S.trade;S.trade=null;if(t.cpuInit)S.decl[t.from+'-'+t.key]=S.round+4;close();say(`${nm(S.pl[t.to])} declined the trade.`,`${nm(S.pl[t.to])} رفض الصفقة.`);busy=false;go();return true}
 if(x==='tcounter'&&S.trade){const t=S.trade;if(t.ctr)return true;t.ctr=1;if(t.cpuInit)S.decl[t.from+'-'+t.key]=S.round+4; // the offer stays open while it is countered, so the game waits
  say(`${nm(S.pl[t.to])} is making a counter-offer.`,`${nm(S.pl[t.to])} يقدّم عرضًا مضادًا.`);TB=ctrTB(t);busy=false;go();return true}
 // builder
 if(x==='trade'){if(canTradeNow())openBuilder();return true}
 if(/^offer\d+$/.test(x)){const i=+x.slice(5);if(canTradeNow()&&S.own[i]>=0&&S.own[i]!==S.cur)openBuilder(S.own[i],tradable(S.own[i],i)?[i]:[]);return true}
 if(!TB||$('ov').dataset.k!=='tradeb')return x.startsWith('tr');
 let m;
 if(m=x.match(/^trp(\d+)$/)){if(TB.counter)return true;TB={from:TB.from,to:+m[1],give:TB.give,get:new Set(),cg:TB.cg,ct:0};sfx('click');showBuilder();return true}
 if(m=x.match(/^tr([gt])(\d+)$/)){const set=m[1]==='g'?TB.give:TB.get,i=+m[2];set.has(i)?set.delete(i):set.add(i);showBuilder();return true}
 if(m=x.match(/^trc([gt])(-?\d+)$/)){const d=+m[2];if(m[1]==='g')TB.cg=Math.max(0,Math.min(S.pl[TB.from].cash,TB.cg+d));else TB.ct=Math.max(0,Math.min(S.pl[TB.to].cash,TB.ct+d));showBuilder();return true}
 if(x==='trx'){const c=TB.counter&&S.pl[TB.from];TB=null;close();if(!c)return render(),true;if(srv())return netAct('tno');
  S.trade=null;say(`${nm(c)} declined the trade.`,`${nm(c)} رفض الصفقة.`);busy=false;go();return true}
 if(x==='trgo'){const t={from:TB.from,to:TB.to,give:[...TB.give],get:[...TB.get],cashGive:TB.cg,cashGet:TB.ct};if(srv()){TB=null;close();return netAct('trgo',t)}if(TB.counter)S.trade=null;TB=null;close();busy=false;
  if(!tradeValid(t))say('That trade is no longer possible.','لم تعد هذه الصفقة ممكنة.');if(!proposeTrade(t))go();return true}
 return false});

EXT_RENDER.push(()=>{if(!S)return;const k=$('ov').dataset.k;
 if(k==='auction'&&!S.auc){aucSig='';close()}
 if(k==='trade'&&!S.trade){trSig='';close()}
 if(k==='tradeb'&&!builderOk()){TB=null;close()}
 if(S.ph==='auction'&&S.auc){const A=S.auc;if(k!=='auction'||aucSig!==JSON.stringify([A.i,A.bid,A.lead,A.in,A.turn]))showAuc();aucSchedule();return}
 if(S.trade){const t=S.trade;
  if(t.ctr&&!S.pl[t.to].cpu&&NET.mine(t.to)){if(!TB)TB=ctrTB(t);if($('ov').dataset.k!=='tradeb')showBuilder()} // the counter window can't be lost: it comes back until sent or cancelled
  else if(k!=='trade'||trSig!==JSON.stringify(t))showTrade();
  if(S.pl[t.to]&&S.pl[t.to].cpu&&NET.runsCpu()&&!cpuRespT)cpuRespT=setTimeout(()=>{cpuRespT=null;const t2=S.trade;if(!t2||!S.pl[t2.to].cpu)return;
   const r=cpuEval(t2.to,t2);S.trade=null;if(r.ok&&tradeValid(t2))applyTrade(t2);else{if(t2.cpuInit)S.decl[t2.from+'-'+t2.key]=S.round+4;say(`${nm(S.pl[t2.to])} declined the trade: ${r.why?r.why[0]:'not possible.'}`,`${nm(S.pl[t2.to])} رفض الصفقة: ${r.why?r.why[1]:'غير ممكنة.'}`)}
   close();busy=false;go()},pace(600))}});
let cpuRespT=null;
// typed cash amount: update the draft without redrawing, so the next click (e.g. Propose) still lands
document.addEventListener('input',e=>{const i=e.target.closest&&e.target.closest('[data-cash]');if(!i||!TB||!S)return;
 const g=i.dataset.cash==='g',v=Math.max(0,Math.min(S.pl[g?TB.from:TB.to].cash,Math.floor(+i.value||0)));if(g)TB.cg=v;else TB.ct=v;
 const b=document.querySelector('[data-act="trgo"]');if(b)b.disabled=!TB.give.size&&!TB.get.size&&!TB.cg&&!TB.ct});
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('[data-cash]')&&TB&&S)e.target.value=e.target.dataset.cash==='g'?TB.cg:TB.ct});
// keep auction / trade answers from being dismissed with Escape
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(['auction','trade'].includes($('ov').dataset.k)||$('ov').dataset.k==='tradeb'&&TB&&TB.counter))e.stopImmediatePropagation()},true);
