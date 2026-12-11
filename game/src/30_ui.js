// ---------- drawing ----------
function pos(i){if(i<=10)return[10,10-i,0];if(i<=20)return[20-i,0,90];if(i<=30)return[0,i-20,180];return[i-30,10,270]}
const CROT={0:-45,10:45,20:135,30:-135};
function cornerHTML(s){
 if(s.t==='go')return `<div><div class="cs">${T('Collect SR 200','اجمع ٢٠٠ ريال')}</div><div class="c-go">${T('GO','انطلق')}</div></div>`;
 if(s.t==='jail')return `<div><div style="font-size:calc(2cqw)">${T('JAIL','السجن')}</div><div class="cs">${T('Just visiting','زيارة فقط')}</div></div>`;
 if(s.t==='rest')return `<div><div style="width:calc(9cqw);margin:auto">${s.icon}</div><div style="font-size:calc(1.6cqw)">${T('REST STOP','استراحة')}</div><div class="cs" id="pot"></div></div>`;
 return `<div style="font-size:calc(1.8cqw);color:#1d3f9a">${T('GO TO','اذهب إلى')}<br>${T('JAIL','السجن')}</div>`;
}
function drawBoard(){
 const b=$('board');let h='';
 D.sp.forEach((s,i)=>{const [r,c,rot]=pos(i);let inner;
  if(i%10===0)inner=`<div class="ci" style="transform:translate(-50%,-50%) rotate(${CROT[i]}deg)">${cornerHTML(s)}</div>`;
  else{const band=s.t==='p'?`<div class="band" id="hb${i}" style="background:${s.color}"></div>`:'';
   const ic=s.icon?`<div class="ico">${s.icon}</div>`:`<div class="ico" style="font-size:calc(2.4cqw);color:#0d5a48">◆</div>`;
   const pr=s.price?M(s.price):s.amt?T('Pay '+sr(s.amt),'ادفع '+sa(s.amt)):'';
   inner=`<div class="si" style="transform:translate(-50%,-50%) rotate(${rot}deg)">${band}<div class="nm"><span class="en">${s.en}</span><span class="ar">${s.ar}</span></div>${ic}<div class="pr">${pr}</div><div class="own" id="ow${i}"></div></div>`}
  h+=`<div class="cell" id="c${i}" data-i="${i}" style="grid-row:${r+1};grid-column:${c+1}" tabindex="${i?-1:0}" aria-label="${s.en}">${inner}<div class="tk" id="tk${i}"></div></div>`});
 h+=`<div class="center"><div class="sky">${D.sky}</div><div class="who" id="who"></div><div class="dice"><div class="die" id="d0"></div><div class="die" id="d1"></div></div><div class="msg" id="msg" aria-live="polite"></div><div class="recap" id="recap"></div><div class="acts" id="acts"></div></div>`;
 b.innerHTML=h;
}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieHTML(n){return [...Array(9)].map((_,k)=>`<i class="${PIPS[n].includes(k)?'on':''}"></i>`).join('')}
const tokHTML=p=>`<div class="pc" style="background:${p.col}" title="${nm(p)}">${D.toks[p.tok]}</div>`;
function notesOf(c){ // realistic spread: like the printed start (2x500 3x100 2x50 4x20 1x10 2x5) instead of all 500s
 const want=[[5,2],[10,1],[20,4],[50,2],[100,3]],cnt={};let r=Math.round(c);
 for(const [v,n] of want){const k=Math.min(n,Math.floor(r/v));cnt[v]=k;r-=k*v}
 for(const v of [500,100,50,20,10,5,1]){const k=Math.floor(r/v);cnt[v]=(cnt[v]||0)+k;r-=k*v}return cnt}
function wallet(c){let h='';const cn=notesOf(c);for(const [v,bg,ink] of NOTES){const n=cn[v];if(n)h+=`<span class="nt" style="background:${bg};border-color:${ink};color:${ink}">${lang==='ar'?a(v):v}<b>${lang==='ar'?a(n):n}</b></span>`}return h||`<span class="meta">${T('Empty wallet','المحفظة فارغة')}</span>`}
const tl=(en,ar)=>lang==='ar'?ar:en, tlb=(en,ar)=>lang==='both'?en+' · '+ar:tl(en,ar); // plain text in the current language: aria-labels, default names / titles
const need=n=>['Need '+sr(n)+' more','تحتاج '+sa(n)+' إضافية'];
function btn(act,en,ar,cls='',dis=false,why){return `<button data-act="${act}" class="${cls}" ${dis?'disabled':''}${dis&&why?` title="${esc(tlb(...why))}" aria-label="${esc(tl(en,ar)+' — '+tl(...why))}"`:''}>${T(en,ar)}</button>`}
// game log, derived at render time: who each line is about (earliest player name in it), round breaks at "X's turn." lines, no buy/auction prompt
const logWho=l=>{let b=-1,bi=1e9;S.pl.forEach((q,k)=>{const j=l.en.indexOf(nm(q));if(j>=0&&(j<bi||j===bi&&nm(q).length>nm(S.pl[b]).length)){bi=j;b=k}});return b};
const isTurn=l=>/'s turn\.$/.test(l.en);
const logP=l=>{const k=logWho(l);return `<p>${k>=0?`<i class="ldot" style="background:${S.pl[k].col}"></i>`:''}<span class="en">${l.en.replace(/\.? — buy it for .*$/,'.')}</span><span class="ar">${l.ar.replace(/\.? — اشترِها بـ.*$/,'.')}</span></p>`};
function logHTML(){const L=S.log,brk=[];let prev=L.length<80?0:null; // the round goes up when the next seat is not after the last one (endTurn)
 for(let j=L.length-1;j>=0;j--)if(isTurn(L[j])){const k=logWho(L[j]);brk[j]=prev!=null&&k>=0&&k<=prev;prev=k}
 let r=S.round,h=L.length?`<p class="lrnd">${T('Round '+r,'الجولة '+a(r))}</p>`:'';
 L.slice(0,40).forEach((l,j)=>{h+=logP(l);if(brk[j]&&--r>0&&j<39)h+=`<p class="lrnd">${T('Round '+r,'الجولة '+a(r))}</p>`});return h}
// lines from other players since this seat's last turn (shown at the start of a turn)
function recap(){if(S.ph!=='roll'||S.again||P().cpu||!NET.mine(S.cur))return [];const o=[];
 for(let j=1;j<S.log.length&&o.length<3;j++){const l=S.log[j];if(logWho(l)===S.cur&&!isTurn(l))break;if(!isTurn(l)&&!/ rolled \d+ \+ \d+/.test(l.en))o.push(l)}return o.reverse()}  // dice rolls are noise in a summary
const cellLbl=i=>{const s=D.sp[i],o=S.own[i],on=S.pl.filter((q,k)=>!q.out&&(VIS[k]??q.pos)===i);
 return [tl(s.en,s.ar),o>=0&&tl('owner '+S.pl[o].n,'المالك '+S.pl[o].n),S.m[i]&&tl('mortgaged','مرهون'),S.h[i]&&(S.h[i]===5?tl('hotel','فندق'):tl(S.h[i]+' house'+(S.h[i]>1?'s':''),a(S.h[i])+' منزل')),on.length&&tl('here: ','هنا: ')+on.map(q=>q.n).join(lang==='ar'?'، ':', ')].filter(Boolean).join(lang==='ar'?'، ':', ')};
let ACTF=null,RET=null,TIPS=false;try{TIPS=localStorage.getItem('spg-tips')==='1'}catch(e){} // ACTF: keep focus on the action buttons; RET: focus to restore when a dialog closes
// trade dialogs: hide the dialog to look at the board, then come back to it
const peekBtn=()=>`<div class="mb"><button class="alt" data-act="peek">${T('Show board','اعرض اللوحة')}</button></div>`;
document.addEventListener('click',e=>{if(!$('ov').classList.contains('peek')||e.target.closest('#unpeek'))return;e.stopImmediatePropagation();e.preventDefault()},true);  // while peeking, only "Back" works
// dialogs taller than the screen: a round arrow shows there is more below; tap it to scroll down
function moreChk(){let b=$('more');const md=$('mod'),ov=$('ov');
 if(!b){b=document.createElement('button');b.id='more';b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  b.onclick=()=>md.scrollBy({top:md.clientHeight*.7,behavior:'smooth'});document.body.appendChild(b)}
 b.setAttribute('aria-label',tl('More below','المزيد بالأسفل'));
 const on=ov.classList.contains('show')&&!ov.classList.contains('peek')&&md.scrollHeight-md.scrollTop-md.clientHeight>16;b.hidden=!on;if(!on)return;
 const r=md.getBoundingClientRect(),st=md.querySelector('.mb.stk');b.style.left=(r.left+r.width/2)+'px';b.style.bottom=(innerHeight-r.bottom+(st?st.offsetHeight:0)+10)+'px'}
$('mod').addEventListener('scroll',moreChk,{passive:true});$('mod').addEventListener('toggle',()=>requestAnimationFrame(moreChk),true);addEventListener('resize',moreChk);
// short notice at the bottom of the screen, e.g. a computer's answer to your trade
function toast(en,ar){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}
 t.innerHTML=T(en,ar);t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),3500)}
// scroll box (not the page) so el is visible: the score strip sideways, the desktop side column down
let LASTCUR=-1;const inView=(el,box)=>{if(!el||!box)return;const e=el.getBoundingClientRect(),b=box.getBoundingClientRect();
 if(e.left<b.left||e.right>b.right)box.scrollLeft+=e.left-b.left-(b.width-e.width)/2;if(e.top<b.top||e.bottom>b.bottom)box.scrollTop+=e.top-b.top-12};
function render(){
 document.body.className='l-'+lang;document.documentElement.lang=lang==='ar'?'ar':'en';document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.querySelectorAll('.top,.band2,#mod').forEach(el=>el.dir=lang==='ar'?'rtl':'ltr');document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 if(!S)return;
 if(VIS.length!==S.pl.length)syncVis();drawTokens();
 D.sp.forEach((s,i)=>{$('c'+i).classList.toggle('mort',S.m[i]);
  $('c'+i).setAttribute('aria-label',cellLbl(i));const ow=$('ow'+i),o=S.own[i];$('c'+i).classList.toggle('owned',o>=0);$('c'+i).style.setProperty('--oc',o>=0?S.pl[o].col:'transparent');const ok=o>=0?o+S.pl[o].col+S.pl[o].tok:'-1';if(ow&&ow.dataset.o!==ok){ow.dataset.o=ok;ow.style.background=o>=0?S.pl[o].col:'transparent';ow.innerHTML=o>=0?D.toks[S.pl[o].tok]:''}
  const hb=$('hb'+i);if(hb)hb.innerHTML=S.h[i]===5?'<span class="ht"></span>':'<span class="hs"></span>'.repeat(S.h[i])});
 const pt=$('pot');if(pt)pt.innerHTML=rl().jp?T('Jackpot '+sr(S.pot||0),'الجائزة '+sa(S.pot||0)):'';
 const p=P();$('who').classList.toggle('pill',!S.over);$('who').style.setProperty('--pcol',p.col);$('who').innerHTML=S.over?T('Game over','انتهت اللعبة'):`${tokHTML(p)}<span>${nm(p)}${NET.on&&!p.cpu&&NET.mine(S.cur)?' · '+T('your turn','دورك'):''}${p.cpu?' '+(p.tko?T('(computer playing)','(الكمبيوتر يلعب عنه)'):T('(computer)','(الكمبيوتر)')):''}<br><small style="font-weight:600;font-size:.7em">${T('Round '+S.round+(S.limit?' of '+S.limit:''),'الجولة '+a(S.round)+(S.limit?' من '+a(S.limit):''))}</small></span>`;
 if(!ANIM.on){$('d0').innerHTML=dieHTML(S.dice[0]);$('d1').innerHTML=dieHTML(S.dice[1])}
 const m=ANIM.on?null:S.msg,mh=m?`<span class="${isTurn(m)?'vh ':''}en">${m.en}</span><span class="${isTurn(m)?'vh ':''}ar">${m.ar}</span>`:'';  // "X's turn." stays for screen readers only: the banner shows itif($('msg')._h!==mh){$('msg')._h=mh;$('msg').innerHTML=mh}
 if(!ANIM.on){const rc=recap();const ll=$('lastlog');if(ll)ll.innerHTML=(rc.length?rc:S.log.slice(0,1)).map(logP).join('')}
 const tp=$('tips');if(tp)tp.hidden=TIPS||S.over||!!S.lobby;
 let ac='';const human=!p.cpu&&!S.over&&!ANIM.on&&NET.mine(S.cur);
 if(human){
  if(S.ph==='roll'){if(p.jail){ac=btn('jroll','Roll for doubles','ارمِ لتشابه الرقمين')+btn('jpay','Pay SR 50','ادفع ٥٠ ريال','alt',p.cash<50,need(50-p.cash))+(p.free.length?btn('jcard','Use free card','استخدم البطاقة','alt'):'')}
   else ac=btn('roll',S.again?'Roll again':'Roll dice',S.again?'ارمِ مرة أخرى':'ارمِ النرد')}
  if(S.ph==='buy'){const s=D.sp[S.offer];ac=btn('buy','Buy for '+sr(s.price),'اشترِ بـ'+sa(s.price),'',p.cash<s.price,need(s.price-p.cash))+(p.cash<s.price?btn('manage','Mortgage','رهن','alt'):'')+btn('skip',rl().auc?'Auction it':'Pass',rl().auc?'اطرحها في المزاد':'لا أشتري','alt')+btn('deed'+S.offer,'View deed','عرض الصك','alt')}
  if(S.ph==='card')ac=btn('card','Read card','اقرأ البطاقة');
  if(S.ph==='debt'){const d=S.debt;ac=btn('paydebt','Pay '+sr(d.amt),'ادفع '+sa(d.amt),'',p.cash<d.amt)+btn('manage','Sell / mortgage','بيع / رهن','alt')+(worth(p)>=d.amt?`<span class="meta">${T('You can still raise '+sr(worth(p)-p.cash)+' by selling and mortgaging.','ما زال بإمكانك جمع '+sa(worth(p)-p.cash)+' بالبيع والرهن.')}</span>`:BKC?btn('bankrupt','Yes, give up everything','نعم، تخلَّ عن كل شيء','warn')+btn('bkno','Keep playing','واصل اللعب','alt'):btn('bkask','Declare bankruptcy','أعلن الإفلاس','warn'))}
  if(S.ph==='end')ac=btn('end','End turn','إنهاء الدور')+btn('manage','Build / manage','بناء / إدارة','alt');
  if(UNDO&&['roll','end'].includes(S.ph))ac+=btn('undo','Undo','تراجع','alt');
 }
 if(S.over)ac=btn('xresults','Game results','نتائج اللعبة')+btn('newgame','New game','لعبة جديدة','alt'); // reopen the summary after closing it
 {const ae=document.activeElement;if($('acts').contains(ae))ACTF=ae.dataset.act;else if(ae&&ae!==document.body)ACTF=null;
  if($('acts')._h!==ac){$('acts')._h=ac;$('acts')._t=performance.now()}$('acts').innerHTML=ac;if(ACTF!=null&&document.activeElement===document.body&&!$('ov').classList.contains('show')){const f=$('acts').querySelector(`[data-act="${ACTF}"]:not([disabled])`)||$('acts').querySelector('button:not([disabled])');if(f)f.focus({preventScroll:true})}}
 const sc=$('score');if(sc)sc.innerHTML=S.pl.map((q,k)=>{const cc=DISPC[k]!=null?DISPC[k]:q.cash,n=S.own.filter(o=>o===k).length;
  return `<div class="sc ${k===S.cur&&!S.over?'on':''} ${q.out?'out':''}">${tokHTML(q)}<div><b>${nm(q)}</b><span>${M(Math.round(cc))}</span><small>${q.out?T('Bankrupt','مفلس'):T(n+(n===1?' land':' lands'),n?a(n)+' عقار':'لا عقارات')}${q.jail?' · '+T('Jail','سجن'):''}</small></div></div>`}).join('');
 $('players').classList.toggle('many',S.pl.length>4||(S.pl.length>3&&matchMedia('(min-width:960px)').matches));  // side column: 4 compact cards fit without scrolling
$('players').innerHTML=S.pl.map((q,k)=>{const cc=DISPC[k]!=null?DISPC[k]:q.cash,props=S.own.map((o,i)=>o===k?i:-1).filter(i=>i>=0);
  return `<article class="pl ${k===S.cur&&!S.over?'on':''} ${q.out?'out':''}"><div class="ph">${tokHTML(q)}<b>${nm(q)}</b>${NET.on&&!q.cpu&&q.dev&&!q.out&&away(q)?`<span class="meta off">${T('Offline','غير متصل')}</span>`:''}${q.cpu?`<span class="meta">${q.tko?T('Away · computer playing','غائب · الكمبيوتر يلعب'):T('Computer','كمبيوتر')}</span>`:''}</div>
  <div class="cash">${M(Math.round(cc))}</div><div class="wal">${q.out?'':wallet(cc)}</div>
  <div class="chips">${props.map(i=>`<span class="chip ${S.m[i]?'m':''}" title="${D.sp[i].en}" style="background:${D.sp[i].color||'#333'}"></span>`).join('')}</div>
  <div class="meta">${q.out?T('Bankrupt','مفلس'):T(`${props.length} ${props.length===1?'property':'properties'} · worth ${sr(worth(q))}`,`${props.length?a(props.length)+' عقار':'لا عقارات'} · القيمة ${sa(worth(q))}`)}${q.jail?' · '+T('In Jail','في السجن'):''}${q.free.length?' · '+T('Free-from-Jail card','بطاقة خروج'):''}</div></article>`}).join('');
 if(LASTCUR!==S.cur){LASTCUR=S.cur;inView(sc&&sc.querySelector('.sc.on'),sc);const b2=document.querySelector('.band2');if(b2&&getComputedStyle(b2).overflowY==='auto')inView($('players').querySelector('.pl.on'),b2)}
 $('log').innerHTML=logHTML();
 if(!ANIM.on){if($('ov').dataset.k==='card'&&S.ph!=='card')close();if(S.ph==='card'&&!p.cpu&&$('ov').dataset.k!=='card')showCard(!NET.mine(S.cur));EXT_RENDER.forEach(f=>f())}
 const sb=$('snd');if(sb){sb.setAttribute('aria-pressed',!SFX.muted);sb.setAttribute('aria-label',SFX.muted?tl('Sound off','الصوت مغلق'):tl('Sound on','الصوت يعمل'));sb.title=SFX.muted?'Sound off · الصوت مغلق':'Sound on · الصوت يعمل';
  sb.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${SFX.muted?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`}
 const fb=$('spd');if(fb){const fast=SPEEDF<1;fb.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M4 6l7 6-7 6z"/>${fast?'<path d="M12 6l7 6-7 6z"/>':''}</svg>${fast?T('Fast','سريع'):T('Normal','عادي')}`;
  fb.title=fast?'Animation speed: fast (tap for normal) · سرعة الحركة: سريعة':'Animation speed: normal (tap for fast) · سرعة الحركة: عادية';fb.setAttribute('aria-label',fb.title);fb.setAttribute('aria-pressed',fast)}
 markAr()}
const markAr=()=>document.querySelectorAll('.ar:not([lang]),.nA:not([lang])').forEach(e=>e.lang='ar'); // shortcut: tags Arabic spans after the fact; better done once in T()/M() (00_base.js)
function go(){const pub=S&&!NET.applying;if(pub)S.seq=(S.seq||0)+1;save();if(pub)NET.publish({dice:UIQ.dice,path:UIQ.path.slice(),tx:UIQ.tx.slice()});render();animate()}

// ---------- modals ----------
function open(h,k){if(!$('ov').classList.contains('show')){const ae=document.activeElement;RET=ae&&ae!==document.body?{el:ae,act:ae.dataset&&ae.dataset.act,acts:!!ae.closest('#acts')}:null}
 const md=$('mod'),same=!!k&&$('ov').dataset.k===k&&$('ov').classList.contains('show'),top=md.scrollTop,act=document.activeElement&&md.contains(document.activeElement)&&document.activeElement.dataset.act;
 $('tip').classList.remove('on');md.innerHTML=h;md.classList.toggle('wide',['manage','tradeb','rules','auction','setup'].includes(k));md.classList.toggle('xwide',k==='summary');$('ov').dataset.k=k||'';$('ov').classList.add('show');markAr();md.scrollTop=0;requestAnimationFrame(moreChk);
 const hd=md.querySelector('h3,h4,.dh .n');if(hd){hd.id=hd.id||'modh';md.setAttribute('aria-labelledby',hd.id)}else md.removeAttribute('aria-labelledby');
 const first=()=>md.querySelector('button:not([disabled]),input');
 if(same){const f=act&&(md.querySelector(`[data-act="${act}"]:not([disabled])`)||first());if(f)f.focus({preventScroll:true});md.scrollTop=top;return} // re-render of the same dialog: keep scroll + focus
 const f=first();if(f&&!(f.tagName==='INPUT'&&matchMedia('(pointer:coarse)').matches))f.focus({preventScroll:true})}  // open at the top, even when the first button is far down  // don't pop the phone keyboard on open
function close(){$('ov').classList.remove('peek');{const m=$('more');if(m)m.hidden=true}{const u=$('unpeek');if(u)u.hidden=true}const ae=document.activeElement;if($('mod').contains(ae))ae.blur();$('ov').classList.remove('show');$('ov').dataset.k='';
 const r=RET;RET=null;if(r&&r.el.isConnected&&!r.el.disabled)r.el.focus({preventScroll:true});else if(r&&r.acts)ACTF=r.act||''}
function deedHTML(i){const s=D.sp[i],o=S?S.own[i]:-1;let rows='',cur=-1;
 if(s.t==='p'){cur=S&&o>=0?(S.h[i]?S.h[i]+1:mono(o,s.g)?1:0):-1;
  const L=[['Rent','الإيجار',s.rents[0]],['Rent with colour set','مع المجموعة كاملة',s.rents[0]*2],['With 1 house','منزل واحد',s.rents[1]],['With 2 houses','منزلان',s.rents[2]],['With 3 houses','٣ منازل',s.rents[3]],['With 4 houses','٤ منازل',s.rents[4]],['With hotel','فندق',s.rents[5]]];
  rows=L.map((r,k)=>`<tr class="${k===cur?'cur':''}"><td>${T(r[0],r[1])}</td><td class="v">${M(r[2])}</td></tr>`).join('')}
 else if(s.t==='st')rows=[[1,25],[2,50],[3,100],[4,200]].map(([n,v])=>`<tr><td>${T(n===1?'Rent':'If '+n+' owned','عند امتلاك '+a(n))}</td><td class="v">${M(v)}</td></tr>`).join('');
 else rows=`<tr><td colspan="2">${T('One owned: 4× dice · Both owned: 10× dice','مرفق واحد: ٤ أضعاف النرد · المرفقان: ١٠ أضعاف')}</td></tr>`;
 const hd=s.t==='p'?`background:${s.color};color:${inkOn(s.color)}`:'background:#2b2b2b;color:#fff';
 const st=o>=0?T(`Owner: ${nm(S.pl[o])}${S.m[i]?' · MORTGAGED':''}${S.h[i]?' · '+(S.h[i]===5?'hotel':S.h[i]+' house(s)'):''}`,`المالك: ${nm(S.pl[o])}${S.m[i]?' · مرهون':''}${S.h[i]?' · '+(S.h[i]===5?'فندق':a(S.h[i])+' منزل'):''}`):T('Owned by the bank','مملوكة للبنك');
 return `<div class="deed"><div class="dh" style="${hd}"><div class="t">${T('TITLE DEED','صك ملكية')}</div><div class="n">${lang==='ar'?s.ar:s.en}</div><div class="a">${lang==='ar'?s.en:s.ar}</div></div>
  <div class="dic">${s.icon||''}</div><table>${rows}</table>
  <div class="df">${s.house?T(`Houses ${sr(s.house)} each · Hotel ${sr(s.house)} + 4 houses`,`المنزل ${sa(s.house)} · الفندق ${sa(s.house)} + ٤ منازل`)+'<br>':''}
  <b>${T('Price '+sr(s.price)+' · Mortgage '+sr(s.price/2),'السعر '+sa(s.price)+' · الرهن '+sa(s.price/2))}</b><br>${st}</div></div>`}
function showSpace(i){const s=D.sp[i];
 if(['p','st','ut'].includes(s.t)){const o=S?S.own[i]:-1,can=canTradeNow()&&o>=0&&o!==S.cur&&!S.pl[o].out&&!(s.t==='p'&&grp(s.g).some(j=>S.h[j]));
  const g=S&&!S.over&&o>=0?mgrCtx():null,mineHere=g&&o===g.pid&&!g.p.cpu; // your own property: manage it right from the deed
  const mg=mineHere?`<div class="mcard sp-mg"><div class="bt">${mgrBtns(i,g.pid,g.p,g.ok)}</div>${g.ok?'':`<p class="meta" style="padding:0 10px 8px">${T('Build, sell or mortgage on your turn.','ابنِ أو بِع أو ارهن في دورك.')}</p>`}</div>`:'';
  return open(deedHTML(i)+mg+`<div class="mb">${can?`<button data-act="offer${i}">${T('Make an offer','قدّم عرضًا')}</button>`:''}<button class="alt" data-act="close">${T('Close','إغلاق')}</button></div>`,'deed'+i)}
 const info={go:['Collect SR 200 each time you pass GO.','اجمع ٢٠٠ ريال كلما مررت على انطلق.'],jail:['Just visiting — or stuck inside until you roll doubles, pay SR 50 or use a free card.','زيارة فقط — أو محبوس حتى تتشابه رمية النرد أو تدفع ٥٠ ريال.'],
  rest:['Free parking. Nothing happens here — enjoy a cup of qahwa.','موقف مجاني. لا يحدث شيء هنا — استمتع بفنجان قهوة.'],gojail:['Go directly to Jail. Do not pass GO.','اذهب إلى السجن مباشرة ولا تمرّ على انطلق.'],
  ch:['Draw a Chance card.','اسحب بطاقة من الحظ.'],cc:['Draw a Community Fund card.','اسحب بطاقة من صندوق المجتمع.'],tax:[`Pay ${sr(s.amt||0)} to the bank.`,`ادفع ${sa(s.amt||0)} للبنك.`]}[s.t];
 open(`<h3>${s.en}<span class="ar">${s.ar}</span></h3><p>${T(info[0],info[1])}</p><div class="mb"><button data-act="close">${T('Close','إغلاق')}</button></div>`)}
// who manages from this device, and may they act right now? (used by My properties and by owned deeds)
function mgrCtx(){const here=k=>!S.pl[k].cpu&&!S.pl[k].out&&NET.mine(k),cur=here(S.cur),pid=cur?S.cur:Math.max(0,S.pl.findIndex((q,k)=>here(k)));const ok=cur&&pid===S.cur&&['roll','end','debt','buy'].includes(S.ph);return {cur,pid,p:S.pl[pid],ok}}
// why a build / sell / mortgage / lift button is disabled (mirrors canBuild, canSell, canMort in 10_core.js)
function mgrWhy(k,pid,i,ok){const s=D.sp[i],g=s.t==='p'?grp(s.g):[],p=S.pl[pid];
 if(!ok)return pid===S.cur?['Finish the current step first','أنهِ الخطوة الحالية أولًا']:['Only on your turn','في دورك فقط'];
 if(k==='b'){if(S.h[i]>=5)return ['Already has a hotel','عليها فندق بالفعل'];if(!mono(pid,s.g))return ['Need the full set','تحتاج المجموعة كاملة'];if(g.some(j=>S.m[j]))return ['Lift the mortgages in this set first','فكّ رهن أراضي المجموعة أولًا'];if(rl().ev&&g.some(j=>S.h[j]<S.h[i]))return ['Build evenly: add to the other sites first','البناء بالتساوي: ابنِ على الأراضي الأخرى أولًا'];
  if(S.h[i]===4&&g.some(j=>S.h[j]<4))return ['Need 4 houses on every site first','تحتاج ٤ منازل على كل أراضي المجموعة أولًا'];if(S.h[i]===4?S.bt<1:S.bh<1)return S.h[i]===4?['Bank is out of hotels','نفدت فنادق البنك']:['Bank is out of houses','نفدت منازل البنك'];return need(s.house-p.cash)}
 if(k==='s')return S.h[i]&&rl().ev&&g.some(j=>S.h[j]>S.h[i])?['Build evenly: sell from the fullest site first','البناء بالتساوي: بِع من الأرض الأكثر مباني أولًا']:S.h[i]?['Sell the hotels in this set first','بِع فنادق المجموعة أولًا']:['No buildings to sell','لا مبانٍ للبيع'];
 if(k==='m')return ['Sell the buildings in this set first','بِع مباني المجموعة أولًا'];return need(lift(i)-p.cash)}
function mgrBtns(i,pid,p,ok){const s=D.sp[i],w=k=>mgrWhy(k,pid,i,ok);let b='';if(s.t==='p'){const cb=ok&&canBuild(pid,i),cs=ok&&canSell(pid,i);b+=btn('b'+i,'+ '+(S.h[i]===4?'Hotel':'House'),'+ '+(S.h[i]===4?'فندق':'منزل'),'',!cb,!cb&&w('b'))+btn('s'+i,'Sell','بيع','',!cs,!cs&&w('s'))}
 const cm=S.m[i]?ok&&p.cash>=lift(i):ok&&canMort(pid,i);b+=S.m[i]?btn('u'+i,'Lift '+sr(lift(i)),'فكّ '+sa(lift(i)),'',!cm,!cm&&w('u')):btn('m'+i,'Mortgage +'+sr(s.price/2),'رهن +'+sa(s.price/2),'',!cm,!cm&&w('m'));return b}
function showManage(){if(!S)return;
 // show the player at this device: the current player if it's their turn, else the first human seat this device controls
 const {cur,pid,p,ok}=mgrCtx(),mine=p.cpu?[]:S.own.map((o,i)=>o===pid?i:-1).filter(i=>i>=0);
 const rows=mine.sort((x,y)=>x-y).map(i=>{const s=D.sp[i];const st=S.m[i]?T('Mortgaged','مرهون'):s.t==='p'?(S.h[i]===5?T('Hotel','فندق'):S.h[i]?T(S.h[i]+' house'+(S.h[i]>1?'s':''),a(S.h[i])+' منزل'):mono(pid,s.g)?T('Full set · no houses','مجموعة كاملة · بلا منازل'):T('No houses','بلا منازل')):s.t==='st'?T('Railway','قطار'):T('Utility','مرفق');
  const rent=S.m[i]?T('No rent while mortgaged','لا إيجار أثناء الرهن'):s.t==='ut'?T((cnt(pid,'ut')===2?10:4)+'× dice',a(cnt(pid,'ut')===2?10:4)+' أضعاف النرد'):T('Rent','الإيجار')+' '+M(rentOf(i));
  const b=mgrBtns(i,pid,p,ok);
  return `<div class="mcard ${S.m[i]?'m':''}"><div class="mh" style="background:${s.color||'#2b2b2b'};color:${s.t==='p'?inkOn(s.color):'#fff'}"><b>${s.en}</b><span class="ar">${s.ar}</span></div><div class="mi"><span>${st}</span><span class="rent">${rent}</span></div><div class="bt">${b}</div></div>`}).join('');
 open(`<h3>${T(nm(p)+' — properties','عقارات '+nm(p))}</h3><p class="meta">${T('Cash','النقد')}: <b>${M(p.cash)}</b>${S.debt?' · '+T('Owes','عليه')+' '+M(S.debt.amt):''}</p>${rows?`<div class="mgrid">${rows}</div>`:`<p>${p.cpu?T('Computer players manage their own properties.','الكمبيوتر يدير عقاراته بنفسه.'):T('No properties yet — buy some!','لا توجد عقارات بعد — اشترِ بعضها!')}</p>`}
  ${!ok&&mine.length?`<p class="meta"><b>${pid===S.cur?T('Finish the current step (card, auction or trade) to manage.','أنهِ الخطوة الحالية (بطاقة أو مزاد أو صفقة) لتتمكن من الإدارة.'):T(`View only — it's ${nm(P())}'s turn. Build, sell or mortgage on your turn.`,`للعرض فقط — الدور الآن لـ${nm(P())}. ابنِ أو بِع أو ارهن في دورك.`)}</b></p>`:''}<p class="meta">${rl().ev?T('Build houses on a full colour set evenly: each new house goes on a site with the fewest.','ابنِ منازل على المجموعة الكاملة بالتساوي: كل منزل جديد على الأرض الأقل منازل.'):T('Build houses on any site of a full colour set, in any order.','ابنِ منازل على أي أرض في المجموعة الكاملة وبأي ترتيب.')} ${T('A hotel needs 4 houses on every site of the set. Selling returns half the building cost.','الفندق يحتاج ٤ منازل على كل أراضي المجموعة. البيع يعيد نصف تكلفة المبنى.')}</p><p class="meta"><b>${T(`Bank supply: ${S.bh} houses · ${S.bt} hotels left`,`مخزون البنك: ${a(S.bh)} منزل · ${a(S.bt)} فندق`)}</b>${S.bh===0?' — '+T('no houses left to build!','لا توجد منازل متبقية للبناء!'):''}${S.bt===0?' — '+T('no hotels left!','لا توجد فنادق متبقية!'):''}</p><div class="mb"><button data-act="close">${T('Done','تم')}</button></div>`,'manage')}
function showWin(p){if(typeof showSummary==='function')return showSummary(p);SFX.play('win');open(`<h3>${T(nm(p)+' wins!','فاز '+nm(p)+'!')}</h3><p>${T('Last player standing with '+sr(worth(p))+' in assets.','آخر لاعب صامد بأصول قيمتها '+sa(worth(p))+'.')}</p><div class="mb"><button data-act="newgame">${T('Play again','العب مجددًا')}</button></div>`)}
let setup,limit;
// presets: built-in ones plus your own (saved in this browser). Seats: cpu=false is a person (pass-and-play locally, a friend seat online; seat 0 is always you online).
const H=n=>Array(n).fill({cpu:false}),C=(n,lvl)=>Array(n).fill({cpu:true,lvl});
let PRESETS=[
 {en:'You vs 1 normal computer',ar:'أنت ضد كمبيوتر عادي',seats:[...H(1),...C(1,'normal')],limit:0},
 {en:'You vs hard computer',ar:'أنت ضد كمبيوتر صعب',seats:[...H(1),...C(1,'hard')],limit:0},
 {en:'Hard mode · 3 hard computers',ar:'الوضع الصعب · ٣ كمبيوتر صعب',seats:[...H(1),...C(3,'hard')],limit:0,hr:{cash:1000,auc:false}},
 {en:'Full table · computers',ar:'طاولة كاملة · كمبيوتر',seats:[...H(1),...C(MAXP-1,'normal')],limit:0},
 {en:'Full table · friends',ar:'طاولة كاملة · أصدقاء',seats:H(MAXP),limit:0},
 {en:'Party · 20 rounds',ar:'حفلة · ٢٠ جولة',seats:H(4),limit:20,hr:{jp:true,go2:true}}];
let LENS=[20,30,0];  // game length choices in rounds, 0 = until bankruptcy
const lenBtns=(act,cur,long)=>LENS.map(v=>`<button class="tgl" data-act="${act}${v}" aria-pressed="${cur===v}">${v?T((long&&{20:'Quick · ',30:'Standard · '}[v]||'')+v+' rounds',(long&&{20:'سريعة · ',30:'عادية · '}[v]||'')+a(v)+' جولة'):long?T('Classic · until bankruptcy','كلاسيكية · حتى الإفلاس'):T('Classic','كلاسيكية')}</button>`).join('');
// admin settings from the VPS (/config.json, fetched by the shim); anything missing or odd keeps the built-ins. The server validates too.
function applyCfg(c){if(!c||typeof c!=='object')return;const ok=(L,lo,hi)=>Array.isArray(L)&&L.length&&L.every(v=>Number.isInteger(v)&&v>=lo&&v<=hi);
 if(ok(c.lengths,0,200))LENS=c.lengths;if(ok(c.cash,100,1e5))CASHES=c.cash;
 const rok=r=>r&&typeof r==='object'?Object.fromEntries(Object.keys(RDEF).filter(k=>k in r&&(k==='cash'?CASHES.includes(r.cash):typeof r[k]==='boolean')).map(k=>[k,r[k]])):{};  // only known keys with the right type
 if(c.rules&&CASHES.includes(c.rules.cash))HRDEF={...RDEF,...rok(c.rules)};
 if(Array.isArray(c.presets))PRESETS=c.presets.filter(p=>p&&typeof p.en==='string'&&Number.isInteger(p.h)&&Number.isInteger(p.c)&&p.h>=1&&p.c>=0&&p.h+p.c>=2&&p.h+p.c<=MAXP).map(p=>({en:esc(p.en),ar:esc(p.ar||p.en),seats:[...H(p.h),...C(p.c,['easy','normal','hard'].includes(p.lvl)?p.lvl:'normal')],limit:LENS.includes(p.limit)?p.limit:0,hr:rok(p.hr)}))}
function myPresets(){try{const L=JSON.parse(localStorage.getItem('spg-presets')||'[]');return Array.isArray(L)?L.filter(p=>p&&typeof p.name==='string'&&Array.isArray(p.seats)&&p.seats.length>=2&&p.seats.length<=MAXP):[]}catch(e){return[]}}
const allPresets=()=>[...PRESETS,...myPresets()];
const preName=p=>p.name!=null?esc(p.name):T(p.en,p.ar);
let QMODE=0;  // home quick start: 0 this device, 1 online room
// fill a create-game screen (o: 0 local, 1 online) from a preset; no preset = defaults (2 players, classic, standard rules, shuffle on)
const lastNames=()=>{try{const v=JSON.parse(localStorage.getItem('spg-names')||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};  // human names from the last local game
let PRESEL=-1;  // preset chip shown as chosen until another setup starts
function freshSetup(o,p){PRESEL=-1;const n=[0,0],LN=o?[]:lastNames();
 const seats=(p?p.seats:o?H(2):[{cpu:false},{cpu:true,lvl:'normal'}]).map((c,k)=>{const cpu=!!c.cpu&&!(o&&k===0),i=++n[+cpu];
  return {n:o&&k===0?myName()||c.n||tl('Host','المضيف'):c.n||((!cpu&&LN[i-1])||(cpu?tl('Computer'+(i>1?' '+i:''),'كمبيوتر'+(i>1?' '+a(i):'')):o?tl('Friend'+(i>2?' '+(i-1):''),'صديق'+(i>2?' '+a(i-1):'')):tl('Player '+(k+1),'لاعب '+a(k+1)))),cpu,lvl:cpu?c.lvl||'normal':undefined,t:c.t}});
 const lim=p?+p.limit||0:LENS.includes(0)?0:LENS[0];if(o){NETX.cfg=seats;NETX.lim=lim}else{setup=seats;limit=lim}
 HR={...HRDEF,...(p&&p.hr)};if(!CASHES.includes(HR.cash))HR.cash=HRDEF.cash;SHUF=p?p.shuf!==false:true;TKPICK=-1}
const preBar=()=>`<p><b>${T('Presets','إعدادات جاهزة')}</b></p><div class="mb">${allPresets().map((p,i)=>`<button class="alt pchip" data-act="pre${i}" aria-pressed="${PRESEL===i}">${preName(p)}</button>${p.name!=null?`<button class="alt pchip" data-act="predel${i}" title="Delete preset · احذف" aria-label="${tl('Delete preset','احذف الإعداد')}">×</button>`:''}`).join('')}</div>`;
const preSaveRow=()=>`<div class="mb"><input id="prename" class="nin" style="flex:1 1 160px;width:auto;min-width:0;margin:0" maxlength="24" placeholder="${esc(T('Name this setup','سمِّ هذا الإعداد').replace(/<[^>]+>/g,' ').trim())}" aria-label="${tl('Preset name','اسم الإعداد')}"><button class="alt" style="flex:0 0 auto" data-act="presave">${T('Save as preset','احفظ كإعداد جاهز')}</button></div>`;
function showSetup(){const rows=setup.map((c,k)=>`<div class="setp">${tokCell(setup,k,'')}<input id="pn${k}" value="${esc(c.n)}" maxlength="16" aria-label="${tl('Name of player '+(k+1),'اسم اللاعب '+a(k+1))}"><button class="tgl" data-act="t${k}" aria-pressed="${c.cpu}">${c.cpu?T('Computer · '+({easy:'Easy',normal:'Normal',hard:'Hard'}[c.lvl||'normal']),'كمبيوتر · '+({easy:'سهل',normal:'عادي',hard:'صعب'}[c.lvl||'normal'])):T('Human','لاعب')}</button></div>${tokMenu(setup,k,'')}`).join('');
 open(`<h3>${T('New game','لعبة جديدة')}</h3><div class="sgrid"><div>${preBar()}<p>${T('Pass-and-play on one device. Everyone starts with '+sr(HR.cash)+'.','العبوا على جهاز واحد بالتناوب. يبدأ كل لاعب بـ'+sa(HR.cash)+'.')}</p>${rows}
 <div class="mb"><button class="alt" data-act="addp" ${setup.length>=MAXP?'disabled':''}>${T('+ Player','+ لاعب')}</button><button class="alt" data-act="remp" ${setup.length<=2?'disabled':''}>${T('− Player','− لاعب')}</button></div>
 </div><div><p style="margin-top:12px"><b>${T('Game length','مدة اللعبة')}</b></p><div class="mb">${lenBtns('len',limit,1)}</div>
 ${hrUI()}${shufBtn()}<p class="meta">${T('With a round limit, the richest player (cash + property value) wins.','مع حدّ الجولات يفوز الأغنى (النقد + قيمة العقارات).')}</p>
 </div></div>${preSaveRow()}<div class="mb stk"><button data-act="start">${T('Start game','ابدأ اللعب')}</button>${S&&!S.over?`<button class="alt" data-act="close">${T('Cancel','إلغاء')}</button>`:''}</div>`,'setup')}
function showHome(){open(`<h3>${T('Riyal Estate','عقارات')}</h3><p>${T('How do you want to play?','كيف تريد أن تلعب؟')}</p>
 <div class="mb"><button data-act="newgame">${T('Play on this device','العب على هذا الجهاز')}</button><button data-act="netopen">${T('Create or join an online room','أنشئ غرفة أو انضم إليها')}</button>${S&&!S.over?`<button class="alt" data-act="close">${T('Back to game','العودة للعبة')}</button>`:''}</div>
 ${allPresets().length?`<p style="margin-top:12px"><b>${T('Quick start · one tap','بدء سريع · بضغطة واحدة')}</b></p><div class="mb">${[[0,'This device','هذا الجهاز'],[1,'Online room','غرفة أونلاين']].map(([v,e,r])=>`<button class="tgl" data-act="qmode${v}" aria-pressed="${QMODE===v}">${T(e,r)}</button>`).join('')}</div>
 <div class="mb">${allPresets().map((p,i)=>`<button data-act="quick${i}">${preName(p)}</button>`).join('')}</div>`:''}`,'home')}
const readNames=()=>setup.forEach((c,k)=>{const el=$('pn'+k);if(el)c.n=el.value.trim()||tl('Player '+(k+1),'لاعب '+a(k+1))});
const RULES=[['Goal','الهدف','Be the last player not bankrupt. With a round limit, the richest player (cash + property value) wins when it runs out.','كن آخر لاعب لم يُفلس. مع حدّ الجولات يفوز الأغنى (النقد + قيمة العقارات) عند انتهائها.'],
 ['Your turn','دورك','Roll and move clockwise. Doubles roll again; three doubles in a row send you to Jail. Pass GO: collect SR 200.','ارمِ وتحرّك باتجاه عقارب الساعة. الرقمان المتشابهان يعطيانك رمية أخرى، وثلاث مرات متتالية تعني السجن. المرور على انطلق: ٢٠٠ ريال.'],
 ['Buying & auctions','الشراء والمزاد','Land on an unowned place to buy it at its price. Skip it and it goes to auction for everyone, you included.','قف على مكان غير مملوك لتشتريه بسعره. إن تركته يُطرح في مزاد للجميع بمن فيهم أنت.'],
 ['Rent','الإيجار','Pay the owner when you land on their place. A full colour set doubles the base rent; houses and hotels raise it. Railways: SR 25–200 by how many are owned. Utilities: 4× or 10× the dice.','ادفع للمالك عند وقوفك على عقاره. المجموعة الكاملة تضاعف الإيجار، والمنازل والفنادق ترفعه. القطارات: ٢٥–٢٠٠ ريال حسب العدد. المرافق: ٤ أو ١٠ أضعاف النرد.'],
 ['Building','البناء','Own a whole colour set (nothing mortgaged) to build houses on its sites (with “Build evenly” on, each new house goes on a site with the fewest). A hotel needs 4 houses on every site of the set. Open “My properties” to build, sell, or mortgage.','امتلك المجموعة كاملة (بلا رهن) لتبني منازل على أراضيها (مع «البناء بالتساوي» يُبنى كل منزل جديد على الأرض الأقل منازل). الفندق يحتاج ٤ منازل على كل أراضي المجموعة. افتح «عقاراتي» للبناء أو البيع أو الرهن.'],
 ['Mortgages','الرهن','Mortgage an unbuilt property for half its price. No rent is charged on it. Lift it for half the price + 10%.','ارهن عقارًا بلا مبانٍ بنصف سعره، ولا يُدفع عليه إيجار. فكّه بنصف السعر + ١٠٪.'],
 ['Trading','التبادل','On your turn, tap Trade (or a rival’s deed → Make an offer). Swap places and cash. The other player can accept, decline, or send a counter-offer.','في دورك اضغط «تبادل» (أو صك منافس ← قدّم عرضًا). بادل الأماكن والنقود. يستطيع الطرف الآخر القبول أو الرفض أو تقديم عرض مضاد.'],
 ['Jail','السجن','Pay SR 50, use a free card, or try to roll doubles. After three misses you pay and move.','ادفع ٥٠ ريال أو استخدم بطاقة الخروج أو حاول رمي رقمين متشابهين. بعد ثلاث محاولات تدفع وتتحرك.'],
 ['Bankruptcy','الإفلاس','Short of cash? Sell buildings or mortgage first. If you still can’t pay, you are out.','نقص النقد؟ بِع المباني أو ارهن أولًا. إن عجزت بعدها تخرج من اللعبة.'],
 ['Tips','نصائح','Hover (or tap) any square to see its deed, owner and the rent due now. The ▶ Normal / ▶▶ Fast button in the top bar sets animation and computer speed.','مرّر المؤشر (أو اضغط) على أي مربع لترى صكه ومالكه والإيجار المستحق الآن. زر ▶ عادي / ▶▶ سريع في الأعلى يضبط سرعة الحركة والكمبيوتر.']];
function hrText(){const r=rl(),it=[[`Everyone starts with ${sr(r.cash)}.`,`يبدأ كل لاعب بـ${sa(r.cash)}.`],
 r.jp&&['Rest Stop jackpot: taxes, card fees and Jail fines go into a pot on the Rest Stop; land there to collect it.','جائزة الاستراحة: الضرائب ورسوم البطاقات وغرامات السجن تُجمع في الاستراحة، ومن يقف عليها يأخذها.'],
 r.ev&&['Build evenly: each house goes on a site with the fewest houses in its set, and you sell from the site with the most.','البناء بالتساوي: كل منزل يُبنى على الأرض الأقل منازل في مجموعتها، ويُباع من الأرض الأكثر منازل.'],
 r.go2&&[`Land exactly on GO: collect double salary (${sr(400)}).`,`الوقوف على انطلق تمامًا: راتب مضاعف (${sa(400)}).`],
 r.auc?['A land nobody buys goes to auction.','الأرض التي لا يشتريها أحد تُطرح في المزاد.']:['No auctions: a land you decline stays with the bank.','بلا مزاد: الأرض التي تتركها تبقى للبنك.'],
 r.jr&&['No rent is collected while the owner is in Jail.','لا يُحصَّل إيجار والمالك في السجن.']].filter(Boolean);
 return [it.map(x=>x[0]).join(' '),it.map(x=>x[1]).join(' ')]}
function showRules(){open(`<h3>${T('How to play','طريقة اللعب')}</h3><div class="rules-l">${[...RULES,['House rules (this game)','القواعد الإضافية (هذه اللعبة)',...hrText()]].map(r=>`<div><p><b>${T(r[0],r[1])}</b></p><p>${T(r[2],r[3])}</p></div>`).join('')}</div>
 <div class="mb"><a class="pdfbtn" href="how_to_play.pdf" target="_blank" rel="noopener" download>${T('Full rules (PDF)','القواعد الكاملة (PDF)')}</a><button data-act="close">${T('Got it','فهمت')}</button></div>`,'rules')}

// ---------- hover card on board squares (mouse / pen only; touch keeps tap → deed) ----------
function tipHTML(i){const s=D.sp[i];
 if(!['p','st','ut'].includes(s.t))return null;
 const o=S?S.own[i]:-1;let due='';
 if(S&&o>=0){const r=S.m[i]||(rl().jr&&S.pl[o].jail)?0:s.t==='ut'?null:rentOf(i);
  due=s.t==='ut'&&!S.m[i]?T(`Rent now: ${cnt(o,'ut')===2?10:4}× dice`,`الإيجار الآن: ${a(cnt(o,'ut')===2?10:4)} أضعاف النرد`):T('Rent now: ','الإيجار الآن: ')+M(r)}
 return deedHTML(i)+(due?`<div class="due">${due}</div>`:'')}
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const c=e.target.closest&&e.target.closest('.cell'),tp=$('tip');
 if(!c){tp.classList.remove('on');return}const h=tipHTML(+c.dataset.i);if(!h){tp.classList.remove('on');return}
 tp.innerHTML=h;const r=c.getBoundingClientRect(),w=tp.offsetWidth,ht=tp.offsetHeight;
 let x=r.right+8;if(x+w>innerWidth-8)x=r.left-w-8;x=Math.max(8,Math.min(x,innerWidth-w-8));
 const y=Math.max(8,Math.min(r.top+r.height/2-ht/2,innerHeight-ht-8));tp.style.left=x+'px';tp.style.top=y+'px';tp.classList.add('on')});
document.addEventListener('pointerdown',()=>$('tip').classList.remove('on'));

// ---------- events ----------
document.addEventListener('click',e=>{
 SFX.unlock();if(e.target===$('ov')&&!['card','setup','trade','auction','home'].includes($('ov').dataset.k)){if($('ov').dataset.k==='tradeb')TB=null;close();return render()} // click on the dimmed backdrop closes non-blocking dialogs
 const c=e.target.closest('.cell');if(c&&!e.target.closest('button')){showSpace(+c.dataset.i);return}
 const b=e.target.closest('[data-act],[data-lang]');if(!b)return;
 if(b.closest('#acts')&&(e.detail>1||performance.now()-($('acts')._t||0)<300))return; // a double-click must not land on the button that replaced the one clicked
 if(b.dataset.lang){lang=b.dataset.lang;try{localStorage.setItem('spg-lang',lang)}catch(_){}render();return}
  let x=b.dataset.act;const p=S&&P(),me=S&&!p.cpu&&NET.mine(S.cur),rep=x.startsWith('repl:');if(rep)x=x.slice(5);
 const live=S&&!S.over&&!S.lobby&&!rep,askRepl=()=>open(`<h3>${T('Replace the game in progress?','استبدال اللعبة الجارية؟')}</h3><p>${T('A new game ends the current one. To keep a copy, use Saved games first.','اللعبة الجديدة تنهي اللعبة الحالية. للاحتفاظ بنسخة استخدم «الألعاب المحفوظة» أولًا.')}</p><div class="mb"><button class="alt" data-act="close">${T('Cancel','إلغاء')}</button><button data-act="repl:${x}">${T('Replace it','استبدلها')}</button></div>`,'repl');
 if(x==='close'){close();return render()}
 if(x==='peek'){$('ov').classList.add('peek');let u=$('unpeek');if(!u){u=document.createElement('button');u.id='unpeek';u.dataset.act='unpeek';document.body.appendChild(u)}
  u.innerHTML=T('Back to the trade','العودة إلى الصفقة');u.hidden=false;markAr();u.focus({preventScroll:true});$('board').scrollIntoView({block:'center',behavior:'smooth'});return}
 if(x==='unpeek'){$('ov').classList.remove('peek');b.hidden=true;const f=$('mod').querySelector('[data-act=peek]');if(f)f.focus();return}
 if(x==='menu'){const t=b.closest('.top'),o=t.classList.toggle('open');b.setAttribute('aria-expanded',o);return}
 if(x==='snd'){SFX.toggle();SFX.play('click');return render()}
 if(x==='fs'){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(_){}return}
 if(x==='spd'){SPEEDF=SPEEDF<1?1:0.45;try{localStorage.setItem('spg-speed',SPEEDF)}catch(_){}return render()}
 if(x==='undo'&&UNDO&&S&&!P().cpu&&!ANIM.on){S=JSON.parse(UNDO);UNDO=null;syncVis();close();return go()}
 if(['roll','jroll','jpay','jcard','end','cardok','paydebt','bankrupt','skip','start','tyes','tno','trgo'].includes(x)||x.startsWith('au')||x.startsWith('offer'))UNDO=null;
 if(S&&!P().cpu&&(x==='buy'||/^[bsmu]\d+$/.test(x)))UNDO=JSON.stringify(S);
 if(/^hr(c\d+|jp|go2|auc|jr|ev)$/.test(x)){const k=x.slice(2);if(k[0]==='c')HR.cash=+k.slice(1);else HR[k]=!HR[k];if($('ov').dataset.k==='online'){netReadCfg();return showOnline()}readNames();return showSetup()}
 if(x==='home')return showHome();if(x==='shuf'){SHUF=!SHUF;if($('ov').dataset.k==='online'){netReadCfg();return showOnline()}readNames();return showSetup()}
 if(/^tk\d+$/.test(x)){readNames();const k=+x.slice(2);TKPICK=TKPICK===k?-1:k;return showSetup()}
 if(/^tp\d+$/.test(x)&&TKPICK>=0){readNames();pickTok(setup,+x.slice(2));return showSetup()}
 if(x==='newgame'){if(live)return askRepl();freshSetup(0);return showSetup()}
 if(x==='tipsok'){TIPS=true;try{localStorage.setItem('spg-tips','1')}catch(_){}return render()}
 let pm;const onl=()=>$('ov').dataset.k==='online',reshow=()=>onl()?showOnline():showSetup();
 if(pm=x.match(/^pre(\d+)$/)){const p=allPresets()[+pm[1]];if(p){freshSetup(+onl(),p);PRESEL=+pm[1]}return reshow()}
 if(pm=x.match(/^predel(\d+)$/)){onl()?netReadCfg():readNames();const L=myPresets(),i=+pm[1]-PRESETS.length;if(i>=0){L.splice(i,1);try{localStorage.setItem('spg-presets',JSON.stringify(L))}catch(_){}}return reshow()}
 if(x==='presave'){const o=onl(),nm2=(($('prename')||{}).value||'').trim().slice(0,24);o?netReadCfg():readNames();if(!nm2){const el=$('prename');if(el)el.focus();return}
  const L=myPresets().filter(p=>p.name!==nm2);L.push({name:nm2,seats:(o?NETX.cfg:setup).map(c=>({n:c.n,cpu:!!c.cpu,lvl:c.lvl,t:c.t})),limit:o?NETX.lim:limit,hr:{...HR},shuf:SHUF});
  try{localStorage.setItem('spg-presets',JSON.stringify(L.slice(-20)))}catch(_){}return reshow()}
 if(/^qmode[01]$/.test(x)){QMODE=+x[5];return showHome()}
 if(pm=x.match(/^quick(\d+)$/)){const p=allPresets()[+pm[1]];if(!p)return;if(NET.on&&S&&S.code)return showLobby();if(live)return askRepl();
  freshSetup(QMODE,p);x=QMODE?'netcreate':'start'}  // one tap: create the room / start the game with this preset
 if(x==='rules')return showRules();
 if(/^t\d+$/.test(x)){readNames();const k=+x.slice(1),c=setup[k],order=['human','easy','normal','hard'],cur=c.cpu?(c.lvl||'normal'):'human',nx=order[(order.indexOf(cur)+1)%4];c.cpu=nx!=='human';c.lvl=c.cpu?nx:undefined;return showSetup()}
 if(/^cp\d+$/.test(x)&&TKPICK>=0){readNames();pickCol(setup,+x.slice(2));return showSetup()}
 if(x==='addp'){readNames();setup.push({n:tl('Computer '+setup.length,'كمبيوتر '+a(setup.length)),cpu:true,t:freeTok(setup),c:freeCol(setup)});TKPICK=-1;return showSetup()}
 if(x==='remp'){readNames();setup.pop();TKPICK=-1;return showSetup()}
 if(x.startsWith('len')){readNames();limit=+x.slice(3);return showSetup()}
 if(x==='start'){readNames();try{localStorage.setItem('spg-names',JSON.stringify(setup.filter(c=>!c.cpu).map(c=>c.n)))}catch(_){}S=newState(playOrder(setup),limit,HR);syncVis();UNDO=null;setActive('spg-state');say(`New game! ${nm(P())} goes first.`,`لعبة جديدة! يبدأ ${nm(P())}.`);close();busy=false;return go()}
 if(x==='manage')return showManage();
 for(const h of EXT_ACTS){if(h(x,b))return}
 if(x.startsWith('deed'))return open(deedHTML(+x.slice(4))+`<div class="mb"><button data-act="close">${T('Close','إغلاق')}</button></div>`);
 if(!me)return;
 if(x==='roll'&&S.ph==='roll')return roll();
 if(x==='jroll'&&S.ph==='roll')return roll();
 if(x==='jpay'&&p.cash>=50)return leaveJail('pay');
 if(x==='jcard'&&p.free.length)return leaveJail('card');
 if(x==='buy'&&S.ph==='buy'&&p.cash>=D.sp[S.offer].price)return buy();if(x==='skip'&&S.ph==='buy')return skip();
 if(x==='card'&&S.ph==='card')return showCard();
 if(x==='cardok'&&S.ph==='card'){close();return applyCard()}
 if(x==='end'&&S.ph==='end')return endTurn();
 if(x==='paydebt'&&S.debt&&p.cash>=S.debt.amt){const d=S.debt;pay(p,d.to,d.amt);say(`${nm(p)} paid ${sr(d.amt)}.`,`${nm(p)} دفع ${sa(d.amt)}.`);return afterDebt()}
 if(S.ph==='debt'&&worth(p)<(S.debt||{}).amt){if(x==='bkask'||x==='bkno'){BKC=x==='bkask';return render()}if(x==='bankrupt'&&BKC){close();return bankrupt()}}
 const m=x.match(/^([bsmu])(\d+)$/);const ok_=$('ov').dataset.k||'';if(m&&(ok_==='manage'||ok_==='deed'+m[2])){const i=+m[2],pid=S.cur;
  if(m[1]==='b'&&canBuild(pid,i))build(i);if(m[1]==='s'&&canSell(pid,i))sell(i);if(m[1]==='m'&&canMort(pid,i))mort(i);if(m[1]==='u'&&S.m[i]&&p.cash>=lift(i))unmort(i);
  go();return ok_==='manage'?showManage():showSpace(i)}
});
document.addEventListener('keydown',e=>{const ov=$('ov').classList.contains('show');if(e.key==='Escape'&&ov&&!['card','setup','trade','home'].includes($('ov').dataset.k))close();
 if(e.key==='Tab'&&ov){const f=[...$('mod').querySelectorAll('button:not([disabled]),input,select,textarea,a[href]')],i=f.indexOf(document.activeElement); // keep Tab inside the dialog
  if(f.length&&(e.shiftKey?i<=0:i<0||i===f.length-1)){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}return}
 const c=e.target.classList&&e.target.classList.contains('cell')?e.target:null;
 if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showSpace(+c.dataset.i);return}
 if(c&&e.key.startsWith('Arrow')){e.preventDefault();const [r,q]=pos(+c.dataset.i),d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key]; // board squares: one tab stop, arrows move along the edges
  const j=D.sp.findIndex((_,j)=>{const t=pos(j);return t[0]===r+d[0]&&t[1]===q+d[1]});if(j>=0){c.tabIndex=-1;$('c'+j).tabIndex=0;$('c'+j).focus()}return}
 if(ov||e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;
 const ctl=e.target.closest&&e.target.closest('button,a,summary,.cell'),hit=s=>{const b=$('acts').querySelector(s);if(b){e.preventDefault();b.click()}};
 if(e.repeat)return;if(e.code==='KeyR'||e.key==='r')hit('[data-act=roll],[data-act=jroll]');else if(e.key==='Enter'&&!ctl)hit('[data-act=roll],[data-act=jroll],[data-act=end]');else if(e.code==='KeyE'||e.key==='e')hit('[data-act=end]')});  // Enter rolls or ends, never Buy: a stray Enter mustn't spend money
EXT_RENDER.push(()=>{const k=S&&$('ov').dataset.k;if(k==='manage')showManage();else if(k&&/^deed\d+$/.test(k))showSpace(+k.slice(4))}); // keep an open My properties dialog in step with the turn (buttons enable when your turn comes)
// full-screen button: hide where the browser (or an embedding frame) doesn't allow it
{const f=$('fsb');if(f&&!document.fullscreenEnabled)f.hidden=true;document.addEventListener('fullscreenchange',()=>{if(f)f.setAttribute('aria-pressed',!!document.fullscreenElement)})}
// board-size slider (wide screens): scales the board relative to the screen height; remembered per browser
{const r=$('bsz'),v=$('bszv'),set=n=>{n=Math.max(60,Math.min(130,+n||100));r.value=n;v.textContent=n+'%';document.documentElement.style.setProperty('--bs',n/100);try{localStorage.setItem('spg-bsize',n)}catch(_){}};
 if(r){let n=100;try{n=+localStorage.getItem('spg-bsize')||100}catch(_){}set(n);r.addEventListener('input',()=>set(r.value));r.addEventListener('dblclick',()=>set(100))}}
// game log: remember open / collapsed
{const d=$('logbox');if(d){try{if(localStorage.getItem('spg-log')==='0')d.open=false}catch(_){}d.addEventListener('toggle',()=>{try{localStorage.setItem('spg-log',d.open?'1':'0')}catch(_){}})}}

// close the phone ⋯ menu on a click elsewhere or Escape
{const shut=()=>{const t=document.querySelector('.top.open');if(t){t.classList.remove('open');t.querySelector('.mbtn').setAttribute('aria-expanded',false)}};
 document.addEventListener('click',e=>{const t=document.querySelector('.top.open');if(t&&!t.contains(e.target))shut()});document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()})}
