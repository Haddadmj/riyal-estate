// Client adapter: provides window.claude.use('db'|'room') backed by the self-hosted WebSocket server (/ws).
window.SPG_CFG=fetch('/config.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);  // admin game settings, read by the game's init
(function(){
 if(window.claude&&window.claude.use)return;
 const url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws';
 let ws=null,open=false,nid=1,gen=0;
 // device id (public, read by the game as DEV) + secret token that proves it to the server; same id format as the game's own
 const ls=(k,f)=>{try{let v=localStorage.getItem(k);if(!v){v=f();localStorage.setItem(k,v)}return v}catch(e){return null}};
 const dev=ls('spg-dev',()=>Math.random().toString(36).slice(2,10)),tok=ls('spg-tok',()=>[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join(''));const pending=new Map(),queue=[],subs=new Map(),rooms=new Map();
 function connect(){ws=new WebSocket(url);
  ws.onopen=()=>{open=true;gen++;if(dev&&tok)raw({t:'hello',id:nid++,dev,tok});for(const [id,s] of subs)raw({t:s.kind,id,path:s.path});for(const [r,st] of rooms){raw({t:'join',id:nid++,room:r});if(st.presence)raw({t:'pres',id:nid++,room:r,data:st.presence})}while(queue.length)ws.send(queue.shift()[1])};
  ws.onclose=()=>{open=false;for(const [,p] of pending)p.rej({code:'unavailable'});pending.clear();queue.length=0;  // rejected requests are not sent later; subs/rooms are re-sent on open
  setTimeout(connect,1500)};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.t==='ack'||m.t==='err'){const p=pending.get(m.id);if(p){pending.delete(m.id);m.t==='ack'?p.res(m):p.rej({code:m.code||'error'})}return}
   if(m.t==='doc'){const s=subs.get(m.sub);if(s)s.cb({exists:m.data!=null,data:()=>m.data});return}
   if(m.t==='col'){const s=subs.get(m.sub);if(s)s.cb({docChanges:()=>m.changes.map(c=>({type:c.type,doc:{id:c.id,data:()=>c.data}}))});return}
   if(m.t==='peers'){const st=rooms.get(m.room);if(st){st.peers=m.peers;st.cbs.forEach(f=>{try{f(m.peers)}catch(_){}})}}}}
 function raw(m){const s=JSON.stringify(m);open?ws.send(s):queue.push([m.id,s])}
 function req(m){return new Promise((res,rej)=>{const id=nid++;
  const t=setTimeout(()=>{if(!pending.delete(id))return;const i=queue.findIndex(q=>q[0]===id);if(i>=0)queue.splice(i,1);rej({code:'timeout'})},10000);  // no answer: settle and don't send it later
  pending.set(id,{res:v=>{clearTimeout(t);res(v)},rej:e=>{clearTimeout(t);rej(e)}});raw({...m,id})})}
 function sub(kind,path,cb){const id=nid++;subs.set(id,{kind,path,cb});raw({t:kind,id,path});return()=>{subs.delete(id);raw({t:'unsub',id:nid++,sub:id})}}
 const db={doc:path=>({set:data=>req({t:'set',path,data}).then(()=>{}),
   get:()=>req({t:'get',path}).then(m=>({exists:m.data!=null,data:()=>m.data})),
   onSnapshot:(cb,err)=>sub('sub',path,cb)}),
  collection:path=>({onSnapshot:(cb,err)=>sub('csub',path,cb)})};
 const room={join:async name=>{const st={peers:[],cbs:new Set(),presence:null};rooms.set(name,st);const m=await req({t:'join',room:name});st.peers=m.peers||[];
   return{presence:data=>{st.presence=data;return req({t:'pres',room:name,data}).then(()=>{})},
    onPeers:(cb)=>{st.cbs.add(cb);try{cb(st.peers)}catch(_){}return()=>st.cbs.delete(cb)},
    peers:()=>st.peers.slice(),
    roll:gs=>req({t:'roll',room:name,gs}).then(m=>({seq:m.seq,d:m.d})),      // server dice (VPS only): roll {seq,d} for game seq gs (same gs = same dice)
    rollAt:seq=>req({t:'dice',room:name,seq}).then(m=>({seq:m.seq,d:m.d})),  // look up a past roll by seq
    link:()=>open?gen:0,   // connection number (0 = offline): a change means updates may have been missed
    leave:()=>{rooms.delete(name);return req({t:'leave',room:name}).then(()=>{})}}}};
 connect();
 window.claude={use:async n=>n==='db'?db:n==='room'?room:null};
})();
