from playwright.sync_api import sync_playwright
import os,subprocess,time,json
addr=os.getenv('SITE','http://127.0.0.1:8130')
remote=addr.startswith('https')
p=None if remote else subprocess.Popen(['node','server.js'],env=dict(os.environ,PORT='8130'))
time.sleep(.5)
prefix='prod-' if remote else 'dev-'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME'),proxy={'server':os.environ['HTTPS_PROXY']} if remote and os.getenv('HTTPS_PROXY') else None)
  for w,h,reduced in [(390,844,True),(1366,800,False),(360,780,False)]:
   c=b.new_context(viewport=dict(width=w,height=h),has_touch=w<600,is_mobile=w<600,reduced_motion='reduce' if reduced else 'no-preference')
   t=c.new_page();t.set_default_timeout(30000)
   err=[];t.on('pageerror',lambda e:err.append(str(e)[:155]));t.on('console',lambda m:print(m.text[:180]) if m.type=='error' else None)
   def tap(sel):
    el=t.locator(sel);el.tap() if w<600 else el.click()
   def wait(x):
    for i in range(180):
     if t.evaluate(x):return
     t.wait_for_timeout(150)
    raise Exception([x,err,t.inner_text('footer')])
   t.goto(addr+'/loom/95989661e6f4d5f39002a494')
   wait('ready&&loom.loaded');print(w,t.inner_text('footer'));assert t.evaluate("loom.id==='95989661e6f4d5f39002a494'")
   t.wait_for_timeout(400);t.screenshot(path=prefix+str(w)+'.jpg',quality=93)
   if reduced:
    a=t.screenshot();t.wait_for_timeout(200);assert a==t.screenshot()
   tap('#sound');wait('enabled');tap('#sound')
   el=t.locator('#harp').bounding_box()
   if w<600:t.touchscreen.tap(el['x']+el['width']/24,el['y']+5)
   else:
    t.locator('#harp div').first.focus();t.keyboard.press('ArrowUp')
   wait('loom.changed');tap('#actions button:last-child');assert 'Sign and publish' in t.inner_text('dialog')
   tap('#close');tap('#muse');assert 'Pitch diversity' in t.inner_text('dialog');tap('#close')
   tap('#actions button:nth-child(2)');t.get_by_text('Enter score 1',exact=True).wait_for();t.get_by_text('Enter score 1',exact=True).click()
   wait('loom.loaded');tap('#share');assert '95989661' in t.inner_text('dialog');tap('#close');tap('#actions button:first-child')
   wait('phase==="gate"');tap('#actions button:first-child');wait('phase==="square"')
   assert not err,err
   print(w,'PASS direct discovery, static mode if requested, audio toggle, touch/keys, preview, Muse, gallery, link, return to souk')
   c.close()
finally:
 if p:p.terminate();p.wait()
