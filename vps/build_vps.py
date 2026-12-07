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
s=inject(s,' <button class="tb" data-act="newgame">','''<button class="tb2" id="instb" style="display:none"><span class="en">Install app</span><span class="ar">ثبّت التطبيق</span></button>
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
 ih.onclick=()=>{ih.style.display='none';try{localStorage.setItem('spg-ioshint','0')}catch(_){}};
})();
</script>
''',after=False)
open(R + 'vps/public/index.html','w').write(s)
print('claude.ai mentions left:', len(re.findall('claude\\.ai',s)))
