import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import sys, json
sys.argv = ["kit.py", "both"]
exec(open(HERE + "kit.py").read())
groups = [g[1] for g in G]
sp = []
gi = {}
for gidx, (color, gname, house, props) in enumerate(G):
    for en, ar, price, rents in props: gi[en] = (gidx, color, house, price, rents)
for i in range(40):
    kind, data = LAYOUT[i]
    if kind == "p":
        color, en, ar, price, light = data
        g, c, house, pr, rents = gi[en]
        sp.append(dict(t="p", en=en, ar=ar, price=price, rents=rents, house=house, color=c, light=light, g=g, icon=land_icon(en, c)))
    elif kind == "st":
        en, ar = data
        sp.append(dict(t="st", en=en, ar=ar, price=200, icon=f'<svg viewBox="0 0 24 24">{ICON["train"]}</svg>'))
    elif kind in ("u0", "u1"):
        en, ar, ic = UTILS[0 if kind == "u0" else 1]
        sp.append(dict(t="ut", en=en, ar=ar, price=150, icon=f'<svg viewBox="0 0 24 24">{ICON[ic]}</svg>'))
    elif kind == "ch": sp.append(dict(t="ch", en="Chance", ar="الحظ", icon=f'<svg viewBox="0 0 24 24" style="color:#f08a24">{QMARK}</svg>'))
    elif kind == "cc": sp.append(dict(t="cc", en="Community Fund", ar="صندوق المجتمع", icon=f'<svg viewBox="0 0 24 24" style="color:#1f8a8a">{CHEST}</svg>'))
    elif kind == "tax": sp.append(dict(t="tax", en="Income Tax", ar="ضريبة الدخل", amt=200))
    elif kind == "lux": sp.append(dict(t="tax", en="Municipal Fees", ar="رسوم البلدية", amt=100))
    elif kind == "GO": sp.append(dict(t="go", en="GO", ar="انطلق"))
    elif kind == "JAIL": sp.append(dict(t="jail", en="Jail", ar="السجن"))
    elif kind == "REST": sp.append(dict(t="rest", en="Rest Stop", ar="استراحة", icon=f'<svg viewBox="0 0 100 70">{VIG[5]("#b2405a")}</svg>'))
    elif kind == "GOJAIL": sp.append(dict(t="gojail", en="Go to Jail", ar="اذهب إلى السجن"))
toks = [f'<svg viewBox="0 0 100 70">{VIG[v]("currentColor")}</svg>' for v in (1, 5, 10, 50)]
out = dict(sp=sp, ch=CHANCE, cc=COMMUNITY, toks=toks, sky=f'<svg viewBox="0 0 100 70">{VIG[100]("currentColor")}</svg>')
open(HERE + "../game/data.json", "w").write(json.dumps(out, ensure_ascii=False))
print(len(sp), [s["en"] for s in sp][:12])
