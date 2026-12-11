// sound effects module — synthesized with Web Audio, no files. Call SFX.unlock() from a user click first.
const SFX=(()=>{
 let ctx=null,master=null,noiseBuf=null,lastStep=0,muted=false;
 try{muted=localStorage.getItem('spg-mute')==='1'}catch(e){}
 function noise(){if(noiseBuf)return noiseBuf;const len=ctx.sampleRate*1;noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;return noiseBuf}
 // tone: oscillator with attack/decay envelope
 function tone(f,t0,dur,{type='sine',vol=.5,f2=null,att=.005}={}){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+att);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g).connect(master);o.start(t0);o.stop(t0+dur+.02)}
 // filtered noise burst
 function hiss(t0,dur,{freq=2000,q=1,type='bandpass',vol=.4,f2=null,att=.002}={}){
  const s=ctx.createBufferSource(),bf=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();
  bf.type=type;bf.frequency.setValueAtTime(freq,t0);bf.Q.value=q;if(f2)bf.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+att);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  s.connect(bf).connect(g).connect(master);s.start(t0,Math.random()*.5);s.stop(t0+dur+.02)}
 const knock=(t,f=180,v=.6)=>{tone(f,t,.09,{type:'triangle',vol:v,f2:f*.6});hiss(t,.04,{freq:1200,q:2,vol:v*.4})};
 const S={
  dice(t){for(let i=0;i<9;i++){const tt=t+i*.045+Math.random()*.02;hiss(tt,.03,{freq:2500+Math.random()*2500,q:4,vol:.35+Math.random()*.2});if(i%3===0)tone(900+Math.random()*500,tt,.025,{type:'square',vol:.04})}
   hiss(t+.42,.06,{freq:1800,q:3,vol:.35})},
  step(t){const now=performance.now();if(now-lastStep<45)return;lastStep=now;tone(520,t,.05,{type:'triangle',vol:.18,f2:380});hiss(t,.02,{freq:3000,q:3,vol:.08})},
  coin(t){tone(1568,t,.12,{type:'sine',vol:.35});tone(2093,t+.08,.22,{type:'sine',vol:.35});tone(4186,t+.08,.12,{vol:.05})},
  pay(t){[880,698,587].forEach((f,i)=>tone(f,t+i*.08,.22,{type:'sine',vol:.25}))},
  card(t){hiss(t,.28,{freq:600,f2:4500,q:.8,vol:.3,att:.04})},
  flip(t){hiss(t,.05,{freq:3500,q:1.5,vol:.4});tone(1200,t,.03,{type:'triangle',vol:.1})},
  buy(t){[523,659,784].forEach((f,i)=>tone(f,t+i*.09,.25,{type:'triangle',vol:.3}));tone(1047,t+.27,.3,{vol:.15})},
  build(t){knock(t,200);knock(t+.13,170)},
  jail(t){tone(110,t,.28,{type:'sawtooth',vol:.12});tone(92,t+.26,.36,{type:'sawtooth',vol:.12})},
  bid(t){tone(880,t,.07,{type:'square',vol:.07,f2:1100})},
  sold(t){knock(t,140,.8);tone(1319,t+.12,.35,{vol:.25})},
  win(t){[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.12,.25,{type:'triangle',vol:.3}));
   [523,659,784].forEach(f=>tone(f*2,t+.5,.7,{type:'triangle',vol:.14}));tone(1047,t+.5,.7,{vol:.2})},
  turn(t){tone(784,t,.18,{vol:.3});tone(1175,t+.14,.35,{vol:.3})},  // online: this device's turn began
  click(t){tone(1800,t,.02,{type:'triangle',vol:.08})},
  rent(t){knock(t,260,.5);hiss(t+.06,.1,{freq:6000,q:2,vol:.2});tone(2637,t+.1,.5,{vol:.3});tone(3951,t+.1,.35,{vol:.12})}, // cash register: drawer + bell
  bankrupt(t){tone(392,t,1.1,{type:'sawtooth',vol:.12,f2:65});tone(294,t+.15,1,{type:'triangle',vol:.2,f2:49})}
 };
 return {
  unlock(){try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();
    master=ctx.createGain();master.gain.value=.25;master.connect(ctx.destination)}
   if(ctx.state==='suspended')ctx.resume()}catch(e){}},
  play(name){try{if(muted||!ctx||!S[name])return;if(ctx.state==='suspended')ctx.resume();S[name](ctx.currentTime+.01)}catch(e){}},
  toggle(){muted=!muted;try{localStorage.setItem('spg-mute',muted?'1':'0')}catch(e){}return muted},
  get muted(){return muted}
 };
})();
