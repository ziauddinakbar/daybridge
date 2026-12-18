import shutil
from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(permissions=['clipboard-read','clipboard-write'])
 p.set_default_timeout(3000)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.goto(url)
 print(errors,p.inner_text('#summary'))
 for w in [320,375,768,1280]:
  p.set_viewport_size({'width':w,'height':970})
  assert p.evaluate('document.body.scrollWidth')==w
 p.click('#team');p.click('#remember')
 p.fill('#date','2027-01-12')
 p.click('#add');p.fill('input[type=search]','Tokyo');p.click('#list button')
 p.select_option('#duration','90')
 p.locator('.hours').last.click()
 p.select_option('#start','1080')
 assert p.is_disabled('#apply')
 p.select_option('#start','1320');p.select_option('#end','360')
 p.click('#apply');p.click('#best')
 print(p.inner_text('footer'))
 assert 'everyone' in p.inner_text('#status')
 p.locator('.track').first.press('ArrowRight')
 p.click('#share')
 link=p.evaluate('navigator.clipboard.readText()')
 assert link.startswith('https://ziauddinakbar.github.io/daybridge/#')
 target=url+'#'+link.split('#')[1]
 q=b.new_page()
 q.goto(target)
 assert q.inner_text('#rows')==p.inner_text('#rows')
 assert q.inner_text('#summary')==p.inner_text('#summary')
 p.goto(target)
 p.wait_for_selector('#notice')
 p.goto(url)
 p.wait_for_selector('.hours')
 p.reload()
 assert p.locator('.hours').count()==3
 p.goto(target)
 p.wait_for_selector('#notice')
 p.click('#team');p.click('#remember')
 p.goto(url)
 p.reload()
 assert '22:00' in p.locator('.hours').last.inner_text()
 assert p.input_value('#duration')=='90'
 p.click('#team');p.click('#forget')
 p.reload()
 assert p.locator('.hours').count()==3
 p.goto(url+'#%')
 p.wait_for_selector('#notice')
 assert 'Invalid' in p.inner_text('#notice')
 with p.expect_download() as dl:p.click('#save')
 assert 'BEGIN:VEVENT' in dl.value.path().read_text()
 assert not errors,errors
 print('PASS',url)
