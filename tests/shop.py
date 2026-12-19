"""Run against a Vite preview with Python Playwright."""
import os
from playwright.sync_api import sync_playwright,expect
from datetime import date,timedelta

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in [(320,568),(390,844),(667,375),(1280,900)]:
        p=b.new_page(viewport={'width':width,'height':height},has_touch=width<800,is_mobile=width<800,color_scheme='dark' if width==390 else 'light',reduced_motion='reduce' if width==320 else 'no-preference')
        p.set_default_timeout(6000)
        p.goto(os.getenv('URL','http://localhost:4221/'))
        p.locator('.goal').wait_for()
        def shop():
            p.get_by_role('button',name='Coach',exact=True).click()
            p.locator('.shopOpen').click()
            p.locator('.wardrobe').wait_for()
        def item(name):
            p.locator('.rack button').filter(has_text=name).click()
        def balance(n):
            expect(p.locator('.shopTop b')).to_have_text(str(n)+' XP')
        shop()
        item('Blueberry')
        expect(p.locator('.buy button')).to_be_disabled()
        balance(0)
        entries=[dict(id=str(i),date=str(date.today()-timedelta(days=i)),activity='Walking',energy=4,created=i,minutes=20) for i in range(5)]
        p.evaluate("(entries)=>localStorage.setItem('fitstreak:v1',JSON.stringify({entries,version:1,goal:300}))",entries)
        p.reload()
        shop()
        balance(70)
        item('Mint chip')
        balance(70)
        p.locator('.buy button').click()
        balance(50)
        p.get_by_text('Accessories',exact=True).click()
        item('Headphones')
        p.locator('.buy button').click()
        balance(25)
        assert p.locator('.stage .skin-2').count()==1
        assert p.locator('.wardrobe').evaluate("e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1")
        if os.getenv('SHOT'):
            p.wait_for_timeout(850)
            p.screenshot(path='/workspace/shop'+str(width)+'.png')
        p.keyboard.press('Escape')
        p.locator('.wardrobe').wait_for(state='detached')
        assert p.locator('.dashBanner .skin-2').is_visible()
        p.get_by_role('button',name='Close coach').click()
        outfit='.coachButton:visible .skin-2[data-gear="8"]'
        expect(p.locator(outfit)).to_be_visible()
        p.reload()
        expect(p.locator(outfit)).to_be_visible()
        shop()
        balance(25)
        assert p.locator('.stage .skin-2').count()==1
        p.get_by_text('Accessories',exact=True).click()
        item('No gear')
        p.locator('.buy button').click()
        item('Headphones')
        p.locator('.buy button').click()
        balance(25)
        expect(p.locator('.buy button')).to_be_disabled()
        print(width,'PASS')
        p.close()
