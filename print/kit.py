import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
import sys, pathlib
MODE = sys.argv[1]  # en | ar | both
exec(open(HERE + "build.py").read()); exec(open(HERE + "icons.py").read())  # helpers: waves, guilloche, palm, VIG, DENOMS, NAMES, G, ICON, css
RK = HERE + "node_modules/@fontsource/reem-kufi/files/"
AD = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
def a(n): return str(n).translate(AD)
def sar(n): return f'{a(n)} ريال'
def money(n):  # inline amount in current mode
    return sar(n) if MODE == "ar" else f"SR {n}"
def T(en, ar, sep="br"):
    if MODE == "en": return en
    if MODE == "ar": return f'<span class="ar">{ar}</span>'
    j = "<br>" if sep == "br" else " · "
    return f'{en}{j}<span class="ar">{ar}</span>'

STATIONS = [("Riyadh Metro","مترو الرياض"),("Haramain Railway","قطار الحرمين السريع"),("North Railway","قطار الشمال"),("East Railway","قطار الشرق")]
UTILS = [("Electricity Co.","شركة الكهرباء","bolt"),("Water Co.","شركة المياه","drop")]
NAMES_AR = {1:"واحة النخيل",5:"القهوة العربية",10:"السفينة الشراعية",20:"الكثبان الرملية",50:"القلعة الطينية",100:"أفق المدينة",500:"ليل الواحة"}
TITLE_EN, TITLE_AR = "RIYAL ESTATE", "عقارات"

# ======================= NOTES =======================
def note(v, ar, paper, ink):
    tri = f"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='6'%3E%3Cpath d='M0 6 L4 0 L8 6Z' fill='{ink.replace('#','%23')}'/%3E%3C/svg%3E\")"
    if MODE == "ar":
        corners = "".join(f'<div class="c {p} ar">{ar}</div>' for p in ("tl","tr","bl","br"))
        top = f'<div class="top ar1"><span class="ar">ريالات لعب</span><span class="ar sm">{TITLE_AR}</span></div>'
        big = f'<div class="big"><div class="n arn">{ar}</div><div class="w ar">{NAMES_AR[v]}</div><div class="w ar sm2">ريال</div></div>'
        bot = '<div class="bot ar">نقود للعب فقط · ليست عملة رسمية</div>'
        wm = f'<div class="wm">{v}</div>'
    elif MODE == "both":
        corners = f'<div class="c tl">{v}</div><div class="c tr ar">{ar}</div><div class="c bl ar">{ar}</div><div class="c br">{v}</div>'
        top = '<div class="top"><span>PLAY RIYALS</span><span class="ar">ريالات لعب</span></div>'
        big = f'<div class="big"><div class="n">{v}</div><div class="w">{NAMES[v]}</div><div class="w ar">{NAMES_AR[v]}</div></div>'
        bot = '<div class="bot">PLAY MONEY · NOT LEGAL TENDER · <span class="ar">نقود للعب فقط</span></div>'
        wm = f'<div class="wm ar">{ar}</div>'
    else:
        corners = f'<div class="c tl">{v}</div><div class="c tr">{v}</div><div class="c bl">{v}</div><div class="c br">{v}</div>'
        top = f'<div class="top"><span>PLAY RIYALS</span><span class="sm">{TITLE_EN}</span></div>'
        big = f'<div class="big"><div class="n">{v}</div><div class="w">{NAMES[v]}</div></div>'
        bot = '<div class="bot">PLAY MONEY · NOT LEGAL TENDER · FOR GAME USE ONLY</div>'
        wm = f'<div class="wm">{v}</div>'
    return f'''<div class="note m{MODE}" style="--p:{paper};--i:{ink};--tri:{tri}">
 <svg class="bg" viewBox="0 0 100 46" preserveAspectRatio="none">{waves(ink)}</svg>
 <svg class="ros l" viewBox="-50 -50 100 100">{guilloche(ink)}</svg>
 <svg class="ros r" viewBox="-50 -50 100 100">{guilloche(ink, 28, 40, 18)}</svg>
 {wm}<div class="frame"></div>{corners}{top}
 <div class="mid"><div class="vig"><svg viewBox="0 0 100 70">{VIG[v](ink)}</svg></div>{big}</div>{bot}</div>'''

# ======================= DEEDS =======================
HDP = "".join(f'<path d="M{i*5} 10 L{i*5+2.5} 5 L{i*5+5} 10Z"/>' for i in range(12))
def rows3(items):
    out = []
    for en, ar, val in items:
        if MODE == "ar": out.append(f'<tr><td class="ar">{ar}</td><td class="v ar">{sar(val)}</td></tr>')
        elif MODE == "both": out.append(f'<tr><td>{en}</td><td class="v">SR {val}</td><td class="ar arl">{ar}</td></tr>')
        else: out.append(f'<tr><td>{en}</td><td class="v">SR {val}</td></tr>')
    return "".join(out)
def rent_items(r):
    en = ["Rent","Rent with full colour set","With 1 house","With 2 houses","With 3 houses","With 4 houses","With hotel"] if MODE=="en" else ["Rent","Full colour set","1 house","2 houses","3 houses","4 houses","Hotel"]
    ar = ["الإيجار","المجموعة كاملة","منزل واحد","منزلان","٣ منازل","٤ منازل","فندق"]
    vals = [r[0], r[0]*2] + r[1:]
    return list(zip(en, ar, vals))
def footer(price, house=None):
    h_en = f'<div>Houses <b>SR {house}</b> each · Hotel <b>SR {house}</b> + 4 houses</div>' if house else ""
    h_ar = f'<div class="ar">المنزل <b>{sar(house)}</b> · الفندق <b>{sar(house)}</b> + ٤ منازل</div>' if house else ""
    p_en = f'<div class="price">PRICE SR {price} <span>· Mortgage SR {price//2}</span></div>'
    p_ar = f'<div class="price ar">السعر {sar(price)} <span>· الرهن {sar(price//2)}</span></div>'
    if MODE == "ar": return f'<div class="ft ar">{h_ar}{p_ar}</div>'
    if MODE == "en": return f'<div class="ft">{h_en}{p_en}</div>'
    return f'<div class="ft">{h_en}{h_ar}{p_en}{p_ar}</div>'
def deed(color, en, ar, price, rents, house, light=False):
    fg = "#222" if light else "#fff"
    if MODE == "ar": head = f'<div class="tt ar">صك ملكية</div><div class="nmk">{ar}</div>'
    elif MODE == "both": head = f'<div class="tt">TITLE DEED · <span class="ar">صك ملكية</span></div><div class="nm">{en}</div><div class="nma ar">{ar}</div>'
    else: head = f'<div class="tt">TITLE DEED</div><div class="nm">{en}</div>'
    return f'''<div class="deed m{MODE}"><div class="hd" style="background:{color};color:{fg}">
 <svg class="hdp" viewBox="0 0 60 10" preserveAspectRatio="none">{HDP}</svg>{head}</div>
 <table>{rows3(rent_items(rents))}</table>{footer(price, house)}</div>'''
def deed_back(color, en, ar, price):
    m = price // 2; lift = m + -(-m // 10)  # +10%, rounded up like the app
    name = {"ar": f'<div class="bka ar">{ar}</div>', "en": f'<div class="bkn">{en}</div>', "both": f'<div class="bkn">{en}</div><div class="bka ar">{ar}</div>'}[MODE]
    stamp = {"ar": '<div class="sa ar">مرهون</div>', "en": '<div class="se">MORTGAGED</div>', "both": '<div class="se">MORTGAGED</div><div class="sa ar">مرهون</div>'}[MODE]
    return f'''<div class="deed dbk m{MODE}"><div class="bkband" style="background:{color}"></div>{name}
 <div class="stamp">{stamp}</div>
 <div class="bkv">{T(f"Mortgaged for <b>SR {m}</b>", f"مرهون بمبلغ <b>{sar(m)}</b>")}</div>
 <div class="bkr">{T(f"To lift the mortgage pay <b>SR {lift}</b> (+10%)", f"لفكّ الرهن ادفع <b>{sar(lift)}</b>")}</div>
 <div class="bkf">{T("No rent while mortgaged · keep this side up", "لا إيجار أثناء الرهن · اترك هذا الوجه للأعلى")}</div></div>'''
def special(kind, en, ar, icon):
    if kind == "st":
        body = rows3([("Rent","الإيجار",25),("If 2 are owned" if MODE=="en" else "2 owned","عند امتلاك ٢",50),("If 3 are owned" if MODE=="en" else "3 owned","عند امتلاك ٣",100),("If 4 are owned" if MODE=="en" else "4 owned","عند امتلاك ٤",200)])
        price = 200
    else:
        ar_t = 'عند امتلاك مرفق واحد: الإيجار <b>٤ أضعاف</b> مجموع النرد.<br>عند امتلاك المرفقين: الإيجار <b>١٠ أضعاف</b> مجموع النرد.'
        en_t = 'If one utility is owned, rent is <b>4×</b> the dice roll.<br><br>If both are owned, rent is <b>10×</b> the dice roll.' if MODE=="en" else 'One utility owned: rent is <b>4×</b> the dice roll.<br>Both owned: rent is <b>10×</b> the dice roll.'
        inner = {"ar": f'<span class="ar">{ar_t}</span>', "en": en_t, "both": f'{en_t}<div class="ar" style="margin-top:1.5mm">{ar_t}</div>'}[MODE]
        body = f'<tr><td colspan="3" class="txt">{inner}</td></tr>'
        price = 150
    name = {"ar": f'<div class="nmk">{ar}</div>', "en": f'<div class="nm2">{en}</div>', "both": f'<div class="nm2">{en}</div><div class="nma ar">{ar}</div>'}[MODE]
    return f'''<div class="deed sp m{MODE}"><div class="ico"><svg viewBox="0 0 24 24">{ICON[icon]}</svg></div>
 {name}<table>{body}</table>{footer(price)}</div>'''

# ======================= BOARD =======================
PROPS = []  # flatten (color, en, ar, price, light)
for color, _, house, props in G:
    for en, ar, price, rents in props:
        PROPS.append((color, en, ar, price, color in ("#7fc6e8", "#f3d21c")))
P = iter(PROPS); S = iter(STATIONS)
LAYOUT = {}
seq = ["GO","p","cc","p","tax","st","p","ch","p","p","JAIL","p","u0","p","p","st","p","cc","p","p",
       "REST","p","ch","p","p","st","p","p","u1","p","GOJAIL","p","p","cc","p","st","ch","p","lux","p"]
for i, k in enumerate(seq):
    if k == "p": LAYOUT[i] = ("p", next(P))
    elif k == "st": LAYOUT[i] = ("st", next(S))
    else: LAYOUT[i] = (k, None)

CHEST = '<path d="M3 9h18v11H3Z M3 9l2-5h14l2 5 M10 12h4v3h-4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'
QMARK = '<text x="12" y="19" text-anchor="middle" font-size="22" font-weight="900" font-family="PF,serif" fill="currentColor">?</text>'
def nm_cell(en, ar):
    if MODE == "en": return f'<div class="bn">{en}</div>'
    if MODE == "ar": return f'<div class="bn ark">{ar}</div>'
    return f'<div class="bn">{en}</div><div class="bna ar">{ar}</div>'

def cell_inner(kind, data):
    if kind == "p":
        color, en, ar, price, _ = data
        return f'<div class="band" style="background:{color}"></div>{nm_cell(en, ar)}{land_icon(en, color)}<div class="bp">{money(price)}</div>'
    if kind == "st":
        en, ar = data
        return f'{nm_cell(en, ar)}<svg class="bi" viewBox="0 0 24 24">{ICON["train"]}</svg><div class="bp">{money(200)}</div>'
    if kind in ("u0", "u1"):
        en, ar, ic = UTILS[0 if kind == "u0" else 1]
        return f'{nm_cell(en, ar)}<svg class="bi" viewBox="0 0 24 24">{ICON[ic]}</svg><div class="bp">{money(150)}</div>'
    if kind == "ch":
        return f'{nm_cell("Chance","الحظ")}<svg class="bi big ch" viewBox="0 0 24 24">{QMARK}</svg>'
    if kind == "cc":
        return f'{nm_cell("Community Fund","صندوق المجتمع")}<svg class="bi big cc" viewBox="0 0 24 24">{CHEST}</svg>'
    if kind == "tax":
        return f'{nm_cell("Income Tax","ضريبة الدخل")}<div class="bdia">◆</div><div class="bp">{T("Pay SR 200","ادفع ٢٠٠ ريال")}</div>'
    if kind == "lux":
        return f'{nm_cell("Municipal Fees","رسوم البلدية")}<div class="bdia">◆</div><div class="bp">{T("Pay SR 100","ادفع ١٠٠ ريال")}</div>'

def corner_inner(kind):
    if kind == "GO":
        return f'''<div class="cn"><div class="cs">{T("Collect SR 200 salary as you pass","اجمع راتبك ٢٠٠ ريال عند المرور")}</div>
          <div class="cbig">{T("GO","انطلق")}</div><svg class="arrow" viewBox="0 0 60 16"><path d="M58 8 H8 M16 1 L6 8 L16 15" fill="none" stroke="#d7262e" stroke-width="3.5"/></svg></div>'''
    if kind == "JAIL":
        return f'''<div class="cn"><div class="jailbox"><div class="bars"></div><div class="cmid">{T("IN JAIL","في السجن")}</div></div>
          <div class="cs">{T("Just visiting","زيارة فقط")}</div></div>'''
    if kind == "REST":
        return f'<div class="cn"><svg class="cart" viewBox="0 0 100 70">{VIG[5]("#b2405a")}</svg><div class="cmid">{T("REST STOP","استراحة")}</div><div class="cs">{T("Free parking","موقف مجاني")}</div></div>'
    if kind == "GOJAIL":
        return f'<div class="cn"><div class="cmid">{T("GO TO JAIL","اذهب إلى السجن")}</div><svg class="lock" viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3h1v11H5V10Zm3 0h6V7a3 3 0 0 0-6 0Z"/></svg><div class="cs">{T("Do not pass GO","لا تمرّ على انطلق")}</div></div>'

def pos(i):
    if i <= 10: return 10, 10 - i, "b"
    if i <= 20: return 20 - i, 0, "l"
    if i <= 30: return 0, i - 20, "t"
    return i - 30, 10, "r"
ROT = {"b": 0, "l": 90, "t": 180, "r": 270}
CROT = {0: -45, 10: 45, 20: 135, 30: -135}

def board():
    cells = []
    for i in range(40):
        r, c, side = pos(i)
        kind, data = LAYOUT[i]
        if i % 10 == 0:
            inner = f'<div class="ci" style="transform:translate(-50%,-50%) rotate({CROT[i]}deg)">{corner_inner(kind)}</div>'
            cls = "corner"
        else:
            inner = f'<div class="si" style="transform:translate(-50%,-50%) rotate({ROT[side]}deg)">{cell_inner(kind, data)}</div>'
            cls = "side"
        cells.append(f'<div class="cell {cls}" style="grid-row:{r+1};grid-column:{c+1}">{inner}</div>')
    title = {"en": f'<div class="t1">{TITLE_EN}</div>', "ar": f'<div class="t1 ark">{TITLE_AR}</div>',
             "both": f'<div class="t1">{TITLE_EN}</div><div class="t1a ark">{TITLE_AR}</div>'}[MODE]
    center = f'''<div class="center">
      <div class="pile p1"><svg viewBox="0 0 24 24">{QMARK}</svg><div>{T("CHANCE","الحظ")}</div></div>
      <div class="pile p2"><svg viewBox="0 0 24 24">{CHEST}</svg><div>{T("COMMUNITY FUND","صندوق المجتمع")}</div></div>
      <div class="ttl"><svg class="sky" viewBox="0 0 100 70">{VIG[100]("#00463c")}</svg>{title}
        <div class="t2">{T("Buy · Build · Trade","اشترِ · ابنِ · تاجر")}</div></div>
      <svg class="rosc" viewBox="-50 -50 100 100">{guilloche("#00463c", 48, 48, 16, .14)}</svg></div>'''
    return f'<div class="board">{"".join(cells)}{center}</div>'

def board_pages():
    b = board()
    out = []
    labels = [("1","top-left","أعلى اليسار"),("2","top-right","أعلى اليمين"),("3","bottom-left","أسفل اليسار"),("4","bottom-right","أسفل اليمين")]
    for k, (x, y) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
        n, en, ar = labels[k]
        lab = T(f"BOARD — Tile {n} of 4 ({en})", f"اللوحة — الجزء {a(n)} من ٤ ({ar})", "dot")
        tip = T("Trim on the solid line and tape the 4 tiles together into a 38 cm board.","قصّ على الخط واجمع الأجزاء الأربعة بشريط لاصق لتكوين لوحة بطول ٣٨ سم.")
        out.append(f'''<section class="page bpage"><div class="blab">{lab}</div>
          <div class="vp"><div class="bwrap" style="transform:translate({-x*190}mm,{-y*190}mm)">{b}</div></div>
          <div class="btip">{tip}</div><div class="mini">{"".join(f'<span class="{"on" if j==k else ""}"></span>' for j in range(4))}</div></section>''')
    return out

# ======================= CARDS =======================
CHANCE = [
 ("Advance to GO. Collect SR 200.","تقدّم إلى انطلق واجمع ٢٠٠ ريال."),
 ("Advance to Kingdom Tower.","تقدّم إلى برج المملكة."),
 ("Advance to Diriyah. If you pass GO, collect SR 200.","تقدّم إلى الدرعية. إذا مررت على انطلق اجمع ٢٠٠ ريال."),
 ("Advance to Taif. If you pass GO, collect SR 200.","تقدّم إلى الطائف. إذا مررت على انطلق اجمع ٢٠٠ ريال."),
 ("Advance to the nearest railway. If owned, pay the owner twice the rent.","تقدّم إلى أقرب قطار. إذا كان مملوكًا ادفع لمالكه ضعف الإيجار."),
 ("Advance to the nearest railway. If owned, pay the owner twice the rent.","تقدّم إلى أقرب قطار. إذا كان مملوكًا ادفع لمالكه ضعف الإيجار."),
 ("Advance to the nearest utility. If owned, roll and pay 10× the dice.","تقدّم إلى أقرب مرفق. إذا كان مملوكًا ارمِ النرد وادفع ١٠ أضعاف الرقم."),
 ("Your shares pay a dividend. Collect SR 50.","أسهمك وزّعت أرباحًا. اجمع ٥٠ ريال."),
 ("GET OUT OF JAIL FREE. Keep this card until needed.","اخرج من السجن مجانًا. احتفظ بهذه البطاقة حتى تحتاجها."),
 ("Go back 3 spaces.","ارجع ٣ مربعات."),
 ("Go to Jail. Go directly to Jail. Do not pass GO, do not collect SR 200.","اذهب إلى السجن مباشرة. لا تمرّ على انطلق ولا تجمع ٢٠٠ ريال."),
 ("General repairs: pay SR 25 per house and SR 100 per hotel.","صيانة عامة: ادفع ٢٥ ريال عن كل منزل و١٠٠ ريال عن كل فندق."),
 ("Caught by a speed camera! Pay SR 15.","رصدك ساهر! ادفع ١٥ ريال."),
 ("Take a ride on the Riyadh Metro. If you pass GO, collect SR 200.","اركب مترو الرياض. إذا مررت على انطلق اجمع ٢٠٠ ريال."),
 ("You treat everyone to kabsa. Pay each player SR 50.","عزمت الجميع على كبسة. ادفع ٥٠ ريال لكل لاعب."),
 ("Your building loan matures. Collect SR 150.","استحقّ قرض البناء. اجمع ١٥٠ ريال."),
]
COMMUNITY = [
 ("Advance to GO. Collect SR 200.","تقدّم إلى انطلق واجمع ٢٠٠ ريال."),
 ("Bank transfer error in your favour. Collect SR 200.","خطأ بنكي لصالحك. اجمع ٢٠٠ ريال."),
 ("Clinic visit. Pay SR 50.","زيارة العيادة. ادفع ٥٠ ريال."),
 ("You sold your old car online. Collect SR 50.","بعت سيارتك القديمة أونلاين. اجمع ٥٠ ريال."),
 ("GET OUT OF JAIL FREE. Keep this card until needed.","اخرج من السجن مجانًا. احتفظ بهذه البطاقة حتى تحتاجها."),
 ("Go to Jail. Go directly to Jail. Do not pass GO, do not collect SR 200.","اذهب إلى السجن مباشرة. لا تمرّ على انطلق ولا تجمع ٢٠٠ ريال."),
 ("Your annual bonus arrives. Collect SR 100.","وصلتك المكافأة السنوية. اجمع ١٠٠ ريال."),
 ("VAT refund. Collect SR 20.","استرداد ضريبة القيمة المضافة. اجمع ٢٠ ريال."),
 ("It's your birthday! Collect SR 10 from every player.","عيد ميلادك! اجمع ١٠ ريال من كل لاعب."),
 ("Your savings plan matures. Collect SR 100.","استحقّت خطة ادخارك. اجمع ١٠٠ ريال."),
 ("Hospital fees. Pay SR 100.","رسوم المستشفى. ادفع ١٠٠ ريال."),
 ("School fees. Pay SR 50.","رسوم المدرسة. ادفع ٥٠ ريال."),
 ("Freelance consulting fee. Collect SR 25.","أتعاب استشارة حرّة. اجمع ٢٥ ريال."),
 ("Street repairs: pay SR 40 per house and SR 115 per hotel.","إصلاح الشوارع: ادفع ٤٠ ريال عن كل منزل و١١٥ ريال عن كل فندق."),
 ("Second place at the camel festival. Collect SR 10.","المركز الثاني في مهرجان الإبل. اجمع ١٠ ريال."),
 ("You inherit SR 100.","ورثت ١٠٠ ريال."),
]
DECK = {"ch": ("#f08a24", "CHANCE", "الحظ", QMARK, CHANCE), "cc": ("#1f8a8a", "COMMUNITY FUND", "صندوق المجتمع", CHEST, COMMUNITY)}
def card_front(d, en, ar):
    col, ten, tar, ic, _ = DECK[d]
    txt = {"en": f'<div class="ct">{en}</div>', "ar": f'<div class="ct ar">{ar}</div>',
           "both": f'<div class="ct sm">{en}</div><div class="ct ar sm">{ar}</div>'}[MODE]
    return f'''<div class="card" style="--k:{col}"><div class="chd"><svg viewBox="0 0 24 24">{ic}</svg><span>{T(ten, tar, "dot")}</span></div>
      <div class="cbody">{txt}</div></div>'''
def card_back(d):
    col, ten, tar, ic, _ = DECK[d]
    return f'''<div class="card back" style="--k:{col}"><svg class="cros" viewBox="-50 -50 100 100">{guilloche("#fff", 40, 48, 16, .35)}</svg>
      <div class="cbk"><svg viewBox="0 0 24 24">{ic}</svg><div>{T(ten, tar)}</div></div></div>'''
def card_pages(d):
    fronts = [card_front(d, e, x) for e, x in DECK[d][4]]
    tip = T("Print the next page on the back (flip on long edge), or cut fronts only.","اطبع الصفحة التالية على الظهر (قلب على الحافة الطويلة)، أو قصّ الوجه فقط.")
    return [f'<section class="page cards"><div class="cgrid">{"".join(fronts)}</div><div class="cut">✂ {tip}</div></section>',
            f'<section class="page cards"><div class="cgrid bk">{"".join(card_back(d) for _ in range(16))}</div></section>']

# ======================= TOKENS / HOUSES =======================
TOK = [(1,"#6b6b6b"),(5,"#b2405a"),(10,"#a8830d"),(20,"#2f7a3c"),(50,"#22609e"),(500,"#b35a14")]
def tokens_page():
    toks = "".join(f'''<div class="tok"><div class="th flip"><svg viewBox="0 0 100 70">{VIG[v](c)}</svg></div>
        <div class="th"><svg viewBox="0 0 100 70">{VIG[v](c)}</svg></div><div class="tb" style="background:{c}"></div></div>''' for v, c in TOK)
    house = '<svg viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v10H3Z" fill="#fff"/></svg>'
    houses = "".join(f'<div class="hs">{house}</div>' for _ in range(32))
    hotels = "".join(f'<div class="ht">{house}<span>{T("HOTEL","فندق")}</span></div>' for _ in range(12))
    h = lambda en, ar: f'<h3>{T(en, ar, "dot")}</h3>'
    return f'''<section class="page tokp">{h("Player tokens — cut out, fold along the middle, stand on the coloured base","قطع اللاعبين — قصّ واطوِ من المنتصف وثبّتها على القاعدة الملوّنة")}
      <div class="toks">{toks}</div>{h("Houses (32)","المنازل (٣٢)")}<div class="hsg">{houses}</div>
      {h("Hotels (12)","الفنادق (١٢)")}<div class="htg">{hotels}</div></section>'''

# ======================= RULES =======================
RULES = [
 ("Setup","التجهيز",
  "Each player picks a token and receives SR 1,500: 2×500, 3×100, 2×50, 4×20, 1×10, 2×5. One player is the Banker. Shuffle the Chance and Community Fund cards face-down in the centre.",
  "يختار كل لاعب قطعة ويحصل على ١٥٠٠ ريال: ٢×٥٠٠، ٣×١٠٠، ٢×٥٠، ٤×٢٠، ١×١٠، ٢×٥. يكون أحد اللاعبين هو البنك. اخلط بطاقات الحظ وصندوق المجتمع وضعها مقلوبة في الوسط."),
 ("Your turn","دورك",
  "Roll two dice and move clockwise. Doubles: roll again. Three doubles in a row: go to Jail. Passing GO pays SR 200.",
  "ارمِ نردين وتحرّك باتجاه عقارب الساعة. إذا تشابه الرقمان ارمِ مرة أخرى، وثلاث مرات متتالية تعني السجن. المرور على انطلق يعطيك ٢٠٠ ريال."),
 ("Buying","الشراء",
  "Land on an unowned property: buy it at the printed price, or the Banker auctions it to the highest bidder.",
  "إذا وقفت على عقار غير مملوك: اشترِه بالسعر المكتوب، أو يعرضه البنك في مزاد لأعلى سعر."),
 ("Rent","الإيجار",
  "Land on someone else's property: pay the rent on its title deed. Rent doubles on unbuilt sites when one player owns the whole colour set.",
  "إذا وقفت على عقار يملكه غيرك: ادفع الإيجار المكتوب في الصك. يتضاعف الإيجار على الأرض الفارغة إذا امتلك اللاعب المجموعة كاملة."),
 ("Building","البناء",
  "Own a full colour set to build houses on its sites, in any order. Once every site has 4 houses, swap them for hotels.",
  "امتلك مجموعة لونية كاملة لتبني منازل على أراضيها بأي ترتيب. عندما يصبح على كل أرض ٤ منازل استبدلها بفنادق."),
 ("Jail","السجن",
  "Get out by rolling doubles (3 tries), paying SR 50, or using a Get Out of Jail Free card. You still collect rent while in Jail.",
  "اخرج بتشابه رقمي النرد (٣ محاولات)، أو بدفع ٥٠ ريال، أو ببطاقة الخروج المجاني. تستمر في تحصيل الإيجار وأنت في السجن."),
 ("Mortgages & trading","الرهن والتبادل",
  "Mortgage an unbuilt property for the value on its deed; repay it plus 10% to lift. Players may trade property and cash at any time.",
  "يمكنك رهن عقار بلا مبانٍ بالقيمة المكتوبة في الصك، وتفكّه بسدادها مع ١٠٪. يمكن للاعبين تبادل العقارات والنقود في أي وقت."),
 ("Winning","الفوز",
  "If you owe more than you can raise, you are bankrupt and out. The last player left wins.",
  "إذا عجزت عن سداد ما عليك تُعلن إفلاسك وتخرج. آخر لاعب يبقى هو الفائز."),
]
# Full rules: classic property-game rules in our own words, matching the app (game/src/10_core.js, 20_trade.js).
FULL_RULES = [
 ("Goal","الهدف",
  "Be the last player who is not bankrupt. Playing to a round limit? When it runs out, the richest player (cash + property value) wins.",
  "كن آخر لاعب لم يُفلس. إذا اتفقتم على عدد جولات محدد، يفوز عند انتهائها الأغنى (النقد + قيمة العقارات)."),
 ("The Bank","البنك",
  "The Bank holds all money not in play, every unsold deed, 32 houses and 12 hotels. It pays salaries and collects taxes and fees. It never runs out of money.",
  "يحتفظ البنك بالنقود غير الموزعة وبكل الصكوك غير المبيعة و٣٢ منزلًا و١٢ فندقًا. يدفع الرواتب ويحصّل الضرائب والرسوم، ولا تنفد نقوده أبدًا."),
 ("Moving & doubles","الحركة والرقمان المتشابهان",
  "Roll both dice and move that many squares clockwise. After rolling doubles, finish your square, then roll again. Doubles three times in one turn: go straight to Jail without moving.",
  "ارمِ النردين وتحرّك بعددهما باتجاه عقارب الساعة. إذا تشابه الرقمان أنهِ ما في مربعك ثم ارمِ مجددًا. ثلاث مرات متشابهة في دور واحد: اذهب إلى السجن مباشرة دون أن تتحرك."),
 ("GO","انطلق",
  "Collect SR 200 every time you land on or pass GO, including when a card moves you forward past it. Going to Jail never pays it.",
  "اجمع ٢٠٠ ريال كلما وقفت على انطلق أو مررت به، حتى لو حرّكتك بطاقة إلى الأمام. الذهاب إلى السجن لا يمنحك الراتب."),
 ("Buying & auctions","الشراء والمزاد",
  "On an unowned site, station or utility you may buy it at the printed price. If you don't (or can't), the Bank auctions it to all players, you included. Bid in turn; a player who passes is out. The highest bid wins; with no bids it stays with the Bank.",
  "إذا وقفت على أرض أو محطة أو مرفق غير مملوك يمكنك شراؤه بسعره. إن لم تشترِه (أو لم تستطع) يطرحه البنك في مزاد لجميع اللاعبين بمن فيهم أنت. يزايد اللاعبون بالدور، ومن ينسحب يخرج من المزاد. يفوز أعلى سعر، وإن لم يزايد أحد يبقى مع البنك."),
 ("Rent","الإيجار",
  "Sites: the deed rent, doubled on unbuilt sites when the owner holds the whole colour set; with buildings, the rent for that number of houses or the hotel. Stations: SR 25 / 50 / 100 / 200 for 1–4 owned. Utilities: 4× the dice with one, 10× with both.",
  "الأراضي: الإيجار المكتوب في الصك، ويتضاعف على الأرض الفارغة إذا امتلك صاحبها المجموعة كاملة، ومع المباني يُدفع إيجار عدد المنازل أو الفندق. المحطات: ٢٥ / ٥٠ / ١٠٠ / ٢٠٠ ريال لامتلاك ١–٤. المرافق: ٤ أضعاف النرد لمرفق واحد و١٠ أضعاف للاثنين."),
 ("Mortgages","الرهن",
  "Mortgage a property for half its price; a site only when its colour set has no buildings. No rent is charged on a mortgaged property, but it still counts toward its colour set and the station/utility totals. Lift it by paying half the price plus 10%.",
  "يُرهن العقار بنصف سعره، والأرض فقط إذا خلت مجموعتها من المباني. لا يُدفع إيجار على عقار مرهون، لكنه يبقى محسوبًا ضمن مجموعته وعدد المحطات أو المرافق. يُفكّ الرهن بدفع نصف السعر مع ١٠٪."),
 ("Houses & hotels","المنازل والفنادق",
  "Own a whole colour set with nothing mortgaged to build, at the house price on the deed. Houses can go on any site of the set, in any order. Once every site in the set has 4 houses, a hotel replaces the 4 houses (they go back to the Bank). If the Bank has no houses left, nobody can build until some are returned.",
  "لتبني يجب أن تملك المجموعة كاملة دون رهن، وتدفع سعر المنزل المكتوب في الصك. يمكن وضع المنازل على أي أرض في المجموعة وبأي ترتيب. عندما يصبح على كل أرض في المجموعة ٤ منازل يحلّ فندق محلها وتعود المنازل للبنك. إذا نفدت منازل البنك فلا يبني أحد حتى يعود بعضها."),
 ("Selling buildings","بيع المباني",
  "Sell buildings back to the Bank for half their cost, in any order, but sell a set's hotels before its houses. A hotel sells back as 4 houses if the Bank has them; otherwise it breaks down to as many houses as are left.",
  "بِع المباني للبنك بنصف تكلفتها وبأي ترتيب، لكن بِع فنادق المجموعة قبل منازلها. يُباع الفندق مقابل ٤ منازل إذا توفرت لدى البنك، وإلا يتحول إلى ما تبقّى من منازل."),
 ("Cards","البطاقات",
  "On Chance or Community Fund, take the top card, do what it says and put it at the bottom. Keep a Get Out of Jail Free card until you use it. “Nearest station”: pay double rent. “Nearest utility”: roll and pay 10× the dice.",
  "عند الحظ أو صندوق المجتمع اسحب البطاقة العليا ونفّذها ثم ضعها في الأسفل. احتفظ ببطاقة الخروج المجاني من السجن حتى تستخدمها. «أقرب محطة»: ادفع ضعف الإيجار. «أقرب مرفق»: ارمِ النرد وادفع ١٠ أضعافه."),
 ("Taxes & Rest Stop","الضرائب والاستراحة",
  "Income Tax: pay SR 200. Municipal Fees: pay SR 100. Both go to the Bank. Rest Stop is a free space: nothing happens.",
  "ضريبة الدخل: ادفع ٢٠٠ ريال. الرسوم البلدية: ادفع ١٠٠ ريال. وتذهب للبنك. الاستراحة مربع مجاني لا يحدث فيه شيء."),
 ("Jail","السجن",
  "You go to Jail from Go to Jail, a card, or three doubles. Landing there by a normal roll is Just Visiting. In Jail, before rolling: pay SR 50 or use a free card. Or roll: doubles free you and you move by that roll (no extra roll). After a third miss, pay SR 50 and move. You still collect rent and may trade.",
  "تذهب إلى السجن من مربع اذهب إلى السجن أو ببطاقة أو بثلاث رميات متشابهة. الوقوف عليه برمية عادية زيارة فقط. في السجن وقبل الرمي: ادفع ٥٠ ريال أو استخدم بطاقة الخروج. أو ارمِ: الرقمان المتشابهان يخرجانك وتتحرك بهما (دون رمية إضافية). بعد المحاولة الثالثة الفاشلة ادفع ٥٠ وتحرّك. تبقى تحصّل الإيجار ويمكنك التبادل."),
 ("Trading","التبادل",
  "Players may swap properties, cash and free cards on any terms. A site can only be traded when its colour set has no buildings. Whoever receives a mortgaged property pays the Bank 10% of its mortgage value.",
  "يمكن للاعبين تبادل العقارات والنقود وبطاقات الخروج بأي شروط. لا تُتبادل الأرض إلا إذا خلت مجموعتها من المباني. من يستلم عقارًا مرهونًا يدفع للبنك ١٠٪ من قيمة رهنه."),
 ("Debt & bankruptcy","الديون والإفلاس",
  "If you owe more cash than you have, sell buildings and mortgage property to raise it. If you still can't pay, you are bankrupt. Owing a player: they get your cash, property and cards; your buildings go back to the Bank. Owing the Bank: your property returns to the Bank unmortgaged.",
  "إذا كان عليك أكثر مما تملك نقدًا فبِع المباني وارهن العقارات. إن عجزت بعدها تُعلن إفلاسك. إذا كان الدين للاعب يأخذ نقودك وعقاراتك وبطاقاتك، وتعود مبانيك للبنك. وإذا كان للبنك تعود عقاراتك إليه دون رهن."),
]

PRINT = [("Rules","القواعد","1–2","1"),("Board tiles","أجزاء اللوحة","3–6","1"),
         ("Money: 1 & 5","النقود: ١ و٥","7","2"),("Money: 10 & 20","النقود: ١٠ و٢٠","8","4"),("Money: 50 & 100","النقود: ٥٠ و١٠٠","9","4"),("Money: 500","النقود: ٥٠٠","10","1"),
         ("Title deeds + backs","صكوك الملكية + الظهر","11–16","1"),("Chance cards + backs","بطاقات الحظ + الظهر","17–18","1"),("Community Fund cards + backs","بطاقات صندوق المجتمع + الظهر","19–20","1"),("Tokens, houses, hotels","القطع والمنازل والفنادق","21","1")]
def full_rules_page():
    if MODE == "ar":
        items = "".join(f'<div class="ri"><h4 class="ar">{ar}</h4><p class="ar">{tar}</p></div>' for en, ar, ten, tar in FULL_RULES)
    else:
        items = "".join(f'<div class="ri"><h4>{en}{"" if MODE=="en" else f" · <span class=ar>{ar}</span>"}</h4><p>{ten}</p>{"" if MODE=="en" else f"<p class=ar>{tar}</p>"}</div>' for en, ar, ten, tar in FULL_RULES)
    return f'<section class="page rules full m{MODE}"><h3 style="margin-top:0">{T("Full rules","القواعد الكاملة","dot")}</h3><div class="rgrid">{items}</div></section>'
def rules_page():
    if MODE == "ar":
        items = "".join(f'<div class="ri"><h4 class="ar">{ar}</h4><p class="ar">{tar}</p></div>' for en, ar, ten, tar in RULES)
        prow = "".join(f'<tr><td class="ar">{ar}</td><td>{a(pg)}</td><td>×{a(n)}</td></tr>' for en, ar, pg, n in PRINT)
        ph = '<tr><th class="ar">العنصر</th><th class="ar">الصفحة</th><th class="ar">النسخ</th></tr>'
        head = f'<h1 class="ark">{TITLE_AR}</h1><div class="sub ar">القواعد السريعة ودليل الطباعة · ٢–٦ لاعبين · نردان</div>'
    else:
        items = "".join(f'<div class="ri"><h4>{en}{"" if MODE=="en" else f" · <span class=ar>{ar}</span>"}</h4><p>{ten}</p>{"" if MODE=="en" else f"<p class=ar>{tar}</p>"}</div>' for en, ar, ten, tar in RULES)
        prow = "".join(f'<tr><td>{en}{"" if MODE=="en" else f" · <span class=ar>{ar}</span>"}</td><td>{pg}</td><td>×{n}</td></tr>' for en, ar, pg, n in PRINT)
        ph = f'<tr><th>{T("Item","العنصر","dot")}</th><th>{T("Pages","الصفحات","dot")}</th><th>{T("Copies","النسخ","dot")}</th></tr>'
        head = f'<h1>{TITLE_EN}</h1>{"" if MODE=="en" else f"<h1 class=ark style=font-size:20pt>{TITLE_AR}</h1>"}<div class="sub">Quick rules &amp; print guide · 2–6 players · two dice{"" if MODE=="en" else " · <span class=ar>القواعد السريعة ودليل الطباعة</span>"}</div>'
    need = T("You also need: two dice, scissors, tape. Print at 100% (no “fit to page”) on A4.","تحتاج أيضًا: نردين، مقص، شريط لاصق. اطبع بحجم ١٠٠٪ على ورق A4 دون تصغير.")
    return f'''<section class="page rules m{MODE}"><div class="rhead"><svg class="rsky" viewBox="0 0 100 70">{VIG[500]("#00463c")}</svg><div>{head}</div></div>
      <div class="rgrid">{items}</div><h3>{T("Print guide","دليل الطباعة","dot")}</h3><table class="pt">{ph}{prow}</table><div class="need">{need}</div></section>'''

# ======================= ASSEMBLE =======================
deeds = []
for color, _, house, props in G:
    for en, ar, price, rents in props:
        deeds.append(deed(color, en, ar, price, rents, house, light=color in ("#7fc6e8", "#f3d21c")))
deeds += [special("st", e, x, "train") for e, x in STATIONS]
deeds += [special("ut", e, x, i) for e, x, i in UTILS]
# mortgaged backs, same order as the fronts: (band colour, en, ar, price)
backs = [deed_back(color, en, ar, price) for color, _, _, props in G for en, ar, price, _ in props]
backs += [deed_back("#00463c", e, x, 200) for e, x in STATIONS] + [deed_back("#00463c", e, x, 150) for e, x, _ in UTILS]

D = {d[0]: d for d in DENOMS}
cut = T("✂ Cut along the outer border · print at 100% on A4", "✂ قصّ على الحدود الخارجية · اطبع بحجم ١٠٠٪ على ورق A4", "dot")
bnote = T("Deed backs (mortgaged side) · print on the reverse of the previous page, flip on long edge", "ظهر الصكوك (وجه الرهن) · اطبعها خلف الصفحة السابقة، قلب على الحافة الطويلة", "dot")
money_pages = [[1]*6 + [5]*6, [10]*6 + [20]*6, [50]*6 + [100]*6, [500]*12]
pages = [rules_page(), full_rules_page()] + board_pages()
for pg in money_pages:
    pages.append(f'<section class="page money"><div class="grid">{"".join(note(*D[v]) for v in pg)}</div><div class="cut">{cut}</div></section>')
for i in range(0, len(deeds), 12):
    pages.append(f'<section class="page deeds"><div class="dgrid">{"".join(deeds[i:i+12])}</div></section>')
    pages.append(f'<section class="page deeds"><div class="dgrid bk">{"".join(backs[i:i+12])}</div><div class="cut">{bnote}</div></section>')
pages += card_pages("ch") + card_pages("cc") + [tokens_page()]
RULES_ONLY = "rules" in sys.argv[2:]  # `kit.py both rules` -> just the two rules pages (the game's How-to-play PDF)
if RULES_ONLY: pages = pages[:2]

EXTRA = open(HERE + "kit.css").read().replace("@F@", F).replace("@RK@", RK)
lang = 'lang="ar"' if MODE == "ar" else 'lang="en"'
title = {"en": "Riyal Estate - Print and Play Kit", "ar": "عقارات - نسخة قابلة للعب", "both": "Riyal Estate - Bilingual Print and Play Kit"}[MODE]
html = f'<!DOCTYPE html><html {lang}><head><meta charset="utf-8"><title>{title}</title><style>{css}{EXTRA}</style></head><body class="m{MODE}">{"".join(pages)}</body></html>'
pathlib.Path(f"{HERE}kit_{MODE}{'_rules' if RULES_ONLY else ''}.html").write_text(html)
print(MODE, len(pages), "pages")
