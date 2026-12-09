from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
R=Path(__file__).resolve().parents[1]; S=R/'tests/screens-v76';S.mkdir(exist_ok=True)
old=R/'baseline/cut-and-sort-v7.5.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,offline=True,locale='en-US');p=ctx.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_default_timeout(5000)
 def load(path,store=None):
  p.goto('about:blank');pre='<script>window.__store='+json.dumps(store or {},ensure_ascii=True).replace('</','<\\/')+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__store[k]||null,setItem:(k,v)=>window.__store[k]=v}})</script>';p.set_content(path.read_text().replace('<script>',pre+'<script>',1));p.wait_for_function('window.CS5!==undefined');p.evaluate('()=>{profile.settings.motion=true;profile.settings.sound=false;profile.tipSeen.welcome=true;closeModal();}')
 def catalog(name):
  data=p.evaluate('''()=>{let r={};for(let mode of ['high','2d']){profile.settings.graphics=mode;let c=document.createElement('canvas');c.width=432;c.height=288;let x=c.getContext('2d');x.fillStyle='#fffbf4';x.fillRect(0,0,c.width,c.height);let stats=[];for(let i=0;i<12;i++){let tile=tileArt('#e75f79',i,72);let d=tile.getContext('2d').getImageData(0,0,72,72).data,s=0,n=0,hash=0;for(let j=0;j<d.length;j+=4){if(d[j+3]===255){s+=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2];n++;}for(let k=0;k<4;k++)hash=(Math.imul(hash,31)+d[j+k])|0;}stats.push({material:i,mean:s/n,hash});x.drawImage(tile,(i%6)*72,Math.floor(i/6)*144+15);x.fillStyle='#584073';x.font='12px system-ui';x.fillText(String(i+1),(i%6)*72+30,Math.floor(i/6)*144+105);}r[mode]={stats,png:c.toDataURL()};}return r;}''')
  for mode,v in data.items():(S/f'{name}-{mode}.png').write_bytes(base64.b64decode(v.pop('png').split(',')[1]))
  return data
 load(old); before=catalog('before');p.evaluate('()=>{profile.worldNext=50;profile.coins=4321;profile.factory.level=3;profile.factory.orders=5;profile.settings.lang="en";persist();}');store=p.evaluate('window.__store');load(R/'dist/cut-and-sort-v7.6.html',store);after=catalog('after');info=p.evaluate('profile.settings.graphics="high";CS5.graphicsInfo()');assert p.evaluate('profile.coins')==4321
 changes=[round(b['mean']-a['mean'],2) for a,b in zip(before['high']['stats'],after['high']['stats'])];assert all(c>0 for c in changes),changes;assert [v['hash'] for v in before['2d']['stats']]==[v['hash'] for v in after['2d']['stats']];assert len(set(v['hash'] for v in after['high']['stats']))==12
 p.evaluate('profile.settings.graphics="2d";renderHome()');p.click('#homeCoin');p.locator('[data-perk="capacity"]').click();assert p.evaluate('profile.perks.capacity')==1;assert p.evaluate('profile.coins')==4071
 p.locator('.sheetActions button',has_text='Studio goals').click();assert p.locator('#sheet').get_attribute('data-kind')=='studioGoals';p.locator('[data-goal="journey"]').click();assert p.evaluate('profile.coins')==4246;assert not p.locator('[data-goal="journey"]').count();p.locator('[data-goal="delivery"]').click();assert p.evaluate('profile.coins')==4351;p.screenshot(path=str(S/'goals-en.png'));p.locator('.sheetClose').click();p.click('#factory');assert '5 h' in p.locator('.studioCaption').inner_text();p.screenshot(path=str(S/'factory-en.png'));p.locator('.sheetClose').click();p.click('#homeCoin');p.screenshot(path=str(S/'shop-en.png'));p.locator('.sheetClose').click();store=p.evaluate('window.__store');load(R/'dist/cut-and-sort-v7.6.html',store);assert p.evaluate('profile.coins')==4351;assert p.evaluate('profile.perks.capacity')==1;assert p.evaluate('profile.goalClaims.length')==5
 layouts=[]
 for l in ['en','ru']:
  for w,h in [(320,568),(390,844),(430,932)]:
   p.set_viewport_size({'width':w,'height':h});p.evaluate('l=>{profile.settings.graphics="2d";profile.settings.lang=l;renderHome()}',l)
   for name,action in [('shop','currencyInfo()'),('goals','goalsPanel()'),('factory','factory()')]:
    p.evaluate(action);assert p.locator('#sheet').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),(l,w,name);assert p.locator('.sheetClose').bounding_box()['width']>=44;layouts.append([l,w,h,name]);
    if w==320:p.screenshot(path=str(S/f'{name}-{l}-320.png'))
    p.locator('.sheetClose').click()
 p.evaluate('profile.settings.graphics="high";profile.settings.motion=true;CS5.start("adventure",100,12017+100*971,"bright",false);closeModal()');p.wait_for_timeout(200);p.screenshot(path=str(S/'board.png'));assert not err,err
 (R/'tests/v76-browser.json').write_text(json.dumps({'brightnessDelta':changes,'meanBefore':[v['mean'] for v in before['high']['stats']],'meanAfter':[v['mean'] for v in after['high']['stats']],'2dUnchanged':True,'graphics':info,'layouts':layouts,'purchases':True,'goalClaimsOnce':True,'migration':True,'errors':err},indent=2));print('browser passed',changes,len(layouts),info);b.close()
