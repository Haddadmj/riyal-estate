import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import sys, pathlib
sys.argv = ["kit.py", "both"]
exec(open(HERE + "kit.py").read())

# ---------- Chance / Community: 6.5 x 4 cm cards, 18 per A4 ----------
CCSS = '''
.cp{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}
.cp .cgrid{position:absolute;top:10mm;left:4.5mm;grid-template-columns:repeat(3,65mm);grid-auto-rows:40mm;gap:2.5mm}
.cp .card{width:65mm;height:40mm}
.cp .ct.sm{font-size:9pt;line-height:1.3}.cp .ct.ar.sm{font-size:10pt;line-height:1.45}
.cp .cbody{padding:1.5mm 2.5mm}
.cpl{position:absolute;bottom:7mm;left:10mm;right:10mm;text-align:center;font-size:8pt;color:#777}
'''
def cpage(cards, label, back=False):
    return f'<section class="cp"><div class="cgrid{" bk" if back else ""}">{"".join(cards)}</div><div class="cpl">{label}</div></section>'
pages = []
for d, en, ar in (("ch", "Chance", "الحظ"), ("cc", "Community Fund", "صندوق المجتمع")):
    fronts = [card_front(d, e, x) for e, x in DECK[d][4]]
    pages.append(cpage(fronts, f'✂ {en} — fronts (16) · <span class="ar">{ar} — الوجه</span> · print at 100% · each card 6.5 × 4 cm'))
    pages.append(cpage([card_back(d) for _ in range(16)], f'{en} — backs: print on the reverse of the previous page, flip on long edge · <span class="ar">الظهر: اطبعها على خلف الصفحة السابقة</span>', back=True))
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Riyal Estate - Chance and Community Cards</title><style>{css}{EXTRA}{CCSS}</style></head><body>{"".join(pages)}</body></html>'
pathlib.Path(HERE + "cards.html").write_text(html)

# ---------- Money pack ----------
SHEETS = [("A", [1]*6 + [5]*6, 5), ("B", [10]*6 + [20]*6, 5), ("C", [50]*6 + [100]*6, 5), ("D", [500]*12, 3)]
MCSS = '''
.mp .cut{font-size:8pt;color:#555;font-weight:700}
.cover{padding:16mm 18mm}
.cover h1{font:900 22pt/1.1 PF,serif;color:#00463c}.cover h1.ark{font:700 22pt/1.4 RK,Cairo}
.cover h2{font:900 12pt Cairo;color:#b35a14;margin:7mm 0 2mm}
.cover p{font-size:9.5pt;line-height:1.5}
.ct2{width:100%;border-collapse:collapse;font-size:9.5pt;margin-top:2mm}
.ct2 th{background:#00463c;color:#fff;padding:1.6mm 2mm;text-align:center}
.ct2 td{padding:1.4mm 2mm;border-bottom:.2mm solid #ddd;text-align:center}
.ct2 tr.tot td{font-weight:900;border-top:.5mm solid #00463c}
.sw{display:inline-block;width:4mm;height:4mm;border:.2mm solid #555;vertical-align:-.6mm;margin-inline-end:1.5mm}
'''
D = {d[0]: d for d in DENOMS}
def money_cover():
    full = {1:30,5:30,10:30,20:30,50:30,100:30,500:36}
    light = {1:12,5:12,10:18,20:18,50:18,100:18,500:24}
    start = {500:2,100:3,50:2,20:4,10:1,5:2,1:0}
    rows = ""
    for v, ar, paper, ink in DENOMS:
        sh = next(k for k, lst, _ in SHEETS if v in lst)
        rows += f'<tr><td><span class="sw" style="background:{paper}"></span><b>{v}</b> · <span class="ar">{ar}</span></td><td>{sh}</td><td>{start[v]}</td><td>{light[v]}</td><td>{full[v]}</td></tr>'
    tot = sum(v*full[v] for v in full)
    srows = "".join(f'<tr><td>Sheet {k} · <span class="ar">ورقة {k}</span></td><td>{", ".join(sorted({str(x) for x in lst}, key=int))}</td><td>×{2 if k=="A" else 3 if k in "BC" else 2}</td><td>×{n}</td></tr>' for k, lst, n in SHEETS)
    return f'''<section class="page cover"><h1>Play Money — Print Guide</h1><h1 class="ark">نقود اللعب — دليل الطباعة</h1>
      <h2>How many sheets to print · <span class="ar">كم ورقة تطبع</span></h2>
      <table class="ct2"><tr><th>Sheet · الورقة</th><th>Notes on it · الفئات</th><th>Light set (2–4 players)<br>مجموعة خفيفة</th><th>Full bank (2–6 players)<br>البنك الكامل</th></tr>{srows}
        <tr class="tot"><td>Total A4 sheets · <span class="ar">مجموع الأوراق</span></td><td></td><td>10</td><td>18</td></tr></table>
      <h2>What you get · <span class="ar">ما ستحصل عليه</span></h2>
      <table class="ct2"><tr><th>Note · الفئة</th><th>Sheet</th><th>Each player starts with<br>لكل لاعب في البداية</th><th>Light set<br>الخفيفة</th><th>Full bank<br>الكاملة</th></tr>{rows}
        <tr class="tot"><td>Total value · <span class="ar">القيمة الإجمالية</span></td><td></td><td>SR 1,500</td><td>SR {sum(v*light[v] for v in light):,}</td><td>SR {tot:,}</td></tr></table>
      <h2>Tips · <span class="ar">نصائح</span></h2>
      <p>• The <b>full bank</b> gives 30 of every note (36 × 500), the same quantity as the classic boxed game, so the bank never runs short.<br>
         • The <b>light set</b> is enough for a 2–4 player family game; if the bank runs low, write IOUs or reprint a sheet.<br>
         • Print at 100% on 100–120 gsm coloured-friendly paper so notes handle well; cut along the outer border.</p>
      <p class="ar" style="margin-top:2mm">• <b>البنك الكامل</b> يعطيك ٣٠ ورقة من كل فئة (٣٦ من فئة ٥٠٠) مثل اللعبة الأصلية.<br>• <b>المجموعة الخفيفة</b> تكفي للعب العائلي من ٢ إلى ٤ لاعبين.<br>• اطبع بحجم ١٠٠٪ على ورق ١٠٠–١٢٠ غرام وقصّ على الحدود الخارجية.</p></section>'''
mpages = [money_cover()]
for k, lst, n in SHEETS:
    lab = f'Sheet {k} · <span class="ar">ورقة {k}</span> — print ×{n} for full bank · <span class="ar">اطبع {a(n)} نسخ للبنك الكامل</span> · ✂ cut on the outer border'
    mpages.append(f'<section class="page money mp"><div class="grid">{"".join(note(*D[v]) for v in lst)}</div><div class="cut">{lab}</div></section>')
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Riyal Estate - Play Money Pack</title><style>{css}{EXTRA}{MCSS}</style></head><body>{"".join(mpages)}</body></html>'
pathlib.Path(HERE + "money.html").write_text(html)
print("ok")
