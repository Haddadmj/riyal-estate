import os; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"  # repo root
# Rebuild public/index.html from the claude.ai build: inject shim + replace claude.ai-specific texts.
import re
s=open(R + 'game/index.html').read(); shim=open(R + 'vps/shim.js').read()
s=s.replace("Everyone needs access to this game page on claude.ai (Contributor or above).","Everyone opens this same website address.")
s=s.replace("يحتاج الجميع إلى صلاحية «مساهم» على الأقل لصفحة اللعبة في claude.ai.","يفتح الجميع عنوان الموقع نفسه.")
s=re.sub(r"Couldn\\'t claim the seat — you may only have view access\.","Couldn\\'t claim the seat — check the code and try again.",s)
s=re.sub(r"Open the game from its claude\.ai link while signed in, with at least Contributor access, to [^'`]*","Check that the game server is running and reachable, then reload.",s)
s=re.sub(r"افتح اللعبة من رابطها في claude\.ai وأنت مسجّل الدخول، بصلاحية «مساهم» على الأقل، لإنشاء غرفة أو الانضمام إليها\.[^'`]*","تأكد أن خادم اللعبة يعمل ثم أعد تحميل الصفحة.",s)
i=s.index('<script>\n{'); s=s[:i]+'<script>\n'+shim+'\n</script>\n'+s[i:]
# Installable app (VPS only; never on claude.ai): manifest, icons, service worker, install button + iOS hint.
def inject(s, anchor, html, after=True):
    assert s.count(anchor)==1, anchor
    return s.replace(anchor, anchor+html if after else html+anchor)
s=inject(s,'<meta name="viewport" content="width=device-width, initial-scale=1">','''
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#0d5a48">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Riyal Estate">''')
s=inject(s,'<span id="toolsEnd" hidden></span>','''<button class="tb2" id="instb" style="display:none"><span class="en">Install app</span><span class="ar">ثبّت التطبيق</span></button>
 <button class="tb2" id="ioshint" style="display:none;font-size:11px;min-height:30px;padding:2px 10px;white-space:nowrap" title="Tap to hide · اضغط للإخفاء"><span class="en">Share → Add to Home Screen</span><span class="ar">مشاركة ← إضافة إلى الشاشة الرئيسية</span></button>
''',after=False)
s=inject(s,'</body>','''<script>
(function(){
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
 const ib=document.getElementById('instb'),ih=document.getElementById('ioshint');let ev=null;
 const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;if(!installed())ib.style.display=''});
 addEventListener('appinstalled',()=>{ev=null;ib.style.display='none'});
 ib.onclick=()=>{if(!ev)return;ev.prompt();ev.userChoice.finally(()=>{ev=null;ib.style.display='none'})};
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const safari=/Safari/.test(navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);
 let hid=false;try{hid=localStorage.getItem('spg-ioshint')==='0'}catch(_){}
 if(ios&&safari&&!installed()&&!hid)ih.style.display='';
 ih.onclick=()=>{ih.style.display='none';try{localStorage.setItem('spg-ioshint','0')}catch(_){}}; // installed app has no browser reload: pull down from the top of the page to refresh (network-first worker serves the new version)
 if(installed()||location.hash==='#ptr'){
  const st=document.createElement('style');st.textContent='#ptr{position:fixed;top:calc(env(safe-area-inset-top) + 6px);left:50%;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:#fff;color:#0d5a48;display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.35);z-index:90;opacity:0;pointer-events:none;transform:translateY(-60px)}#ptr.go{background:#e0a526;color:#1b1404}#ptr.spin svg{animation:ptrs .8s linear infinite}@keyframes ptrs{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);
  const ind=document.createElement('div');ind.id='ptr';ind.setAttribute('aria-hidden','true');
  ind.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>';document.body.appendChild(ind);
  const FIRE=90;let y0=null,d=0;
  const ok=t=>!document.querySelector('.ov.show')&&scrollY<=0&&!(t.closest&&t.closest('main.table.zm .bzw,.mod,#score,.tools'));  // not while a dialog, the zoomed board or a sideways strip is being scrolled
  const reset=()=>{ind.style.transition='transform .2s,opacity .2s';ind.style.opacity=0;ind.style.transform='translateY(-60px)';ind.classList.remove('go')};
  addEventListener('touchstart',e=>{y0=e.touches.length===1&&ok(e.target)?e.touches[0].clientY:null;d=0;ind.style.transition='none'},{passive:true});
  addEventListener('touchmove',e=>{if(y0==null)return;if(scrollY>0){y0=null;return reset()}d=Math.max(0,e.touches[0].clientY-y0);
   const m=Math.min(d,130);ind.style.opacity=Math.min(1,d/50);ind.style.transform=`translateY(${m*.6-20}px) rotate(${d*2.5}deg)`;ind.classList.toggle('go',d>=FIRE)},{passive:true});
  addEventListener('touchend',()=>{if(y0!=null&&d>=FIRE){ind.classList.add('spin');ind.style.transform='translateY(40px)';setTimeout(()=>location.reload(),150)}else reset();y0=null;d=0});
  addEventListener('touchcancel',()=>{y0=null;d=0;reset()});
 }
})();
</script>
''',after=False)
open(R + 'vps/public/index.html','w').write(s)
# the same rules for the server
E=open(R + 'vps/engine.src.js').read(); G='\n'.join(open(R + 'game/src/' + f + '.js').read() for f in ('00_base','10_core','20_trade'))
open(R + 'vps/engine.js','w').write(E.replace('/*GAME*/', G.replace('/*DATA*/', open(R + 'game/data.json').read())))
print('claude.ai mentions left:', len(re.findall('claude\\.ai',s)))
