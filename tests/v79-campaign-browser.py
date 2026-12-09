from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).resolve().parents[1]; S=R/'tests/screens-v79';S.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,offline=True,locale='en-US');p=ctx.new_page();p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));requests=[];p.on('request',lambda r:requests.append(r.url));out={'levels':[],'layouts':[]};cdp=ctx.new_cdp_session(p)
 def load(store=None,old=False):
  p.goto('about:blank');html=(R/('baseline/cut-and-sort-v7.4.1.html' if old else 'dist/cut-and-sort-v7.9.html')).read_text();pre='<script>window.__store='+json.dumps(store or {},ensure_ascii=True).replace('</','<\\/')+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__store[k]||null,setItem:(k,v)=>window.__store[k]=v}})</script>';p.set_content(html.replace('<script>',pre+'<script>',1));p.wait_for_function('window.CS5!==undefined');p.evaluate('()=>{profile.settings.motion=true;profile.settings.graphics="2d";profile.settings.sound=false;renderHome();}')
 def shot(s):p.screenshot(path=str(S/f'v79-{s}.png'),animations='disabled')
 def swipe(id):
  tool=id.split(':')[0] if ':' in id else 'blade'
  if p.locator(f'[data-tool={tool}]').count():p.locator(f'[data-tool={tool}]').click()
  coords=p.evaluate('''id=>{let {g,layout}=CS5.get(),a=g.actions.find(a=>a.id===id),q=CS5.endpoints(a),r=document.querySelector('#board').getBoundingClientRect();return q.map(([x,y])=>[r.left+layout.x+x*layout.cell,r.top+layout.y+y*layout.cell])}''',id)
  prev=p.evaluate('CS5.get().run.used');expected=p.evaluate('''id=>{let {g,s}=CS5.get(),z=JSON.parse(JSON.stringify(s));CS5.apply(g,z,g.actions.find(a=>a.id===id));return z}''',id)
  for typ,pts in [('touchStart',[coords[0]]),('touchMove',[coords[1]]),('touchEnd',[])]:cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':y} for x,y in pts]})
  assert p.evaluate('CS5.get().run.used')==prev+1,(id,coords,p.evaluate('CS5.get().run.used'),prev)
  assert p.evaluate('CS5.get().s')==expected,('wrong line',id,coords)
 def solve():
  g=p.evaluate('CS5.get().g')
  for id in g['solution']:swipe(id)
  assert p.evaluate('CS5.get().run.status')=='win';p.wait_for_selector('#sheet[data-kind="win"] .resultPrimary');return g
 load();assert p.evaluate('profile.settings.lang')=='en';out['localeAuto']=True;assert p.locator('#sheet').get_attribute('data-kind')=='tutorial';shot('welcome');p.locator('.sheetClose').click()
 for lang in ['en','ru']:
  for w,h in [(320,568),(360,800),(390,844),(430,932),(768,1024),(844,390)]:
   p.set_viewport_size({'width':w,'height':h});p.evaluate('l=>{profile.settings.lang=l;renderHome()}',lang)
   play=p.locator('#play').bounding_box();assert play and play['x']>=-1 and play['x']+play['width']<=w+1,(lang,w,play)
   overflow=p.locator('#home').evaluate('e=>e.scrollWidth-e.clientWidth');assert overflow<=2,(lang,w,overflow)
   if h>=568:assert play['y']+play['height']<=h+1,(lang,w,play)
   assert p.locator('#graphicsSwitch button').count()==1
   assert p.locator('#graphicsToggle').bounding_box()['width']<=85
   if h>=568:
    nav=p.locator('.bottomNav').bounding_box();assert nav['y']+nav['height']<=h+1,(lang,w,nav)
   for label in p.locator('.navItem b,.homeModes button b').all():
    assert label.evaluate('e=>{let r=e.getBoundingClientRect(),b=e.closest("button").getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.bottom<=b.bottom+1}'),(lang,w,label.inner_text())
   out['layouts'].append({'lang':lang,'w':w,'h':h,'playBottom':round(play['y']+play['height'],1)})
   if w==320 or w==390:shot(f'home-{lang}-{w}')
 p.set_viewport_size({'width':390,'height':844});p.evaluate('profile.settings.lang="en";profile.settings.graphics="low";renderHome()');p.click('#graphicsToggle');assert p.evaluate('profile.settings.graphics')=='2d';p.click('#graphicsToggle');assert p.evaluate('profile.settings.graphics')=='low';p.click('#graphicsToggle');assert p.evaluate('profile.settings.last3d')=='low';out['graphicsPreference']=True
 p.evaluate('profile.ads.wins=30;profile.ads.last=0;profile.settings.lang="en";renderHome()');p.click('#play');assert p.evaluate('CS5.get().run.lv')==0;assert p.evaluate('CS5.get().run.hint')!=None;assert p.locator('#sheet').get_attribute('data-kind')=='tutorial';shot('first-tip');p.locator('.sheetClose').click();shot('first-cut')
 for i in range(30):
  assert p.evaluate('CS5.get().run.lv')==i
  if i>=10:p.evaluate('profile.ads.last=Date.now()')
  if p.locator("#modal.open").count():
   assert p.locator("#sheet").get_attribute("data-kind")=="tutorial";shot(f"tip-{i+1}");p.locator(".sheetClose").click()
  assert p.locator("#note").inner_text()==""
  g=solve();assert p.evaluate('profile.worldNext')==i+1
  if i+1 in [1,3,5,10,16,20,30]:assert p.locator('.introMilestone').count()==0;shot(f'win-{i+1}')
  if i<10:assert p.locator('#sheet').get_attribute('data-kind')=='win'
  assert p.evaluate('CS5.get().run.gain') == (5 if i<5 else 10)+(100 if i==15 else 0),(i,p.evaluate('CS5.get().run.gain'));out['levels'].append({'level':i+1,'moves':g['par'],'ice':bool(g.get('ice')),'lab':bool(g.get('lab'))});print('passed',i+1,flush=True)
  p.locator('.resultPrimary').click()
 assert p.evaluate('profile.metrics.counts.tutorial_complete')==1
 assert p.evaluate('analyticsExport().summary.wins')==30
 assert p.evaluate('Object.keys(profile.quality.early).length')==30
 assert p.evaluate('profile.quality.early[1].win')==1
 assert p.evaluate('profile.quality.early[30].win')==1
 assert p.evaluate('profile.quality.money.earn')>=375
 out['analyticsEarlyCampaign']=True
 assert p.evaluate('profile.metrics.counts.milestone_30')==1
 if p.locator('#modal.open').count():p.locator('.sheetClose').click()
 out['progress']=p.evaluate('profile.worldNext');out['milestones']=True
 p.evaluate('profile.worldNext=0;profile.next=0;profile.ads.last=0;CS5.start("adventure",2,12017+2*971,"test-early",false);$runtime.run.status="lose";$runtime.run.lossBreakPending=true;lossModal()');assert p.locator('#sheet').get_attribute('data-kind')=='lose';out['earlyLossNoAd']=True
 p.evaluate('profile.worldNext=10;profile.ads.last=0;CS5.start("adventure",10,12017+10*971,"test-late",false);$runtime.run.status="lose";$runtime.run.lossBreakPending=true;lossModal()');assert p.locator('#sheet').get_attribute('data-kind')=='demoAd';p.locator('.sheetClose').click();assert p.locator('#sheet').get_attribute('data-kind')=='lose';out['lateLossAd']=True
 p.evaluate('home();profile.worldNext=30;profile.coins=4321;profile.settings.lang="ru";persist()');store=p.evaluate('window.__store');load(store);assert p.evaluate('profile.coins')==4321 and p.evaluate('profile.worldNext')==30 and p.evaluate('profile.settings.lang')=='ru';out['persistence']=True
 p.set_viewport_size({'width':320,'height':568});p.evaluate('profile.settings.lang="en";renderHome()')
 for id in ['events','homeCoin','settingsHome','levels','collection','factory']:
  p.click('#'+id);assert p.locator('#sheet').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),id;shot('en-small-'+id);p.locator('.sheetClose').click()
 out['englishModals']=6;out['pageErrors']=errors;out['externalRequests']=[x for x in requests if x.startswith(('http:','https:'))];assert not errors,errors;assert not out['externalRequests'];(R/'tests/v79-browser.json').write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2));b.close()
