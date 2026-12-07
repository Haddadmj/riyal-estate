# Render vps/icons/icon.svg to the app-install PNGs in vps/public/ with headless Chromium.
# Run from the repo root: print/.venv/bin/python vps/make_icons.py
import os
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__))
svg = open(os.path.join(D, 'icons/icon.svg')).read()
# name, size, corner radius. Maskable and apple-touch stay full-bleed: the OS applies its own mask.
OUT = [('icon-192.png', 192, .22), ('icon-512.png', 512, .22), ('icon-maskable-512.png', 512, 0), ('apple-touch-icon.png', 180, 0)]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    for name, n, r in OUT:
        pg.set_viewport_size({'width': n, 'height': n})
        pg.set_content(f'<style>html,body{{margin:0;background:transparent}}div{{width:{n}px;height:{n}px;border-radius:{r*100}%;overflow:hidden}}svg{{display:block;width:100%;height:100%}}</style><div>{svg}</div>')
        pg.screenshot(path=os.path.join(D, 'public', name), omit_background=True)
        print('wrote', name)
    b.close()
