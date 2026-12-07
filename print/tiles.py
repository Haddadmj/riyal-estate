import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import sys, pathlib
sys.argv = ["kit.py", "both"]
exec(open(HERE + "kit.py").read())
Z = 40 / 29.23  # side tile = 4 cm wide
ZC = 60 / 58.46  # corner = 6 cm
H = 60 / Z  # 6 cm tall in base units
TCSS = f'''
.tp{{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}}
.tlab{{position:absolute;top:7mm;left:8mm;right:8mm;font:900 9pt Cairo;color:#00463c}}
.tw{{position:absolute;top:16mm}}.tw.s{{left:17.5mm}}.tw.c{{left:42.5mm}}
.tg{{display:grid}}.tg.s{{transform:scale({Z:.5f});transform-origin:0 0;gap:{5/Z:.3f}mm}}.tg.c{{transform:scale({ZC:.5f});transform-origin:0 0;gap:{5/ZC:.3f}mm}}
.tg.c .tile{{outline-offset:{2.5/ZC:.3f}mm!important}}
.tg.s{{grid-template-columns:repeat(4,29.23mm);grid-auto-rows:{H:.3f}mm}}
.tg.c{{grid-template-columns:repeat(2,58.46mm);grid-auto-rows:58.46mm}}
.tg.c .tile{{width:58.46mm;height:58.46mm}}.tg.s .tile{{width:29.23mm;height:{H:.3f}mm}}
.tg.s .si{{height:{H:.3f}mm;padding-bottom:1.3mm}}.tg.s .band{{height:8.5mm}}.tg.s .bn{{margin-top:1.4mm}}
.tg.s .lic{{width:20mm;height:13mm}}.tg.s .bi{{width:10mm;height:10mm;margin-top:1.5mm}}.tg.s .bi.big{{width:14mm;height:14mm}}.tg.s .bdia{{font-size:14pt}}
.tile,.tile *{{break-inside:avoid}}
.tp{{contain:paint}}
.tile{{position:relative;border:.3mm solid #111;outline:.25mm dashed #777;outline-offset:{2.5/Z:.3f}mm;background:#fffdf8;overflow:hidden}}
.tile .si,.tile .ci{{position:absolute;left:50%;top:50%}}
.tnote{{position:absolute;bottom:6mm;left:8mm;right:8mm;font-size:7.5pt;color:#777;text-align:center}}
'''
side, corners = [], []
for i in range(40):
    kind, data = LAYOUT[i]
    if i % 10 == 0:
        corners.append(f'<div class="tile"><div class="ci" style="transform:translate(-50%,-50%) rotate(-45deg)">{corner_inner(kind)}</div></div>')
    else:
        side.append(f'<div class="tile"><div class="si" style="transform:translate(-50%,-50%)">{cell_inner(kind, data)}</div></div>')
lab = lambda t: f'<div class="tlab">{t}</div>'
note = '<div class="tnote">✂ Cut along the dashed lines between tiles (solid line = tile edge) · print at 100% · tiles 4 × 6 cm; corners 6 × 6 cm · <span class="ar">قصّ على الخطوط المتقطعة · اطبع بالحجم الفعلي</span></div>'
pages = []
chunks = [side[i:i+16] for i in range(0, len(side), 16)]
N = len(chunks)
for n, ch in enumerate(chunks):
    extra = ""
    if n == N - 1:
        rows = (len(ch) + 3) // 4
        top = 16 + rows * 60 + (rows - 1) * 5 + 8
        extra = f'<div class="tw c" style="top:{top:.1f}mm"><div class="tg c">{"".join(corners)}</div></div>'
    pages.append(f'<section class="tp">{lab(f"Board spaces — sheet {n+1} of {N} (in board order from GO) · <span class=ar>مربعات اللوحة — الورقة {a(n+1)} من {a(N)}</span>")}<div class="tw s"><div class="tg s">{"".join(ch)}</div></div>{extra}{note}</section>')
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Riyal Estate - Board Space Cutouts</title><style>{css}{EXTRA}{TCSS}</style></head><body>{"".join(pages)}</body></html>'
pathlib.Path(HERE + "tiles.html").write_text(html)
print(len(side), "side tiles,", len(pages), "pages")
