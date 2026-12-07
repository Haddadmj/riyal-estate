// ---------- animation layer: dice tumble, token hops, money fly/float, card flip, pacing ----------
let VIS=[],DISPC=[],UNDO=null;const ANIM={on:false,again:false};let UIQ={dice:false,path:[],tx:[]};
try{SPEEDF=+localStorage.getItem('spg-speed')||1}catch(e){}
function syncVis(){VIS=S?S.pl.map(p=>p.pos):[];DISPC=S?S.pl.map(p=>p.cash):[];UIQ={dice:false,path:[],tx:[]}}
function fxDice(){UIQ.dice=true}
function fxPath(pid,pos,mode){UIQ.path.push([pid,pos,mode])}
function fxTx(from,to,amt){if(amt>0)UIQ.tx.push([from,to,amt])}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function drawTokens(hop){
 D.sp.forEach((s,i)=>{const tk=$('tk'+i);if(!tk)return;
  tk.innerHTML=S.pl.map((p,k)=>!p.out&&VIS[k]===i?tokHTML(p).replace('class="pc"',`class="pc${k===hop?' hop':''}" data-k="${k}"`):'').join('');tk.classList.toggle('many',tk.childElementCount>3);
  $('c'+i).classList.toggle('here',!S.over&&VIS[S.cur]===i)})}
async function tumble(){SFX.play('dice');const d0=$('d0'),d1=$('d1');[d0,d1].forEach(e=>e&&e.classList.add('tum'));
 const n=reduced()?1:8;for(let f=0;f<n;f++){if(d0)d0.innerHTML=dieHTML(1+(Math.random()*6|0));if(d1)d1.innerHTML=dieHTML(1+(Math.random()*6|0));await sleep(pace(60))}
 [d0,d1].forEach(e=>e&&e.classList.remove('tum'));if(d0)d0.innerHTML=dieHTML(S.dice[0]);if(d1)d1.innerHTML=dieHTML(S.dice[1]);await sleep(pace(220))}
async function walk(pid,pos,mode){
 if(mode==='t'||reduced()){VIS[pid]=pos;drawTokens(pid);if(mode==='t')SFX.play('jail');await sleep(pace(450));return}
 const dir=mode==='b'?-1:1,dist=((pos-VIS[pid])*dir+40)%40,dt=dist>14?80:150;
 for(let g=0;VIS[pid]!==pos&&g<45;g++){VIS[pid]=(VIS[pid]+dir+40)%40;drawTokens(pid);SFX.play('step');await sleep(pace(dt))}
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
 document.body.appendChild(el);setTimeout(()=>el.remove(),1500)}
async function moneyFx(){
 const tx=UIQ.tx;UIQ.tx=[];if(!reduced())tx.forEach(([f,t,amt])=>flyNote(f,t,amt));
 let up=false,dn=false;
 S.pl.forEach((p,k)=>{const d=Math.round(p.cash-DISPC[k]);if(!d)return;floatAt(k,d);d>0?up=true:dn=true;
  const art=document.querySelectorAll('#players .pl')[k];if(art){art.classList.remove('fup','fdn');void art.offsetWidth;art.classList.add(d>0?'fup':'fdn')}});
 if(dn)SFX.play('pay');if(up)setTimeout(()=>SFX.play('coin'),dn?220:0);
 DISPC=S.pl.map(p=>p.cash);render();await sleep(pace(tx.length||up||dn?750:0))}
async function animate(){if(!S)return;if(ANIM.on){ANIM.again=true;return}ANIM.on=true;render();
 try{do{ANIM.again=false;
  if(UIQ.dice){UIQ.dice=false;await tumble()}
  while(UIQ.path.length){const [pid,pos,mode]=UIQ.path.shift();await walk(pid,pos,mode)}
  S.pl.forEach((p,k)=>{if(VIS[k]!==p.pos)VIS[k]=p.pos});drawTokens();
  if(UIQ.tx.length||S.pl.some((p,k)=>Math.round(p.cash)!==Math.round(DISPC[k])))await moneyFx();
 }while(ANIM.again||UIQ.dice||UIQ.path.length)}catch(e){console.error(e)}
 ANIM.on=false;DISPC=S.pl.map(p=>p.cash);render();
 if(S&&!S.over&&!S.trade&&S.ph!=='auction'&&P().cpu&&NET.runsCpu()&&!busy&&!NET.rolling){busy=true;setTimeout(cpuAct,pace(S.ph==='roll'?700:950))}}
// card reveal: deck back slides in, then flips to the front
function cardHTML(k,idx,auto){const c=D[k][idx],col=k==='ch'?'#f08a24':'#1f8a8a',ic=k==='ch'?'<svg viewBox="0 0 24 24"><text x="12" y="19" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Playfair Display,serif">?</text></svg>':D.sp[2].icon;
 const title=k==='ch'?T('CHANCE','الحظ'):T('COMMUNITY FUND','صندوق المجتمع');
 return `<div class="flip"><div class="fin"><div class="face fb" style="background:${col}"><div class="fbi">${ic}<div>${title}</div></div></div>
  <div class="face ff"><div class="card"><div class="hd" style="background:${col}">${title}</div><div class="bd"><span class="en">${c[0]}</span><span class="ar">${c[1]}</span></div></div></div></div></div>
  ${auto?`<p class="meta" style="text-align:center">${T(nm(P())+' drew a card…',nm(P())+' سحب بطاقة…')}</p>`:`<div class="mb"><button data-act="cardok">${T('OK','حسنًا')}</button></div>`}`}
function showCard(auto){const {k,idx}=S.pend;open(cardHTML(k,idx,auto),'card');SFX.play('card');
 setTimeout(()=>{const f=document.querySelector('#mod .flip');if(f){f.classList.add('show');SFX.play('flip')}},pace(380))}
function cpuCard(){showCard(true);setTimeout(()=>{if($('ov').dataset.k==='card')close();if(S.ph==='card')applyCard()},pace(2300))}
