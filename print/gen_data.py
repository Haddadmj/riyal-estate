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
# token art: Saudi-themed single-colour silhouettes, 100x100 (round chips), bold enough to read at 20 px
F = 'fill="currentColor"'
S = 'fill="none" stroke="currentColor" stroke-linecap="round"'
TOKS = dict(  # player tokens, drawn white on the seat colour
palm=f'<g {F}><path d="M47 93 Q51 62 51 34 L57 34 Q56 62 56 93Z"/><path d="M54 31 Q28 8 6 34 Q30 21 52 36Z"/><path d="M54 29 Q38 2 16 9 Q38 13 51 33Z"/><path d="M54 31 Q80 8 95 36 Q75 21 56 36Z"/><path d="M54 29 Q70 1 88 9 Q68 13 57 33Z"/><path d="M53 31 Q49 12 57 3 Q59 18 56 31Z"/><circle cx="49" cy="39" r="4"/><circle cx="59" cy="40" r="4"/><path d="M26 95 Q52 84 78 95Z"/></g>',
dallah=f'<g {F}><path d="M29 92 L71 92 Q73 85 66 81 Q75 70 64 58 Q58 54 58 50 L62 42 L38 42 L42 50 Q42 54 36 58 Q25 70 34 81 Q27 85 29 92Z"/><path d="M37 43 Q37 30 50 28 Q63 30 63 43Z"/><circle cx="50" cy="24" r="4.5"/><path d="M47 22 L50 6 L53 22Z"/><path d="M37 74 Q22 66 15 40 L6 30 L19 33 Q29 56 42 58Z"/></g><path d="M61 47 Q84 46 82 61 Q80 72 67 77" {S} stroke-width="6"/>',
dhow=f'<g {F}><path d="M4 60 L16 66 L88 66 L97 55 Q90 82 70 86 L30 86 Q12 82 4 60Z"/><path d="M48 20 L52 20 L53 66 L47 66Z"/><path d="M12 54 L88 7 Q88 38 80 60Z"/></g>',
fort=f'<path fill-rule="evenodd" {F} d="M7 90 L12 27 L30 27 L35 90Z M12 27 L15 18 L18 27Z M18 27 L21 18 L24 27Z M24 27 L27 18 L30 27Z M65 90 L70 27 L88 27 L93 90Z M70 27 L73 18 L76 27Z M76 27 L79 18 L82 27Z M82 27 L85 18 L88 27Z M30 46 L70 46 L70 90 L58 90 L58 72 Q50 60 42 72 L42 90 L30 90Z M30 46 L35 37 L40 46Z M40 46 L45 37 L50 46Z M50 46 L55 37 L60 46Z M60 46 L65 37 L70 46Z M18 44 L21 37 L24 44Z M76 44 L79 37 L82 44Z M4 90 L96 90 L96 95 L4 95Z"/>',
falcon=f'<path fill-rule="evenodd" {F} d="M8 50 Q10 44 16 41 Q22 37 30 39 L40 42 Q58 22 84 6 Q72 28 62 44 L78 47 L94 44 L89 52 L94 60 L77 58 L63 56 Q72 72 74 92 Q57 76 44 58 Q31 58 22 55 L16 54 Q15 58 12 58 Q12 54 8 50Z M21 44 a2.6 2.6 0 1 0 0.1 0Z"/>',
camel=f'<g {F}><path d="M10 50 Q14 40 26 34 Q38 16 50 28 Q58 36 64 40 Q70 36 73 24 Q75 15 84 15 L90 17 Q97 21 95 28 L86 30 Q82 32 80 38 Q79 52 71 58 L71 90 L64 90 L63 63 L58 63 L58 90 L51 90 L50 64 L33 64 L32 90 L25 90 L24 64 L22 63 L21 90 L14 90 L15 58 Q9 55 10 50Z"/><path d="M12 50 Q5 58 8 70 L11 70 Q10 60 15 54Z"/></g>',
horse=f'<path fill-rule="evenodd" {F} d="M30 94 Q32 76 26 66 Q22 61 17 61 L12 59 Q5 56 8 48 Q11 42 18 36 L32 22 Q36 16 40 14 L40 4 L46 12 L51 5 L53 13 Q67 14 75 28 Q85 44 81 64 Q78 80 82 94Z M35 28 a3 3 0 1 0 0.1 0Z M56 17 Q73 27 75 48 Q77 64 73 82 Q71 60 67 46 Q63 30 56 17Z"/>',
mabkhara=f'<g {F}><path fill-rule="evenodd" d="M20 40 L80 40 L75 54 L66 54 L58 70 L71 86 L78 86 L78 93 L22 93 L22 86 L29 86 L42 70 L34 54 L25 54Z M44 44 L50 51 L56 44Z M30 44 L35 50 L40 44Z M60 44 L65 50 L70 44Z M46 76 L54 76 L50 82Z"/></g><g {S} stroke-width="4.5"><path d="M42 33 Q34 24 42 17 Q50 10 42 3"/><path d="M58 33 Q66 25 58 18 Q51 12 58 5"/></g>',
oryx=f'<g {F}><path d="M10 46 Q10 40 16 36 L24 31 L33 35 Q40 41 46 43 L80 41 Q91 41 91 51 L95 66 L90 66 L87 58 L85 61 L85 90 L79 90 L78 66 L73 66 L72 90 L66 90 L65 64 L43 64 L42 90 L36 90 L35 64 L31 64 L30 90 L24 90 L25 57 Q22 51 19 49 Q13 50 10 46Z"/><path d="M25 32 L60 4 L62 7 L29 34Z"/><path d="M21 33 L52 2 L55 4 L25 35Z"/></g>',
rock=f'<g {F}><path d="M11 90 Q14 70 12 56 Q8 36 20 24 Q32 12 48 16 Q60 20 68 30 Q82 30 90 44 Q95 60 94 90 L54 90 Q54 50 37 48 Q22 48 21 70 L20 90Z"/><path d="M2 90 L98 90 L98 95 L2 95Z"/></g>',
car=f'<g {F} fill-rule="evenodd"><path d="M6 66 Q6 54 18 52 L30 50 L40 36 Q44 32 52 32 L70 32 Q76 32 80 38 L88 50 Q96 52 96 62 L96 68 L6 68Z M44 38 L37 50 L58 50 L58 38Z M62 38 L62 50 L82 50 L76 40 Q74 38 70 38Z"/><path d="M15 72 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0Z M22 72 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0Z"/><path d="M65 72 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0Z M72 72 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0Z"/></g>',
saluki=f'<g {F}><path d="M94 33 L82 26 Q76 19 69 21 L66 25 L60 38 Q57 44 52 46 Q38 44 26 48 Q17 52 15 60 Q10 54 9 44 Q4 52 8 62 Q11 67 16 66 L17 90 L22 90 L24 64 Q27 61 30 62 L31 90 L36 90 L38 62 Q48 64 56 61 L60 90 L65 90 L64 60 Q66 55 67 50 L70 90 L75 90 L74 49 Q74 40 77 36 L86 37Z"/><path d="M70 22 Q63 28 64 40 Q69 31 73 25Z"/></g>',
cat=f'<g {F}><path fill-rule="evenodd" d="M30 92 Q22 70 30 54 Q33 46 38 42 L35 20 L46 31 Q52 29 58 31 L69 20 L66 42 Q72 48 72 60 Q80 76 74 92Z M41 40 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0Z M57 40 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0Z"/><path d="M70 92 Q88 90 87 72 Q86 64 91 59 Q97 65 95 75 Q93 95 70 95Z"/></g>',
ghutra=f'<path fill-rule="evenodd" {F} d="M50 14 Q22 16 20 48 L10 92 L36 92 L38 60 Q50 55 62 60 L64 92 L90 92 L80 48 Q78 16 50 14Z M37 46 Q50 38 63 46 L63 84 Q50 88 37 84Z M22 30 Q50 20 78 30 L77 35 Q50 25 23 35Z"/>',
finjan=f'<g {F}><path d="M28 42 L72 42 Q70 72 50 74 Q30 72 28 42Z"/><path d="M16 78 L84 78 Q80 89 50 89 Q20 89 16 78Z"/></g><g {S} stroke-width="5"><path d="M42 34 Q36 26 42 18 Q48 10 42 3"/><path d="M58 34 Q52 26 58 18 Q64 10 58 3"/></g>',
lantern=f'<g {F}><path d="M50 15 L69 31 L31 31Z"/><path fill-rule="evenodd" d="M33 33 L67 33 L73 75 L27 75Z M40 39 L48 39 L48 69 L36 69Z M52 39 L60 39 L64 69 L52 69Z"/><path d="M23 77 L77 77 L70 90 L30 90Z"/></g><circle cx="50" cy="9" r="5" {S} stroke-width="4"/>',
)
toks = [f'<svg viewBox="0 0 100 100">{s}</svg>' for s in TOKS.values()]
out = dict(sp=sp, ch=CHANCE, cc=COMMUNITY, toks=toks, sky=f'<svg viewBox="0 0 100 70">{VIG[100]("currentColor")}</svg>')
open(HERE + "../game/data.json", "w").write(json.dumps(out, ensure_ascii=False))
print(len(sp), [s["en"] for s in sp][:12])
