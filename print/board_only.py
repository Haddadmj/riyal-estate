import os; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"  # this folder
from playwright.sync_api import sync_playwright
SIZES = {"A3": (297, 420, 287), "50cm": (506, 506, 500)}  # page w,h (mm), board size (mm)
LANG = {"both": "Bilingual"}
with sync_playwright() as p:
    b = p.chromium.launch()
    for m, ln in LANG.items():
        for sz, (W, H, S) in SIZES.items():
            pg = b.new_page()
            pg.goto(f"file://{HERE}kit_{m}.html"); pg.wait_for_timeout(600)
            note = {"A3": "Print on A3 at 100% · 250–300 gsm matte card recommended",
                    "50cm": "50 × 50 cm · 3 mm bleed · print on rigid board (foam board / PVC / chipboard)"}[sz]
            pg.evaluate(f"""() => {{
              const bd = document.querySelector('.board').outerHTML;
              document.body.innerHTML = `<div id=wrap>${{bd}}</div><div id=nt>{note}</div>`;
              const st = document.createElement('style');
              st.textContent = `@page{{size:{W}mm {H}mm;margin:0}} html,body{{margin:0}}
                .page{{display:none}} #wrap{{position:absolute;left:{(W-S)/2}mm;top:{(H-S)/2 if sz=='50cm' else 10}mm;width:{S}mm;height:{S}mm}}
                #wrap .board{{zoom:{S/380:.5f}}}
                #nt{{position:absolute;left:0;right:0;top:{S+16 if sz=='A3' else H-2.5}mm;text-align:center;font:600 8pt Cairo;color:#999;{'' if sz=='A3' else 'display:none'}}}`;
              document.head.appendChild(st);
            }}""")
            pg.wait_for_timeout(500)
            out = f"{HERE}Riyal_Estate_Board_{ln}_{sz}.pdf"
            pg.pdf(path=out, width=f"{W}mm", height=f"{H}mm", print_background=True, prefer_css_page_size=True)
            pg.close(); print(out)
    b.close()
