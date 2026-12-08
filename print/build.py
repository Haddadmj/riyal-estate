import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import pathlib, math
F = HERE + "node_modules/@fontsource/cairo/files/"
P = HERE + "node_modules/@fontsource/playfair-display/files/"

def guilloche(color, n=36, rx=46, ry=14, op=0.18):
    s = "".join(f'<ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" transform="rotate({i*180/n})"/>' for i in range(n))
    s2 = "".join(f'<ellipse cx="0" cy="0" rx="{rx*0.55}" ry="{ry*1.6}" transform="rotate({i*180/n+5})"/>' for i in range(n))
    return f'<g fill="none" stroke="{color}" stroke-width=".35" opacity="{op}">{s}{s2}</g>'

def waves(color):
    out = []
    for k in range(9):
        pts = " ".join(f"{x},{12+k*3.2+math.sin(x/6+k)*1.6:.2f}" for x in range(0, 101, 2))
        out.append(f'<polyline points="{pts}"/>')
    return f'<g fill="none" stroke="{color}" stroke-width=".25" opacity=".22">{"".join(out)}</g>'

# ---------- vignettes (all original, generic Saudi motifs) ----------
def palm(x, y, s, c):
    fr = "".join(f'<path d="M0 0 Q {14*math.cos(math.radians(a))} {14*math.sin(math.radians(a))-6} {26*math.cos(math.radians(a))} {26*math.sin(math.radians(a))+4}" stroke="{c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>' for a in (-170,-140,-110,-70,-40,-10,200,160))
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M-2 0 Q -6 30 -4 60 L 4 60 Q 1 30 2 0Z" fill="{c}"/>{"".join(f"<path d=\'M-4 {6+i*7} L 3 {9+i*7}\' stroke=\'#fff\' stroke-opacity=\'.5\' stroke-width=\'1\'/>" for i in range(8))}{fr}<circle cx="-3" cy="3" r="2.4" fill="{c}"/><circle cx="3" cy="4" r="2.4" fill="{c}"/></g>'

VIG = {}
VIG[1] = lambda c: f'<circle cx="50" cy="38" r="22" fill="{c}" opacity=".12"/>{palm(50,14,0.62,c)}<path d="M18 56 Q50 46 82 56Z" fill="{c}" opacity=".35"/>'
VIG[5] = lambda c: f'''<g transform="translate(50 36)" fill="{c}">
 <path d="M-12 18 L12 18 L9 6 Q 14 -4 6 -8 L-6 -8 Q-14 -4 -9 6Z"/>
 <path d="M-6 -8 L-4 -16 L4 -16 L6 -8Z"/><path d="M-4 -16 Q0 -26 4 -16Z"/><circle cx="0" cy="-24" r="2.2"/>
 <path d="M-10 0 Q-24 -2 -30 -14 L-27 -15 Q-21 -6 -9 -5Z"/>
 <path d="M11 -2 Q22 0 18 12 Q16 6 10 6Z" fill="none" stroke="{c}" stroke-width="2.4"/>
 <path d="M-9 6 L9 6" stroke="#fff" stroke-opacity=".6" stroke-width="1"/><path d="M-10 12 L10 12" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>
 <g transform="translate(26 12)"><path d="M-5 -6 L5 -6 L3 6 L-3 6Z"/></g></g>'''
VIG[10] = lambda c: f'''<g fill="{c}"><path d="M22 50 Q50 58 80 50 L74 58 L28 58Z"/>
 <path d="M50 14 L50 50" stroke="{c}" stroke-width="1.6"/><path d="M51 16 Q72 30 76 48 L51 48Z" opacity=".85"/><path d="M49 22 Q36 34 32 48 L49 48Z" opacity=".6"/>
 <path d="M14 62 Q24 58 34 62 T54 62 T74 62 T94 62" fill="none" stroke="{c}" stroke-width="1.4" opacity=".6"/></g>'''
VIG[20] = lambda c: f'''<circle cx="64" cy="26" r="11" fill="{c}" opacity=".35"/><circle cx="64" cy="26" r="7" fill="{c}" opacity=".55"/>
 <path d="M8 56 Q30 34 54 50 Q70 40 92 54 L92 64 L8 64Z" fill="{c}" opacity=".45"/><path d="M8 62 Q36 44 60 58 Q76 52 92 60 L92 66 L8 66Z" fill="{c}"/>
 <g fill="{c}" transform="translate(26 40) scale(.55)"><path d="M0 10 Q4 -2 10 4 Q14 -6 20 2 L26 0 L28 4 L22 8 L22 22 L19 22 L19 12 L6 12 L6 22 L3 22 L3 12Z"/></g>'''
VIG[50] = lambda c: f'''<g fill="{c}"><path d="M26 58 L26 30 L30 24 L34 30 L34 58Z"/><path d="M66 58 L66 30 L70 24 L74 30 L74 58Z"/>
 <path d="M34 58 L34 36 L66 36 L66 58Z" opacity=".8"/>
 {"".join(f'<path d="M{36+i*6} 36 l3 -5 l3 5Z"/>' for i in range(5))}
 <path d="M45 58 L45 46 Q50 40 55 46 L55 58Z" fill="#fff" opacity=".7"/>
 {"".join(f'<rect x="{x}" y="{y}" width="2" height="3" fill="#fff" opacity=".7"/>' for x in (29,69) for y in (34,42))}
 <path d="M10 60 L90 60" stroke="{c}" stroke-width="1.5"/></g>'''
VIG[100] = lambda c: f'''<g fill="{c}"><path d="M44 60 L46 14 Q50 8 54 14 L56 60Z"/><path d="M47 18 Q50 26 53 18Z" fill="#fff" opacity=".8"/>
 <path d="M30 60 L30 28 L36 22 L36 60Z" opacity=".75"/><path d="M62 60 L62 24 Q66 16 70 24 L70 60Z" opacity=".75"/>
 <rect x="18" y="38" width="9" height="22" opacity=".5"/><rect x="73" y="34" width="9" height="26" opacity=".5"/><rect x="84" y="44" width="6" height="16" opacity=".4"/><rect x="11" y="46" width="6" height="14" opacity=".4"/>
 <path d="M6 60 L94 60" stroke="{c}" stroke-width="1.5"/></g>'''
VIG[500] = lambda c: f'''<path d="M66 16 a9 9 0 1 0 6 15 a7 7 0 1 1 -6 -15Z" fill="{c}"/>
 {"".join(f'<circle cx="{x}" cy="{y}" r=".9" fill="{c}"/>' for x,y in ((20,16),(30,24),(84,14),(40,12),(88,30)))}
 {palm(26,30,0.42,c)}{palm(78,32,0.36,c)}
 <g fill="{c}"><path d="M47 60 L48 24 Q52 18 56 24 L57 60Z"/></g>
 <path d="M8 60 Q50 52 92 60 L92 64 L8 64Z" fill="{c}"/>'''

DENOMS = [  # value, arabic, paper, ink
 (1,  "١",  "#fbfaf4", "#6b6b6b"),
 (5,  "٥",  "#f9d5dc", "#b2405a"),
 (10, "١٠", "#fbefb0", "#a8830d"),
 (20, "٢٠", "#cfe8c4", "#2f7a3c"),
 (50, "٥٠", "#c4dcf2", "#22609e"),
 (100,"١٠٠","#efe2c6", "#8a6326"),
 (500,"٥٠٠","#f8c99a", "#b35a14"),
]
NAMES = {1:"Palm Grove",5:"Arabic Coffee",10:"Gulf Dhow",20:"Desert Dunes",50:"Mud-brick Fort",100:"City Skyline",500:"Night Oasis"}

def note(v, ar, paper, ink):
    tri = f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='6'%3E%3Cpath d='M0 6 L4 0 L8 6Z' fill='{ink.replace('#','%23')}'/%3E%3C/svg%3E\")"
    return f'''<div class="note" style="--p:{paper};--i:{ink};--tri:{tri}">
 <svg class="bg" viewBox="0 0 100 46" preserveAspectRatio="none">{waves(ink)}</svg>
 <svg class="ros l" viewBox="-50 -50 100 100">{guilloche(ink)}</svg>
 <svg class="ros r" viewBox="-50 -50 100 100">{guilloche(ink, 28, 40, 18)}</svg>
 <div class="wm ar">{ar}</div><div class="frame"></div>
 <div class="c tl">{v}</div><div class="c tr ar">{ar}</div><div class="c bl ar">{ar}</div><div class="c br">{v}</div>
 <div class="top"><span>PLAY RIYALS</span><span class="ar">ريالات لعب</span></div>
 <div class="mid">
  <div class="vig"><svg viewBox="0 0 100 70">{VIG[v](ink)}</svg></div>
  <div class="big"><div class="n">{v}</div><div class="w">{NAMES[v]}</div></div>
 </div>
 <div class="bot">PLAY MONEY · NOT LEGAL TENDER · <span class="ar">للعب فقط</span></div>
</div>'''

# ---------- deeds ----------
G = [  # color, name, house cost, [(en, ar, price, rents)]
 ("#8b5a3c","Brown",50,[("Al-Ahsa","الأحساء",60,[2,10,30,90,160,250]),("Qatif","القطيف",60,[4,20,60,180,320,450])]),
 ("#7fc6e8","Light Blue",50,[("Abha","أبها",100,[6,30,90,270,400,550]),("Al-Baha","الباحة",100,[6,30,90,270,400,550]),("Taif","الطائف",120,[8,40,100,300,450,600])]),
 ("#d9418c","Pink",100,[("Hail","حائل",140,[10,50,150,450,625,750]),("Tabuk","تبوك",140,[10,50,150,450,625,750]),("Jazan","جازان",160,[12,60,180,500,700,900])]),
 ("#f08a24","Orange",100,[("Khobar","الخبر",180,[14,70,200,550,750,950]),("Dhahran","الظهران",180,[14,70,200,550,750,950]),("Dammam","الدمام",200,[16,80,220,600,800,1000])]),
 ("#d7262e","Red",150,[("Yanbu","ينبع",220,[18,90,250,700,875,1050]),("AlUla","العُلا",220,[18,90,250,700,875,1050]),("NEOM","نيوم",240,[20,100,300,750,925,1100])]),
 ("#f3d21c","Yellow",150,[("Obhur","أبحر",260,[22,110,330,800,975,1150]),("Al-Balad","البلد",260,[22,110,330,800,975,1150]),("Jeddah Corniche","كورنيش جدة",280,[24,120,360,850,1025,1200])]),
 ("#1f9d55","Green",200,[("Olaya","العليا",300,[26,130,390,900,1100,1275]),("Diriyah","الدرعية",300,[26,130,390,900,1100,1275]),("KAFD","المركز المالي",320,[28,150,450,1000,1200,1400])]),
 ("#1d3f9a","Dark Blue",200,[("Al Faisaliah Tower","برج الفيصلية",350,[35,175,500,1100,1300,1500]),("Kingdom Tower","برج المملكة",400,[50,200,600,1400,1700,2000])]),
]
STATIONS = [("Riyadh Metro","مترو الرياض"),("Haramain Railway","قطار الحرمين"),("King Fahd Causeway","جسر الملك فهد"),("King Khalid Airport","مطار الملك خالد")]
UTILS = [("Electricity Co.","شركة الكهرباء","bolt"),("Water Co.","شركة المياه","drop")]

ICON = {
 "train": '<path d="M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-1 4v4h12V7Zm2 8a1.3 1.3 0 1 0 0 .1Zm8 0a1.3 1.3 0 1 0 0 .1ZM7 18l-2 4h2l2-4Zm8 0 2 4h2l-2-4Z"/>',
 "bolt": '<path d="M13 2 4 14h7l-2 8 9-12h-7Z"/>',
 "drop": '<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13Z"/>',
}

def rows(pairs):
    return "".join(f'<tr><td>{a}</td><td class="v">{b}</td></tr>' for a,b in pairs)

def deed(color, en, ar, price, rents, house, light=False):
    fg = "#222" if light else "#fff"
    r = rents
    body = rows([("Rent",f"SR {r[0]}"),("Rent with full colour set",f"SR {r[0]*2}"),("With 1 house",f"SR {r[1]}"),("With 2 houses",f"SR {r[2]}"),("With 3 houses",f"SR {r[3]}"),("With 4 houses",f"SR {r[4]}"),("With hotel",f"SR {r[5]}")])
    return f'''<div class="deed"><div class="hd" style="background:{color};color:{fg}">
 <svg class="hdp" viewBox="0 0 60 10" preserveAspectRatio="none">{"".join(f'<path d="M{i*5} 10 L{i*5+2.5} 5 L{i*5+5} 10Z"/>' for i in range(12))}</svg>
 <div class="tt">TITLE DEED · <span class="ar">صك ملكية</span></div><div class="nm">{en}</div><div class="nma ar">{ar}</div></div>
 <table>{body}</table>
 <div class="ft"><div>Houses <b>SR {house}</b> each · Hotel <b>SR {house}</b> + 4 houses</div><div class="price">PRICE SR {price} <span>· Mortgage SR {price//2}</span></div></div>
 <div class="pr">Price SR {price}</div></div>'''

def special(kind, en, ar, icon):
    if kind=="st":
        body = rows([("Rent","SR 25"),("If 2 are owned","SR 50"),("If 3 are owned","SR 100"),("If 4 are owned","SR 200")])
        ft = '<div class="price">PRICE SR 200 <span>· Mortgage SR 100</span></div>'; price=200
    else:
        body = '<tr><td colspan="2" class="txt">If one utility is owned, rent is <b>4×</b> the amount shown on the dice.<br><br>If both utilities are owned, rent is <b>10×</b> the amount shown on the dice.</td></tr>'
        ft = '<div class="price">PRICE SR 150 <span>· Mortgage SR 75</span></div>'; price=150
    return f'''<div class="deed sp"><div class="ico"><svg viewBox="0 0 24 24">{ICON[icon]}</svg></div>
 <div class="nm2">{en}</div><div class="nma ar">{ar}</div><table>{body}</table><div class="ft">{ft}</div><div class="pr">Price SR {price}</div></div>'''

deeds = []
for color, _, house, props in G:
    for en, ar, price, rents in props:
        deeds.append(deed(color, en, ar, price, rents, house, light=color in ("#7fc6e8","#f3d21c")))
deeds += [special("st", e, a, "train") for e, a in STATIONS]
deeds += [special("ut", e, a, i) for e, a, i in UTILS]

notes_pages = [[1,1,1,1,5,5,5,5,10,10,10,10],[20,20,20,20,50,50,50,50,100,100,500,500]]
D = {d[0]: d for d in DENOMS}
pages = []
for pg in notes_pages:
    pages.append('<section class="page money"><div class="grid">' + "".join(note(*D[v]) for v in pg) + '</div><div class="cut">✂ Cut along the outer border · print at 100% on A4</div></section>')
for i in range(0, len(deeds), 12):
    pages.append('<section class="page deeds"><div class="dgrid">' + "".join(deeds[i:i+12]) + '</div></section>')

css = f'''
@font-face{{font-family:Cairo;src:url({F}cairo-arabic-400-normal.woff2);font-weight:400;unicode-range:U+0600-06FF,U+FE70-FEFF}}
@font-face{{font-family:Cairo;src:url({F}cairo-arabic-700-normal.woff2);font-weight:700;unicode-range:U+0600-06FF,U+FE70-FEFF}}
@font-face{{font-family:Cairo;src:url({F}cairo-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:Cairo;src:url({F}cairo-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:Cairo;src:url({F}cairo-latin-900-normal.woff2);font-weight:900}}
@font-face{{font-family:PF;src:url({P}playfair-display-latin-900-normal.woff2);font-weight:900}}
@font-face{{font-family:Sym;src:local("DejaVu Sans")}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box;margin:0;font-variant-numeric:lining-nums}}
.wm{{position:absolute;right:3mm;width:24mm;top:12mm;text-align:center;font:700 20pt/1 Cairo;opacity:.18}}
body{{font-family:Cairo,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.ar{{font-family:Cairo;direction:rtl;unicode-bidi:isolate}}
.page{{width:210mm;height:297mm;padding:8mm;page-break-after:always;position:relative;overflow:hidden}}
.grid{{display:grid;grid-template-columns:repeat(2,96mm);grid-auto-rows:44mm;gap:2mm;justify-content:center}}
.cut{{position:absolute;bottom:4mm;left:0;right:0;text-align:center;font-size:7pt;color:#999}}
.note{{position:relative;background:var(--p);border:.3mm dashed #bbb;overflow:hidden;color:var(--i)}}
.note .bg{{position:absolute;inset:0;width:100%;height:100%}}
.ros{{position:absolute;width:40mm;height:40mm;top:2mm}}.ros.l{{left:-8mm}}.ros.r{{right:-8mm}}
.frame{{position:absolute;inset:2mm;border:.6mm solid var(--i);border-radius:1.5mm;box-shadow:inset 0 0 0 .8mm var(--p),inset 0 0 0 1.05mm var(--i)}}
.frame::before,.frame::after{{content:"";position:absolute;left:8mm;right:8mm;height:1.6mm;background:var(--tri) repeat-x;background-size:2.2mm 1.6mm;opacity:.55}}
.frame::before{{top:-2mm;transform:scaleY(-1)}}.frame::after{{bottom:-2mm}}
.c{{position:absolute;width:9mm;height:9mm;border-radius:50%;background:var(--i);color:var(--p);display:grid;place-items:center;font:900 9pt PF,serif;z-index:2}}
.c.ar{{font:700 8pt Cairo}}
.tl{{top:3.2mm;left:3.2mm}}.tr{{top:3.2mm;right:3.2mm}}.bl{{bottom:3.2mm;left:3.2mm}}.br{{bottom:3.2mm;right:3.2mm}}
.top{{position:absolute;top:3.6mm;left:14mm;right:14mm;display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:8.5pt;letter-spacing:.6mm;border-bottom:.3mm solid var(--i);padding-bottom:.3mm;line-height:1.2}}
.top .ar{{letter-spacing:0;font-weight:700}}
.mid{{position:absolute;top:11mm;bottom:8mm;left:12mm;right:12mm;display:grid;grid-template-columns:1.1fr 1fr;align-items:center}}
.vig{{height:100%;background:radial-gradient(closest-side,rgba(255,255,255,.75),transparent);display:grid;place-items:center}}
.vig svg{{height:24mm;width:34mm}}
.big{{text-align:center}}
.big .n{{font:900 32pt/1 PF,serif;text-shadow:.5mm .5mm 0 rgba(255,255,255,.8)}}
.big .w{{font-size:6.5pt;font-weight:700;letter-spacing:.4mm;text-transform:uppercase;opacity:.8}}
.bot{{position:absolute;bottom:3.5mm;left:14mm;right:14mm;text-align:center;font-size:5.6pt;font-weight:700;letter-spacing:.25mm;line-height:1.3}}
.dgrid{{display:grid;grid-template-columns:repeat(3,62mm);grid-auto-rows:68mm;gap:3mm;justify-content:center}}
.deed{{overflow:hidden;border:.35mm solid #222;border-radius:1.5mm;padding:2.2mm;display:flex;flex-direction:column;background:#fffdf8;font-size:7.6pt;position:relative;
  background-image:radial-gradient(circle at 50% 60%,rgba(0,0,0,.03) 0 14mm,transparent 14mm)}}
.hd{{flex-shrink:0;border:.35mm solid #222;text-align:center;padding:1mm 1mm 1.6mm;position:relative;overflow:hidden}}
.hdp{{position:absolute;left:0;right:0;bottom:0;width:100%;height:2mm;fill:currentColor;opacity:.25}}
.tt{{font-size:5.8pt;letter-spacing:.5mm;font-weight:700}}
.nm{{font:900 13pt/1.1 PF,serif;text-transform:uppercase}}
.nma{{font-size:9pt;font-weight:700;line-height:1.2}}
table{{width:100%;border-collapse:collapse;margin-top:1.2mm}}
td{{padding:.12mm .5mm;font-size:7.4pt;border-bottom:.15mm dotted #bbb}}td.v{{text-align:right;font-weight:700;white-space:nowrap}}
td.txt{{text-align:center;padding:2mm 1mm;line-height:1.5;font-size:8pt;border:0}}
.ft{{margin-top:auto;text-align:center;font-size:6.8pt;line-height:1.35;border-top:.25mm solid #222;padding-top:1mm}}
.pr{{position:absolute;top:1mm;right:1mm;transform:none;display:none;background:#fffdf8;border:.3mm solid #222;border-radius:1mm;padding:0 1.5mm;font-weight:900;font-size:7pt}}
.dwm{{display:block;width:30mm;height:14mm;margin:1mm auto 1mm;opacity:.55}}
.price span{{font-weight:400;letter-spacing:0;font-size:6.8pt}}
.price{{margin-top:.4mm;font-weight:900;font-size:8pt;letter-spacing:.3mm}}
.sp{{text-align:center}}.sp td:first-child{{text-align:left}}.ico svg{{width:12mm;height:12mm;fill:#222;margin-top:1mm}}
.nm2{{font:900 11.5pt/1.15 PF,serif;text-transform:uppercase;margin-top:1mm}}
'''
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Saudi Edition Play Money and Title Deeds</title><style>{css}</style></head><body>{"".join(pages)}</body></html>'
pathlib.Path(HERE + "out.html").write_text(html)
print(len(deeds), "deeds,", len(pages), "pages")
