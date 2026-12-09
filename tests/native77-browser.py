from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).resolve().parents[1]
results={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,offline=True,locale='en-US');p=ctx.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_default_timeout(5000)
 html=(R/'dist/cut-and-sort-v7.7.html').read_text()
 def load(raw=None,native=True):
  p.goto('about:blank'); pre='<script>window.__store={};Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__store[k]||null,setItem:(k,v)=>window.__store[k]=v}});window.__saved=null;window.__haptics=[];window.__exit=0;'+('window.CSNative={initialSave:'+json.dumps(raw)+',save:r=>window.__saved=r,haptic:n=>{window.__haptics.push(n);return Promise.resolve()},flush:()=>Promise.resolve(true),exit:()=>window.__exit++};' if native else '')+'</script>'
  p.set_content(html.replace('<script>',pre+'<script>',1));p.wait_for_function('window.CS5!==undefined');p.evaluate('()=>{profile.settings.motion=true;profile.settings.sound=false;profile.tipSeen.welcome=true;closeModal();}')
 load();p.evaluate('profile.coins=4321;profile.worldNext=50;profile.settings.graphics="2d";persist();renderHome()');assert p.evaluate('JSON.parse(window.__saved).coins')==4321
 p.click('#settingsHome');p.evaluate('window.dispatchEvent(new Event("cs-native-back"))');assert p.evaluate('$runtime.modalKind')==''
 p.click('#play');p.evaluate('closeModal();$runtime.lock=false');p.evaluate('vibrate(10)');assert p.evaluate('window.__haptics.length')>=1
 p.evaluate('profile.settings.vibration=false;window.__haptics=[];vibrate(16)');assert p.evaluate('window.__haptics.length')==0
 p.evaluate('profile.settings.vibration=true;CS5.cut($runtime.g.solution[0]);closeModal()');p.wait_for_timeout(100)
 before=p.evaluate('JSON.stringify($runtime.s)');used=p.evaluate('$runtime.run.used');assert used>=1
 p.evaluate('window.dispatchEvent(new CustomEvent("cs-native-state",{detail:{isActive:false}}))');raw=p.evaluate('window.__saved');assert json.loads(raw)['coins']==4321
 p.evaluate('window.dispatchEvent(new CustomEvent("cs-native-state",{detail:{isActive:true}}))');assert p.evaluate('JSON.stringify($runtime.s)')==before
 p.evaluate('window.dispatchEvent(new Event("cs-native-back"))');assert p.evaluate('$runtime.screen')=='home'
 p.evaluate('window.dispatchEvent(new Event("cs-native-back"))');p.wait_for_function('window.__exit===1')
 load(raw);assert p.evaluate('profile.coins')==4321;p.click('#play');p.evaluate('closeModal()');assert p.evaluate('JSON.stringify($runtime.s)')==before;assert p.evaluate('$runtime.run.used')==used
 results['native_mock']={'restore':True,'back':True,'pause_resume':True,'haptics_setting':True,'balance':4321,'used':used}
 load(native=False);assert p.evaluate('profile.coins')==40;p.click('#play');p.evaluate('closeModal()');assert p.evaluate('CS5.cut($runtime.g.solution[0])');assert p.evaluate('!!window.__store["cut-sort-v5.0"]');results['standalone_web']=True
 results['page_errors']=err;assert not err,err
 b.close()
(R/'tests/v77-browser.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
