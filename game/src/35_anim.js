// ---------- animation layer: dice tumble, token hops, money fly/float, card flip, pacing ----------
let CPUT=0,VIS=[],DISPC=[],DOUT=[],UNDO=null;const ANIM={on:false,again:false};let UIQ={dice:false,path:[],tx:[]};
try{SPEEDF=+localStorage.getItem('spg-speed')||1}catch(e){}
function syncVis(){VIS=S?S.pl.map(p=>p.pos):[];DISPC=S?S.pl.map(p=>p.cash):[];DOUT=S?S.pl.map(p=>p.out):[];UIQ={dice:false,path:[],tx:[]}}
function fxDice(){UIQ.dice=true}
function fxPath(pid,pos,mode){UIQ.path.push([pid,pos,mode])}
function fxTx(from,to,amt){if(amt>0)UIQ.tx.push([from,to,amt])}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const setSpd=()=>document.documentElement.style.setProperty('--spd',SPEEDF);setSpd(); // CSS durations follow fast mode
// tap the board or press Space to skip the running animation: pace() returns 0 until animate() ends
function skipAnim(e){if(!ANIM.on)return;e.stopPropagation();if(e.type==='keydown')e.preventDefault();if(SPEEDF){ANIM.sp=SPEEDF;SPEEDF=0;setSpd()}}
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#board')&&!e.target.closest('button'))skipAnim(e)},true);
addEventListener('keydown',e=>{if(e.key===' '&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))skipAnim(e)},true);
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function drawTokens(hop){
 D.sp.forEach((s,i)=>{const tk=$('tk'+i);if(!tk)return;
  tk.innerHTML=S.pl.map((p,k)=>(!p.out||DOUT[k]===false)&&VIS[k]===i?tokHTML(p).replace('class="pc"',`class="pc${k===hop?' hop':''}" data-k="${k}"`):'').join('');tk.classList.toggle('many',tk.childElementCount>3);
  $('c'+i).classList.toggle('here',!S.over&&VIS[S.cur]===i)})}
async function tumble(){SFX.play('dice');const d0=$('d0'),d1=$('d1');[d0,d1].forEach(e=>e&&e.classList.add('tum'));
 const n=reduced()?1:8;for(let f=0;f<n;f++){if(d0)d0.innerHTML=dieHTML(1+(Math.random()*6|0));if(d1)d1.innerHTML=dieHTML(1+(Math.random()*6|0));await sleep(pace(60))}
 [d0,d1].forEach(e=>e&&e.classList.remove('tum'));if(d0)d0.innerHTML=dieHTML(S.dice[0]);if(d1)d1.innerHTML=dieHTML(S.dice[1]);await sleep(pace(220))}
async function walk(pid,pos,mode){
 if(mode==='t'||reduced()){VIS[pid]=pos;drawTokens(pid);if(mode==='t')SFX.play('jail');await sleep(pace(450));return}
 const s0=S,dir=mode==='b'?-1:1,dist=((pos-VIS[pid])*dir+40)%40,dt=dist>14?80:150;
 for(let g=0;VIS[pid]!==pos&&g<45&&S===s0;g++){VIS[pid]=(VIS[pid]+dir+40)%40;drawTokens(pid);SFX.play('step');if(!VIS[pid]&&dir>0){const g0=$('c0');g0.classList.remove('gop');void g0.offsetWidth;g0.classList.add('gop');SFX.play('coin')}await sleep(pace(dt))}
 await sleep(pace(260))}
function anchor(k){if(k===-1||k==='all'||k==null)return document.querySelector('.center');
 return document.querySelector(`#tk${VIS[k]} [data-k="${k}"]`)||$('c'+VIS[k])}
function centerOf(el){const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function flyNote(from,to,amt){const a0=anchor(from),targets=to==='all'?S.pl.map((q,k)=>k).filter(k=>k!==from&&!S.pl[k].out):[to];
 const [v,bg,ink]=NOTES.find(n=>n[0]<=amt)||NOTES[6];
 targets.forEach(t=>{const b0=anchor(t);if(!a0||!b0)return;const [x0,y0]=centerOf(a0),[x1,y1]=centerOf(b0);
  const el=document.createElement('div');el.className='flyn';el.textContent=v;el.style.cssText=`left:${x0}px;top:${y0}px;background:${bg};border-color:${ink};color:${ink}`;
  document.body.appendChild(el);requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transform=`translate(${x1-x0}px,${y1-y0}px) rotate(12deg)`;el.style.opacity='.2'}));
  setTimeout(()=>el.remove(),pace(900)+200)})}
function floatAt(k,d){const el0=anchor(k);if(!el0)return;const [x,y]=centerOf(el0),el=document.createElement('div');
 el.className='flt '+(d>0?'up':'dn');el.innerHTML=(d>0?'+':'−')+M(Math.abs(d));el.style.cssText=`left:${x}px;top:${y}px`;
 document.body.appendChild(el);setTimeout(()=>el.remove(),pace(1500))}
async function moneyFx(){
 const tx=UIQ.tx;UIQ.tx=[];if(!reduced())tx.forEach(([f,t,amt])=>flyNote(f,t,amt));
 // one float per transfer (GO salary, rent...) so they don't merge into a net figure; any other change floats last
 const d0=DISPC.slice(),fl=S.pl.map(()=>[]),add=(k,v)=>{if(k>=0&&fl[k])fl[k].push(v)},rent=[];
 tx.forEach(([f,t,amt])=>{add(f,-amt);if(t==='all'){const o=S.pl.map((q,k)=>k).filter(k=>k!==f&&!S.pl[k].out);o.forEach(k=>add(k,amt/o.length))}else add(t,amt);if(f>=0&&t>=0)rent.push(t)});
 let up=false,dn=false;
 S.pl.forEach((p,k)=>{const d=Math.round(p.cash-d0[k]),r=Math.round(d-fl[k].reduce((x,y)=>x+y,0));if(r)fl[k].push(r);
  fl[k].forEach((v,j)=>{v=Math.round(v);if(v)setTimeout(()=>floatAt(k,v),pace(j*380))});if(d)d>0?up=true:dn=true});
 if(rent.length)SFX.play('rent');else{if(dn)SFX.play('pay');if(up)setTimeout(()=>SFX.play('coin'),dn?220:0)}
 DISPC=S.pl.map(p=>p.cash);render();
 const flash=(sel,k,c)=>{const el=document.querySelectorAll(sel)[k];if(el){el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}};
 S.pl.forEach((p,k)=>{const d=Math.round(p.cash-d0[k]);if(d)flash('#players .pl',k,d>0?'fup':'fdn')});
 rent.forEach(k=>{flash('#players .pl',k,'rentp');flash('#score .sc',k,'rentp')});
 // count the shown cash from the old to the new figure
 const dur=reduced()?0:pace(600),t0=performance.now();
 while(dur){const e=Math.min(1,(performance.now()-t0)/dur),pl=document.querySelectorAll('#players .pl .cash'),sc=document.querySelectorAll('#score .sc b+span');
  S.pl.forEach((p,k)=>{if(Math.round(p.cash)===Math.round(d0[k]))return;const h=M(Math.round(d0[k]+(p.cash-d0[k])*(1-(1-e)**3)));if(pl[k])pl[k].innerHTML=h;if(sc[k])sc[k].innerHTML=h});
  if(e>=1||!SPEEDF)break;await new Promise(requestAnimationFrame)}
 if(!SPEEDF)render();await sleep(Math.max(0,pace(tx.length||up||dn?750:0)-dur))}
async function animate(){if(!S)return;if(ANIM.on){ANIM.again=true;return}ANIM.on=true;render();
 try{do{ANIM.again=false;
  if(UIQ.dice){UIQ.dice=false;await tumble()}
  while(UIQ.path.length){const [pid,pos,mode]=UIQ.path.shift();await walk(pid,pos,mode)}
  S.pl.forEach((p,k)=>{if(VIS[k]!==p.pos)VIS[k]=p.pos});drawTokens();
  if(UIQ.tx.length||S.pl.some((p,k)=>Math.round(p.cash)!==Math.round(DISPC[k])))await moneyFx();
  if(S.pl.some((p,k)=>p.out&&DOUT[k]===false)){SFX.play('bankrupt');S.pl.forEach((p,k)=>{if(p.out&&DOUT[k]===false)document.querySelectorAll(`.tk [data-k="${k}"]`).forEach(e=>e.classList.add('bust'))});await sleep(pace(1100))}
  DOUT=S.pl.map(p=>p.out);
 }while(ANIM.again||UIQ.dice||UIQ.path.length)}catch(e){console.error(e)}
 ANIM.on=false;if(ANIM.sp){SPEEDF=ANIM.sp;ANIM.sp=0}setSpd();DISPC=S.pl.map(p=>p.cash);DOUT=S.pl.map(p=>p.out);render();
 if(S&&!S.over&&!S.trade&&S.ph!=='auction'&&P().cpu&&NET.runsCpu()&&!busy&&!NET.rolling){busy=true;clearTimeout(CPUT);const s0=S;CPUT=setTimeout(()=>{if(S!==s0){busy=false;return animate()}cpuAct()},pace(S.ph==='roll'?700:950))}}  // S replaced (new game, load, room update): re-decide on the new state
// card reveal: deck back slides in, then flips to the front
// win: ~60 riyal notes in the players' colours rain down for ~2 s
function confetti(){if(reduced()||!S)return;const cols=S.pl.map(p=>p.col);
 for(let i=0;i<60;i++){const el=document.createElement('div'),[v]=NOTES[i%7];el.className='flyn cf';el.textContent=v;
  el.style.cssText=`left:${Math.random()*100}vw;background:${cols[i%cols.length]};border-color:#fff;color:#fff;animation-delay:${Math.random()*.6*SPEEDF}s;--x:${(Math.random()-.5)*30}vw;--r:${(Math.random()-.5)*900}deg`;
  document.body.appendChild(el);setTimeout(()=>el.remove(),pace(2700))}}
function cardHTML(k,idx,auto){const c=D[k][idx],col=k==='ch'?'#b85d0a':'#17706f',ic=k==='ch'?'<svg viewBox="0 0 24 24"><text x="12" y="19" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Playfair Display,serif">?</text></svg>':D.sp[2].icon;
 const title=k==='ch'?T('CHANCE','الحظ'):T('COMMUNITY FUND','صندوق المجتمع');
 return `<div class="flip"><div class="fin"><div class="face fb" style="background:${col}"><div class="fbi">${ic}<div>${title}</div></div></div>
  <div class="face ff"><div class="card"><div class="hd" style="background:${col}">${title}</div><div class="bd"><span class="en">${c[0]}</span><span class="ar">${c[1]}</span></div></div></div></div></div>
  ${auto?`<p class="meta" style="text-align:center">${T(nm(P())+' drew a card…',nm(P())+' سحب بطاقة…')}</p>`:`<div class="mb"><button data-act="cardok">${T('OK','حسنًا')}</button></div>`}`}
function showCard(auto){const {k,idx}=S.pend;open(cardHTML(k,idx,auto),'card');SFX.play('card');
 setTimeout(()=>{const f=document.querySelector('#mod .flip');if(f){f.classList.add('show');SFX.play('flip')}},pace(380))}
function cpuCard(){showCard(true);const s0=S;setTimeout(()=>{if(S!==s0||ANIM.on)return;if($('ov').dataset.k==='card')close();if(S.ph==='card'&&P().cpu)applyCard()},pace(2300))} // a running animation reschedules cpuAct when it ends
