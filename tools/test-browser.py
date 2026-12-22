"""Open the packed HTML in headless Chrome and exercise it. Optional.

pip install playwright pillow
python3 tools/test-browser.py <theme>      (CHROMIUM=/path/to/chrome to use an installed one)
"""
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
from io import BytesIO
from pathlib import Path
import json, os, sys
root = Path(__file__).resolve().parent.parent
theme = sys.argv[1]
info = json.loads((root/'themes'/theme/'theme.json').read_text(encoding='utf8'))
if 'extends' in info:
    info = {**json.loads((root/'themes'/info['extends']/'theme.json').read_text(encoding='utf8')), **info}
url = (root/'dist'/theme/(info['name']+'.html')).as_uri()
letter = info.get('type', {}).get('w', 6)
middle = 2562 if letter == 6 else 2560
# Canvas width at 1920 after one press of D: 8 px cells by default, 6 px cells in other sizes.
large = 1440 if letter == 6 else 320*letter
study = root/'study'/theme
study.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True,
        args=['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':3840,'height':1080})
    page.set_default_timeout(90000)
    errors, external = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: external.append(r.url) if r.url.startswith('http') else None)
    page.goto(url+'?still=0')
    def shot(name):
        return Image.open(BytesIO(page.screenshot(path=str(study/f'browser-{name}.png')))).convert('RGB')
    same = lambda a, b: ImageChops.difference(a, b).getbbox() is None
    for view, canvas in [(3840,3840),(2560,middle),(1920,1920)]:
        page.set_viewport_size({'width':view,'height':1080})
        page.wait_for_selector(f'canvas[data-ready="{canvas}"]')
        page.wait_for_timeout(200)
        w, shown, left = page.evaluate('(()=>{const c=document.querySelector("canvas"),r=c.getBoundingClientRect();return [c.width,r.width,r.left]})()')
        assert w == canvas and abs(shown-canvas) < .05 and abs(left-(view-canvas)/2) < .05, (w, shown, left)
        still = shot(view)
        assert still.getextrema() != ((0,0),)*3
        print('ok', view)
    for spot in [(300,300),(960,540),(1700,900)]:
        page.mouse.move(*spot)
    assert same(still, shot('hover')), 'passar o mouse não pode alterar a cena'
    # theme.json may say where a 1920 px click works ("click") and where it must not ("quiet").
    if 'quiet' in info:
        page.mouse.click(*info['quiet'])
        assert same(still, shot('quiet')), 'clique fora das áreas ativas mudou a cena'
    page.mouse.click(*info.get('click', [844, 599]))
    assert same(still, shot('click')) != info.get('interactive', False)
    page.keyboard.press('h')
    page.locator('#fps').click()
    assert page.locator('#fps').inner_text() == '15 fps'
    page.keyboard.press('d')
    page.wait_for_function('document.querySelector("canvas").width==='+str(large))
    page.keyboard.press('h')
    assert page.locator('aside').is_hidden()
    before = shot('paused')
    page.keyboard.press('Space'); page.wait_for_timeout(900); page.keyboard.press('Space')
    assert not same(before, shot('moving'))
    assert not errors and not external, (errors, external)
    browser.close()
print('Três resoluções, mouse, controles e animação passaram')
