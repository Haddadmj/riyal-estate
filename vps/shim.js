// Client adapter: provides window.claude.use('db'|'room') backed by the self-hosted WebSocket server (/ws).
(function(){
 if(window.claude&&window.claude.use)return;
 const url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws';
 let ws=null,open=false,nid=1;const pending=new Map(),queue=[],subs=new Map(),rooms=new Map();
 function connect(){ws=new WebSocket(url);
  ws.onopen=()=>{open=true;for(const [id,s] of subs)raw({t:s.kind,id,path:s.path});for(const [r,st] of rooms){raw({t:'join',id:nid++,room:r});if(st.presence)raw({t:'pres',id:nid++,room:r,data:st.presence})}while(queue.length)ws.send(queue.shift())};
  ws.onclose=()=>{open=false;for(const [,p] of pending)p.rej({code:'unavailable'});pending.clear();setTimeout(connect,1500)};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.t==='ack'||m.t==='err'){const p=pending.get(m.id);if(p){pending.delete(m.id);m.t==='ack'?p.res(m):p.rej({code:m.code||'error'})}return}
   if(m.t==='doc'){const s=subs.get(m.sub);if(s)s.cb({exists:m.data!=null,data:()=>m.data});return}
   if(m.t==='col'){const s=subs.get(m.sub);if(s)s.cb({docChanges:()=>m.changes.map(c=>({type:c.type,doc:{id:c.id,data:()=>c.data}}))});return}
   if(m.t==='peers'){const st=rooms.get(m.room);if(st){st.peers=m.peers;st.cbs.forEach(f=>{try{f(m.peers)}catch(_){}})}}}}
 function raw(m){const s=JSON.stringify(m);open?ws.send(s):queue.push(s)}
 function req(m){return new Promise((res,rej)=>{const id=nid++;pending.set(id,{res,rej});raw({...m,id})})}
 function sub(kind,path,cb){const id=nid++;subs.set(id,{kind,path,cb});raw({t:kind,id,path});return()=>{subs.delete(id);raw({t:'unsub',id:nid++,sub:id})}}
 const db={doc:path=>({set:data=>req({t:'set',path,data}).then(()=>{}),
   get:()=>req({t:'get',path}).then(m=>({exists:m.data!=null,data:()=>m.data})),
   onSnapshot:(cb,err)=>sub('sub',path,cb)}),
  collection:path=>({onSnapshot:(cb,err)=>sub('csub',path,cb)})};
 const room={join:async name=>{const st={peers:[],cbs:new Set(),presence:null};rooms.set(name,st);const m=await req({t:'join',room:name});st.peers=m.peers||[];
   return{presence:data=>{st.presence=data;return req({t:'pres',room:name,data}).then(()=>{})},
    onPeers:(cb)=>{st.cbs.add(cb);try{cb(st.peers)}catch(_){}return()=>st.cbs.delete(cb)},
    peers:()=>st.peers.slice(),
    roll:()=>req({t:'roll',room:name}).then(m=>({seq:m.seq,d:m.d})),          // server dice (VPS only): new roll {seq,d}
    rollAt:seq=>req({t:'dice',room:name,seq}).then(m=>({seq:m.seq,d:m.d})),  // look up a past roll by seq
    leave:()=>{rooms.delete(name);return req({t:'leave',room:name}).then(()=>{})}}}};
 connect();
 window.claude={use:async n=>n==='db'?db:n==='room'?room:null};
})();
