import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import sys, pathlib
SHIFT = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0
sys.argv = ["kit.py", "both"]
exec(open(HERE + "kit.py").read())

def sar_ar(n): return f'{a(n)}'
def row(en, ar, v): return f'<tr><td class="e">{en}</td><td class="v">{v}</td><td class="r ar">{ar}</td></tr>'
LBL = [("Rent","الإيجار"),("Colour set","المجموعة"),("1 house","منزل"),("2 houses","منزلان"),("3 houses","٣ منازل"),("4 houses","٤ منازل"),("Hotel","فندق")]

def foot(price, house=None):
    h = f'<div>Houses SR {house} each · <span class="ar">المنزل {a(house)} ريال</span></div><div>Hotel: SR {house} + 4 houses · <span class="ar">الفندق + ٤ منازل</span></div>' if house else ""
    return f'''<div class="lf">{h}<div>Mortgage SR {price//2} · <span class="ar">الرهن {a(price//2)} ريال</span></div>
      <div class="lp">PRICE SR {price} · <span class="ar">السعر {a(price)} ريال</span></div></div>'''

def land(color, en, ar, price, rents, house, light):
    vals = [rents[0], rents[0]*2] + rents[1:]
    body = "".join(row(e, x, f"SR {v}") for (e, x), v in zip(LBL, vals))
    return f'''<div class="land"><div class="lh" style="background:{color};color:{'#222' if light else '#fff'}">
      <div class="lt">TITLE DEED · <span class="ar">صك ملكية</span></div><div class="ln">{en}</div><div class="la ar">{ar}</div></div>
      <table>{body}</table>{foot(price, house)}</div>'''

def sp_land(kind, en, ar, icon):
    if kind == "st":
        body = "".join(row(e, x, f"SR {v}") for e, x, v in [("Rent","الإيجار",25),("2 owned","امتلاك ٢",50),("3 owned","امتلاك ٣",100),("4 owned","امتلاك ٤",200)])
        body = f"<table>{body}</table>"; price = 200
    else:
        body = '''<div class="ut">1 owned: rent = <b>4×</b> dice<br>Both owned: rent = <b>10×</b> dice
          <div class="ar">مرفق واحد: الإيجار <b>٤ أضعاف</b> النرد<br>المرفقان: الإيجار <b>١٠ أضعاف</b> النرد</div></div>'''; price = 150
    return f'''<div class="land sp"><svg class="li" viewBox="0 0 24 24">{ICON[icon]}</svg>
      <div class="ln dk">{en}</div><div class="la ar dk">{ar}</div>{body}{foot(price)}</div>'''

lands = []
for color, _, house, props in G:
    for en, ar, price, rents in props:
        lands.append(land(color, en, ar, price, rents, house, color in ("#7fc6e8", "#f3d21c")))
lands += [sp_land("st", e, x, "train") for e, x in STATIONS]
lands += [sp_land("ut", e, x, i) for e, x, i in UTILS]
META = [(c, en, ar, pr, c in ("#7fc6e8", "#f3d21c")) for c, _, h, props in G for en, ar, pr, r in props]
META += [("#2b2b2b", e, x, 200, False) for e, x in STATIONS] + [("#2b2b2b", e, x, 150, False) for e, x, _ in UTILS]
def back(color, en, ar, price, light):
    m = price // 2
    return f'''<div class="land bk"><div class="bkband" style="background:{color}"></div>
      <div class="bkn">{en}</div><div class="bka ar">{ar}</div>
      <div class="stamp"><div class="se">MORTGAGED</div><div class="sa ar">مرهون</div></div>
      <div class="bkv">Mortgaged for <b>SR {m}</b><br><span class="ar">مرهون بمبلغ <b>{a(m)} ريال</b></span></div>
      <div class="bkr">To lift the mortgage pay <b>SR {m + -(-m//10)}</b> (+10%)<br><span class="ar">لفكّ الرهن ادفع <b>{a(m + -(-m//10))} ريال</b></span></div>
      <div class="bkf">Keep this side up while mortgaged · <span class="ar">اقلب البطاقة على هذا الوجه أثناء الرهن</span></div></div>'''
backs = [back(*m) for m in META]

LCSS = '''
.lpage{width:210mm;height:297mm;padding:0;position:relative;page-break-after:always;overflow:hidden}
.lgrid{position:absolute;top:6.5mm;left:14.5mm;display:grid;grid-template-columns:repeat(3,57mm);grid-auto-rows:89mm;gap:5mm}
.land{width:57mm;height:89mm;border:.35mm solid #111;border-radius:1.5mm;outline:.3mm dashed #777;outline-offset:2.5mm;padding:2.2mm;display:flex;flex-direction:column;background:#fffdf8;overflow:hidden;font-family:Cairo}
.lh{border:.3mm solid #222;text-align:center;padding:1.2mm 1mm 1.5mm;flex-shrink:0}
.lt{font-size:6.2pt;font-weight:700;letter-spacing:.3mm}
.ln{font:900 13pt/1.05 PF,serif;text-transform:uppercase;margin-top:.6mm}
.la{font-size:11pt;font-weight:700;line-height:1.25}
.land table{width:100%;border-collapse:collapse;margin-top:1.8mm}
.land td{font-size:9pt;padding:.95mm 0;border-bottom:.15mm dotted #aaa;line-height:1.25;white-space:nowrap}
.land td.v{text-align:center;font-weight:900;font-size:9.6pt}
.land td.r{text-align:right;font-size:9.6pt}
.lf{margin-top:auto;border-top:.3mm solid #222;padding-top:1mm;text-align:center;font-size:7pt;line-height:1.45}
.lf .ar{font-size:7.5pt}
.lp{font-weight:900;font-size:9pt;margin-top:.6mm;letter-spacing:.1mm}
.lp .ar{font-size:9.4pt}
.sp{text-align:center}
.li{width:15mm;height:15mm;margin:3mm auto 1mm;fill:#222;flex-shrink:0}
.dk{color:#222}.sp .ln{font-size:12pt}
.ut{font-size:9pt;line-height:1.6;margin-top:5mm}.ut .ar{font-size:9.6pt;margin-top:4mm;line-height:1.8}
.lnote{position:absolute;bottom:2.5mm;white-space:nowrap;left:14.5mm;right:14.5mm;display:flex;justify-content:space-between;align-items:center;font-size:7.5pt;color:#777}
.qref{position:absolute;top:6.5mm;left:81.5mm;right:14.5mm;height:89mm;border:.35mm solid #111;border-radius:1.5mm;padding:3mm 4mm;background:#fffdf8;font-family:Cairo}
.qref h4{font:900 11pt Cairo;color:#00463c;margin-bottom:1.5mm}
.qref table{width:100%;border-collapse:collapse;font-size:9pt}
.qref th{background:#00463c;color:#fff;padding:1mm 1.5mm;text-align:start;font-size:8.5pt}
.qref td{padding:.9mm 1.5mm;border-bottom:.15mm dotted #aaa}
.qref td:nth-child(n+2),.qref th:nth-child(n+2){text-align:center;font-weight:900}
.qref p{font-size:7.6pt;margin-top:1.5mm;line-height:1.4;color:#333}
.sw2{display:inline-block;width:3.5mm;height:3.5mm;border:.2mm solid #333;vertical-align:-.5mm;margin-inline-end:1.5mm}
.xtra{position:absolute;top:101mm;left:14.5mm;right:14.5mm}
.xtra .toks{gap:3mm;flex-wrap:nowrap}.xtra .tok{width:25mm}.xtra .th svg{width:23mm}
.xtra h3{font-size:8.5pt;margin:3mm 0 2mm;white-space:nowrap;overflow:hidden}
.land.bk{text-align:center;padding:0;align-items:center;position:relative}
.bkband{width:100%;height:7mm;flex-shrink:0;border-bottom:.3mm solid #111}
.bkn{font:900 12pt/1.1 PF,serif;text-transform:uppercase;margin-top:4mm;padding:0 2mm}
.bka{font-size:11pt;font-weight:700;line-height:1.3}
.stamp{margin:5mm auto 4mm;border:.8mm solid #c62828;color:#c62828;border-radius:2mm;padding:1.5mm 4mm 2mm;transform:rotate(-8deg)}
.stamp .se{font:900 15pt/1 Cairo;letter-spacing:.8mm}.stamp .sa{font:700 20pt/1.2 RK,Cairo}
.bkv{font-size:9pt;line-height:1.5}.bkv .ar{font-size:9.5pt}
.bkr{font-size:7.6pt;line-height:1.45;margin-top:2.5mm;color:#333;padding:0 2mm}
.bkf{margin-top:auto;margin-bottom:2.5mm;font-size:6.6pt;color:#666;padding:0 2.5mm;line-height:1.4}
.ruler{display:flex;align-items:center;gap:2mm}.ruler i{display:block;width:50mm;height:2mm;border:.25mm solid #777;border-top:0}
'''
note = '<div class="lnote"><span>✂ Print at 100% · cut on dashed lines · 5.7 × 8.9 cm · <span class="ar">قصّ على الخطوط المتقطعة</span></span><span class="ruler"><i></i>5 cm</span></div>'
tp = tokens_page()
tp_inner = tp[tp.index(">")+1:tp.rindex("</section>")].replace("Player tokens — cut out, fold along the middle, stand on the coloured base","Player tokens — cut, fold in half, stand up").replace("قطع اللاعبين — قصّ واطوِ من المنتصف وثبّتها على القاعدة الملوّنة","قطع اللاعبين — قصّ واطوِ من المنتصف")
GROUPS = [("#8b5a3c","Brown","بني",50),("#7fc6e8","Light blue","أزرق فاتح",50),("#d9418c","Pink","وردي",100),("#f08a24","Orange","برتقالي",100),
          ("#d7262e","Red","أحمر",150),("#f3d21c","Yellow","أصفر",150),("#1f9d55","Green","أخضر",200),("#1d3f9a","Dark blue","أزرق داكن",200)]
qref = "".join(f'<tr><td><span class="sw2" style="background:{c}"></span>{en} · <span class="ar">{ar}</span></td><td>SR {h}</td><td>SR {h}</td></tr>' for c,en,ar,h in GROUPS)
qbox = f'''<div class="qref"><h4>Building costs · <span class="ar">تكلفة البناء</span></h4>
  <table><tr><th>Colour group</th><th>House</th><th>Hotel*</th></tr>{qref}</table>
  <p>*Hotel = price shown + return 4 houses · <span class="ar">الفندق = السعر + ٤ منازل</span></p>
  <p>Mortgage = half the price · repay + 10% · <span class="ar">الرهن = نصف السعر، والفكّ بزيادة ١٠٪</span></p></div>'''
pages = []
for i in range(0, len(lands), 9):
    chunk = lands[i:i+9]; bchunk = backs[i:i+9]
    extra = ""
    if len(chunk) < 3:
        extra = qbox + f'<div class="tokp xtra">{tp_inner}</div>'
    pages.append(f'<section class="lpage"><div class="lgrid">{"".join(chunk)}</div>{extra}{note}</section>')
    cells = []
    for r in range(0, 9, 3):  # mirror each row for long-edge duplex
        row = bchunk[r:r+3]
        if not row: break
        row = row + ['<div></div>'] * (3 - len(row))
        cells += row[::-1]
    bnote = '<div class="lnote"><span>Backs (mortgaged side) — print on the reverse of the previous page, flip on long edge · <span class="ar">ظهر الصكوك — اطبعها خلف الصفحة السابقة</span></span></div>'
    pages.append(f'<section class="lpage"><div class="lgrid" style="left:{14.5-SHIFT}mm">{"".join(cells)}</div>{bnote}</section>')
html = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Riyal Estate - Title Deeds 5.7x8.9cm Bilingual</title><style>{css}{EXTRA}{LCSS}</style></head><body>{"".join(pages)}</body></html>'
pathlib.Path(f"{HERE}lands_exact_{SHIFT:g}.html").write_text(html)
print(len(lands), "lands,", len(pages), "pages")
