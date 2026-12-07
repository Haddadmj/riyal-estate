import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"
# Workshop guide for the wooden "heritage" box (carpenter) and the folding board (bookbinder).
# All sizes come from blender/board_fold.blend, scene GameBox_Heritage. Output: maker_guide.html, maker_lid_label.html
# Render: .venv/bin/python render2.py $PWD/maker_guide.html $PWD/Riyal_Estate_Maker_Guide.pdf
F = HERE + "node_modules/@fontsource/cairo/files/"
B = HERE + "blender/"

# ---- measurements (mm) ----
W, H, WALL, FLOOR = 268, 70, 6, 4            # base outer size, height, wall, floor
IN = W - 2 * WALL                             # 256 inside
LW, LH, LTOP = 282, 24, 6                     # lid outer, lid height, lid top thickness
DT, DH = 4, 43.4                              # divider thickness / height
NW, ND, NP = 3.2, 18, 14                      # notch width, depth from top, pitch
NOTCH_L = [10.4 + i * NP for i in range(8)]   # left edge of each notch from divider's left end
NOTCH_R = [142.4 + i * NP for i in range(8)]
LAP = DH / 2                                  # half-lap slot depth
FRONT_Y = 79                                  # front divider face, measured from inside front wall
BACK_Y = IN - 79 - DT                         # back divider face from inside front wall (173)
assert LW - 2 * WALL - W == 2 and BACK_Y - FRONT_Y - DT == 90 and NOTCH_L[-1] + NW < 126 < 130 < NOTCH_R[0]


def divider_svg(kind):
    """Elevation of one divider. kind = 'long' (front/back, notched, slot from bottom) or 'centre' (slots from top)."""
    s, L = 2.6, IN
    pad = 28
    w, h = L * s + 2 * pad, DH * s + 2 * pad + 20
    X = lambda v: pad + v * s
    Y = lambda v: pad + (DH - v) * s  # v measured up from bottom
    parts = []
    if kind == "long":
        # outline with notches from top and a bottom lap slot at 126..130
        pts = [(0, 0), (126, 0), (126, LAP), (130, LAP), (130, 0), (L, 0), (L, DH)]
        for n in reversed(NOTCH_L + NOTCH_R):
            pts += [(n + NW, DH), (n + NW, DH - ND), (n, DH - ND), (n, DH)]
        pts += [(0, DH)]
        dims = [f'<text x="{X(NOTCH_L[0])}" y="{pad-8}" class="d">{NOTCH_L[0]}</text>',
                f'<text x="{X(NOTCH_L[1]) - 6}" y="{pad-8}" class="d">pitch {NP}</text>',
                f'<text x="{X(NOTCH_R[0])}" y="{pad-8}" class="d">{NOTCH_R[0]}</text>',
                f'<text x="{X(L)+4}" y="{Y(DH-ND/2)}" class="d">{ND} deep</text>',
                f'<text x="{X(126)-10}" y="{Y(0)+14}" class="d">slot 4.2 × {LAP:.1f} (centre)</text>']
    else:
        a, b = FRONT_Y, BACK_Y
        pts = [(0, 0), (L, 0), (L, DH), (b + DT, DH), (b + DT, DH - LAP), (b, DH - LAP), (b, DH),
               (a + DT, DH), (a + DT, DH - LAP), (a, DH - LAP), (a, DH), (0, DH)]
        dims = [f'<text x="{X(a)}" y="{pad-8}" class="d">{a}</text>',
                f'<text x="{X(b)}" y="{pad-8}" class="d">{b}</text>',
                f'<text x="{X(a)+14}" y="{Y(DH-LAP)+12}" class="d">slots 4.2 wide × {LAP:.1f} deep</text>']
    poly = " ".join(f"{X(x):.1f},{Y(y):.1f}" for x, y in pts)
    parts.append(f'<polygon points="{poly}" fill="#f1dfbd" stroke="#222" stroke-width="1.2"/>')
    parts += dims
    parts.append(f'<line x1="{X(0)}" y1="{Y(0)+30}" x2="{X(L)}" y2="{Y(0)+30}" class="dl"/>'
                 f'<text x="{X(L/2)}" y="{Y(0)+42}" class="d" text-anchor="middle">{L} (fits inside, cut 255.5 for an easy drop-in)</text>'
                 f'<text x="{X(0)-4}" y="{Y(DH/2)}" class="d" text-anchor="end">{DH}</text>')
    return f'<svg viewBox="0 0 {w + 60} {h + 30}" width="100%">{"".join(parts)}</svg>'


def plan_svg():
    s, pad = 2.2, 40
    X = lambda v: pad + v * s
    Y = lambda v: pad + v * s
    o = []
    o.append(f'<rect x="{X(0)}" y="{Y(0)}" width="{W*s}" height="{W*s}" fill="#e7c99a" stroke="#222" stroke-width="1.2"/>')
    o.append(f'<rect x="{X(WALL)}" y="{Y(WALL)}" width="{IN*s}" height="{IN*s}" fill="#fbf6ec" stroke="#222"/>')
    # dividers (y measured from the back wall at top of drawing; front at bottom)
    yb, yf = WALL + (IN - BACK_Y - DT), WALL + (IN - FRONT_Y - DT)
    for y in (yb, yf):
        o.append(f'<rect x="{X(WALL)}" y="{Y(y)}" width="{IN*s}" height="{DT*s}" fill="#c99b5d" stroke="#222" stroke-width=".6"/>')
        for n in NOTCH_L + NOTCH_R:
            o.append(f'<rect x="{X(WALL+n)}" y="{Y(y)}" width="{NW*s}" height="{DT*s}" fill="#fbf6ec"/>')
    o.append(f'<rect x="{X(WALL+126)}" y="{Y(WALL)}" width="{DT*s}" height="{IN*s}" fill="#c99b5d" stroke="#222" stroke-width=".6"/>')
    lab = lambda x, y, t: o.append(f'<text x="{X(x)}" y="{Y(y)}" class="z" text-anchor="middle">{t}</text>')
    lab(WALL + 63, WALL + 40, "A · houses & hotels"); lab(WALL + 63, WALL + 50, "126 × 79")
    lab(WALL + 193, WALL + 40, "B · houses & hotels"); lab(WALL + 193, WALL + 50, "126 × 79")
    lab(WALL + 63, WALL + 125, "C · money notes, 8 slots"); lab(WALL + 63, WALL + 135, "126 × 90")
    lab(WALL + 193, WALL + 125, "D · money notes, 8 slots"); lab(WALL + 193, WALL + 135, "126 × 90")
    lab(WALL + 63, WALL + 215, "E · title deeds + 6 tokens"); lab(WALL + 63, WALL + 225, "126 × 79")
    lab(WALL + 193, WALL + 215, "F · cards + dice"); lab(WALL + 193, WALL + 225, "126 × 79")
    o.append(f'<text x="{X(W/2)}" y="{Y(W)+22}" class="d" text-anchor="middle">FRONT · outside {W} × {W}, inside {IN} × {IN}, walls {WALL}</text>')
    o.append(f'<text x="{X(W/2)}" y="{Y(0)-10}" class="d" text-anchor="middle">BACK</text>')
    return f'<svg viewBox="0 0 {W*s+2*pad} {W*s+2*pad+10}" width="100%">{"".join(o)}</svg>'


def section_svg():
    s, pad = 2.4, 30
    X = lambda v: pad + v * s
    Y = lambda v: pad + (LH + 52 - v) * s  # v up from table
    o = []
    seg = 70  # draw only left 70 mm of the section
    o.append(f'<path d="M{X(0)},{Y(0)} L{X(seg)},{Y(0)} L{X(seg)},{Y(FLOOR)} L{X(WALL)},{Y(FLOOR)} L{X(WALL)},{Y(H)} L{X(0)},{Y(H)} Z" fill="#e7c99a" stroke="#222"/>')
    # lid (outer starts 7 mm outside base: (282-268)/2)
    off = -(LW - W) / 2
    z0 = 52
    o.append(f'<path d="M{X(off)},{Y(z0)} L{X(off+WALL)},{Y(z0)} L{X(off+WALL)},{Y(z0+LH-LTOP)} L{X(seg)},{Y(z0+LH-LTOP)} L{X(seg)},{Y(z0+LH)} L{X(off)},{Y(z0+LH)} Z" fill="#d9b47c" stroke="#222"/>')
    # divider and board stack
    o.append(f'<rect x="{X(WALL+40)}" y="{Y(FLOOR+0.6+DH)}" width="{DT*s}" height="{DH*s}" fill="#c99b5d" stroke="#222" stroke-width=".6"/>')
    o.append(f'<rect x="{X(WALL+3)}" y="{Y(65)}" width="{(seg-WALL-3)*s}" height="{16*s}" fill="#2f6f5e" opacity=".85"/>')
    t = lambda x, y, txt, a="start": o.append(f'<text x="{X(x)}" y="{Y(y)}" class="d" text-anchor="{a}">{txt}</text>')
    t(seg + 3, 57, "folded board 250 × 250, max 16 thick")
    t(seg + 3, 30, "divider 43.4 high, top at 48")
    t(seg + 3, 74, "lid top 6, lid 24 high")
    t(seg + 3, 2, "floor 4 + 0.6 felt")
    t(off - 2, 63, "1 mm gap", "end")
    t(off - 2, 35, f"base {H} high", "end")
    return f'<svg viewBox="-90 0 {seg*s+2*pad+300} {(LH+60)*s+2*pad}" width="100%">{"".join(o)}</svg>'


CSS = f'''@font-face{{font-family:Cairo;src:url({F}cairo-arabic-400-normal.woff2);unicode-range:U+0600-06FF,U+FE70-FEFF}}
@font-face{{font-family:Cairo;src:url({F}cairo-latin-400-normal.woff2)}}
@font-face{{font-family:Cairo;src:url({F}cairo-arabic-700-normal.woff2);font-weight:700;unicode-range:U+0600-06FF,U+FE70-FEFF}}
@font-face{{font-family:Cairo;src:url({F}cairo-latin-700-normal.woff2);font-weight:700}}
@page{{size:A4;margin:12mm 13mm}}
body{{font:10pt/1.45 Cairo;color:#1d1a16;margin:0}}
h1{{font-size:20pt;margin:0 0 1mm;color:#a3201c}} h2{{font-size:13pt;margin:6mm 0 2mm;color:#00463c;border-bottom:.4mm solid #00463c;padding-bottom:1mm}}
h3{{font-size:10.5pt;margin:4mm 0 1mm}}
.ar{{direction:rtl;text-align:right;color:#444}}
.pg{{page-break-after:always}}
table{{border-collapse:collapse;width:100%;font-size:9pt;margin:2mm 0}} th{{background:#00463c;color:#fff;padding:1.2mm 2mm;text-align:left}}
td{{padding:1mm 2mm;border-bottom:.2mm solid #ccc;vertical-align:top}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:5mm}}
img{{width:100%;border-radius:1.5mm}}
.note{{background:#fdf3dc;border-left:1.2mm solid #b8862b;padding:2mm 3mm;margin:2mm 0;font-size:9.3pt}}
svg text{{font-family:Cairo}} .d{{font-size:9px;fill:#333}} .z{{font-size:8.5px;fill:#00463c;font-weight:700}} .dl{{stroke:#555;stroke-width:.6}}
ol,ul{{margin:1mm 0;padding-left:5mm}} li{{margin:.6mm 0}}'''

ROWS = lambda rows: "".join(f"<tr>{''.join(f'<td>{c}</td>' for c in r)}</tr>" for r in rows)

html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Riyal Estate - Maker Guide</title><style>{CSS}</style></head><body>

<section class="pg">
<h1>Riyal Estate · عقارات — Maker guide</h1>
<p>A wooden “heritage” box for a board game, and a folding game board. Part 1 is for the <b>carpenter</b>, Part 2 for the <b>bookbinder</b> (or a print shop that mounts boards). All sizes are in <b>millimetres</b>. If you think a size or material should change, please ask before cutting.</p>
<p class="ar">صندوق خشبي للعبة لوحية، ولوحة لعب قابلة للطي. الجزء الأول <b>للنجّار</b>، والجزء الثاني <b>للمُجلِّد</b> (أو مطبعة تقوم بتلبيس الكرتون). جميع المقاسات <b>بالمليمتر</b>. إذا رأيت أن مقاسًا أو خامة تحتاج تعديلًا، الرجاء السؤال قبل القص.</p>
<div class="two"><img src="{B}riyal_estate_box_closed.png"><img src="{B}riyal_estate_money_notches.png"></div>
<h2>What to make · المطلوب</h2>
<table><tr><th>#</th><th>Part</th><th>Qty</th><th>Who</th></tr>{ROWS([
 ["1", "Box base (open tray) · قاعدة الصندوق", "1", "Carpenter"],
 ["2", "Lid (fits over the base) · الغطاء", "1", "Carpenter"],
 ["3", "Notched long dividers (front + back) · فواصل طويلة مُشقّقة", "2", "Carpenter"],
 ["4", "Centre divider · فاصل الوسط", "1", "Carpenter"],
 ["5", "Player tokens, small carved figures · قطع اللاعبين", "6", "Carpenter (or wood carver)"],
 ["6", "Optional: houses (32) and hotels (12) · بيوت وفنادق", "44", "Carpenter"],
 ["7", "Folding board, 500 × 500 · لوحة اللعب", "1", "Bookbinder"],
])}</table>
<h2>Materials · الخامات</h2>
<ul>
<li>Box walls, floor and lid: light wood, <b>6 mm</b> (beech, ash, pine or birch plywood). Floor <b>4 mm</b> plywood.</li>
<li>Dividers: <b>4 mm</b> birch plywood or MDF. Laser or CNC cutting is the easiest way to make the narrow notches.</li>
<li>Floor liner: thin felt, about 0.6 mm, cut to {IN} × {IN}.</li>
<li>Finish: clear matte lacquer or oil; keep the light natural colour. No strong smell, children will use it.</li>
<li>Lid label: printed paper or vinyl sticker, <b>236 × 236</b>, file supplied (<code>maker_lid_label.pdf</code>).</li>
</ul>
<p class="ar">الجدران والغطاء: خشب فاتح ٦ مم. الأرضية: أبلكاش ٤ مم. الفواصل: أبلكاش أو MDF سماكة ٤ مم (يُفضّل القص بالليزر أو CNC). بطانة لباد رقيقة للأرضية. تشطيب: ورنيش مطفي شفاف أو زيت بلون الخشب الطبيعي.</p>
</section>

<section class="pg">
<h2>Part 1 · Carpenter — the box · الجزء الأول: النجّار</h2>
<h3>1. Base · القاعدة</h3>
<table><tr><th>Size</th><th>Value</th></tr>{ROWS([
 ["Outside", f"{W} × {W}, height {H}"], ["Inside", f"{IN} × {IN}"], ["Walls", f"{WALL}"],
 ["Floor", f"{FLOOR} (set into a groove, or glued under the walls)"], ["Corners", "finger joints or mitred; round outer edges about 1 mm"]])}</table>
<h3>2. Lid · الغطاء</h3>
<table><tr><th>Size</th><th>Value</th></tr>{ROWS([
 ["Outside", f"{LW} × {LW}, height {LH}"], ["Inside", f"{LW-2*WALL} × {LW-2*WALL}, 1 mm clearance each side over the base"],
 ["Walls / top", f"{WALL} / {LTOP}"], ["Overlap on base", "the lid slides down about 18 mm over the base"],
 ["Label", "236 × 236 centred on top; a 0.5 mm shallow recess is nice but optional"]])}</table>
<p class="ar">الغطاء يركب فوق القاعدة بخلوص ١ مم من كل جهة، ولا يجب أن يكون ضيقًا.</p>
<h3>3. Inside layout (top view) · التقسيم الداخلي</h3>
{plan_svg()}
<p>The three dividers lock together with <b>half-lap joints</b> (cross slots) and stand on the floor. They are not glued, so they lift out for cleaning. Front divider face is <b>{FRONT_Y}</b> from the inside of the front wall; back divider face is {FRONT_Y} from the inside of the back wall. Gap between them is <b>90</b>.</p>
<p class="ar">الفواصل الثلاثة تتعشّق ببعض بشقّ نصف السماكة (تعشيقة نصف ونصف)، وتقف على الأرضية بدون غراء حتى يمكن إخراجها.</p>
</section>

<section class="pg">
<h3>4. Long divider × 2 (front and back are identical) · الفاصل الطويل × ٢</h3>
{divider_svg("long")}
<ul>
<li>16 notches, <b>{NW} wide × {ND} deep</b> from the top. Measure the left edge of each notch from the left end:
 {", ".join(str(round(n,1)) for n in NOTCH_L)} — then {", ".join(str(round(n,1)) for n in NOTCH_R)}.</li>
<li>One cross slot from the <b>bottom</b>, 126 to 130 from the left end (4.2 wide, {LAP:.1f} high), for the centre divider.</li>
<li>The paper money (96 × 44, about 16 notes) stands in a notch of the front divider and the matching notch of the back divider. Notches on both dividers must line up exactly.</li>
<li>Sand the notch edges smooth so paper does not tear.</li>
</ul>
<p class="ar">١٦ شقًّا عرض {NW} مم وعمق {ND} مم من الأعلى. الأوراق النقدية تقف بين الفاصلين، لذا يجب أن تكون شقوق الفاصل الأمامي مقابلة تمامًا لشقوق الخلفي. صنفرة حواف الشقوق جيدًا.</p>
<h3>5. Centre divider × 1 · فاصل الوسط</h3>
{divider_svg("centre")}
<ul><li>Two cross slots from the <b>top</b>, at {FRONT_Y} and {BACK_Y} from the front end, 4.2 wide × {LAP:.1f} deep.</li>
<li>After assembly all three dividers are flush on top, 48 above the bottom of the box (floor 4 + felt 0.6 + {DH}).</li></ul>
<h3>6. Section · مقطع جانبي</h3>
{section_svg()}
<div class="note">Check before final cutting: put a stack of 16 real printed notes into a test notch. If it is tight, widen the notches to 3.5 mm. The folded board lies flat on top of the dividers, under the lid.</div>
</section>

<section class="pg">
<h3>7. Player tokens × 6 · قطع اللاعبين (٦ قطع)</h3>
<p>Small carved wooden figures, one per player, like classic board-game pieces. Suggested set (local flavour, easy to tell apart):</p>
<table><tr><th>Token</th><th>Arabic</th><th>Finish idea</th></tr>{ROWS([
 ["Horse (Arabian horse head)", "حصان", "natural wood"], ["Car (classic pick-up)", "سيارة", "natural wood"],
 ["Hat (ghutra & agal / traditional hat)", "قبعة / غترة وعقال", "natural wood"], ["Falcon", "صقر", "darker stain"],
 ["Camel", "جمل", "natural wood"], ["Dallah (coffee pot)", "دلّة", "darker stain"]])}</table>
<ul><li>Size: each fits a <b>22 × 22</b> footprint and is <b>20–30 high</b>. Flat stable base so it does not fall on the board.</li>
<li>Board squares are about 29 × 58, so tokens must be small enough for 3–4 to share one square.</li>
<li>They live in compartment E with the title deeds. Can be bought ready-made (wood or metal) if carving is too costly.</li></ul>
<p class="ar">قطع خشبية صغيرة منحوتة لكل لاعب (حصان، سيارة، قبعة/غترة، صقر، جمل، دلّة). كل قطعة قاعدتها لا تتجاوز ٢٢×٢٢ مم وارتفاعها ٢٠–٣٠ مم، بقاعدة مسطحة ثابتة. يمكن شراؤها جاهزة إذا كان النحت مكلفًا.</p>
<h3>8. Optional: houses and hotels · اختياري: بيوت وفنادق</h3>
<ul><li><b>32 houses</b>: about 11 × 11 × 10, painted green. <b>12 hotels</b>: about 22 × 15 × 12, painted red. Simple pitched-roof block shape.</li>
<li>Houses go in compartment B, hotels in A.</li></ul>
<h3>9. Assembly order · ترتيب العمل</h3>
<ol><li>Make the base and lid; check the lid slides on and off freely.</li>
<li>Cut the three dividers; dry-fit them inside the base.</li><li>Test a stack of notes in the notches (see note above).</li>
<li>Finish (lacquer/oil) everything; let it fully dry and air out.</li><li>Glue the felt to the floor; stick the label centred on the lid.</li>
<li>Put the folded board on top of the dividers and close the lid to check the fit.</li></ol>
</section>

<section>
<h2>Part 2 · Bookbinder — the folding board · الجزء الثاني: المُجلِّد</h2>
<div class="two"><div>
<ul><li>Open size: <b>500 × 500</b>. Folds into quarters to <b>250 × 250</b> (fits the box inside 256).</li>
<li>Four panels of grey board, <b>2–2.5 mm</b>, each about 248 × 248, with hinge gaps so the board can fold flat.</li>
<li>Face: the printed board, file <code>Riyal_Estate_Board_Bilingual_50cm.pdf</code>, printed at 100 % on matte coated paper and laminated (matte), glued over all four panels in one piece.</li>
<li>Back: dark green bookcloth or paper, wrapped over the edges.</li>
<li>Folded thickness must stay under <b>16</b>.</li></ul>
</div><img src="{B}quarter_steps.png"></div>
<h3>Hinges and the cut · المفصلات والقص</h3>
<ul><li>The <b>vertical</b> centre line is a hinge along its full length.</li>
<li>The <b>horizontal</b> centre line is a hinge on the <b>left half only</b>; the right half is <b>cut through</b> (face and back). This is how classic game boards fold into quarters.</li>
<li>Fold order (zig-zag): bottom-left onto bottom-right (face to face) → top-left over it (back to back) → top-right on top (face to face). Hinge gaps must allow these alternating directions; please test on an offcut first.</li></ul>
<p class="ar">اللوحة مفتوحة ٥٠٠×٥٠٠ وتنطوي أرباعًا إلى ٢٥٠×٢٥٠. أربع قطع كرتون رمادي ٢–٢٫٥ مم. الوجه: الطباعة (ملف PDF المرفق) بحجم ١٠٠٪ مع تغليف مطفي، قطعة واحدة على الأربع ألواح. الظهر: قماش تجليد أخضر داكن. الخط العمودي في المنتصف مفصلة بكامل طوله، والخط الأفقي مفصلة في النصف الأيسر فقط، والنصف الأيمن مقصوص بالكامل. يجب ألا تزيد سماكة اللوحة مطوية عن ١٦ مم. الرجاء التجربة على قطعة صغيرة أولًا.</p>
<h2>Files to hand over · الملفات المرفقة</h2>
<table><tr><th>File</th><th>For</th></tr>{ROWS([
 ["Riyal_Estate_Maker_Guide.pdf (this guide)", "both"], ["maker_lid_label.pdf (236 × 236 label)", "carpenter / print shop"],
 ["Riyal_Estate_Board_Bilingual_50cm.pdf (board face)", "bookbinder / print shop"],
 ["blender/riyal_estate_full_long.mp4 (100 s video of the finished set)", "both, for reference"]])}</table>
</section>
</body></html>'''
open(HERE + "maker_guide.html", "w").write(html)

open(HERE + "maker_lid_label.html", "w").write(f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{{size:256mm 256mm;margin:0}} body{{margin:0}}
.p{{width:256mm;height:256mm;position:relative}} img{{position:absolute;left:10mm;top:10mm;width:236mm;height:236mm}}
.c{{position:absolute;font:8pt sans-serif;color:#777;left:10mm;top:3mm}}</style></head><body><div class="p">
<div class="c">Riyal Estate lid label · cut on the image edge · 236 × 236 mm · print at 100 %</div><img src="{B}lid_heritage.png"></div></body></html>''')
print("ok")
