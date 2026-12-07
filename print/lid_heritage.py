import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
# Vintage (1950s-style) lid label for the wooden "heritage" box. Output: lid_heritage.html, then
# render to PNG: .venv/bin/python lid_heritage.py && (screenshot #lid with Playwright; see blender/README in chat)
import pathlib
exec(open(HERE + "build.py").read())  # F, P fonts, VIG vignettes, palm(), guilloche()
RK = HERE + "node_modules/@fontsource/reem-kufi/files/"
RED, INK, CREAM, GOLD = "#a3201c", "#1d1a16", "#efe2c2", "#b8862b"
sky = VIG[100](RED)
html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Cairo;src:url({F}cairo-arabic-700-normal.woff2);font-weight:700;unicode-range:U+0600-06FF,U+FE70-FEFF}}
@font-face{{font-family:Cairo;src:url({F}cairo-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:PF;src:url({P}playfair-display-latin-900-normal.woff2);font-weight:900}}
@font-face{{font-family:RK;src:url({RK}reem-kufi-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0;background:#000}}
#lid{{width:1000px;height:1000px;position:relative;overflow:hidden;
  background:radial-gradient(ellipse at 50% 45%,{CREAM} 0 55%,#e2cfa4 85%,#cdb383 100%);font-family:Cairo;color:{INK}}}
#lid:after{{content:"";position:absolute;inset:0;pointer-events:none;opacity:.18;mix-blend-mode:multiply;
  background:repeating-linear-gradient(17deg,#8a6a3a 0 1px,transparent 1px 7px),repeating-linear-gradient(-23deg,#8a6a3a 0 1px,transparent 1px 11px)}}
.f1{{position:absolute;inset:28px;border:10px solid {RED}}}
.f2{{position:absolute;inset:48px;border:3px solid {INK}}}
.f3{{position:absolute;inset:56px;border:1px solid {INK}}}
.c{{position:absolute;width:64px;height:64px;background:{RED};transform:rotate(45deg)}}
.top{{position:absolute;top:100px;left:0;right:0;text-align:center;font:700 26px Cairo;letter-spacing:12px}}
.band{{position:absolute;left:90px;right:90px;top:160px;height:250px;background:{RED};color:{CREAM};text-align:center;
  box-shadow:inset 0 0 0 6px {RED},inset 0 0 0 9px {CREAM}}}
.band .en{{font:900 80px/1 PF,serif;letter-spacing:3px;margin-top:36px;white-space:nowrap}}
.band .ar{{font:700 84px/1.25 RK,Cairo;margin-top:6px}}
.sky{{position:absolute;left:250px;top:420px;width:500px;height:330px}}
.tag{{position:absolute;top:755px;left:0;right:0;text-align:center;font:700 30px Cairo;letter-spacing:3px}}
.tag .ar{{font-size:32px;letter-spacing:0;margin-top:4px}}
.ed{{position:absolute;bottom:74px;left:0;right:0;text-align:center;font:900 22px PF,serif;letter-spacing:6px;color:{RED}}}
</style></head><body><div id="lid">
<div class="f1"></div><div class="f2"></div><div class="f3"></div>
{"".join(f'<div class="c" style="{p}"></div>' for p in ("left:-4px;top:-4px","right:-4px;top:-4px","left:-4px;bottom:-4px","right:-4px;bottom:-4px"))}
<div class="top">★ A PROPERTY TRADING GAME ★</div>
<div class="band"><div class="en">RIYAL ESTATE</div><div class="ar">عقارات</div></div>
<svg class="sky" viewBox="0 0 100 70">{sky}</svg>
<div class="tag">BUY · BUILD · TRADE<div class="ar">اشترِ · ابنِ · تاجر</div></div>
<div class="ed">HERITAGE EDITION · 2–6 PLAYERS</div>
</div></body></html>'''
pathlib.Path(HERE + "lid_heritage.html").write_text(html)
print("lid_heritage.html")
