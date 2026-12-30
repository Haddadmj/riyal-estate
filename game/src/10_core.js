// ---------- rules ----------
const grp=g=>D.sp.map((s,i)=>s.g===g&&s.t==='p'?i:-1).filter(i=>i>=0);
const mono=(o,g)=>grp(g).every(i=>S.own[i]===o);
const cnt=(o,t)=>D.sp.filter((s,i)=>s.t===t&&S.own[i]===o).length;
function rentOf(i,ctx={}){
 const s=D.sp[i],o=S.own[i]; if(S.m[i])return 0;
 if(s.t==='p'){const h=S.h[i];return h?s.rents[h]:s.rents[0]*(mono(o,s.g)?2:1)}
 if(s.t==='st'){const r=25*2**(cnt(o,'st')-1);return ctx.near?r*2:r}
 if(s.t==='ut'){const d=ctx.roll||S.dice[0]+S.dice[1];return d*(ctx.near||cnt(o,'ut')===2?10:4)}
 return 0;
}
function canBuild(pid,i){const s=D.sp[i];if(s.t!=='p'||S.own[i]!==pid||S.h[i]>=5)return false;const g=grp(s.g);
 if(!mono(pid,s.g)||g.some(j=>S.m[j]))return false;if(rl().ev&&g.some(j=>S.h[j]<S.h[i]))return false; // build evenly: only on a site with the fewest houses in the set
 if(S.h[i]===4&&g.some(j=>S.h[j]<4))return false; // hotel: every site in the set needs 4 houses first
 if(S.h[i]===4?S.bt<1:S.bh<1)return false;return S.pl[pid].cash>=s.house}
function canSell(pid,i){const s=D.sp[i];if(s.t!=='p'||S.own[i]!==pid||!S.h[i])return false;if(rl().ev&&grp(s.g).some(j=>S.h[j]>S.h[i]))return false;return S.h[i]===5||!grp(s.g).some(j=>S.h[j]===5)} // sell hotels in the set before its houses
function canMort(pid,i){const s=D.sp[i];if(S.own[i]!==pid||S.m[i])return false;return s.t!=='p'||grp(s.g).every(j=>!S.h[j])}
const mortCash=pid=>S.own.reduce((t,o,i)=>t+(canMort(pid,i)?D.sp[i].price/2:0),0); // cash a player could raise right now by mortgaging
const lift=i=>Math.ceil(D.sp[i].price/2*1.1);
function build(i){const s=D.sp[i],p=S.pl[S.own[i]];stat(S.own[i],'builds');SFX.play('build');p.cash-=s.house;if(S.h[i]===4){S.bt--;S.bh+=4}else S.bh--;S.h[i]++;
 say(`${nm(p)} built ${S.h[i]===5?'a hotel':'a house'} on ${s.en} (−${sr(s.house)}).`,`${nm(p)} بنى ${S.h[i]===5?'فندقًا':'منزلًا'} في ${s.ar} (−${sa(s.house)}).`)}
function sell(i){const s=D.sp[i],p=S.pl[S.own[i]],v=s.house/2;
 if(S.h[i]===5){const k=Math.min(4,S.bh);S.bh-=k;S.bt++;S.h[i]=k;p.cash+=v*(5-k);if(k<4)say(`Bank short of houses: the hotel breaks down to ${k}.`,`نقص في منازل البنك: الفندق يتحول إلى ${a(k)} منازل.`)}else{S.h[i]--;S.bh++;p.cash+=v}
 say(`${nm(p)} sold a building on ${s.en} (+${sr(v)}).`,`${nm(p)} باع مبنى في ${s.ar} (+${sa(v)}).`)}
function mort(i){const s=D.sp[i],p=S.pl[S.own[i]];S.m[i]=true;p.cash+=s.price/2;say(`${nm(p)} mortgaged ${s.en} (+${sr(s.price/2)}).`,`${nm(p)} رهن ${s.ar} (+${sa(s.price/2)}).`)}
function unmort(i){const s=D.sp[i],p=S.pl[S.own[i]];p.cash-=lift(i);S.m[i]=false;say(`${nm(p)} lifted the mortgage on ${s.en} (−${sr(lift(i))}).`,`${nm(p)} فكّ رهن ${s.ar} (−${sa(lift(i))}).`)}

// ---------- turn flow ----------
function afterPh(){return S.again&&!P().jail?'roll':'end'}
function finish(){S.ph=S.over?'over':afterPh();S.offer=null;S.pend=null;S.debt=null;go()}
function gainGo(p,exact){const x2=exact&&rl().go2,v=x2?400:200;stat(S.pl.indexOf(p),'go');fxTx(-1,S.pl.indexOf(p),v);p.cash+=v;
 say(x2?`${nm(p)} landed on GO and collected double: ${sr(v)}.`:`${nm(p)} passed GO and collected ${sr(v)}.`,x2?`${nm(p)} وقف على انطلق وجمع راتبًا مضاعفًا: ${sa(v)}.`:`${nm(p)} مرّ على انطلق وجمع ${sa(v)}.`)}
const toPot=v=>{if(rl().jp)S.pot=(S.pot||0)+v}; // Rest Stop jackpot: fees paid to the bank
function move(n){const p=P();p.pos+=n;if(p.pos>=40){p.pos-=40;gainGo(p,!p.pos)}fxPath(S.cur,p.pos,'f');land()}
function goTo(i,ctx){const p=P();if(i<=p.pos)gainGo(p,!i);p.pos=i;fxPath(S.cur,i,'f');land(ctx)}
function jail(){const p=P();stat(S.cur,'jail');p.pos=10;fxPath(S.cur,10,'t');p.jail=true;p.jt=0;S.again=false;say(`${nm(p)} goes to Jail.`,`${nm(p)} يذهب إلى السجن.`);finish()}
function land(ctx={}){
 const p=P(),i=p.pos,s=D.sp[i];
 if(s.t==='p'||s.t==='st'||s.t==='ut'){
  const o=S.own[i];
  if(o<0){if(p.cash+mortCash(S.cur)>=s.price){S.offer=i;S.ph='buy';say(`${nm(p)} landed on ${s.en} — buy it for ${sr(s.price)}${p.cash<s.price?' (mortgage lands to raise the cash)':''}${rl().auc?' or auction it':''}.`,`${nm(p)} وقف على ${s.ar} — اشترِها بـ${sa(s.price)}${p.cash<s.price?' (ارهن أراضيك لتوفير المبلغ)':''}${rl().auc?' أو اطرحها في المزاد':''}.`);return go()}
   if(!rl().auc){say(`${nm(p)} landed on ${s.en} but can't afford it — it stays with the bank.`,`${nm(p)} وقف على ${s.ar} ولا يملك ثمنها — تبقى للبنك.`);return finish()}
   say(`${nm(p)} landed on ${s.en} but can't afford it — it goes to auction.`,`${nm(p)} وقف على ${s.ar} ولا يملك ثمنها — تُطرح في المزاد.`);return startAuction(i)}
  if(o===S.cur||S.m[i]){return finish()}
  if(rl().jr&&S.pl[o].jail){say(`${nm(S.pl[o])} is in Jail — no rent for ${s.en}.`,`${nm(S.pl[o])} في السجن — لا إيجار عن ${s.ar}.`);return finish()}
  let r=rentOf(i,ctx);if(s.t==='ut'&&ctx.near)say(`Dice for the utility: ${ctx.roll}.`,`رمية المرفق: ${a(ctx.roll)}.`);
  say(`${nm(p)} owes ${nm(S.pl[o])} ${sr(r)} rent for ${s.en}.`,`على ${nm(p)} دفع إيجار ${sa(r)} لـ${nm(S.pl[o])} عن ${s.ar}.`);
  stat(o,'rentIn',r);stat(S.cur,'rentOut',r);return charge(r,o);
 }
 if(s.t==='tax'){say(`${nm(p)} pays ${s.en}: ${sr(s.amt)}.`,`${nm(p)} يدفع ${s.ar}: ${sa(s.amt)}.`);return charge(s.amt,-1)}
 if(s.t==='ch'||s.t==='cc'){const k=s.t,idx=S.decks[k].shift();S.pend={k,idx};S.ph='card';return go()}
 if(s.t==='gojail')return jail();
 if(s.t==='rest'&&S.pot){const v=S.pot;S.pot=0;fxTx(-1,S.cur,v);p.cash+=v;say(`${nm(p)} wins the Rest Stop jackpot: ${sr(v)}!`,`${nm(p)} يربح جائزة الاستراحة: ${sa(v)}!`)}
 finish();
}
function afterDebt(){if(S.pendMove){const n=S.pendMove;S.pendMove=0;S.debt=null;return move(n)}finish()}
function charge(amt,to){const p=P();
 if(p.cash>=amt){pay(p,to,amt);return finish()}
 S.debt={amt,to};S.ph='debt';BKC=false;say(`${nm(p)} needs ${sr(amt)} — sell or mortgage to raise cash.`,`${nm(p)} يحتاج ${sa(amt)} — بِع أو ارهن لتوفير المبلغ.`);go()}
function pay(p,to,amt){fxTx(S.pl.indexOf(p),to,amt);p.cash-=amt;if(to==='all'){const o=S.pl.filter(q=>q!==p&&!q.out),each=amt/o.length;o.forEach(q=>q.cash+=each)}else if(to>=0)S.pl[to].cash+=amt;else toPot(amt)}
function applyCard(){
 const {k,idx}=S.pend,e=EFF[k][idx],p=P(),others=S.pl.filter(q=>q!==p&&!q.out);
 if(!e.free)S.decks[k].push(idx);
 const c=D[k][idx];say(`${nm(p)}: ${c[0]}`,`${nm(p)}: ${c[1]}`);S.pend=null;
 if(e.mv!==undefined)return goTo(e.mv);
 if(e.near){let i=p.pos;do{i=(i+1)%40}while(D.sp[i].t!==e.near);const ctx={near:e.near};if(e.near==='ut')ctx.roll=1+(Math.random()*6|0)+1+(Math.random()*6|0);return goTo(i,ctx)}
 if(e.gain){p.cash+=e.gain;return finish()}
 if(e.pay)return charge(e.pay,-1);
 if(e.free){p.free.push(k);return finish()}
 if(e.back){p.pos=(p.pos+37)%40;fxPath(S.cur,p.pos,'b');return land()}
 if(e.jail)return jail();
 if(e.rep){let h=0,t=0;S.own.forEach((o,i)=>{if(o===S.cur){if(S.h[i]===5)t++;else h+=S.h[i]}});return charge(h*e.rep[0]+t*e.rep[1],-1)}
 if(e.payall)return charge(e.payall*others.length,'all');
 if(e.collect){others.forEach(q=>{const v=Math.min(q.cash,e.collect);q.cash-=v;p.cash+=v});return finish()}
 finish();
}
const dice2=()=>[1+(Math.random()*6|0),1+(Math.random()*6|0)];
function roll(){roll2(dice2())}
function roll2(d){
 const p=P();S.dice=d;fxDice();
 say(`${nm(p)} rolled ${d[0]} + ${d[1]}.`,`${nm(p)} رمى ${a(d[0])} + ${a(d[1])}.`);
 if(p.jail){
  if(d[0]===d[1]){p.jail=false;S.again=false;say(`Doubles — ${nm(p)} is free!`,`رقمان متشابهان — خرج ${nm(p)} من السجن!`);return move(d[0]+d[1])}
  p.jt++;if(p.jt<3){S.again=false;return finish()}
  p.jail=false;S.again=false;say(`Third try — ${nm(p)} pays ${sr(50)} to leave Jail.`,`المحاولة الثالثة — ${nm(p)} يدفع ${sa(50)} للخروج.`);
  if(p.cash>=50){p.cash-=50;toPot(50);return move(d[0]+d[1])}S.pendMove=d[0]+d[1];return charge(50,-1);
 }
 S.again=d[0]===d[1];if(S.again){S.dbl++;if(S.dbl===3){S.dbl=0;say('Three doubles in a row!','ثلاث مرات متشابهة متتالية!');return jail()}}else S.dbl=0;
 move(d[0]+d[1]);
}
function leaveJail(how){const p=P();
 if(how==='pay'){p.cash-=50;toPot(50);say(`${nm(p)} paid ${sr(50)} to leave Jail.`,`${nm(p)} دفع ${sa(50)} للخروج من السجن.`)}
 else{const k=p.free.shift();S.decks[k].push(EFF[k].findIndex(e=>e.free));say(`${nm(p)} used a Get Out of Jail Free card.`,`${nm(p)} استخدم بطاقة الخروج المجاني.`)}
 p.jail=false;p.jt=0;go()}
function endTurn(){S.again=false;S.dbl=0;let n=S.cur;do{n=(n+1)%S.pl.length}while(S.pl[n].out);if(n<=S.cur){S.round++;if(S.hist)S.hist.push(S.pl.map(q=>q.out?0:worth(q)))}S.cur=n;S.ph='roll';
 if(S.limit&&S.round>S.limit)return timeUp();
 say(`${nm(P())}'s turn.`,`دور ${nm(P())}.`);go()}
// a move of the current player, from the buttons or (online) from the server: every rule is checked here. Returns true if it was played
function turnAct(x){const p=P(),ph=S.ph,jl=ph==='roll'&&p.jail;if(S.trade||S.auc||S.over)return false;
 if((x==='roll'||x==='jroll')&&ph==='roll')roll();
 else if(x==='jpay'&&jl&&p.cash>=50)leaveJail('pay');
 else if(x==='jcard'&&jl&&p.free.length)leaveJail('card');
 else if(x==='buy'&&ph==='buy'&&p.cash>=D.sp[S.offer].price)buy();
 else if(x==='skip'&&ph==='buy')skip();
 else if(x==='cardok'&&ph==='card')applyCard();
 else if(x==='end'&&ph==='end')endTurn();
 else if(x==='paydebt'&&ph==='debt'&&p.cash>=S.debt.amt){const d=S.debt;pay(p,d.to,d.amt);say(`${nm(p)} paid ${sr(d.amt)}.`,`${nm(p)} دفع ${sa(d.amt)}.`);afterDebt()}
 else if(x==='bankrupt'&&ph==='debt'&&worth(p)<S.debt.amt)bankrupt();
 else{const m=x.match(/^([bsmu])(\d{1,2})$/),i=m?+m[2]:40,k=S.cur;if(i>39||!['roll','end','debt','buy'].includes(ph))return false;
  if(m[1]==='b'&&canBuild(k,i))build(i);else if(m[1]==='s'&&canSell(k,i))sell(i);else if(m[1]==='m'&&canMort(k,i))mort(i);
  else if(m[1]==='u'&&S.own[i]===k&&S.m[i]&&p.cash>=lift(i))unmort(i);else return false;go()}
 return true}
let BKC=false; // bankruptcy asked once: the action bar shows the confirm buttons
function bankrupt(){const p=P(),to=S.debt?S.debt.to:-1,cr=typeof to==='number'&&to>=0?S.pl[to]:null,ids=S.own.map((o,i)=>o===S.cur?i:-1).filter(i=>i>=0);let bv=0;
 ids.forEach(i=>{if(S.h[i]){bv+=S.h[i]*D.sp[i].house/2;if(S.h[i]===5)S.bt++;else S.bh+=S.h[i];S.h[i]=0}
  if(cr)S.own[i]=to;else{S.own[i]=-1;S.m[i]=false}});
 const fee=cr?Math.min(mfee(ids),p.cash+bv+cr.cash):0; // creditor: buildings go back to the bank for half their cost; 10% fee on mortgaged lots received
 if(cr){cr.cash+=p.cash+bv-fee;cr.free.push(...p.free)}else p.free.forEach(k=>S.decks[k].push(EFF[k].findIndex(e=>e.free)));
 p.cash=0;p.free=[];p.out=true;S.debt=null;S.pendMove=0;BKC=false;
 say(`${nm(p)} is bankrupt${cr?' — everything goes to '+nm(cr):''}.`,`${nm(p)} أعلن إفلاسه${cr?' — وتذهب ممتلكاته إلى '+nm(cr):''}.`);
 if(bv&&cr)say(`The bank buys back the buildings: ${nm(cr)} gets ${sr(bv)}.`,`البنك يشتري المباني: ${nm(cr)} يحصل على ${sa(bv)}.`);
 if(fee)say(`${nm(cr)} pays the bank ${sr(fee)} (10% fee on the mortgaged lands received).`,`${nm(cr)} يدفع للبنك ${sa(fee)} (رسوم ١٠٪ على الأراضي المرهونة المستلمة).`);
 const alive=S.pl.filter(q=>!q.out);if(alive.length===1){S.over=true;S.ph='over';say(`${nm(alive[0])} wins the game!`,`${nm(alive[0])} فاز باللعبة!`);go();return showWin(alive[0])}
 if(!cr&&rl().auc&&ids.length){S.aucQ=ids;return startAuction(S.aucQ.shift())} // lands back with the bank go to auction one by one; aucEnd then ends the turn
 endTurn()}
const worth=p=>{const pi=S.pl.indexOf(p);return p.cash+S.own.reduce((t,o,i)=>o===pi?t+(S.m[i]?0:D.sp[i].price/2)+(S.h[i]?S.h[i]*D.sp[i].house/2:0):t,0)};

function timeUp(){const alive=S.pl.filter(q=>!q.out).sort((x,y)=>worth(y)-worth(x));S.over=true;S.ph='over';
 say(`Time's up after ${S.limit} rounds — ${nm(alive[0])} is the richest and wins!`,`انتهت الجولات (${a(S.limit)}) — ${nm(alive[0])} الأغنى وهو الفائز!`);go();showWin(alive[0])}
// ---------- computer players ----------
const LV={easy:{keep:300,buildKeep:600,skip:.3,jailPay:700},normal:{keep:120,buildKeep:350,skip:0,jailPay:450},hard:{keep:40,buildKeep:180,skip:0,jailPay:200}};
const lv=p=>LV[p.lvl]||LV.normal;
function cpuBuild(pid){let n=0,p=S.pl[pid],K=lv(p).buildKeep;S.own.forEach((o,i)=>{if(o===pid&&S.m[i]&&D.sp[i].t==='p'&&mono(pid,D.sp[i].g)&&p.cash-lift(i)>=K)unmort(i)});while(n++<20){const opts=S.own.map((o,i)=>o===pid&&canBuild(pid,i)&&p.cash-D.sp[i].house>=K?i:-1).filter(i=>i>=0);if(!opts.length)break;build(opts.sort((x,y)=>S.h[x]-S.h[y])[0])}
 S.own.forEach((o,i)=>{if(o===pid&&S.m[i]&&p.cash-lift(i)>=500)unmort(i)})}
// raise cash: mortgage lands outside full sets (cheapest first), then sell buildings evenly, then mortgage set lands
function cpuRaise(pid,need){const p=S.pl[pid],inSet=i=>D.sp[i].t==='p'&&mono(pid,D.sp[i].g);let n=0;while(p.cash<need&&n++<80){
 const m=S.own.map((o,i)=>canMort(pid,i)?i:-1).filter(i=>i>=0).sort((x,y)=>inSet(x)-inSet(y)||D.sp[x].price-D.sp[y].price);if(m.length&&!inSet(m[0])){mort(m[0]);continue}
 const s=S.own.map((o,i)=>canSell(pid,i)?i:-1).filter(i=>i>=0).sort((x,y)=>S.h[y]-S.h[x]);if(s.length){sell(s[0]);continue}
 if(!m.length)break;mort(m[0])}}
function cpuAct(){busy=false;if(!S||ANIM.on)return;const p=P();if(!p.cpu||S.over)return;
 if(S.trade||S.ph==='auction')return;if(S.ph==='roll'){if(cpuTradeTurn())return;cpuBuild(S.cur);if(p.jail){if(p.free.length)return leaveJail('card');if(p.cash>=lv(p).jailPay&&S.round<=12)return leaveJail('pay')}return roll()}
 if(S.ph==='buy'){const s=D.sp[S.offer],L=lv(p);if(p.cash-s.price>=(rl().auc?L.keep:L.keep/2)&&Math.random()>=L.skip)return buy();return skip()}  // no auctions: no second chance at a lower price, so keep a smaller reserve
 if(S.ph==='card')return cpuCard();
 if(S.ph==='debt'){cpuRaise(S.cur,S.debt.amt);if(p.cash>=S.debt.amt){const d=S.debt;pay(p,d.to,d.amt);return afterDebt()}return bankrupt()}
 if(S.ph==='end'){cpuBuild(S.cur);return endTurn()}}
function buy(){const p=P(),i=S.offer,s=D.sp[i];stat(S.cur,'buys');SFX.play('buy');fxTx(S.cur,-1,s.price);p.cash-=s.price;S.own[i]=S.cur;say(`${nm(p)} bought ${s.en} for ${sr(s.price)}.`,`${nm(p)} اشترى ${s.ar} بـ${sa(s.price)}.`);finish()}
function skip(){const s=D.sp[S.offer];if(!rl().auc){say(`${nm(P())} passed on ${s.en} — it stays with the bank.`,`${nm(P())} ترك ${s.ar} — تبقى للبنك.`);return finish()}say(`${nm(P())} put ${s.en} up for auction.`,`${nm(P())} طرح ${s.ar} في المزاد.`);SFX.play('bid');return startAuction(S.offer)}
