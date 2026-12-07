import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import sys as _s, pathlib
DK = _s.argv[1]
BSHIFT = float(_s.argv[2]) if len(_s.argv) > 2 else 0.0
import sys
sys.argv = ["kit.py", "both"]
exec(open(HERE + "kit.py").read())
W, H, G, X0, Y0 = 76, 38, 3, 6.5, 6.5
slots = [(X0 + c*(W+G), Y0 + r*(H+G), False) for r in range(7) for c in range(2)]
RX = X0 + 2*W + 2*G
slots += [(RX, Y0 + j*(W+G), True) for j in range(2)]
def place(html, x, y, rot, mirror=False):
    w, h = (H, W) if rot else (W, H)
    if mirror: x = 210 - x - w + BSHIFT
    inner = f'<div class="rc">{html}</div>' if rot else html
    return f'<div class="slot{" rot" if rot else ""}" style="left:{x:.2f}mm;top:{y:.2f}mm;width:{w}mm;height:{h}mm">{inner}</div>'
cards = DECK[DK][4]
fronts = "".join(place(card_front(DK, e, x), *slots[i][:2], slots[i][2]) for i, (e, x) in enumerate(cards))
backs = "".join(place(card_back(DK), *slots[i][:2], slots[i][2], mirror=True) for i in range(len(cards)))
NM = {"ch": "Chance · <span class=ar>الحظ</span>", "cc": "Community Fund · <span class=ar>صندوق المجتمع</span>"}[DK]
CSS = '''
.op{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}
.slot{position:absolute}
.slot .card{width:76mm;height:38mm;border:.35mm solid #111;outline:.3mm dashed #777;outline-offset:1.5mm}
.slot.rot .rc{position:absolute;left:50%;top:50%;width:76mm;height:38mm;transform:translate(-50%,-50%) rotate(90deg)}
.op .chd{font-size:8.5pt;padding:1.1mm}.op .chd svg{width:5.5mm;height:5.5mm}
.op .ct.sm{font-size:9.6pt;line-height:1.25;font-weight:700}.op .ct.ar.sm{font-size:10.6pt;line-height:1.4}
.op .cbody{padding:1.2mm 3mm;gap:.8mm}
.op .cbk{font-size:12pt}.op .cbk svg{width:11mm;height:11mm}
.opl{position:absolute;right:6.5mm;width:38mm;top:173mm;font-size:7.5pt;color:#777;line-height:1.5}
'''
lab_f = f'<div class="opl"><b>{NM}</b><br>Fronts · 16 cards<br>7.6 × 3.8 cm (official)<br>✂ Cut on the dashed lines<br>Print at 100%<br><span class="ar">قصّ على الخطوط المتقطعة<br>اطبع بالحجم الفعلي</span></div>'
lab_b = f'<div class="opl" style="right:auto;left:6.5mm"><b>{NM}</b><br>Backs — print on the reverse of the fronts page, flip on long edge<br><span class="ar">اطبعها خلف صفحة الوجه</span></div>'
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Riyal Estate - Cards</title><style>{css}{EXTRA}{CSS}</style></head><body><section class="op">{fronts}{lab_f}</section><section class="op">{backs}{lab_b}</section></body></html>'
pathlib.Path(f"{HERE}deck_one_{DK}_{BSHIFT:g}.html").write_text(html)
