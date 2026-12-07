import sys
from playwright.sync_api import sync_playwright
src,dst=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(); pg.goto("file://"+src); pg.wait_for_timeout(800)
    pg.pdf(path=dst,format="A4",print_background=True,prefer_css_page_size=True); b.close()
