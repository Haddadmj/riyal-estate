drawBoard();
function loadSaved(){S=null;try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&s.pl&&!s.over){S=s;S.decl=S.decl||{};S.round=S.round||1;S.limit=S.limit||0;S.trade=null;S.seq=S.seq||0;S.stat=S.stat||S.pl.map(()=>({}));S.hist=S.hist||[S.pl.map(q=>q.cash)];S.pl.forEach(q=>{q.lvl=q.lvl||'normal'})}}catch(e){}}
loadSaved();
syncVis();
if(S){if(S.ph==='card'&&!P().cpu)$('ov').dataset.k='';go()}else{render();showHome()}