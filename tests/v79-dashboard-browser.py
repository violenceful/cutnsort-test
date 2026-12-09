from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).resolve().parents[1]; S=R/'tests/screens-v79-dashboard';S.mkdir(exist_ok=True)
html=(R/'dist/cut-and-sort-v7.9.html').read_text(); old=(R/'dist/cut-and-sort-v7.8.html').read_text(); out={'layouts':[]};errors=[];requests=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,offline=True,locale='en-US');p=ctx.new_page();p.set_default_timeout(5000);p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:requests.append(r.url))
 def load(src,store=None):
  p.goto('about:blank');pre='<script>window.__store='+json.dumps(store or {},ensure_ascii=True).replace('</','<\\/')+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__store[k]||null,setItem:(k,v)=>window.__store[k]=v}})</script>';p.set_content(src.replace('<script>',pre+'<script>',1));p.wait_for_function('window.CS5!==undefined');p.evaluate('()=>{profile.settings.sound=false;profile.tipSeen.welcome=true;closeModal();}')
 load(old);p.evaluate('()=>{profile.coins=4321;profile.worldNext=50;profile.metrics.counts.win=123;profile.unlockedModes=["zen"];persist();}');store=p.evaluate('window.__store');load(html,store);assert p.evaluate('profile.coins')==4321 and p.evaluate('profile.worldNext')==50 and p.evaluate('profile.metrics.counts.win')==123 and p.evaluate('profile.quality.money.earn')==0;out['migration']=True
 p.evaluate('()=>{for(let i=0;i<300;i++)track("earn",{source:"test",amount:5});track("spend",{source:"test",amount:50});track("start",{mode:"adventure",lv:0});track("win",{mode:"adventure",lv:0});analyticsFrame(16,3);analyticsFrame(40,5);analyticsError("script");}');assert p.evaluate('profile.log.length')==250;assert p.evaluate('profile.quality.money.earn')==1500;assert p.evaluate('profile.quality.early[1].win')==1;out['boundedLogAndTotals']=True
 for lang in ['en','ru']:
  for w,h in [(320,568),(360,800),(390,844),(430,932),(768,1024),(844,390)]:
   p.set_viewport_size({'width':w,'height':h});p.evaluate('l=>{profile.settings.lang=l;renderHome();analyticsPanel()}',lang)
   assert p.locator('#sheet').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(lang,w)
   for e in p.locator('.qualityStats>div').all():assert e.evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(lang,w,e.inner_text())
   assert p.locator('.sheetClose').bounding_box()['width']>=44
   exp=json.loads(p.locator('#metricsExport').input_value());assert exp['version']=='7.9.0' and exp['scope']=='local_device_only';assert exp['quality']['money']['earn']==1500;assert exp['quality']['errors']['script']==1
   out['layouts'].append([lang,w,h]);
   if w in [320,390]:p.screenshot(path=str(S/f'dashboard-{lang}-{w}.png'))
   p.locator('.sheetClose').click()
 store=p.evaluate('window.__store');load(html,store);assert p.evaluate('profile.quality.money.earn')==1500 and p.evaluate('profile.quality.early[1].win')==1;out['persistedQuality']=True
 # actual web demo ad from shop; distinguish demo from native in aggregate.
 p.click('#homeCoin');p.click('#shopAdButton');p.locator('#sheet .sheetActions .primary').click();assert p.evaluate('profile.coins')==4371;assert p.evaluate('profile.quality.ads.demo_rewarded_shop.reward')==1;out['realUIAdDemoEvent']=True
 out['pageErrors']=errors;out['externalRequests']=[x for x in requests if x.startswith(('http:','https:'))];assert not errors,errors;assert not out['externalRequests'];b.close()
(R/'tests/v79-dashboard.json').write_text(json.dumps(out,indent=2));print(json.dumps(out))
