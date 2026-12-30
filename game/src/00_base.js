const D = /*DATA*/;
const NOTES=[[500,'#f8c99a','#8f4408'],[100,'#efe2c6','#6e4c18'],[50,'#c4dcf2','#22609e'],[20,'#cfe8c4','#235f2e'],[10,'#fbefb0','#765c05'],[5,'#f9d5dc','#93304a'],[1,'#fbfaf4','#6b6b6b']];
const PCOL=['#0d7a5f','#c0392b','#1d4fb8','#b8860b','#7b1fa2','#263238','#00838f','#ad1457','#6b7a12','#d35400'];
const MAXP=8; // player cap (local, online, room check); up to PCOL.length / D.toks.length (10) works as is, higher needs more colours + tokens
const AD='٠١٢٣٤٥٦٧٨٩', a=n=>String(n).replace(/\d/g,d=>AD[d]);
const sr=n=>'SR '+n.toLocaleString('en-US'), sa=n=>a(n)+' ريال';
const M=n=>`<span class="nE">${sr(n)}</span><span class="nA">${sa(n)}</span>`;
// Arabic text: " · " looks like the zero digit (٢٠ · reads as ٢٠٠), so use the Arabic comma
const T=(en,ar)=>`<span class="en">${en}</span><span class="ar">${String(ar).replace(/ · /g,'، ')}</span>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
// text colour for a #rrggbb background: whichever of dark/white contrasts more (WCAG luminance)
const inkOn=h=>{const c=[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]>.179?'#222':'#fff'};
const EFF={ch:[{mv:0},{mv:39},{mv:32},{mv:9},{near:'st'},{near:'st'},{near:'ut'},{gain:50},{free:1},{back:3},{jail:1},{rep:[25,100]},{pay:15},{mv:5},{payall:50},{gain:150}],
 cc:[{mv:0},{gain:200},{pay:50},{gain:50},{free:1},{jail:1},{gain:100},{gain:20},{collect:10},{gain:100},{pay:100},{pay:50},{gain:25},{rep:[40,115]},{gain:10},{gain:100}]};
const shuffle=x=>{for(let i=x.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[x[i],x[j]]=[x[j],x[i]]}return x};
let S=null, lang='both', busy=false;
try{lang=localStorage.getItem('spg-lang')||'both'}catch(e){}

let SHUF=true;
const playOrder=cfg=>{const c=cfg.map((x,k)=>({...x,k}));return SHUF?shuffle(c):c}; // k keeps each seat's colour and token
// house rules: chosen on the setup / create-room screens (HR), stored in S.rules so every online client follows the host
const RDEF={cash:1500,jp:false,go2:false,auc:true,jr:false,ev:true};let HRDEF={...RDEF},HR={...RDEF},CASHES=[1000,1500,2000];  // HRDEF, CASHES: admin-set on the VPS (applyCfg)
const rl=()=>(S&&S.rules)||{...RDEF,ev:false};  // old saves have no S.rules → classic rules; a missing key (ev) reads as off so games in progress don't change
let HRO=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('hrd'))HRO=e.target.open},true);
const hrN=()=>Object.keys(RDEF).filter(k=>HR[k]!==HRDEF[k]).length;
const hrUI=()=>`<details class="hrd" ${HRO?'open':''}><summary><svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><b>${T('House rules','قواعد إضافية')}</b> <span class="meta">${hrN()?T(hrN()+' changed',a(hrN())+' معدّلة'):T('standard','القياسية')}</span></summary><div class="mb">${CASHES.map(v=>`<button class="tgl" data-act="hrc${v}" aria-pressed="${HR.cash===v}">${T('Start '+sr(v),'البداية '+sa(v))}</button>`).join('')}</div><div class="mb">${[['jp','Rest Stop jackpot','جائزة الاستراحة'],['ev','Build evenly','البناء بالتساوي'],['go2','Double salary on GO','راتب مضاعف على انطلق'],['auc','Auction declined lands','مزاد على الأرض المتروكة'],['jr','No rent while in Jail','لا إيجار للمالك السجين']].map(([k,e,r])=>`<button class="tgl" data-act="hr${k}" aria-pressed="${HR[k]}">${T(e,r)}</button>`).join('')}</div></details>`;
const shufBtn=()=>`<div class="mb"><button class="tgl" data-act="shuf" aria-pressed="${SHUF}">${T('Shuffle play order','ترتيب لعب عشوائي')}</button></div>`;
// token picker shared by local setup (acts tk/tp) and online create (acts nettk/nettp)
let TKPICK=-1;const tokOf=(c,k)=>c.t??k,colOf=(c,k)=>c.c??k;  // c.t token, c.c colour (index into PCOL); default: seat number
const freeCol=list=>PCOL.findIndex((_,i)=>!list.some((c,j)=>colOf(c,j)===i));
const freeTok=list=>D.toks.findIndex((_,t)=>!list.some((c,j)=>tokOf(c,j)===t));
const tokCell=(list,k,pre)=>`<button class="pc tkb" data-act="${pre}tk${k}" style="background:${PCOL[colOf(list[k],k)]}" aria-expanded="${TKPICK===k}" title="Token and colour · القطعة واللون" aria-label="Choose token and colour">${D.toks[tokOf(list[k],k)]}</button>`;
const tokMenu=(list,k,pre)=>TKPICK!==k?'':`<div class="tkm" role="group" aria-label="Tokens">${D.toks.map((s,t)=>`<button class="pc" data-act="${pre}tp${t}" style="background:${PCOL[colOf(list[k],k)]}" aria-pressed="${tokOf(list[k],k)===t}">${s}</button>`).join('')}</div><div class="tkm" role="group" aria-label="Colours">${PCOL.map((c,i)=>`<button class="pc" data-act="${pre}cp${i}" style="background:${c}" aria-pressed="${colOf(list[k],k)===i}" aria-label="${tl('Colour '+(i+1),'اللون '+a(i+1))}"></button>`).join('')}</div>`;
function pickCol(list,i){const k=TKPICK,o=list.findIndex((c,j)=>j!==k&&colOf(c,j)===i);if(o>=0)list[o].c=colOf(list[k],k);list[k].c=i} // taken colour: the two seats swap; the menu stays open
function pickTok(list,t){const k=TKPICK,o=list.findIndex((c,j)=>j!==k&&tokOf(c,j)===t);if(o>=0)list[o].t=tokOf(list[k],k);list[k].t=t;TKPICK=-1} // taken token: the two seats swap
function newState(cfg,cfgLimit=0,rules=RDEF){
 return {pl:cfg.map((c,i)=>({n:c.n,cpu:c.cpu,lvl:c.lvl||'normal',dev:c.dev||null,cash:rules.cash,pos:0,jail:false,jt:0,free:[],out:false,col:PCOL[c.c??c.k??i],tok:c.t??c.k??i})),
  own:Array(40).fill(-1),h:Array(40).fill(0),m:Array(40).fill(false),cur:0,ph:'roll',again:false,dbl:0,dice:[3,4],
  decks:{ch:shuffle([...Array(16).keys()]),cc:shuffle([...Array(16).keys()])},log:[],bh:32,bt:12,debt:null,pend:null,offer:null,over:false,msg:null,round:1,limit:cfgLimit,rules:{...rules},pot:0,trade:null,decl:{},seq:0,
  stat:cfg.map(()=>({rentIn:0,rentOut:0,buys:0,builds:0,trades:0,auctions:0,jail:0,go:0})),hist:[cfg.map(()=>rules.cash)]};
}
const P=()=>S.pl[S.cur], nm=p=>esc(p.n), say=(en,ar)=>{S.log.unshift({en,ar});S.log.length=Math.min(S.log.length,80);S.msg={en,ar}};
let SAVE_KEY='spg-state';  // extras module may switch this to a per-slot key
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
// ---- online-room hooks (40_net.js fills these in; defaults = single device) ----
const DEV=(()=>{try{let d=localStorage.getItem('spg-dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('spg-dev',d)}return d}catch(e){return window.SPG_DEV||'local'}})();   // SPG_DEV: the shim's id for this page when storage is blocked
const NET={on:false,host:true,applying:false,
 mine(pid){return !this.on||!S||!S.pl[pid]||S.pl[pid].cpu?this.host||!this.on:S.pl[pid].dev===DEV}, // may THIS device act for seat pid?
 runsCpu(){return !this.on||this.host},  // only the host device drives computer players
 publish(q){}};                        // called by go() (not while applying a remote update) with the animation queue
const srv=()=>!!(NET.on&&NETX.db&&NETX.db.act);  // online on the VPS: the server runs the game (vps/engine.js) and this page only sends moves
const stat=(pid,k,v=1)=>{if(S&&S.stat&&S.stat[pid])S.stat[pid][k]=(S.stat[pid][k]||0)+v};
function actor(){if(!S)return -1;if(S.auc)return aucBidder();if(S.trade)return S.trade.to;return S.cur} // seat whose input the game waits for

let SPEEDF=1; const pace=ms=>Math.round(ms*SPEEDF);  // global animation/CPU pacing (1 = normal, 0.4 = fast)
const EXT_ACTS=[], EXT_RENDER=[];  // module hooks: EXT_ACTS fns (x,btn)=>true if handled; EXT_RENDER fns run after render()
const clean=s=>String(s==null?'':s).replace(/<[^>]*>?/g,'').replace(/[<>]/g,'').slice(0,600);
// ---- validation of anything received ----
// any string the game does not escape must be a plain token (ph, code, device ids...): state values such as round or debt.amt go into innerHTML
const plain=v=>typeof v==='string'?/^[\w-]{0,40}$/.test(v):!v||typeof v!=='object'||Object.values(v).every(plain);
function validS(s){try{
 if(!s||typeof s!=='object'||!Array.isArray(s.pl)||s.pl.length<2||s.pl.length>MAXP)return false;
 {const {pl,log,msg,...rest}=s;if(!plain(rest)||!pl.every(p=>{const {n,col,...o}=p;return plain(o)}))return false}   // n is escaped by nm(), col is checked and log / msg are cleaned below
 for(const k of ['own','h','m'])if(!Array.isArray(s[k])||s[k].length!==40)return false;
 if(!s.own.every(o=>Number.isInteger(o)&&o>=-1&&o<s.pl.length))return false;
 if(!s.h.every(h=>Number.isInteger(h)&&h>=0&&h<=5))return false;
 if(!(Number.isInteger(s.cur)&&s.cur>=0&&s.cur<s.pl.length&&Number.isFinite(s.seq)))return false;
 for(const p of s.pl){if(!p||typeof p.n!=='string'||!Number.isFinite(p.cash)||!Number.isInteger(p.pos)||p.pos<0||p.pos>39)return false;
  if(!/^#[0-9a-fA-F]{6}$/.test(p.col||''))p.col='#555555';if(!(Number.isInteger(p.tok)&&p.tok>=0&&p.tok<D.toks.length))p.tok=0;p.n=p.n.slice(0,24);
  if(p.dev!=null&&typeof p.dev!=='string')p.dev=null}
 if(!Array.isArray(s.dice)||s.dice.length!==2||!s.dice.every(d=>Number.isInteger(d)&&d>=1&&d<=6))s.dice=[1,1];
 const r=s.rules&&typeof s.rules==='object'?s.rules:{};s.rules={cash:Number.isInteger(r.cash)&&r.cash>=100&&r.cash<=1e5?r.cash:RDEF.cash,  // a range, not this device's choices: the host's admin config may differ
 jp:!!r.jp,go2:!!r.go2,auc:r.auc!==false,jr:!!r.jr,ev:!!r.ev};
 if(!(Number.isFinite(s.pot)&&s.pot>=0))s.pot=0;
 if(!Array.isArray(s.log))s.log=[];s.log=s.log.slice(0,80).map(l=>({en:clean(l&&l.en),ar:clean(l&&l.ar)}));
 if(s.msg)s.msg={en:clean(s.msg.en),ar:clean(s.msg.ar)};
 return true}catch(e){return false}}
// token / colour of seat k in the lobby: only ones no other seat uses
function setLook(k,tok,col){const p=S&&S.pl[k];if(!p||!S.lobby)return false;const o=S.pl.filter((_,j)=>j!==k);let ch=false;
 if(Number.isInteger(tok)&&D.toks[tok]&&!o.some(q=>q.tok===tok)&&p.tok!==tok){p.tok=tok;ch=true}
 if(PCOL.includes(col)&&!o.some(q=>q.col===col)&&p.col!==col){p.col=col;ch=true}
 return ch}
