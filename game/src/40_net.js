// ---------- online rooms: db doc rooms/<CODE> carries the game, named room spg-<code> carries presence ----------
const NETX={db:null,room:null,rm:null,code:null,unsubs:[],peers:[],wBusy:false,wPend:false,qAcc:null,lastHostSeen:0,ready:false,
 claimed:{},cfg:null,lim:null,err:'',sseq:0,gone:{},cl:{},acting:false};   // sseq = last seq the server confirmed; cl = seat claims by device
const CAP=async n=>{try{return window.claude&&typeof window.claude.use==='function'?await window.claude.use(n):null}catch(e){return null}};
(()=>{const m0=NET.mine,r0=NET.runsCpu;  // no moves while a room is still in its lobby
 NET.mine=function(pid){if(this.on&&S&&S.lobby)return false;return m0.call(this,pid)};
 NET.runsCpu=function(){if(srv()||(this.on&&S&&S.lobby))return false;return r0.call(this)}})();
const netCode=()=>{const L='ABCDEFGHJKMNPQRSTUVWXYZ',N='23456789',r=s=>s[Math.random()*s.length|0];return r(L)+r(L)+r(L)+'-'+r(N)+r(N)+r(N)};
const okCode=c=>/^[A-Z]{3}-[2-9]{3}$/.test(c||'');
const fixCode=c=>{const r=String(c||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase();return r.length===6?r.slice(0,3)+'-'+r.slice(3):r};  // accept "qym238", "QYM 238"
const joinURL=()=>location.origin+location.pathname+'?join='+NETX.code;
const myName=()=>{try{return localStorage.getItem('spg-name')||''}catch(e){return ''}};
function validQ(q){const o={dice:false,path:[],tx:[]};if(!q||typeof q!=='object')return o;o.dice=!!q.dice;
 if(Array.isArray(q.path))o.path=q.path.slice(0,40).filter(x=>Array.isArray(x)&&Number.isInteger(x[0])&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<40&&['f','b','t'].includes(x[2]));
 if(Array.isArray(q.tx))o.tx=q.tx.slice(0,20).filter(x=>Array.isArray(x)&&Number.isFinite(x[2]));
 return o}
// ---- writing: one write at a time to rooms/<CODE>, coalesced; animation queues merged meanwhile ----
const netQ=q=>{const a0=NETX.qAcc||{dice:false,path:[],tx:[]};a0.dice=a0.dice||q.dice;a0.path=a0.path.concat(q.path||[]);a0.tx=a0.tx.concat(q.tx||[]);return NETX.qAcc=a0};
NET.publish=function(q){if(!this.on||!NETX.db||!S||S.code!==NETX.code||srv())return;
 if(!(S.seq>NETX.sseq))S.seq=NETX.sseq+1;   // after undo/rematch the state's seq can be behind the room's: the server refuses an old seq
 netQ(q);NETX.wPend=true;netWrite()};
async function netWrite(){if(NETX.wBusy)return;NETX.wBusy=true;
 try{while(NETX.wPend&&NET.on&&NETX.db){NETX.wPend=false;const q=NETX.qAcc||{dice:false,path:[],tx:[]};NETX.qAcc=null;
  if(!(S.seq>NETX.sseq))S.seq=NETX.sseq+1;
  // base = the server seq this state follows: the server stores it only if that is still its seq (compare-and-swap)
  const body={v:1,code:NETX.code,seq:S.seq,base:NETX.sseq,from:DEV,host:S.hostDev||null,at:Date.now(),q,S:JSON.parse(JSON.stringify(S))};   // the VPS server replaces "from" with the sender's device
  try{await NETX.db.doc('rooms/'+NETX.code).set(body);NETX.err='';NETX.sseq=Math.max(NETX.sseq,body.seq)}catch(e){const c=(e&&e.code)||'error';
   if(['unavailable','timeout','rate-limited'].includes(c)){await sleep(c==='rate-limited'?3000:400+Math.random()*400);NETX.wPend=true;const n=NETX.qAcc;NETX.qAcc=null;netQ(q);if(n)netQ(n)}   // keep the unsent animations, older first
   else if(c==='stale'){NETX.wPend=false;   // another device's move got there first: take the room's state instead of diverging
    try{const s2=await NETX.db.doc('rooms/'+NETX.code).get();if(s2.exists)netApply(s2.data(),true)}catch(e2){}}
   else{NETX.err=c;console.warn('room write failed',e)}}
  await sleep(250)}}finally{NETX.wBusy=false}}
// ---- VPS: moves go to the server, which checks and plays them; the new state comes back through the room subscription ----
const SRV_ACT=/^(undo|roll|jroll|jpay|jcard|buy|skip|cardok|end|paydebt|bankrupt|aupass|aub\d+|tyes|tno|tcounter|tcancel|netstart|net(cpu|play)\d+|[bsmu]\d+)$/;
function netAct(x,arg){if(NETX.acting)return true;NETX.acting=true;const s=x==='buy'?'buy':/^b\d/.test(x)?'build':/^au/.test(x)?'bid':'';if(s)SFX.play(s);
 NETX.db.act(NETX.code,x,NETX.sseq,arg).then(r=>{NETX.err='';if(r.toast)toast(...r.toast)},e=>{const c=e&&e.code;if(c==='stale'||c==='refused')return render();   // the game moved on: the newer state is here or on its way
  NETX.err=c||'error';render();toast('Not sent — check your connection and try again.','لم تُرسل الحركة — تحقق من اتصالك وحاول مرة أخرى.')}).finally(()=>{NETX.acting=false;netPill()});return true}
// online: chime, buzz and a tab-title dot when the turn comes to this device
let WASMINE=false;const TITLE0=document.title;
EXT_RENDER.push(()=>{const m=!!(NET.on&&S&&!S.over&&!S.lobby&&S.code&&!P().cpu&&NET.mine(S.cur));
 if(m&&!WASMINE){SFX.play('turn');try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
 WASMINE=m;const t=m?'● '+tl('Your turn','دورك')+' · '+TITLE0:TITLE0;if(document.title!==t)document.title=t});
// ---- receiving ----
function netApply(body,force){
 if(!body||body.code!==NETX.code||(body.from===DEV&&!force)||!validS(body.S))return;
 const inc=body.S,cur=S;
 if(cur&&cur.code===NETX.code&&!force){   // compare with what the server confirmed, not the local seq: a newer server state wins over unsent local changes
  if(inc.seq<NETX.sseq)return;
  if(inc.seq===NETX.sseq){const owner=cur.pl[actor()],prefer=(owner&&owner.dev===body.from)||body.from===cur.hostDev;
   if(!prefer||JSON.stringify(inc)===JSON.stringify(cur))return;console.warn('room: two updates with seq',inc.seq,'— keeping',body.from)}}
 NETX.sseq=Math.max(NETX.sseq,inc.seq);NETX.qAcc=null;NETX.wPend=false;   // unsent local changes were based on an older state: dropped
 const fresh=!cur||cur.code!==NETX.code||cur.pl.length!==inc.pl.length;
 NET.applying=true;
 try{S=inc;NET.host=S.hostDev===DEV;UNDO=srv()&&!!body.undo&&NET.mine(S.cur);if(srv()&&S.ph!=='debt')BKC=false;
  if(fresh)syncVis();else{UIQ=validQ(body.q);if(VIS.length!==S.pl.length)syncVis()}
  const k=$('ov').dataset.k;
  if((k==='auction'&&!S.auc)||(k==='trade'&&!S.trade)||(k==='card'&&S.ph!=='card')||(k==='online'&&!S.lobby))close();
  if(k==='setup')close();
  if(fresh)busy=false;save();render();animate();
  if(S.lobby&&$('ov').dataset.k==='online')showLobby();
  if(srv()&&k==='manage')showManage();else if(srv()&&/^deed\d+$/.test(k||'')&&$('ov').dataset.k===k)showSpace(+k.slice(4));   // the open panel follows the server's answer
  if(S.over&&!fresh&&typeof showWin==='function'){const w=S.pl.filter(p=>!p.out).sort((x,y)=>worth(y)-worth(x))[0];if(w&&$('ov').dataset.k!=='win')setTimeout(()=>showWin(w),pace(1200))}
 }finally{NET.applying=false}
 netPresence();netPill()}
// claims are kept while not host, so a device that becomes host later still seats them
function netClaims(snap){if(snap)for(const c of snap.docChanges())if(c.type!=='removed')NETX.cl[c.doc.id]=c.doc.data()||{};
 if(!NET.host||!S||S.code!==NETX.code)return;let ch=false;
 for(const [dev,d] of Object.entries(NETX.cl)){const seat=d.seat;
  if(NETX.claimed[dev+':'+d.at])continue;NETX.claimed[dev+':'+d.at]=1;
  if(S.pl[seat]&&S.pl[seat].dev===dev&&('tok' in d||'col' in d)){if(setLook(seat,d.tok,d.col))ch=true;continue}
  if(!Number.isInteger(seat)||!S.pl[seat]||(S.pl[seat].cpu&&!S.pl[seat].tko)||S.pl.some(p=>p.dev===dev))continue;
  if(S.pl[seat].dev&&S.pl[seat].dev!==dev&&!away(S.pl[seat]))continue;   // first come wins; a seat whose device left can be taken back (new phone, home-screen app)
  S.pl[seat].dev=dev;if(S.pl[seat].tko){S.pl[seat].cpu=false;delete S.pl[seat].tko}const nmv=clean(d.name).replace(/&[a-z#0-9]+;/gi,'').trim().slice(0,16);if(nmv)S.pl[seat].n=nmv;
  say(`${nm(S.pl[seat])} joined the room.`,`${nm(S.pl[seat])} انضم إلى الغرفة.`);if(NETX.peers.length)netPresence();ch=true}
 if(ch){go();if($('ov').dataset.k==='online')showLobby()}}
// ---- presence / host failover ----
const here=dev=>dev===DEV||NETX.peers.some(x=>x.presence.spg.dev===dev),away=p=>(!p.cpu||!!p.tko)&&!!p.dev&&!here(p.dev);  // seat whose device is not connected
function netPeersChanged(){const r=NETX.rm;NETX.peers=r?r.peers().filter(p=>p.presence&&p.presence.spg&&p.presence.spg.code===NETX.code):[];
 if(S&&S.hostDev&&NETX.peers.some(p=>p.presence.spg.dev===S.hostDev))NETX.lastHostSeen=Date.now();netTakeover();netPill()}
// host: a human seat whose device has been away 60 s is played by the computer (p.cpu + p.tko) until the device is back.
// Only while the host itself shows up in the peer list (its own link is up), so a host that lost the server doesn't take everyone over.
function netTakeover(){if(!NET.on||!NET.host||!S||S.lobby||S.code!==NETX.code||!NETX.peers.some(x=>x.presence.spg.dev===DEV))return;
 const now=Date.now();let ch=false;
 for(const p of S.pl){if(!p.dev||p.dev===DEV||(p.cpu&&!p.tko))continue;
  if(here(p.dev)||S.over){delete NETX.gone[p.dev];if(p.tko&&!srv()){p.cpu=false;delete p.tko;ch=true;if(!S.over)say(`${nm(p)} is back.`,`عاد ${nm(p)}.`)}continue}
  const t=NETX.gone[p.dev]=NETX.gone[p.dev]||now;
  if(!srv()&&!p.tko&&!p.out&&now-t>=60000){p.cpu=true;p.tko=1;ch=true;say(`${nm(p)} is away — the computer plays for them until they're back.`,`${nm(p)} غير متصل — يلعب الكمبيوتر عنه حتى يعود.`)}}
 if(ch)go()}
function netPresence(){if(!NETX.rm)return;const k=S?S.pl.findIndex(p=>p.dev===DEV):-1,v={code:NETX.code,dev:DEV,seat:k,host:NET.host},j=JSON.stringify(v);
 if(j===NETX.lastPres)return;NETX.lastPres=j;NETX.rm.presence({spg:v}).catch(()=>{NETX.lastPres=''})}
setInterval(()=>{if(!NET.on||!NETX.rm||!S||S.code!==NETX.code)return;if(NET.host){netTakeover();if(S.pl.some(p=>!p.cpu&&away(p)))render();return}if(S.over||srv())return;
 if(S.hostDev&&NETX.peers.some(p=>p.presence.spg.dev===S.hostDev))NETX.lastHostSeen=Date.now();   // host still here: no election
 if(Date.now()-NETX.lastHostSeen<20000)return;
 const here=new Set(NETX.peers.map(p=>p.presence.spg.dev));here.add(DEV);
 const cand=S.pl.find(p=>!p.cpu&&!p.out&&p.dev&&here.has(p.dev));
 if(cand&&cand.dev===DEV){NET.host=true;S.hostDev=DEV;NETX.lastHostSeen=Date.now();
  say(`The host left — ${nm(cand)} is now hosting.`,`غادر المضيف — ${nm(cand)} هو المضيف الآن.`);toast('You\'re now hosting this game.','أنت الآن مضيف هذه اللعبة.');netPresence();go();netClaims()}},5000);
// ---- connect / leave ----
async function netConnect(code,asHost){
 NETX.db=NETX.db||await CAP('db');if(!NETX.db){NETX.err='nodb';return false}
 NETX.room=NETX.room||await CAP('room');NETX.code=code;NETX.sseq=0;NETX.gone={};NETX.cl={};NETX.acting=false;NETX.lastPres='';NET.on=true;  // lastPres reset: announce presence again after a rejoin
 SAVE_KEY='spg-room-'+code;
 try{localStorage.setItem('spg-room',JSON.stringify({code}))}catch(e){}
 const ref=NETX.db.doc('rooms/'+code);
 let seen=false;  // room doc that existed and then vanished = deleted by the admin
 NETX.unsubs.push(ref.onSnapshot(s=>{if(s.exists){seen=true;netApply(s.data())}else if(seen&&NETX.code===code)netLeave().then(()=>{if(S){say(`Room ${code} was closed.`,`أُغلقت الغرفة ${code}.`);render()}})},e=>{NETX.err=e&&e.code;netPill()}));
 if(!srv())NETX.unsubs.push(NETX.db.collection('rooms/'+code+'/claims').onSnapshot(netClaims,()=>{}));
 if(NETX.room){try{NETX.rm=await NETX.room.join('spg-'+code.toLowerCase());NETX.unsubs.push(NETX.rm.onPeers(netPeersChanged,()=>{}));netPresence()}catch(e){NETX.rm=null}}
 NETX.lastHostSeen=Date.now();netPill();return true}
async function netLeave(){NETX.unsubs.forEach(u=>{try{u()}catch(e){}});NETX.unsubs=[];
 if(NETX.rm){try{await NETX.rm.leave()}catch(e){}}NETX.rm=null;NET.on=false;NET.host=true;NETX.code=null;NETX.peers=[];
 try{localStorage.removeItem('spg-room')}catch(e){}
 // back to this device's own saved game (the room's game stays on the server for the others), or Home
 SAVE_KEY='spg-state';try{const k=localStorage.getItem('spg-active');if(k&&k.startsWith('spg-slot-')&&localStorage.getItem(k))SAVE_KEY=k}catch(e){}
 busy=false;close();netPill();loadSaved();syncVis();if(S)go();else{render();showHome()}}
// ---- UI ----
document.head.insertAdjacentHTML('beforeend',`<style>
.netb{background:rgba(255,255,255,.16);color:#fff;font-size:14px}
.netpill{display:none;align-items:center;gap:6px;background:#fff;color:#0d5a48;border-radius:999px;padding:4px 12px;font-size:13px;font-weight:700;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.netpill.on{display:inline-flex}.netpill i{width:8px;height:8px;border-radius:50%;background:#1f9d55;display:inline-block}.netpill.bad i{background:#d7262e}
.ncode{font:900 34px/1.1 "Playfair Display",serif;letter-spacing:.08em;text-align:center;margin:8px 0;user-select:all}
.nseat{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}.nseat .pc{flex:none}.nsn{flex:1;min-width:0}.nsn b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nsn .meta{display:block;font-size:12px}.nsn .meta span{display:inline;margin-inline-end:6px}
.nseat button{min-height:38px;padding:4px 12px;font-size:13px;background:#0d5a48;color:#fff;flex:none}
.nin{font:inherit;font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);min-height:44px;width:100%;margin:4px 0}
.nerr{color:#c62828;font-weight:700}.nwait{font-size:clamp(13px,2cqw,16px);font-weight:700;color:#0d5a48;opacity:.85}
</style>`);
{const top=document.querySelector('header.top'),ng=top&&top.querySelector('[data-act=newgame]');
 if(ng){ng.insertAdjacentHTML('beforebegin','<span class="netpill" id="netpill"></span><button class="netb" data-act="netopen"><span class="en">Online</span> <span class="ar">أونلاين</span></button>')}}
function netPill(){const el=$('netpill');if(!el)return;el.classList.toggle('on',NET.on);el.classList.toggle('bad',!!NETX.err);if(!NET.on)return;
 const me=S?S.pl.find(p=>p.dev===DEV):null,n=NETX.rm?NETX.peers.length:0;
 el.innerHTML=`<i></i>${esc(NETX.code||'')} · ${NETX.rm?T(n+' online',a(n)+' متصل'):T('no live link','بدون اتصال مباشر')}`;el.title=me?'You are '+me.n:''}
const seatCfgRow=(c,k)=>`<div class="setp">${tokCell(NETX.cfg,k,'net')}<input id="nn${k}" class="nin" value="${esc(c.n)}" maxlength="16" aria-label="Name" ${k===0?'':''}>
 <button class="tgl" data-act="nett${k}" aria-pressed="${!!c.cpu}" ${k===0?'disabled':''}>${c.cpu?T('Computer · '+({easy:'Easy',normal:'Normal',hard:'Hard'}[c.lvl||'normal']),'كمبيوتر · '+({easy:'سهل',normal:'عادي',hard:'صعب'}[c.lvl||'normal'])):T('Friend','صديق')}</button></div>${tokMenu(NETX.cfg,k,'net')}`;
function netReadCfg(){NETX.cfg.forEach((c,k)=>{const el=$('nn'+k);if(el)c.n=el.value.trim()||(k?tl('Player '+(k+1),'لاعب '+a(k+1)):tl('Host','المضيف'))})}
async function showOnline(){
 if(NET.on&&S&&S.code)return showLobby();
 open(`<h3>${T('Play online','العب أونلاين')}</h3><p class="meta">${T('Checking online play…','جارٍ التحقق من اللعب أونلاين…')}</p>`,'online');
 NETX.db=NETX.db||await CAP('db');
 if(!NETX.db){open(`<h3>${T('Play online','العب أونلاين')}</h3><p>${T('Online rooms aren\'t available in this view. Open the game from its claude.ai link while signed in, with at least Contributor access, to create or join a room. Pass-and-play still works here.','الغرف الأونلاين غير متاحة في هذا العرض. افتح اللعبة من رابطها في claude.ai وأنت مسجّل الدخول، بصلاحية «مساهم» على الأقل، لإنشاء غرفة أو الانضمام إليها. اللعب على جهاز واحد ما زال متاحًا هنا.')}</p><div class="mb"><button data-act="close">${T('OK','حسنًا')}</button></div>`,'online');return}
 open(`<h3>${T('Play online','العب أونلاين')}</h3>
 <p><b>${T('Join a room','انضم إلى غرفة')}</b></p>
 <input id="njcode" class="nin" value="${esc(NETX.joinCode||'')}" placeholder="ABC-234" maxlength="8" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase" aria-label="${tl('Room code','رمز الغرفة')}">
 <input id="njname" class="nin" placeholder="${esc(T('Your name (optional)','اسمك (اختياري)').replace(/<[^>]+>/g,' ').trim())}" maxlength="16" value="${esc(myName())}" aria-label="${tl('Your name (optional)','اسمك (اختياري)')}">
 <p class="meta">${T('Your name finds your seat if the host already named it.','يساعد اسمك في إيجاد مقعدك إذا سمّاه المضيف.')}</p>
 <p class="nerr" id="nerr"></p>
 <div class="mb"><button data-act="netjoin">${T('Join','انضم')}</button></div>
 <hr style="border:0;border-top:1px solid var(--line);margin:14px 0">
 ${preBar()}<p><b>${T('Create a room','أنشئ غرفة')}</b> — ${T('you host; friends join with the code on their own phones.','أنت المضيف، وينضم أصدقاؤك بالرمز من أجهزتهم.')}</p>
 ${NETX.cfg.map(seatCfgRow).join('')}
 <div class="mb"><button class="alt" data-act="netadd" ${NETX.cfg.length>=MAXP?'disabled':''}>${T('+ Seat','+ مقعد')}</button><button class="alt" data-act="netrem" ${NETX.cfg.length<=2?'disabled':''}>${T('− Seat','− مقعد')}</button></div>
 <div class="mb">${lenBtns('netlen',NETX.lim)}</div>
 ${hrUI()}${shufBtn()}${preSaveRow()}<div class="mb"><button data-act="netcreate">${T('Create room','أنشئ الغرفة')}</button></div>
 <div class="mb"><button class="alt" data-act="close">${T('Cancel','إلغاء')}</button></div>`,'online')}
function showLobby(){if(!S||!NET.on)return;
 const rows=S.pl.map((p,k)=>{let st,act='';
  if(p.tko){st=T('Away · computer playing','غير متصل · يلعب الكمبيوتر');if(!NET.host&&!S.pl.some(q=>q.dev===DEV))act=`<button data-act="netclaim${k}">${T('This is me','هذا أنا')}</button>`}
  else if(p.cpu)st=T('Computer','كمبيوتر');else if(p.dev===DEV)st=T('You','أنت');else if(p.dev&&!away(p))st=T('Connected','متصل');else if(p.dev){st=T('Away','غير متصل');if(!NET.host&&!S.pl.some(q=>q.dev===DEV))act=`<button data-act="netclaim${k}">${T('This is me','هذا أنا')}</button>`}
  else{st=T('Open seat','مقعد شاغر');act=NET.host?`<button data-act="netcpu${k}">${T('Make computer','اجعله كمبيوتر')}</button>`:(S.pl.some(q=>q.dev===DEV)?'':`<button data-act="netclaim${k}">${T('Take seat','اجلس هنا')}</button>`)}
  const mine=S.lobby&&p.dev===DEV,chip=mine?`<button class="pc tkb" data-act="netlook" style="background:${p.col}" aria-expanded="${!!NETX.look}" title="Token and colour · القطعة واللون" aria-label="Change token and colour">${D.toks[p.tok]}</button>`:`<span class="pc" style="background:${p.col};width:30px;height:30px">${D.toks[p.tok]}</span>`;
  return `<div class="nseat">${chip}<div class="nsn"><b>${nm(p)}</b><span class="meta">${st}</span></div>${act}</div>${mine&&NETX.look?lookMenu(k):''}`}).join('');
 const open1=S.pl.some(p=>!p.cpu&&!p.dev),meSeat=S.pl.some(p=>p.dev===DEV);
 open(`<h3>${T('Room','الغرفة')}</h3><div class="ncode">${esc(NETX.code)}</div>
 <div class="mb"><button class="alt" data-act="netcopy">${T('Share invite link','شارك رابط الدعوة')}</button></div>
 <p class="meta">${T('Send friends the link, or they tap Online → Join and type this code.','أرسل الرابط لأصدقائك، أو يضغطون «أونلاين» ← «انضم» ويكتبون الرمز.')}</p>
 ${!meSeat&&!NET.host&&S.pl.some(p=>!p.cpu&&!p.dev&&dflt(p.n))?`<input id="njname" class="nin" maxlength="16" value="${esc(myName())}" placeholder="${esc(T('Your name','اسمك').replace(/<[^>]+>/g,' ').trim())}" aria-label="Your name">`:''}
 ${rows}<p class="nerr" id="nerr"></p>
 <div class="mb">${S.lobby&&NET.host?`<button data-act="netstart" ${open1?'disabled':''}>${T(open1?'Waiting for players…':'Start game',open1?'بانتظار اللاعبين…':'ابدأ اللعب')}</button>`:''}
 ${S.lobby?'':`<button data-act="close">${T('Back to game','العودة للعبة')}</button>`}${NETX.leaveAsk?'':`<button class="alt" data-act="netleave">${T('Leave room','غادر الغرفة')}</button>`}</div>${NETX.leaveAsk?`<p><b>${T('Leave this game? The computer will play your seat; you can come back with the code.','تغادر هذه اللعبة؟ سيلعب الكمبيوتر مقعدك، ويمكنك العودة بالرمز.')}</b></p><div class="mb"><button class="warn" data-act="netleaveok">${T('Leave','غادر')}</button><button class="alt" data-act="netstay">${T('Stay','ابقَ')}</button></div>`:''}`,'online')}
EXT_RENDER.push(()=>{netPill();if(!NET.on||!S||S.over)return;const ac=$('acts');if(!ac||ac.innerHTML.trim()||ANIM.on)return;
 if(S.lobby){ac.innerHTML=`<span class="nwait">${T('Waiting for the host to start…','بانتظار المضيف ليبدأ…')}</span>`;return}
 const w=S.pl[actor()];if(!w||NET.mine(actor()))return;
 if(!w.tko&&away(w)){const t=NETX.gone[w.dev],left=t?Math.max(0,Math.ceil((60000-(Date.now()-t))/5000)*5):0;
  ac.innerHTML=`<span class="nwait">${T(nm(w)+' is offline'+(NET.host&&t?` — the computer plays for them in about ${left} s`:'')+'.',nm(w)+' غير متصل'+(NET.host&&t?` — يلعب الكمبيوتر عنه بعد نحو ${a(left)} ث`:'')+'.')}</span>${NET.host?`<button class="alt" data-act="netplay${actor()}">${T('Play for them now','العب عنه الآن')}</button>`:''}`;return}
 ac.innerHTML=`<span class="nwait">${T('Waiting for '+nm(w)+(w.tko?' (computer playing)':'')+'…','بانتظار '+nm(w)+(w.tko?' (يلعب الكمبيوتر)':'')+'…')}</span>`});
// back from away: show what happened to this seat while the computer played it
let WASTKO=false;
EXT_RENDER.push(()=>{if(!NET.on||!S||S.lobby)return;const me=S.pl.findIndex(p=>p.dev===DEV),tk=me>=0&&!!S.pl[me].tko;
 if(WASTKO&&me>=0&&!tk&&!$('ov').classList.contains('show')){const p=S.pl[me],out=[];
  for(const l of S.log){if(l.en.startsWith(p.n+' is away')||l.en.startsWith(p.n+' left the game'))break;if(logWho(l)===me&&!isTurn(l)&&!/ rolled \d+ \+ \d+/.test(l.en)&&!/ is back\.$| bids | passes\.$| landed on /.test(l.en))out.push(l)}  // results only, not each bid
  if(out.length)open(`<h3>${T('While you were away','أثناء غيابك')}</h3><p class="meta">${T('The computer played your turns:','لعب الكمبيوتر أدوارك:')}</p><div class="recap" style="opacity:1;text-align:start">${out.slice(0,8).reverse().map(logP).join('')}</div><div class="mb"><button data-act="close">${T('Got it','فهمت')}</button></div>`,'away')}
 WASTKO=tk});
// block local "new game" while in a room (it would overwrite everyone's game)
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(!b||!NET.on)return;const x=b.dataset.act;
 if(x==='newgame'||x==='start'){e.stopImmediatePropagation();e.preventDefault();showLobby();const er=$('nerr');if(er)er.innerHTML=T('Leave the room first to start a local game.','غادر الغرفة أولًا لبدء لعبة محلية.')}},true);
EXT_ACTS.push((x,b)=>{if(!x.startsWith('net'))return false;
 if(x==='netopen'){if(!(NET.on&&S&&S.code))freshSetup(1);showOnline();return true}
 if(x==='netadd'){netReadCfg();NETX.cfg.push({n:tl('Friend','صديق'),cpu:false,t:freeTok(NETX.cfg),c:freeCol(NETX.cfg)});TKPICK=-1;showOnline();return true}
 if(x==='netrem'){netReadCfg();NETX.cfg.pop();TKPICK=-1;showOnline();return true}
 if(x.startsWith('netlen')){netReadCfg();NETX.lim=+x.slice(6);showOnline();return true}
 let m=x.match(/^nett(\d+)$/);if(m){netReadCfg();const c=NETX.cfg[+m[1]],o=['friend','easy','normal','hard'],cur=c.cpu?(c.lvl||'normal'):'friend',nx=o[(o.indexOf(cur)+1)%4];c.cpu=nx!=='friend';c.lvl=c.cpu?nx:undefined;if(c.cpu&&dflt(c.n))c.n=tl('Computer '+(+m[1]+1),'كمبيوتر '+a(+m[1]+1));else if(!c.cpu&&/^(Computer|كمبيوتر)/.test(c.n))c.n=tl('Friend','صديق');showOnline();return true}
 m=x.match(/^nettk(\d+)$/);if(m){netReadCfg();TKPICK=TKPICK===+m[1]?-1:+m[1];showOnline();return true}
 m=x.match(/^netcp(\d+)$/);if(m&&TKPICK>=0){netReadCfg();pickCol(NETX.cfg,+m[1]);showOnline();return true}
 m=x.match(/^nettp(\d+)$/);if(m&&TKPICK>=0){netReadCfg();pickTok(NETX.cfg,+m[1]);showOnline();return true}
 if(x==='netcreate'){netReadCfg();(async()=>{NETX.db=NETX.db||await CAP('db');
  if(NETX.db&&NETX.db.act){try{localStorage.setItem('spg-name',NETX.cfg[0].n)}catch(e){}   // the server makes the room
   try{const {code}=await NETX.db.act('','create',0,{seats:NETX.cfg,limit:NETX.lim,rules:HR,shuf:SHUF});S=null;await netConnect(code,true);netApply((await NETX.db.doc('rooms/'+code).get()).data(),true);showLobby()}
   catch(e){const er=$('nerr');if(er)er.innerHTML=e&&e.code==='full'?T('The server is busy right now — try again in a few minutes.','الخادم مشغول الآن — حاول بعد دقائق.'):T('Couldn\'t create the room — try again.','تعذّر إنشاء الغرفة — حاول مرة أخرى.')}return}
  let code=netCode();
  for(let i=0;i<5&&NETX.db;i++){try{if(!(await NETX.db.doc('rooms/'+code).get()).exists)break}catch(e){break}code=netCode()}   // code already in use: pick another
  const cfg=playOrder(NETX.cfg.map((c,k)=>({...c,dev:k===0?DEV:null})));
  try{localStorage.setItem('spg-name',NETX.cfg[0].n)}catch(e){}
  S=newState(cfg,NETX.lim,HR);S.code=code;S.hostDev=DEV;S.lobby=true;NET.host=true;syncVis();UNDO=null;
  say(`Room ${code} created — waiting for players.`,`أُنشئت الغرفة ${code} — بانتظار اللاعبين.`);
  if(!await netConnect(code,true)){showOnline();return}go();showLobby()})();return true}
 if(x==='netjoin'){const code=fixCode(($('njcode')||{}).value),name=(($('njname')||{}).value||'').trim().slice(0,16);
  const er=$('nerr');if(!okCode(code)){if(er)er.innerHTML=T('Enter a code like ABC-234.','أدخل رمزًا مثل ABC-234.');return true}
  (async()=>{if(er)er.innerHTML=T('Joining…','جارٍ الانضمام…');const db=NETX.db||await CAP('db');NETX.db=db;
   let snap=null;try{snap=db&&await db.doc('rooms/'+code).get()}catch(e){}
   if(!snap||!snap.exists||!validS((snap.data()||{}).S)){const e2=$('nerr');if(e2)e2.innerHTML=T('Room not found — check the code.','لم يتم العثور على الغرفة — تحقق من الرمز.');return}
   NET.host=false;S=null;await netConnect(code,false);if(!S||snap.data().S.seq>=S.seq)netApply(snap.data(),true);showLobby();   // the live subscription may already have a newer state
   if(S&&!S.pl.some(p=>p.dev===DEV)){const me=p=>!!name&&p.n.toLowerCase()===name.toLowerCase(),os=S.lobby?S.pl.filter(p=>!p.cpu&&!p.dev):[],
     pick=S.pl.find(p=>away(p)&&me(p))||os.find(me)||(os.length===1?os[0]:null)||(name?os.find(p=>dflt(p.n)):null);if(pick)netClaim(S.pl.indexOf(pick),name)
    else if(!S.pl.some(p=>!p.cpu&&(!p.dev||away(p)))){const e3=$('nerr');if(e3)e3.innerHTML=T('All seats are taken — you\'re watching this game.','كل المقاعد مشغولة — أنت تشاهد هذه اللعبة.')}}})();return true}
 m=x.match(/^netclaim(\d+)$/);if(m){const n=(($('njname')||{}).value||myName()||'').trim().slice(0,16);netClaim(+m[1],n);return true}
 m=x.match(/^netcpu(\d+)$/);if(m&&NET.host&&S){const p=S.pl[+m[1]];if(p&&!p.dev){p.cpu=true;p.lvl='normal';p.n=tl('Computer '+(+m[1]+1),'كمبيوتر '+a(+m[1]+1));go();showLobby()}return true}
 if(x==='netstart'&&NET.host&&S&&S.lobby&&!S.pl.some(p=>!p.cpu&&!p.dev)){S.lobby=false;close();say(`Online game started! ${nm(P())} goes first.`,`بدأت اللعبة أونلاين! يبدأ ${nm(P())}.`);go();return true}
 if(x==='netlook'){NETX.look=!NETX.look;showLobby();return true}
 m=x.match(/^netl([tc])(\d+)$/);if(m){m[1]==='t'?netLook(+m[2],null):netLook(null,PCOL[+m[2]]);return true}
 if(x==='netcopy'){const url=joinURL(),done=()=>{b.innerHTML=T('Link copied ✓','تم نسخ الرابط ✓')},fail=()=>{const er=$('nerr');if(er)er.innerHTML=T('Couldn\'t copy — share this link: ','تعذّر النسخ — شارك هذا الرابط: ')+esc(url)};
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:document.title,text:tl('Join my Riyal Estate game: '+NETX.code,'انضم إلى لعبتي في عقارات: '+NETX.code),url}).catch(()=>{});return true}
  try{navigator.clipboard.writeText(url).then(done,fail)}catch(e){fail()}return true}
 m=x.match(/^netplay(\d+)$/);if(m&&NET.host&&S){const p=S.pl[+m[1]];if(p&&!p.cpu&&away(p)){p.cpu=true;p.tko=1;say(`${nm(p)} is away — the computer plays for them until they're back.`,`${nm(p)} غير متصل — يلعب الكمبيوتر عنه حتى يعود.`);go()}return true}
 if(x==='netleave'){if(S&&!S.lobby&&!S.over&&S.pl.some(p=>p.dev===DEV)){NETX.leaveAsk=true;showLobby();return true}netLeave();return true}
 if(x==='netstay'){NETX.leaveAsk=false;showLobby();return true}
 if(x==='netleaveok'){NETX.leaveAsk=false;if(srv()){NETX.db.act(NETX.code,'leave',0).catch(()=>{}).then(netLeave);return true}const p=S&&S.pl.find(q=>q.dev===DEV);   // hand the seat to the computer now, not after the 60 s timeout
  if(p&&!S.over){p.cpu=true;p.tko=1;say(`${nm(p)} left the game — the computer plays for them.`,`غادر ${nm(p)} اللعبة — يلعب الكمبيوتر عنه.`);go()}setTimeout(netLeave,800);return true}
 return false});
const dflt=n=>/^(Friend|صديق)( [0-9٠-٩]+)?$/.test(n||'');   // seat the host left unnamed
// keep the name the host gave the seat; only an unnamed seat takes the joiner's name
// token / colour choice in the lobby: only ones no other seat uses
const lookMenu=k=>{const p=S.pl[k],o=S.pl.filter((_,j)=>j!==k);
 return `<div class="tkm" role="group" aria-label="Tokens">${D.toks.map((s,t)=>o.some(q=>q.tok===t)?'':`<button class="pc" data-act="netlt${t}" style="background:${p.col}" aria-pressed="${p.tok===t}">${s}</button>`).join('')}</div>
 <div class="tkm" role="group" aria-label="Colours">${PCOL.map((c,i)=>o.some(q=>q.col===c)?'':`<button class="pc" data-act="netlc${i}" style="background:${c}" aria-pressed="${p.col===c}" aria-label="Colour ${i+1}"></button>`).join('')}</div>`};
async function netLook(tok,col){const k=S?S.pl.findIndex(p=>p.dev===DEV):-1;if(k<0)return;
 if(srv())return void netAct('look',{tok,col});
 if(NET.host){if(setLook(k,tok,col)){go();showLobby()}return}
 try{await NETX.db.doc('rooms/'+NETX.code+'/claims/'+DEV).set({seat:k,tok:tok??null,col:col??null,at:Date.now()})}catch(e){}}
async function netClaim(seat,name){if(!NETX.db||!NETX.code)return;const p=S&&S.pl[seat];name=p&&!dflt(p.n)?'':name;
 try{localStorage.setItem('spg-name',name||(p&&p.n)||'')}catch(e){}
 try{if(srv())await NETX.db.act(NETX.code,'claim',NETX.sseq,{seat,name:name||''});else await NETX.db.doc('rooms/'+NETX.code+'/claims/'+DEV).set({seat,name:name||'',at:Date.now()})}catch(e){const er=$('nerr'),c=e&&e.code;if(er)er.innerHTML=c==='full'?T('The server is busy right now — try again in a few minutes.','الخادم مشغول الآن — حاول بعد دقائق.'):c==='gone'||c==='not-found'?T('This room no longer exists.','لم تعد هذه الغرفة موجودة.'):T('Couldn\'t claim the seat — you may only have view access.','تعذّر حجز المقعد — قد تكون صلاحيتك للعرض فقط.')}}
// link ?join=CODE (admin page) opens the join form with the code filled in
setTimeout(()=>{const c=fixCode(new URLSearchParams(location.search).get('join'));if(!okCode(c))return;history.replaceState(null,'',location.pathname);
 if(NET.on&&NETX.code===c)return;NETX.joinCode=c;freshSetup(1);showOnline();const i=$('njname');if(i)i.focus()},300);
// rejoin a remembered room after a refresh
setTimeout(async()=>{let r=null;try{r=JSON.parse(localStorage.getItem('spg-room')||'null')}catch(e){}
 if(!r||!okCode(r.code))return;const db=await CAP('db');if(!db)return;NETX.db=db;
 let snap=null;try{snap=await db.doc('rooms/'+r.code).get()}catch(e){}
 if(!snap||!snap.exists||!validS((snap.data()||{}).S)){try{localStorage.removeItem('spg-room')}catch(e){}return}
 const body=snap.data();NET.host=body.S.hostDev===DEV;S=null;await netConnect(r.code,NET.host);if(!S||body.S.seq>=S.seq)netApply(body,true);
 if($('ov').dataset.k==='home')close();if(S&&S.lobby)showLobby()},0);
