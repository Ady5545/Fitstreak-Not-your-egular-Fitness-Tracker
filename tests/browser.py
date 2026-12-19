from playwright.sync_api import sync_playwright
import datetime as dt
import traceback,os
URL=os.getenv('URL','http://localhost:5173/')
def run(browser,width):
    context=browser.new_context(reduced_motion='reduce',viewport={'width':width,'height':812 if width<600 else 900},is_mobile=width<600,has_touch=width<600,locale='en-US',timezone_id='Asia/Kolkata')
    def openpage():
        p=context.new_page()
        p.set_default_timeout(3500)
        p.on('pageerror',lambda e:print('PAGE ERROR',e))
        p.goto(URL)
        p.locator('.goal').wait_for()
        return p
    p=openpage()
    def day(n=0):
        return (dt.date.fromisoformat(p.evaluate("new Intl.DateTimeFormat('sv-SE').format(new Date())"))-dt.timedelta(days=n)).isoformat()
    def click(label):
        p.get_by_role('button',name=label,exact=True).first.click()
    def radio(label):
        p.get_by_role('radio',name=str(label),exact=True).check()
    def minutes(n):
        p.locator('[name=minutes]').fill(str(n))
    def done():
        p.locator('dialog').wait_for(state='detached')
    def layout():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    def log(kind,n,ago,e=4):
        click('Log activity')
        radio(kind)
        p.locator('[name=date]').fill(day(ago))
        minutes(n)
        radio(e)
        click('Save activity')
        done()
    def totals(n,days,pct):
        p.locator('progress').wait_for()
        assert p.locator('.number').inner_text().split()[0]==str(n),p.locator('.number').inner_text()
        assert p.locator('.count').inner_text().strip().startswith(str(days)+' ')
        assert str(pct)+'%' in p.locator('.progress').inner_text()
        assert p.locator('.lap strong').text_content()==str(n)+'min'
        layout()
    def alerts():
        assert 'No activity logged for 3 days. Time to move!' in p.locator('.hint').text_content()
        assert 'You’re 120 minutes short of this week’s goal.' in p.locator('.heroText').text_content()
    try:
        layout()
        click('Set goal')
        minutes(300)
        click('Save goal')
        done()
        click('Log activity')
        click('Save activity')
        assert p.locator('input:invalid').count()>0
        radio('Cycling')
        radio(4)
        minutes(-1)
        click('Save activity')
        assert p.locator('[name=minutes]:invalid').count()==1
        minutes(0)
        click('Save activity')
        assert p.locator('dialog [role=alert]').count()==1
        minutes(12)
        p.locator('[name=date]').fill(day(-1))
        click('Save activity')
        assert p.locator('[name=date]:invalid').count()==1
        click('Cancel')
        log('Sports',90,7,3)
        log('Walking',45,6,3)
        log('Cycling',60,4)
        log('Walking',15,4,2)
        log('Sports',60,3,5)
        print(width,'F1 PASS')
        totals(180,3,60)
        alerts()
        assert p.locator('.legend b').all_text_contents()==['60 min']*3
        print(width,'F5 F6 PASS')
        click('Coach')
        assert '50 XP' in p.locator('.level').inner_text()
        assert p.locator('.path .done').count()==2
        p.get_by_text('How this works').click()
        assert 'Local k-NN' in p.locator('.coach details').inner_text()
        click('Close coach')
        print(width,'Coach PASS')
        p.reload()
        p.get_by_role('button', name='Edit goal').wait_for()
        totals(180,3,60)
        p.close()
        p=openpage()
        click('History')
        p.locator('.rec-row').first.wait_for()
        layout()
        assert p.locator('time').evaluate_all('nodes=>nodes.map(n=>n.dateTime)')==[day(n) for n in [3,4,4,6,7]]
        print(width,'F2 PASS')
        p.locator('select').select_option(label='Cycling')
        p.get_by_label('From',exact=True).fill(day(4))
        p.get_by_label('To',exact=True).fill(day(4))
        assert p.locator('.rec-row').count()==1
        p.get_by_label('To',exact=True).fill(day(5))
        p.get_by_role('alert').wait_for()
        click('Clear filters')
        assert p.locator('.rec-row').count()==5
        print(width,'F4 PASS')
        click('Overview')
        log('Cycling',30,0)
        totals(210,4,70)
        assert 'No activity logged' not in p.locator('.hint').text_content()
        click('History')
        click('Edit Cycling')
        minutes(120)
        click('Save changes')
        done()
        click('Overview')
        totals(300,4,100)
        click('History')
        click('Delete Cycling')
        click('Delete activity')
        done()
        click('Overview')
        totals(180,3,60)
        alerts()
        click('Edit goal')
        minutes(150)
        click('Save goal')
        done()
        totals(180,3,120)
        print(width,'F3 PASS')
    except Exception:
        raise
    finally:context.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for w in [int(o) for o in os.getenv('WIDTHS','320,375,1280').split(',')]:run(b,w)
    b.close()
