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
open(R + 'vps/public/index.html','w').write(s)
print('claude.ai mentions left:', len(re.findall('claude\\.ai',s)))
