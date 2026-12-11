"""Run after npm run build: python tests/responsive_playwright.py.
Requires Playwright and Chromium. All AI responses are offline mocks."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

root = Path(__file__).resolve().parents[1]
html = (root / '再想一次_V4_本地预览.html').read_text()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None, args=['--no-sandbox'])
    for width, height in [(320, 568), (375, 667), (390, 844), (430, 932), (768, 1024), (1024, 768), (1440, 900)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width <= 960)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('dialog', lambda d: d.accept())
        page.goto('about:blank')
        page.evaluate("""()=>{const map=new Map;Object.defineProperty(window,'localStorage',{value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()}})}""")
        page.set_content(html, wait_until='domcontentloaded')
        L = page.locator
        def no_overflow():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'Horizontal overflow at {width}'
        def nav(name):
            L(f'[data-page={name}]').click()
            expect(L(f'#{name}')).to_have_class('page active')
            no_overflow()
        L('#choose-student').click()
        no_overflow()
        if width <= 960:
            assert L('.sidebar nav').evaluate('(e)=>getComputedStyle(e).position') == 'fixed'
            assert L('[data-page=new]').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)') >= 10
            assert L('[data-page=new]').bounding_box()['height'] >= 44
        else:
            assert L('.sidebar').evaluate('(e)=>getComputedStyle(e).position') == 'fixed'
        nav('new')
        L('#entry-class summary').click()
        L('#entry-class select[data-field=goal]').select_option('考公')
        expect(L('#entry-class select').nth(2)).to_contain_text('行测')
        no_overflow()
        L('#question').fill('一个班有50人，女生占40%，女生有多少人？')
        L('#my-answer').fill('40')
        L('#correct-answer').fill('20')
        L('#thinking').fill('把比例当成具体数量')
        L('#mistake-form button[type=submit]').click()
        expect(L('#chat')).to_have_class('page active')
        no_overflow()
        L('#summarize-chat').click()
        expect(L('#self-reflect')).to_have_class('page active')
        no_overflow()
        L('#reflection-skip').click()
        expect(L('#result')).to_have_class('page active')
        no_overflow()
        nav('diary')
        nav('report')
        nav('profile')
        L('#switch-role').click()
        L('#choose-teacher').click()
        expect(L('#teacher')).to_have_class('page active')
        no_overflow()
        assert not errors, errors
        print(f'PASS {width}x{height}: student and teacher layout, navigation, reflection')
        page.close()
    browser.close()
