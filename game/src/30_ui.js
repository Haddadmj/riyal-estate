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
  h+=`<div class="cell" id="c${i}" data-i="${i}" style="grid-row:${r+1};grid-column:${c+1}" tabindex="0" aria-label="${s.en}">${inner}<div class="tk" id="tk${i}"></div></div>`});
 h+=`<div class="center"><div class="sky">${D.sky}</div><div class="who" id="who"></div><div class="dice"><div class="die" id="d0"></div><div class="die" id="d1"></div></div><div class="msg" id="msg"></div><div class="acts" id="acts"></div></div>`;
 b.innerHTML=h;
}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieHTML(n){return [...Array(9)].map((_,k)=>`<i class="${PIPS[n].includes(k)?'on':''}"></i>`).join('')}
const tokHTML=p=>`<div class="pc" style="background:${p.col}" title="${nm(p)}">${D.toks[p.tok]}</div>`;
function notesOf(c){ // realistic spread: like the printed start (2x500 3x100 2x50 4x20 1x10 2x5) instead of all 500s
 const want=[[5,2],[10,1],[20,4],[50,2],[100,3]],cnt={};let r=Math.round(c);
 for(const [v,n] of want){const k=Math.min(n,Math.floor(r/v));cnt[v]=k;r-=k*v}
 for(const v of [500,100,50,20,10,5,1]){const k=Math.floor(r/v);cnt[v]=(cnt[v]||0)+k;r-=k*v}return cnt}
function wallet(c){let h='';const cn=notesOf(c);for(const [v,bg,ink] of NOTES){const n=cn[v];if(n)h+=`<span class="nt" style="background:${bg};border-color:${ink};color:${ink}">${v}<b>${n}</b></span>`}return h||`<span class="meta">${T('Empty wallet','المحفظة فارغة')}</span>`}
function btn(act,en,ar,cls='',dis=false){return `<button data-act="${act}" class="${cls}" ${dis?'disabled':''}>${T(en,ar)}</button>`}
function render(){
 document.body.className='l-'+lang;document.querySelectorAll('.top,.band2,#mod').forEach(el=>el.dir=lang==='ar'?'rtl':'ltr');document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 if(!S)return;
 if(VIS.length!==S.pl.length)syncVis();drawTokens();
 D.sp.forEach((s,i)=>{$('c'+i).classList.toggle('mort',S.m[i]);
  const ow=$('ow'+i);if(ow)ow.style.background=S.own[i]>=0?S.pl[S.own[i]].col:'transparent';
  const hb=$('hb'+i);if(hb)hb.innerHTML=S.h[i]===5?'<span class="ht"></span>':'<span class="hs"></span>'.repeat(S.h[i])});
 const pt=$('pot');if(pt)pt.innerHTML=rl().jp?T('Jackpot '+sr(S.pot||0),'الجائزة '+sa(S.pot||0)):'';
 const p=P();$('who').innerHTML=S.over?T('Game over','انتهت اللعبة'):`${tokHTML(p)}<span>${nm(p)}${p.cpu?' '+T('(computer)','(الكمبيوتر)'):''}<br><small style="font-weight:600;font-size:.7em">${T('Round '+S.round+(S.limit?' of '+S.limit:''),'الجولة '+a(S.round)+(S.limit?' من '+a(S.limit):''))}</small></span>`;
 if(!ANIM.on){$('d0').innerHTML=dieHTML(S.dice[0]);$('d1').innerHTML=dieHTML(S.dice[1])}
 const m=ANIM.on?null:S.msg;$('msg').innerHTML=m?`<span class="en">${m.en}</span><span class="ar">${m.ar}</span>`:'';
 let ac='';const human=!p.cpu&&!S.over&&!ANIM.on&&NET.mine(S.cur);
 if(human){
  if(S.ph==='roll'){if(p.jail){ac=btn('jroll','Roll for doubles','ارمِ لتشابه الرقمين')+btn('jpay','Pay SR 50','ادفع ٥٠ ريال','alt',p.cash<50)+(p.free.length?btn('jcard','Use free card','استخدم البطاقة','alt'):'')}
   else ac=btn('roll',S.again?'Roll again':'Roll dice',S.again?'ارمِ مرة أخرى':'ارمِ النرد')}
  if(S.ph==='buy'){const s=D.sp[S.offer];ac=btn('buy','Buy for '+sr(s.price),'اشترِ بـ'+sa(s.price),'',p.cash<s.price)+(p.cash<s.price?btn('manage','Mortgage','رهن','alt'):'')+btn('skip',rl().auc?'Auction it':'Pass',rl().auc?'اطرحها في المزاد':'لا أشتري','alt')+btn('deed'+S.offer,'View deed','عرض الصك','alt')}
  if(S.ph==='card')ac=btn('card','Read card','اقرأ البطاقة');
  if(S.ph==='debt'){const d=S.debt;ac=btn('paydebt','Pay '+sr(d.amt),'ادفع '+sa(d.amt),'',p.cash<d.amt)+btn('manage','Sell / mortgage','بيع / رهن','alt')+(worth(p)>=d.amt?`<span class="meta">${T('You can still raise '+sr(worth(p)-p.cash)+' by selling and mortgaging.','ما زال بإمكانك جمع '+sa(worth(p)-p.cash)+' بالبيع والرهن.')}</span>`:BKC?btn('bankrupt','Yes, give up everything','نعم، تخلَّ عن كل شيء','warn')+btn('bkno','Keep playing','واصل اللعب','alt'):btn('bkask','Declare bankruptcy','أعلن الإفلاس','warn'))}
  if(S.ph==='end')ac=btn('end','End turn','إنهاء الدور')+btn('manage','Build / manage','بناء / إدارة','alt');
  if(UNDO&&['roll','end'].includes(S.ph))ac+=btn('undo','Undo','تراجع','alt');
 }
 if(S.over)ac=btn('xresults','Game results','نتائج اللعبة')+btn('newgame','New game','لعبة جديدة','alt'); // reopen the summary after closing it
 $('acts').innerHTML=ac;
 const sc=$('score');if(sc)sc.innerHTML=S.pl.map((q,k)=>{const cc=DISPC[k]!=null?DISPC[k]:q.cash,n=S.own.filter(o=>o===k).length;
  return `<div class="sc ${k===S.cur&&!S.over?'on':''} ${q.out?'out':''}">${tokHTML(q)}<div><b>${nm(q)}</b><span>${M(Math.round(cc))}</span><small>${q.out?T('Bankrupt','مفلس'):T(n+' lands',a(n)+' عقار')}${q.jail?' · '+T('Jail','سجن'):''}</small></div></div>`}).join('');
 $('players').classList.toggle('many',S.pl.length>4);$('players').innerHTML=S.pl.map((q,k)=>{const cc=DISPC[k]!=null?DISPC[k]:q.cash,props=S.own.map((o,i)=>o===k?i:-1).filter(i=>i>=0);
  return `<article class="pl ${k===S.cur&&!S.over?'on':''} ${q.out?'out':''}"><div class="ph">${tokHTML(q)}<b>${nm(q)}</b>${q.cpu?`<span class="meta">${T('Computer','كمبيوتر')}</span>`:''}</div>
  <div class="cash">${M(Math.round(cc))}</div><div class="wal">${q.out?'':wallet(cc)}</div>
  <div class="chips">${props.map(i=>`<span class="chip ${S.m[i]?'m':''}" title="${D.sp[i].en}" style="background:${D.sp[i].color||'#333'}"></span>`).join('')}</div>
  <div class="meta">${q.out?T('Bankrupt','مفلس'):T(`${props.length} properties · worth ${sr(worth(q))}`,`${a(props.length)} عقار · القيمة ${sa(worth(q))}`)}${q.jail?' · '+T('In Jail','في السجن'):''}${q.free.length?' · '+T('Free-from-Jail card','بطاقة خروج'):''}</div></article>`}).join('');
 $('log').innerHTML=S.log.slice(0,40).map(l=>`<p><span class="en">${l.en}</span><span class="ar">${l.ar}</span></p>`).join('');
 if(!ANIM.on){if($('ov').dataset.k==='card'&&S.ph!=='card')close();if(S.ph==='card'&&!p.cpu&&$('ov').dataset.k!=='card')showCard(!NET.mine(S.cur));EXT_RENDER.forEach(f=>f())}
 const sb=$('snd');if(sb){sb.setAttribute('aria-pressed',!SFX.muted);sb.setAttribute('aria-label',SFX.muted?'Sound off':'Sound on');sb.title=SFX.muted?'Sound off · الصوت مغلق':'Sound on · الصوت يعمل';
  sb.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${SFX.muted?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`}
 const fb=$('spd');if(fb){const fast=SPEEDF<1;fb.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M4 6l7 6-7 6z"/>${fast?'<path d="M12 6l7 6-7 6z"/>':''}</svg>${fast?T('Fast','سريع'):T('Normal','عادي')}`;
  fb.title=fast?'Animation speed: fast (tap for normal) · سرعة الحركة: سريعة':'Animation speed: normal (tap for fast) · سرعة الحركة: عادية';fb.setAttribute('aria-label',fb.title);fb.setAttribute('aria-pressed',fast)}
}
function go(){const pub=S&&!NET.applying;if(pub)S.seq=(S.seq||0)+1;save();if(pub)NET.publish({dice:UIQ.dice,path:UIQ.path.slice(),tx:UIQ.tx.slice()});render();animate()}

// ---------- modals ----------
function open(h,k){const md=$('mod'),same=!!k&&$('ov').dataset.k===k&&$('ov').classList.contains('show'),top=md.scrollTop,act=document.activeElement&&md.contains(document.activeElement)&&document.activeElement.dataset.act;
 $('tip').classList.remove('on');md.innerHTML=h;md.classList.toggle('wide',['manage','tradeb','rules','auction'].includes(k));md.classList.toggle('xwide',k==='summary');$('ov').dataset.k=k||'';$('ov').classList.add('show');
 if(same){const f=act&&md.querySelector(`[data-act="${act}"]`);if(f)f.focus({preventScroll:true});md.scrollTop=top;return} // re-render of the same dialog: keep scroll + focus
 const f=md.querySelector('button,input');if(f)f.focus()}
function close(){$('ov').classList.remove('show');$('ov').dataset.k=''}
function deedHTML(i){const s=D.sp[i],o=S?S.own[i]:-1;let rows='',cur=-1;
 if(s.t==='p'){cur=S&&o>=0?(S.h[i]?S.h[i]+1:mono(o,s.g)?1:0):-1;
  const L=[['Rent','الإيجار',s.rents[0]],['Rent with colour set','مع المجموعة كاملة',s.rents[0]*2],['With 1 house','منزل واحد',s.rents[1]],['With 2 houses','منزلان',s.rents[2]],['With 3 houses','٣ منازل',s.rents[3]],['With 4 houses','٤ منازل',s.rents[4]],['With hotel','فندق',s.rents[5]]];
  rows=L.map((r,k)=>`<tr class="${k===cur?'cur':''}"><td>${T(r[0],r[1])}</td><td class="v">${M(r[2])}</td></tr>`).join('')}
 else if(s.t==='st')rows=[[1,25],[2,50],[3,100],[4,200]].map(([n,v])=>`<tr><td>${T(n===1?'Rent':'If '+n+' owned','عند امتلاك '+a(n))}</td><td class="v">${M(v)}</td></tr>`).join('');
 else rows=`<tr><td colspan="2">${T('One owned: 4× dice · Both owned: 10× dice','مرفق واحد: ٤ أضعاف النرد · المرفقان: ١٠ أضعاف')}</td></tr>`;
 const hd=s.t==='p'?`background:${s.color};color:${s.light?'#222':'#fff'}`:'background:#2b2b2b;color:#fff';
 const st=o>=0?T(`Owner: ${nm(S.pl[o])}${S.m[i]?' · MORTGAGED':''}${S.h[i]?' · '+(S.h[i]===5?'hotel':S.h[i]+' house(s)'):''}`,`المالك: ${nm(S.pl[o])}${S.m[i]?' · مرهون':''}${S.h[i]?' · '+(S.h[i]===5?'فندق':a(S.h[i])+' منزل'):''}`):T('Owned by the bank','مملوكة للبنك');
 return `<div class="deed"><div class="dh" style="${hd}"><div class="t">${T('TITLE DEED','صك ملكية')}</div><div class="n">${s.en}</div><div class="a">${s.ar}</div></div>
  <div class="dic">${s.icon||''}</div><table>${rows}</table>
  <div class="df">${s.house?T(`Houses ${sr(s.house)} each · Hotel ${sr(s.house)} + 4 houses`,`المنزل ${sa(s.house)} · الفندق ${sa(s.house)} + ٤ منازل`)+'<br>':''}
  <b>${T('Price '+sr(s.price)+' · Mortgage '+sr(s.price/2),'السعر '+sa(s.price)+' · الرهن '+sa(s.price/2))}</b><br>${st}</div></div>`}
function showSpace(i){const s=D.sp[i];
 if(['p','st','ut'].includes(s.t)){const o=S?S.own[i]:-1,can=S&&!S.over&&!P().cpu&&o>=0&&o!==S.cur&&!S.pl[o].out&&['roll','end'].includes(S.ph)&&!(s.t==='p'&&grp(s.g).some(j=>S.h[j]));
  const g=S&&!S.over&&o>=0?mgrCtx():null,mineHere=g&&o===g.pid&&!g.p.cpu; // your own property: manage it right from the deed
  const mg=mineHere?`<div class="mcard sp-mg"><div class="bt">${mgrBtns(i,g.pid,g.p,g.ok)}</div>${g.ok?'':`<p class="meta" style="padding:0 10px 8px">${T('Build, sell or mortgage on your turn.','ابنِ أو بِع أو ارهن في دورك.')}</p>`}</div>`:'';
  return open(deedHTML(i)+mg+`<div class="mb">${can?`<button data-act="offer${i}">${T('Make an offer','قدّم عرضًا')}</button>`:''}<button class="alt" data-act="close">${T('Close','إغلاق')}</button></div>`,'deed'+i)}
 const info={go:['Collect SR 200 each time you pass GO.','اجمع ٢٠٠ ريال كلما مررت على انطلق.'],jail:['Just visiting — or stuck inside until you roll doubles, pay SR 50 or use a free card.','زيارة فقط — أو محبوس حتى تتشابه رمية النرد أو تدفع ٥٠ ريال.'],
  rest:['Free parking. Nothing happens here — enjoy a cup of qahwa.','موقف مجاني. لا يحدث شيء هنا — استمتع بفنجان قهوة.'],gojail:['Go directly to Jail. Do not pass GO.','اذهب إلى السجن مباشرة ولا تمرّ على انطلق.'],
  ch:['Draw a Chance card.','اسحب بطاقة من الحظ.'],cc:['Draw a Community Fund card.','اسحب بطاقة من صندوق المجتمع.'],tax:[`Pay ${sr(s.amt||0)} to the bank.`,`ادفع ${sa(s.amt||0)} للبنك.`]}[s.t];
 open(`<h3>${s.en}<span class="ar">${s.ar}</span></h3><p>${T(info[0],info[1])}</p><div class="mb"><button data-act="close">${T('Close','إغلاق')}</button></div>`)}
// who manages from this device, and may they act right now? (used by My properties and by owned deeds)
function mgrCtx(){const here=k=>!S.pl[k].cpu&&!S.pl[k].out&&NET.mine(k),cur=here(S.cur),pid=cur?S.cur:Math.max(0,S.pl.findIndex((q,k)=>here(k)));const ok=cur&&pid===S.cur&&['roll','end','debt','buy'].includes(S.ph);return {cur,pid,p:S.pl[pid],ok}}
function mgrBtns(i,pid,p,ok){const s=D.sp[i];let b='';if(s.t==='p'){b+=`<button data-act="b${i}" ${ok&&canBuild(pid,i)?'':'disabled'}>${T('+ '+(S.h[i]===4?'Hotel':'House'),'+ '+(S.h[i]===4?'فندق':'منزل'))}</button><button data-act="s${i}" ${ok&&canSell(pid,i)?'':'disabled'}>${T('Sell','بيع')}</button>`}b+=S.m[i]?`<button data-act="u${i}" ${ok&&p.cash>=lift(i)?'':'disabled'}>${T('Lift '+sr(lift(i)),'فكّ '+sa(lift(i)))}</button>`:`<button data-act="m${i}" ${ok&&canMort(pid,i)?'':'disabled'}>${T('Mortgage +'+sr(s.price/2),'رهن +'+sa(s.price/2))}</button>`;return b}
function showManage(){if(!S)return;
 // show the player at this device: the current player if it's their turn, else the first human seat this device controls
 const {cur,pid,p,ok}=mgrCtx(),mine=p.cpu?[]:S.own.map((o,i)=>o===pid?i:-1).filter(i=>i>=0);
 const rows=mine.sort((x,y)=>x-y).map(i=>{const s=D.sp[i];const st=S.m[i]?T('Mortgaged','مرهون'):s.t==='p'?(S.h[i]===5?T('Hotel','فندق'):S.h[i]?T(S.h[i]+' house'+(S.h[i]>1?'s':''),a(S.h[i])+' منزل'):mono(pid,s.g)?T('Full set · no houses','مجموعة كاملة · بلا منازل'):T('No houses','بلا منازل')):s.t==='st'?T('Railway','قطار'):T('Utility','مرفق');
  const rent=S.m[i]?T('No rent while mortgaged','لا إيجار أثناء الرهن'):s.t==='ut'?T((cnt(pid,'ut')===2?10:4)+'× dice',a(cnt(pid,'ut')===2?10:4)+' أضعاف النرد'):T('Rent','الإيجار')+' '+M(rentOf(i));
  const b=mgrBtns(i,pid,p,ok);
  return `<div class="mcard ${S.m[i]?'m':''}"><div class="mh" style="background:${s.color||'#2b2b2b'};color:${s.t==='p'&&s.light?'#222':'#fff'}"><b>${s.en}</b><span class="ar">${s.ar}</span></div><div class="mi"><span>${st}</span><span class="rent">${rent}</span></div><div class="bt">${b}</div></div>`}).join('');
 open(`<h3>${T(nm(p)+' — properties','عقارات '+nm(p))}</h3><p class="meta">${T('Cash','النقد')}: <b>${M(p.cash)}</b>${S.debt?' · '+T('Owes','عليه')+' '+M(S.debt.amt):''}</p>${rows?`<div class="mgrid">${rows}</div>`:`<p>${p.cpu?T('Computer players manage their own properties.','الكمبيوتر يدير عقاراته بنفسه.'):T('No properties yet — buy some!','لا توجد عقارات بعد — اشترِ بعضها!')}</p>`}
  ${!ok&&mine.length?`<p class="meta"><b>${pid===S.cur?T('Finish the current step (card, auction or trade) to manage.','أنهِ الخطوة الحالية (بطاقة أو مزاد أو صفقة) لتتمكن من الإدارة.'):T(`View only — it's ${nm(P())}'s turn. Build, sell or mortgage on your turn.`,`للعرض فقط — الدور الآن لـ${nm(P())}. ابنِ أو بِع أو ارهن في دورك.`)}</b></p>`:''}<p class="meta">${T('Build houses on any site of a full colour set, in any order. A hotel needs 4 houses on every site of the set. Selling returns half the building cost.','ابنِ منازل على أي أرض في المجموعة الكاملة وبأي ترتيب. الفندق يحتاج ٤ منازل على كل أراضي المجموعة. البيع يعيد نصف تكلفة المبنى.')}</p><p class="meta"><b>${T(`Bank supply: ${S.bh} houses · ${S.bt} hotels left`,`مخزون البنك: ${a(S.bh)} منزل · ${a(S.bt)} فندق`)}</b>${S.bh===0?' — '+T('no houses left to build!','لا توجد منازل متبقية للبناء!'):''}${S.bt===0?' — '+T('no hotels left!','لا توجد فنادق متبقية!'):''}</p><div class="mb"><button data-act="close">${T('Done','تم')}</button></div>`,'manage')}
function showWin(p){if(typeof showSummary==='function')return showSummary(p);SFX.play('win');open(`<h3>${T(nm(p)+' wins!','فاز '+nm(p)+'!')}</h3><p>${T('Last player standing with '+sr(worth(p))+' in assets.','آخر لاعب صامد بأصول قيمتها '+sa(worth(p))+'.')}</p><div class="mb"><button data-act="newgame">${T('Play again','العب مجددًا')}</button></div>`)}
let setup,limit;
// presets: built-in ones plus your own (saved in this browser). Seats: cpu=false is a person (pass-and-play locally, a friend seat online; seat 0 is always you online).
const H=n=>Array(n).fill({cpu:false}),C=(n,lvl)=>Array(n).fill({cpu:true,lvl});
const PRESETS=[
 {en:'You vs hard computer',ar:'أنت ضد كمبيوتر صعب',seats:[...H(1),...C(1,'hard')],limit:0},
 {en:'Hard mode · 3 hard computers',ar:'الوضع الصعب · ٣ كمبيوتر صعب',seats:[...H(1),...C(3,'hard')],limit:0,hr:{cash:1000,auc:false}},
 {en:'Full table · computers',ar:'طاولة كاملة · كمبيوتر',seats:[...H(1),...C(MAXP-1,'normal')],limit:0},
 {en:'Full table · friends',ar:'طاولة كاملة · أصدقاء',seats:H(MAXP),limit:0},
 {en:'Party · 20 rounds',ar:'حفلة · ٢٠ جولة',seats:H(4),limit:20,hr:{jp:true,go2:true}}];
function myPresets(){try{const L=JSON.parse(localStorage.getItem('spg-presets')||'[]');return Array.isArray(L)?L.filter(p=>p&&typeof p.name==='string'&&Array.isArray(p.seats)&&p.seats.length>=2&&p.seats.length<=MAXP):[]}catch(e){return[]}}
const allPresets=()=>[...PRESETS,...myPresets()];
const preName=p=>p.name!=null?esc(p.name):T(p.en,p.ar);
let QMODE=1;  // home quick start: 0 this device, 1 online room
// fill a create-game screen (o: 0 local, 1 online) from a preset; no preset = defaults (2 players, classic, standard rules, shuffle on)
function freshSetup(o,p){const n=[0,0];
 const seats=(p?p.seats:o?H(2):[{cpu:false},{cpu:true,lvl:'normal'}]).map((c,k)=>{const cpu=!!c.cpu&&!(o&&k===0),i=++n[+cpu];
  return {n:o&&k===0?myName()||c.n||'Host':c.n||(cpu?'Computer'+(i>1?' '+i:''):o?'Friend'+(i>2?' '+(i-1):''):'Player '+(k+1)),cpu,lvl:cpu?c.lvl||'normal':undefined,t:c.t}});
 if(o){NETX.cfg=seats;NETX.lim=p?+p.limit||0:0}else{setup=seats;limit=p?+p.limit||0:0}
 HR={...RDEF,...(p&&p.hr)};if(![1000,1500,2000].includes(HR.cash))HR.cash=RDEF.cash;SHUF=p?p.shuf!==false:true;TKPICK=-1}
const preBar=()=>`<p><b>${T('Presets','إعدادات جاهزة')}</b></p><div class="mb">${allPresets().map((p,i)=>`<button class="alt pchip" data-act="pre${i}">${preName(p)}</button>${p.name!=null?`<button class="alt pchip" data-act="predel${i}" title="Delete preset · احذف" aria-label="Delete preset">×</button>`:''}`).join('')}</div>`;
const preSaveRow=()=>`<div class="mb"><input id="prename" class="nin" style="flex:1 1 160px;width:auto;min-width:0;margin:0" maxlength="24" placeholder="${esc(T('Name this setup','سمِّ هذا الإعداد').replace(/<[^>]+>/g,' ').trim())}" aria-label="Preset name"><button class="alt" style="flex:0 0 auto" data-act="presave">${T('Save as preset','احفظ كإعداد جاهز')}</button></div>`;
function showSetup(){const rows=setup.map((c,k)=>`<div class="setp">${tokCell(setup,k,'')}<input id="pn${k}" value="${esc(c.n)}" maxlength="16" aria-label="Name"><button class="tgl" data-act="t${k}" aria-pressed="${c.cpu}">${c.cpu?T('Computer · '+({easy:'Easy',normal:'Normal',hard:'Hard'}[c.lvl||'normal']),'كمبيوتر · '+({easy:'سهل',normal:'عادي',hard:'صعب'}[c.lvl||'normal'])):T('Human','لاعب')}</button></div>${tokMenu(setup,k,'')}`).join('');
 open(`<h3>${T('New game','لعبة جديدة')}</h3>${preBar()}<p>${T('Pass-and-play on one device. Everyone starts with '+sr(HR.cash)+'.','العبوا على جهاز واحد بالتناوب. يبدأ كل لاعب بـ'+sa(HR.cash)+'.')}</p>${rows}
 <div class="mb"><button class="alt" data-act="addp" ${setup.length>=MAXP?'disabled':''}>${T('+ Player','+ لاعب')}</button><button class="alt" data-act="remp" ${setup.length<=2?'disabled':''}>${T('− Player','− لاعب')}</button></div>
 <p style="margin-top:12px"><b>${T('Game length','مدة اللعبة')}</b></p><div class="mb">${[[20,'Quick · 20 rounds','سريعة · ٢٠ جولة'],[30,'Standard · 30 rounds','عادية · ٣٠ جولة'],[0,'Classic · until bankruptcy','كلاسيكية · حتى الإفلاس']].map(([v,e,r])=>`<button class="tgl" data-act="len${v}" aria-pressed="${limit===v}">${T(e,r)}</button>`).join('')}</div>
 ${hrUI()}${shufBtn()}<p class="meta">${T('With a round limit, the richest player (cash + property value) wins.','مع حدّ الجولات يفوز الأغنى (النقد + قيمة العقارات).')}</p>
 ${preSaveRow()}<div class="mb"><button data-act="start">${T('Start game','ابدأ اللعب')}</button>${S&&!S.over?`<button class="alt" data-act="close">${T('Cancel','إلغاء')}</button>`:''}</div>`,'setup')}
function showHome(){open(`<h3>${T('Riyal Estate','عقارات')}</h3><p>${T('How do you want to play?','كيف تريد أن تلعب؟')}</p>
 <div class="mb"><button data-act="newgame">${T('Play on this device','العب على هذا الجهاز')}</button><button data-act="netopen">${T('Create or join an online room','أنشئ غرفة أو انضم إليها')}</button>${S&&!S.over?`<button class="alt" data-act="close">${T('Back to game','العودة للعبة')}</button>`:''}</div>
 <p style="margin-top:12px"><b>${T('Quick start · one tap','بدء سريع · بضغطة واحدة')}</b></p><div class="mb">${[[1,'Online room','غرفة أونلاين'],[0,'This device','هذا الجهاز']].map(([v,e,r])=>`<button class="tgl" data-act="qmode${v}" aria-pressed="${QMODE===v}">${T(e,r)}</button>`).join('')}</div>
 <div class="mb">${allPresets().map((p,i)=>`<button data-act="quick${i}">${preName(p)}</button>`).join('')}</div>`,'home')}
const readNames=()=>setup.forEach((c,k)=>{const el=$('pn'+k);if(el)c.n=el.value.trim()||'Player '+(k+1)});
const RULES=[['Goal','الهدف','Be the last player not bankrupt. With a round limit, the richest player (cash + property value) wins when it runs out.','كن آخر لاعب لم يُفلس. مع حدّ الجولات يفوز الأغنى (النقد + قيمة العقارات) عند انتهائها.'],
 ['Your turn','دورك','Roll and move clockwise. Doubles roll again; three doubles in a row send you to Jail. Pass GO: collect SR 200.','ارمِ وتحرّك باتجاه عقارب الساعة. الرقمان المتشابهان يعطيانك رمية أخرى، وثلاث مرات متتالية تعني السجن. المرور على انطلق: ٢٠٠ ريال.'],
 ['Buying & auctions','الشراء والمزاد','Land on an unowned place to buy it at its price. Skip it and it goes to auction for everyone, you included.','قف على مكان غير مملوك لتشتريه بسعره. إن تركته يُطرح في مزاد للجميع بمن فيهم أنت.'],
 ['Rent','الإيجار','Pay the owner when you land on their place. A full colour set doubles the base rent; houses and hotels raise it. Railways: SR 25–200 by how many are owned. Utilities: 4× or 10× the dice.','ادفع للمالك عند وقوفك على عقاره. المجموعة الكاملة تضاعف الإيجار، والمنازل والفنادق ترفعه. القطارات: ٢٥–٢٠٠ ريال حسب العدد. المرافق: ٤ أو ١٠ أضعاف النرد.'],
 ['Building','البناء','Own a whole colour set (nothing mortgaged) to build houses on any of its sites, in any order. A hotel needs 4 houses on every site of the set. Open “My properties” to build, sell, or mortgage.','امتلك المجموعة كاملة (بلا رهن) لتبني منازل على أي أرض فيها وبأي ترتيب. الفندق يحتاج ٤ منازل على كل أراضي المجموعة. افتح «عقاراتي» للبناء أو البيع أو الرهن.'],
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
 if(b.dataset.lang){lang=b.dataset.lang;try{localStorage.setItem('spg-lang',lang)}catch(_){}render();return}
 let x=b.dataset.act;const p=S&&P(),me=S&&!p.cpu&&NET.mine(S.cur);
 if(x==='close'){close();return render()}
 if(x==='snd'){SFX.toggle();SFX.play('click');return render()}
 if(x==='fs'){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(_){}return}
 if(x==='spd'){SPEEDF=SPEEDF<1?1:0.45;try{localStorage.setItem('spg-speed',SPEEDF)}catch(_){}return render()}
 if(x==='undo'&&UNDO&&S&&!P().cpu&&!ANIM.on){S=JSON.parse(UNDO);UNDO=null;syncVis();close();return go()}
 if(['roll','jroll','jpay','jcard','end','cardok','paydebt','bankrupt','skip','start','tyes','tno'].includes(x)||x.startsWith('au'))UNDO=null;
 if(S&&!P().cpu&&(x==='buy'||/^[bsmu]\d+$/.test(x)))UNDO=JSON.stringify(S);
 if(/^hr(c\d+|jp|go2|auc|jr)$/.test(x)){const k=x.slice(2);if(k[0]==='c')HR.cash=+k.slice(1);else HR[k]=!HR[k];if($('ov').dataset.k==='online'){netReadCfg();return showOnline()}readNames();return showSetup()}
 if(x==='home')return showHome();if(x==='shuf'){SHUF=!SHUF;if($('ov').dataset.k==='online'){netReadCfg();return showOnline()}readNames();return showSetup()}
 if(/^tk\d+$/.test(x)){readNames();const k=+x.slice(2);TKPICK=TKPICK===k?-1:k;return showSetup()}
 if(/^tp\d+$/.test(x)&&TKPICK>=0){readNames();pickTok(setup,+x.slice(2));return showSetup()}
 if(x==='newgame'){freshSetup(0);return showSetup()}
 let pm;const onl=()=>$('ov').dataset.k==='online',reshow=()=>onl()?showOnline():showSetup();
 if(pm=x.match(/^pre(\d+)$/)){const p=allPresets()[+pm[1]];if(p)freshSetup(+onl(),p);return reshow()}
 if(pm=x.match(/^predel(\d+)$/)){onl()?netReadCfg():readNames();const L=myPresets(),i=+pm[1]-PRESETS.length;if(i>=0){L.splice(i,1);try{localStorage.setItem('spg-presets',JSON.stringify(L))}catch(_){}}return reshow()}
 if(x==='presave'){const o=onl(),nm2=(($('prename')||{}).value||'').trim().slice(0,24);o?netReadCfg():readNames();if(!nm2){const el=$('prename');if(el)el.focus();return}
  const L=myPresets().filter(p=>p.name!==nm2);L.push({name:nm2,seats:(o?NETX.cfg:setup).map(c=>({n:c.n,cpu:!!c.cpu,lvl:c.lvl,t:c.t})),limit:o?NETX.lim:limit,hr:{...HR},shuf:SHUF});
  try{localStorage.setItem('spg-presets',JSON.stringify(L.slice(-20)))}catch(_){}return reshow()}
 if(/^qmode[01]$/.test(x)){QMODE=+x[5];return showHome()}
 if(pm=x.match(/^quick(\d+)$/)){const p=allPresets()[+pm[1]];if(!p)return;if(NET.on&&S&&S.code)return showLobby();
  freshSetup(QMODE,p);x=QMODE?'netcreate':'start'}  // one tap: create the room / start the game with this preset
 if(x==='rules')return showRules();
 if(x==='addp'){readNames();setup.push({n:'Computer '+setup.length,cpu:true,t:freeTok(setup)});TKPICK=-1;return showSetup()}
 if(x==='remp'){readNames();setup.pop();TKPICK=-1;return showSetup()}
 if(x.startsWith('len')){readNames();limit=+x.slice(3);return showSetup()}
 if(/^t\d+$/.test(x)){readNames();const k=+x.slice(1),c=setup[k],order=['human','easy','normal','hard'],cur=c.cpu?(c.lvl||'normal'):'human',nx=order[(order.indexOf(cur)+1)%4];c.cpu=nx!=='human';c.lvl=c.cpu?nx:undefined;return showSetup()}
 if(x==='start'){readNames();S=newState(playOrder(setup),limit,HR);syncVis();UNDO=null;say(`New game! ${nm(P())} goes first.`,`لعبة جديدة! يبدأ ${nm(P())}.`);close();busy=false;return go()}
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('ov').classList.contains('show')&&$('ov').dataset.k!=='card'&&$('ov').dataset.k!=='setup'&&$('ov').dataset.k!=='trade')close();
 if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('cell')){e.preventDefault();showSpace(+e.target.dataset.i)}});
EXT_RENDER.push(()=>{const k=S&&$('ov').dataset.k;if(k==='manage')showManage();else if(k&&/^deed\d+$/.test(k))showSpace(+k.slice(4))}); // keep an open My properties dialog in step with the turn (buttons enable when your turn comes)
// full-screen button: hide where the browser (or an embedding frame) doesn't allow it
{const f=$('fsb');if(f&&!document.fullscreenEnabled)f.hidden=true;document.addEventListener('fullscreenchange',()=>{if(f)f.setAttribute('aria-pressed',!!document.fullscreenElement)})}
// board-size slider (wide screens): scales the board relative to the screen height; remembered per browser
{const r=$('bsz'),v=$('bszv'),set=n=>{n=Math.max(60,Math.min(130,+n||100));r.value=n;v.textContent=n+'%';document.documentElement.style.setProperty('--bs',n/100);try{localStorage.setItem('spg-bsize',n)}catch(_){}};
 if(r){let n=100;try{n=+localStorage.getItem('spg-bsize')||100}catch(_){}set(n);r.addEventListener('input',()=>set(r.value));r.addEventListener('dblclick',()=>set(100))}}
// game log: remember open / collapsed
{const d=$('logbox');if(d){try{if(localStorage.getItem('spg-log')==='0')d.open=false}catch(_){}d.addEventListener('toggle',()=>{try{localStorage.setItem('spg-log',d.open?'1':'0')}catch(_){}})}}
