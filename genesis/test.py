from playwright.sync_api import sync_playwright
import os,subprocess,time,urllib.request as u,json
addr='http://127.0.0.1:8129'
proc=subprocess.Popen(['node','server.js'])
try:
 time.sleep(.5)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
  for w,h,r in [(1366,800,True),(390,844,True),(360,800,False)]:
   c=b.new_context(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500,reduced_motion='reduce' if r else 'no-preference')
   t=c.new_page();t.set_default_timeout(11000);errors=[]
   t.on('pageerror',lambda e:errors.append(str(e)[:220]));t.on('console',lambda m:print(m.text[:170],flush=True) if m.type=='error' else None)
   def tap(sel):t.locator(sel).tap() if w<500 else t.locator(sel).click()
   def wait(expr):
    for _ in range(120):
     if t.evaluate(expr):return
     t.wait_for_timeout(100)
    raise Exception([expr,errors])
   t.goto(addr);wait('ready');t.screenshot(path='start%d.jpg'%w)
   tap('#actions button:first-child');wait('phase==="square"')
   for s in ['#water','#bread']:
    tap(s);wait('phase==="near"');tap('#actions button:last-child');wait('phase==="square"||room==="cafe"')
   wait('room==="cafe"')
   if w<500:t.touchscreen.tap(w*.5,h*.35)
   else:t.mouse.click(w*.5,h*.3)
   wait('room==="roof"');tap('#actions button:last-child');tap('#actions button:last-child');wait('S.solved');tap('#actions button:last-child');wait('room==="garden"')
   tap('#desk');t.get_by_text('Offer a hypothesis').click();t.fill('textarea','A test with one clock');t.get_by_text('Prepare public draft').click()
   assert t.locator('dialog a').first.get_attribute('href').startswith('https://github.com/toromoor/-widen-open-connection/issues/new?')
   tap('#close');tap('#muse');t.get_by_text('Test a cause').click();t.get_by_text('Mute fire').click();assert 'Trial 1' in t.inner_text('dialog');tap('#close')
   tap('#share');assert '/night/1' in t.inner_text('dialog');tap('#close')
   t.goto(addr+'/work/1');wait('room==="garden"');t.wait_for_timeout(1000);t.screenshot(path='work%d.jpg'%w)
   assert not errors,errors
   print(w,h,'PASS square, two observations, cafe, roof, court, GitHub draft, Muse, share, direct work',flush=True);c.close()
finally:proc.terminate();proc.wait()
