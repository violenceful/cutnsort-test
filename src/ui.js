import { monetization, nativeMonetization, interstitialEnabled, acceptAdReceipt } from './monetization.js';
import { MODE_PRICES, modeOwned, buyMode, shopAdLeft, shopAdWait, claimShopAd, claimDouble, markRewardAd, consumeInterstitial, introAdGrace } from './ads.js';
import { helpPrice, perkPrice, buyPerk, buyTheme, THEME_PRICES, factoryHours } from './economy.js';
import { art, worldArt, cash, movesText, BUILD_VERSION, artStars, lineIcon } from './identity.js';
import { rescueLimit } from './generator.js';
import { adventureHome, launchAdventure, launchWorldMix, launchFlow, worldMap, openEditor, worldCode } from './adventureui.js';
import { WORLDS, ROLE_NAMES, WORLD_LEVELS, WORLD_COUNT, ALL_MASKS } from './worlds.js';
// CUT & SORT — ui
import { LAB_TITLES, LAB_TIPS } from './revolution.js';
import { start } from './session.js';
import { syncAudio, sound } from './audio.js';
import { material, tileArt } from './materials.js';
import { track, flushActivity, analyticsExport } from './analytics.js';
import { achievements, miniFigure, goalsPanel } from './collections.js';
import { total } from './core.js';
import { $, svg } from './dom.js';
import { masks } from './levels.js';
import { SHN, lang, palette, tr } from './localization.js';
import { queueInfo } from './mechanics.js';
import { launchBonus, launchCamp, launchDaily, launchEnd, launchMaster, launchWeekly, launchZen, day, weekKey } from './modes.js';
import { GL } from './palette.js';
import { resize, schedule } from './render.js';
import { $runtime } from './runtime.js';
import { extra, remaining, restart, undo } from './session.js';
import { checkpoint, persist, profile } from './storage.js';
export function note(msg) { $runtime.lastNote = msg; $('note').textContent = msg; clearTimeout($runtime.noteTimer); $runtime.noteTimer = setTimeout(() => { $runtime.lastNote = ''; if ($runtime.screen === 'game')
    $('note').textContent = defaultNote(); }, 2200); }
export function defaultNote() { return ''; }
export function events(){let ru=!lang(),t=(a,b)=>ru?a:b;let groups=[[t('Ежедневные испытания','Daily challenges'),[['daily',tr('daily'),launchDaily,profile.daily[day()]?t('Пройдено ✓','Done ✓'):cash(50)],['weekly',tr('weekly'),launchWeekly,profile.daily['weekly:'+weekKey()]?t('Пройдено ✓','Done ✓'):cash(85)],['bonus',tr('bonus'),launchBonus,profile.daily['bonus:'+day()]?t('Пройдено ✓','Done ✓'):cash(20)],['endless',tr('endless'),launchEnd,t('Рекорд ','Best ')+profile.best]]],[t('Играй как нравится','Play your way'),[['worldmix',t('Микс миров','World mix'),launchWorldMix,t('Новые фигуры','New shapes')],['flow',t('Поток · 3 волны','Flow · 3 waves'),launchFlow,t('Три задачи','Three puzzles')],['zen',tr('zen'),launchZen,t('Без лимита','No limit')],['master',tr('master'),launchMaster,t('Сложнее','Challenge')]]],[t('Творчество','Create & discover'),[['lab',tr('lab'),labPicker,t('18 механик','18 challenges')],['editor',t('Редактор уровней','Puzzle studio'),()=>openEditor(true),t('Создай свой','Make your own')],['trophy',tr('achievements'),achievements,t('Награды','Rewards')]]]];let actions=[];openModal('events',`<h2>${tr('events')}</h2>${groups.map(([label,items])=>`<div class="modeGroup">${label}</div><div class="modeGrid">${items.map(([ico,name,fn,desc])=>{let locked=!modeOwned(profile,ico),i=actions.push(()=>requestMode(ico,name,fn,events))-1;return `<button class="secondary" data-modeaction="${i}"><span>${art(ico==='worldmix'?'worlds':ico)}</span><b>${name}<small>${locked?art('lock')+' '+cash(MODE_PRICES[ico]):desc}</small></b></button>`;}).join('')}</div>`).join('')}`,[[tr('close'),closeModal]]);$('sheet').querySelectorAll('[data-modeaction]').forEach(b=>b.onclick=actions[+b.dataset.modeaction]);}

// Tips are keyed to the actual authored mechanics, not random overlays.
function earlyTip(run,g){
 const en=lang(),t=(a,b)=>en?b:a;
 if(g.lab)return LAB_TIPS[g.kind][en];
 const i=run.lv;
 if(i===0)return t('Проведи пальцем по пунктиру от края до края.','Swipe along the dotted line, edge to edge.');
 if(i===1)return t('Отдели цвета — кубики сами летят в корзины.','Separate the colors. Pieces sort themselves.');
 if(i===2)return t('Планируй: один разрез может отделить несколько цветов.','Plan ahead: one cut can free several colors.');
 if(i===3)return t('Ошибся? Отмена и повтор всегда бесплатны.','Made a mistake? Undo and retry are free.');
 if(g.ice&&i===5)return t('Морозная перемычка: проведи по ней дважды.','Frosted bonds take two cuts.');
 if(i===6||i===7)return t('Попробуй диагональ: веди палец под углом.','Try a diagonal swipe to separate tricky colors.');
 if(i===13)return t('Мега-торт · первая из трёх задач!','Mega cake · first of three puzzles!');
 if(i===14||i===15)return t('Босс: планируй несколько разрезов вперёд.','Boss puzzle: plan a few cuts ahead.');
 if(i===16)return t('Новый мир, новый материал. Прислушайся к разрезу!','New world, new material. Listen to the cut!');
 if(i===22)return t('Ищи диагонали, которые отделят сразу несколько частей.','Look for diagonals that free several pieces.');
 if(i===29)return t('Вся фигура — один удачный разрез.','The whole shape takes one perfect cut.');
 return null;
}
function tipPopup(entries,title){
 if(!entries.length)return;
 for(const e of entries)profile.tipSeen[e.key]=true;
 persist();
 openModal('tutorial',`<h2>${title}</h2><div class="tutorialEntries">${entries.map(e=>`<div class="tutorialEntry">${art(e.icon)}<p>${e.text}</p></div>`).join('')}</div>`);
}
export function welcomeTip(){
 if(profile.worldNext||profile.next||profile.tipSeen.welcome)return;
 const en=lang();tipPopup([{key:'welcome',icon:'blade',text:en?'Slice the heart for a quick preview, or tap Play to start. Tap the small 2D / 3D button to change the look.':'Разрежь сердечко для пробы или нажми «Играть». Маленькая кнопка 2D / 3D меняет графику.'}],en?'Welcome to CUT & SORT!':'Добро пожаловать!');
}
export function levelTip(){
 const run=$runtime.run,g=$runtime.g;if(!run||!g||run.status!=='play'||run.used)return;
 const t=(a,b)=>lang()?b:a,entries=[];function add(key,icon,text){if(!profile.tipSeen[key]&&!entries.some(e=>e.key===key)&&typeof text==='string'&&text)entries.push({key,icon,text});}
 if(run.mode==='adventure'){
 const milestones={1:['cash',t('Это игровые доллары. Трать их в магазине.','Game dollars can be spent in the shop.')],3:['collection',t('Твои фигурки ждут в коллекции.','Your shapes are waiting in the collection.')],5:['factory',t('Фабрика открыта! Первое улучшение за $60.','Factory unlocked! First upgrade: $60.')],10:['trophy',t('10 уровней! Забери награду в «Целях мастерской» через магазин.','10 levels! Collect your Studio goals reward in the shop.')],16:['leaf',t('Открыт новый мир: Тропический сад.','New world unlocked: Tropical garden.')],20:['daily',t('Открывай дополнительные режимы за игровые $.','Unlock extra modes with game dollars.')],30:['star',t('30 уровней! Отличное начало.','30 levels! A brilliant start.')]};
 if(profile.worldNext===run.lv&&milestones[run.lv])add('milestone_'+run.lv,...milestones[run.lv]);
 let tip=run.lv<30?earlyTip(run,g):null;if(tip){if(run.lv===5&&g.ice){add('mechanic_ice','freeze',tr('iceTip'));}else if((run.lv===6||run.lv===7)&&g.diag&&!g.axisProof){add('mechanic_diag','blade',tip);}else if(g.lab){add('lab_'+g.kind,'lab',tip);}else add('early_'+run.lv,'blade',tip);}
 }else if(g.lab)add('lab_'+g.kind,'lab',LAB_TIPS[g.kind][lang()]);
 else if(run.mode==='custom')add('custom','editor',t('Проверь свою головоломку.','Test your own puzzle.'));
 if(g.queue)add('mechanic_queue','order',tr('queueTip'));
 if(g.chain)add('mechanic_chain','sparkle',tr('chainTip'));
 if(g.ice)add('mechanic_ice','freeze',tr('iceTip'));
 if(g.diag&&!g.axisProof)add('mechanic_diag','blade',tr('tutorial6'));
 // Avoid repeating the same idea in a single dialog.
 const unique=entries.filter((e,i)=>entries.findIndex(x=>x.text===e.text)===i);
 for(const e of entries)if(!unique.includes(e))profile.tipSeen[e.key]=true;
 tipPopup(unique,t('Перед разрезом','Before you slice'));
}
function setQuickGraphics(target){
    if(profile.settings.graphics!=='2d')profile.settings.last3d=profile.settings.graphics;
    let mode = target==='2d' ? '2d' : (profile.settings.last3d||'auto');
    if(profile.settings.graphics===mode)return;
    profile.settings.graphics = mode;
    persist();track('graphics_switch',{mode});
    renderHome();
    if($runtime.screen==='game'){renderGame();resize();}
}
function renderHomeGraphics(){
 const is2d=profile.settings.graphics==='2d',btn=$('graphicsToggle');
 btn.textContent=is2d?'2D':'3D';
 btn.setAttribute('aria-label',lang()?(is2d?'2D graphics. Switch to 3D':'3D graphics. Switch to 2D'):(is2d?'Графика 2D. Переключить на 3D':'Графика 3D. Переключить на 2D'));
 btn.setAttribute('aria-pressed',String(!is2d));
 btn.onclick=()=>setQuickGraphics(is2d?'3d':'2d');
 $('graphicsSwitch').classList.toggle('is2d',is2d);
}

export function renderHome() { $('app').dataset.theme=profile.theme||0; let oldCoin=Number($('homeCoin').dataset.balance||profile.coins); $('homeCoin').dataset.balance=profile.coins; if(profile.coins>oldCoin && !profile.settings.motion && $runtime.screen==='home'){let coin=$('homeCoin'),r=coin.getBoundingClientRect(),ar=$('app').getBoundingClientRect();for(let i=0;i<5;i++){let el=document.createElement('span');el.className='rewardFly';el.innerHTML=art('cash');el.style.setProperty('--dx',(r.left+r.width/2-ar.left-ar.width/2)+'px');el.style.setProperty('--dy',(r.top+r.height/2-ar.top-ar.height*.55)+'px');el.style.setProperty('--delay',i*55+'ms');$('app').append(el);setTimeout(()=>el.remove(),850+i*55);}sound('reward');} let p = profile.next, c = Math.min(3, Math.floor(p / 8)); $('tagline').textContent = tr('tagline'); $('slogan').textContent = tr('slogan'); document.documentElement.lang=profile.settings.lang; $('homeCoin').innerHTML = art('cash')+'<span class="cashAmount"><b>'+cash(profile.coins)+'</b><small>'+ (lang()?'Game $ · Shop':'Игровые $ · Магазин')+'</small></span>'; $('homeCoin').title=lang()?'Virtual game dollars · Shop':'Виртуальные игровые доллары · Магазин'; $('homeCoin').setAttribute('aria-label',$('homeCoin').title+' '+cash(profile.coins)); $('buildStamp').textContent='V'+BUILD_VERSION; $('chapterName').textContent = tr('chapters')[c]; $('chapterInfo').textContent = `${tr('chapter')} ${c + 1} · ${Object.keys(profile.stars).length} ${tr('completed')}`; $('chapterProgress').style.width = (p >= 30 ? 100 : Math.min(100, (p % 8) / 8 * 100)) + '%'; $('play').textContent = (profile.slots['camp:' + p]?.used ? tr('continue') : tr('play')) + ' · ' + tr('level') + ' ' + (p + 1); for (let id of ['levels', 'daily', 'zen'])
    $(id).querySelector('b').textContent = tr(id); for (let id of ['collection', 'factory', 'events'])
    $(id).querySelector('b').textContent = tr(id); $('navHome').querySelector('b').textContent = tr('home'); document.body.classList.toggle('reduce-motion', profile.settings.motion); $('settingsHome').ariaLabel = tr('settings'); $('heroStage').ariaLabel = tr('slogan'); document.documentElement.lang = profile.settings.lang; document.body.classList.toggle('low-fx', !profile.settings.quality); let images=new Map(); $('heroArt').querySelectorAll('i:not(.empty)').forEach(e=>{let c=e.style.getPropertyValue('--tile').trim();if(!images.has(c))images.set(c,tileArt(c,material(),128).toDataURL());e.style.backgroundImage='url('+images.get(c)+')'}); adventureHome(); renderHomeGraphics(); $('factory').querySelector('b').textContent=tr('factory')+(Math.max(profile.next,profile.worldNext)<5?' · 5':''); $('daily').querySelector('b').textContent=lang()?'Daily':'Сегодня';for(let id of ['daily','zen']){let el=$(id).querySelector('b');if(!modeOwned(profile,id)){let price=document.createElement('small');price.textContent=cash(MODE_PRICES[id]);el.append(price);$(id).classList.add('lockedMode');}else $(id).classList.remove('lockedMode');} }
export function renderGame() { if (!$runtime.g || !$runtime.run)
    return; $('game').classList.toggle('largeBoard',Math.max($runtime.g.w,$runtime.g.h)>=16); $('game').style.setProperty('--worldbg',WORLDS[$runtime.g.world]?.bg||'#f5eaff'); $('game').style.setProperty('--worldaccent',WORLDS[$runtime.g.world]?.accent||'#9462df'); $('levelName').textContent = $runtime.run.mode==='flow'?(lang()?'Wave ':'Волна ')+$runtime.g.flowWave+'/3':['camp','adventure'].includes($runtime.run.mode) ? `${tr('level')} ${$runtime.run.lv + 1}` : tr($runtime.run.mode); $('levelSub').textContent = $runtime.run.mode==='custom'?tr('custom'):$runtime.g.lab?LAB_TITLES[$runtime.g.kind][lang()]:($runtime.g.shapeKind==='freeform'?(lang()?'Freeform mosaic':'Свободная мозаика'):SHN[$runtime.g.name]?.[lang()] || $runtime.g.name); $('ordersTitle').textContent = tr($runtime.g.queue ? 'queue' : 'orders'); $('moveLabel').textContent = tr('moves'); $('mechanic').textContent = $runtime.g.role&&$runtime.g.role!=='learn'&&$runtime.g.role!=='puzzle'?ROLE_NAMES[$runtime.g.role][lang()]:$runtime.g.lab?LAB_TITLES[$runtime.g.kind][lang()]:tr($runtime.g.queue ? 'storage' : $runtime.g.chain ? 'chain' : $runtime.g.ice ? 'ice' : $runtime.g.diag ? 'diagonal' : 'classic'); if($runtime.g.axisProof)$('mechanic').textContent='↔ ↕ · '+$runtime.g.w+'×'+$runtime.g.h; $('note').textContent = $runtime.lastNote || defaultNote(); $('back').ariaLabel = tr('back'); $('settingsGame').ariaLabel = tr('settings'); for (let id of ['undo', 'hint', 'restart', 'extra']) {
    $(id).innerHTML = svg(id) + `<span>${tr(id)}</span>`;
    $(id).ariaLabel = tr(id);
} let tots = total($runtime.g,$runtime.s), pl = palette(); $('queueBar').dataset.key = ''; $('bins').innerHTML = ($runtime.g.queue || [0, 1, 2, 3, 4, 5]).map(i => (tots[i]||$runtime.g.lab&&!$runtime.g.queue&&$runtime.g.cells.some(c=>c.c===i||c.next===i)) ? `<div class="bin" id="bin${i}" style="--bc:${pl[i]}"><div class="bucket" style="--pct:0px"><i class="fillbar"></i><span class="glyph">${profile.settings.patterns ? GL[i] : ''}</span></div><label></label></div>` : '').join(''); updateHUD(); $runtime.dirty = true; schedule(); }
export function updateHUD() { renderLabTools();for(let [id,kind] of [['hint','hint'],['extra','rescue']]){let cost=helpPrice(profile,$runtime.g,$runtime.run,kind),e=$(id),guided=kind==='hint'&&['camp','adventure'].includes($runtime.run.mode)&&$runtime.run.lv<2&&!!$runtime.hintLine;e.querySelector('span').textContent=guided?(lang()?'Guide':'Линия'):tr(id)+(kind==='hint'&&cost?' · '+cash(cost):'');e.title=(lang()?'Balance: ':'Баланс: ')+cash(profile.coins);} let n = remaining(); $('moves').textContent = Number.isFinite(n) ? Math.max(0, n) : '∞'; $('moveLabel').textContent=Number.isFinite(n)?(lang()?(n===1?'cut remaining':'cuts remaining'):(n%100>=11&&n%100<=14?'разрезов осталось':n%10===1?'разрез остался':n%10>=2&&n%10<=4?'разреза осталось':'разрезов осталось')):(lang()?'unlimited cuts':'без лимита');$('moves').classList.toggle('danger', n <= 1 && !(['camp','adventure'].includes($runtime.run.mode) && $runtime.run.lv < 2)); let tots = total($runtime.g,$runtime.s), q = queueInfo($runtime.g, $runtime.s), pending = Array(6).fill(0); $runtime.flights.forEach(p => { if (p.c >= 0 && p.c < 6)
    pending[p.c]+=p.units||1; }); for (let i = 0; i < 6; i++) {
    let b = $('bin' + i);
    if (!b)
        continue;
    let waiting = $runtime.g.queue && q.waiting.includes(i), collected = waiting ? 0 : Math.max(0, $runtime.s.got[i] - pending[i]);
    b.querySelector('label').textContent = waiting ? `↳ ${Math.max(0,$runtime.s.got[i]-pending[i])}` : `${collected}/${tots[i]}`;
    b.querySelector('.bucket').style.setProperty('--pct', (tots[i]?collected / tots[i] * 22:0) + 'px');
    b.classList.toggle('done', tots[i]>0&&collected === tots[i]);if($runtime.g.lab)b.classList.toggle('emptyOrder',!tots[i]);
    b.classList.toggle('activeOrder', !!$runtime.g.queue && q.active === i);
    b.classList.toggle('futureOrder', !!$runtime.g.queue && $runtime.g.queue.indexOf(i) > q.idx);
    b.classList.toggle('waitingOrder', q.waiting.includes(i));
} $('queueBar').hidden = !$runtime.g.queue; if ($runtime.g.queue && $('queueBar').dataset.key !== q.waiting.map(c => c + ':' + Math.max(0,$runtime.s.got[c]-pending[c])).join(',') + '|' + $runtime.g.capacity) {
    $('queueBar').dataset.key = q.waiting.map(c => c + ':' + Math.max(0,$runtime.s.got[c]-pending[c])).join(',') + '|' + $runtime.g.capacity;
    $('queueBar').innerHTML = `<div class="queueRow">${tr('storage')} ${q.waiting.length}/${$runtime.g.capacity} ${Array.from({ length: Math.max($runtime.g.capacity, q.waiting.length) }, (_, i) => `<span class="slot ${q.waiting[i] != null ? 'full' : ''} ${i >= $runtime.g.capacity ? 'overflowSlot' : ''}" data-color="${q.waiting[i] ?? ''}" style="${q.waiting[i] != null ? 'background:' + palette()[q.waiting[i]] : ''}">${q.waiting[i] != null ? Math.max(0,$runtime.s.got[q.waiting[i]]-pending[q.waiting[i]]) : ''}</span>`).join('')}</div>`;
} $('undo').disabled = !$runtime.history.length || $runtime.run.status === 'win'; $('restart').disabled = $runtime.run.status === 'win'; $('hint').disabled = $runtime.lock || ['camp','adventure'].includes($runtime.run.mode) && $runtime.run.lv<2 && !!$runtime.hintLine; $('extra').disabled = $runtime.run.mode === 'zen' || $runtime.run.status === 'win' || queueInfo($runtime.g, $runtime.s).overflow; }
export function openModal(kind, html, buttons = []) {
    const sheet=$('sheet'), same=$runtime.modalKind===kind, oldScroll=same?sheet.scrollTop:0, result=kind==='win'||kind==='lose';
    $runtime.modalKind=kind;sheet.dataset.kind=kind;sheet.innerHTML=html;
    sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','sheetTitle67');
    const head=document.createElement('div');head.className='sheetHead';
    const title=document.createElement('h2');title.className='sheetTitle';title.id='sheetTitle67';
    const original=sheet.querySelector('h2');title.textContent=original?.textContent||tr('close');
    if(original)original.remove();
    const close=document.createElement('button');close.type='button';close.className='sheetClose';close.innerHTML=lineIcon('close');close.setAttribute('aria-label',tr('close'));
    const closeAction=buttons.find(([label,fn])=>label===tr('close')||label===tr('cancel')||fn===closeModal);
    close.onclick=result?home:closeAction?.[1]||closeModal;
    const row=document.createElement('div');row.className='sheetTitleRow';row.append(title,close);head.append(row);
    const actions=document.createElement('div');actions.className='sheetActions';
    for(const [label,fn,cls='secondary'] of buttons){if(label===tr('close')||label===tr('cancel')||fn===closeModal)continue;const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;actions.append(b);}
    if(result){
        const body=document.createElement('div');body.className='resultBody';body.append(...sheet.childNodes);const reward=body.querySelector('.coin'),stars=body.querySelector('.stars');if(reward&&stars)stars.after(reward);
        const foot=document.createElement('div');foot.className='resultFooter';const main=actions.querySelector('.primary');
        if(main){main.classList.add('resultPrimary');const originalAction=main.onclick;main.onclick=()=>{if(main.disabled)return;main.disabled=true;originalAction();};foot.append(main);}
        actions.className='resultSecondary';if(actions.children.length)foot.append(actions);
        sheet.append(head,body,foot);body.scrollTop=0;
    }else{
        const deliver=sheet.querySelector('#deliverOrder');if(deliver)actions.append(deliver);
        if(actions.children.length)head.append(actions);
        for(const el of sheet.querySelectorAll('.editorActions,.collectionTabs'))head.append(el);
        sheet.prepend(head);
        if(kind==='editor'){const status=sheet.querySelector('#edStatus'),code=sheet.querySelector('#edCode'),imp=sheet.querySelector('#edImport');const details=document.createElement('details');details.id='editorTransfer';details.className='editorTransfer';const summary=document.createElement('summary');summary.innerHTML=art('import')+(lang()?'Import / share code':'Импорт и обмен кодом');details.append(summary);const wrap=document.createElement('div');wrap.className='editorCode';if(code)wrap.append(code);if(imp)wrap.append(imp);details.append(wrap);if(status){status.classList.add('editorStatus');head.after(status);status.after(details);}else head.after(details);}
    }
    $('modal').classList.add('open');sheet.scrollTop=oldScroll;
    $runtime.drag=null;$runtime.preview=null;$runtime.dirty=true;schedule();
}
export function closeModal() { $runtime.modalKind = ''; $('modal').classList.remove('open'); }
export function home() { document.querySelector('.toast')?.remove();clearTimeout($runtime.toastTimer);$runtime.session++; if ($runtime.run && $runtime.screen === 'game') {
    checkpoint();
    track('exit', { mode: $runtime.run.mode, lv: $runtime.run.lv, used: $runtime.run.used, ms: Date.now() - ($runtime.run.started || Date.now()) });
} $runtime.screen = 'home'; $runtime.lock = false; $runtime.drag = null; $runtime.preview = null; $runtime.g = null; $runtime.run = null; $runtime.s = null; $runtime.flights = []; $runtime.sparks = []; $runtime.cutFlash=null; $runtime.shake=0; closeModal(); $('game').classList.remove('active'); $('home').classList.add('active'); renderHome(); $runtime.fxDirty = true; schedule(); }
export function openSettings() { openModal('settings', `<h2>${tr('settings')}</h2>${['sound', 'vibration', 'patterns', 'motion', 'shake', 'quality'].map(k => `<div class="settingrow"><span class="settingLabel">${art(k==='shake'?'vibration':k==='quality'?'graphics':k)}<span>${tr(k)}</span></span><button aria-pressed="${!!profile.settings[k]}" data-set="${k}">${tr(profile.settings[k] ? 'yes' : 'no')}</button></div>`).join('')}<div class="settingrow"><span class="settingLabel">${art('graphics')}<span>${tr('graphics')}</span></span><button id="graphicsMode">${tr(profile.settings.graphics)}</button></div>${['asmr','ui','music'].map(k=>`<label class="settingrow volume"><span class="settingLabel">${art(k==='music'?'music':k==='asmr'?'asmr':'sound')}<span>${tr(k)}</span></span><input aria-label="${tr(k)}" type="range" min="0" max="100" value="${profile.settings[k]}" data-volume="${k}"><b>${profile.settings[k]}%</b></label>`).join('')}<div class="settingrow"><span class="settingLabel">${art('language')}<span>${tr('language')}</span></span><button data-set="lang">${profile.settings.lang === 'ru' ? 'Русский' : 'English'}</button></div>`, [[tr('close'), closeModal, 'primary'],[lang()?'Local test statistics':'Локальная статистика',analyticsPanel],[lang()?'About game dollars':'Об игровой валюте',currencyInfo]]); $('graphicsMode').onclick=()=>{let m=['auto','high','low','2d'];profile.settings.graphics=m[(m.indexOf(profile.settings.graphics)+1)%m.length];if(profile.settings.graphics!=='2d')profile.settings.last3d=profile.settings.graphics;persist();track('graphics_switch',{mode:profile.settings.graphics});renderHome();if($runtime.screen==='game'){renderGame();resize();}openSettings();}; $('sheet').querySelectorAll('[data-set]').forEach(b => b.onclick = () => { let k = b.dataset.set; profile.settings[k] = k === 'lang' ? (profile.settings.lang === 'ru' ? 'en' : 'ru') : !profile.settings[k]; persist(); syncAudio(); renderHome(); if ($runtime.screen === 'game') {
    $runtime.lastNote = '';
    renderGame();
    resize();
} openSettings(); }); $('sheet').querySelectorAll('[data-volume]').forEach(e=>e.oninput=()=>{profile.settings[e.dataset.volume]=+e.value;e.nextElementSibling.textContent=e.value+'%';sound('ui');syncAudio();persist()}); }
export function levelPicker() { let max = Math.max(30, Math.min(profile.next + 6, 150)); openModal('levels', `<h2>${tr('levels')}</h2><div class="levellist">${Array.from({ length: max }, (_, i) => `<button data-lv="${i}" ${i > profile.next ? 'disabled' : ''}>${i + 1}<small>${artStars(profile.stars[i] || 0) || '·'}</small></button>`).join('')}</div>`, [[tr('close'), closeModal]]); $('sheet').querySelectorAll('[data-lv]').forEach(b => b.onclick = () => launchCamp(+b.dataset.lv)); }
export function toast(msg) { document.querySelector('.toast')?.remove(); let e = document.createElement('div'); e.className = 'toast'; e.textContent = msg; $('app').append(e); clearTimeout($runtime.toastTimer); $runtime.toastTimer = setTimeout(() => e.remove(), 2000); }
export function victoryModal() { const run=$runtime.run;if(!run)return;if(run.winBreakPending){run.winBreakPending=false;checkpoint();if(!introAdGrace(profile,run.mode,run.lv)&&interstitialEnabled()&&consumeInterstitial(profile,run.mode)){persist();demoAd('interstitial','',victoryModal,victoryModal,'win');return;}} let n = $runtime.run.stars || 0, mode=$runtime.run.mode, ru=!lang(), nextLabel=mode==='flow'&&$runtime.run.lv<2?(ru?'Следующая волна':'Next wave'):mode==='custom'?(ru?'В редактор':'Back to editor'):mode==='adventure'&&$runtime.run.lv+1>=WORLD_COUNT?(ru?'К карте миров':'World map'):mode==='lab'&&$runtime.run.lv+1>=LAB_TITLES.length?(ru?'К испытаниям':'Challenges'):['worldmix','labrandom','zen','endless'].includes(mode)?(ru?'Следующая головоломка':'Next puzzle'):['daily','weekly','bonus','master','shared'].includes(mode)||mode==='flow'&&$runtime.run.lv>=2?(ru?'Продолжить':'Continue'):tr('next'); openModal('win', `<div class="eyebrow">${tr('finished')}</div><h2>${tr('win')}</h2>${$runtime.run.mode === 'zen' ? '' : `<div class="stars">${Array.from({length:3},(_,i)=>`<span class="${i<n?'earned':'dim'}" style="--delay:${i*85}ms">${art('star')}</span>`).join('')}</div>`}<p>${movesText($runtime.run.used,lang())} · ${tr('par')} ${$runtime.g.par}${$runtime.g.exact ? '' : ' (' + tr('approx') + ')'}</p>${$runtime.run.mode === 'endless' ? `<div class="statline">${tr('streak')} <strong>${profile.endStreak}</strong></div>` : ''}${$runtime.run.worldComplete?`<div class="worldBanner" style="--worldbg:${WORLDS[$runtime.g.world].bg}"><span>${worldArt(WORLDS[$runtime.g.world].icon)}</span><b>${lang()?'World complete!':'Мир пройден!'} +$100</b></div>`:''}${worldCode($runtime.run)?`<details class="shareCode"><summary>${art('share')} ${lang()?'Share code':'Код для друга'}</summary><label class="shareInput">${lang()?'Share code':'Код для друга'}<input aria-label="${lang()?'Share code':'Код для друга'}" readonly value="${worldCode($runtime.run)}" onclick="this.select()"></label></details>`:''}${$runtime.run.chapterBonus?`<div class="worldBanner"><span>${art('gift')}</span><b>${lang()?'Chapter complete!':'Глава пройдена!'} +${cash($runtime.run.chapterBonus)}</b></div>`:''}${$runtime.run.newFigure&&Object.hasOwn(ALL_MASKS,$runtime.g.name)?`<div class="newFind">${miniFigure($runtime.g.name)}<div>${lang()?'New collectible!':'Новая фигурка!'}<small>${SHN[$runtime.g.name]?.[lang()]||$runtime.g.name}</small></div></div>`:''}${$runtime.run.gain ? `<div class="coin">${art('cash')}<b>+${cash($runtime.run.gain*($runtime.run.doubleClaimed?2:1))}</b></div>${!$runtime.run.doubleClaimed?`<button id="doubleReward" class="secondary adReward">${art('cash')} ${ru?'Реклама · удвоить':'Ad · double reward'}</button>`:`<p class="adSuccess">${ru?'Награда удвоена':'Reward doubled'}</p>`}` : ''}`, [[nextLabel, () => { delete profile.slots[$runtime.slot]; persist(); if ($runtime.run.mode === 'camp')
            launchCamp(profile.next);
        else if($runtime.run.mode==='adventure'){let i=$runtime.run.lv+1;if(i<WORLD_COUNT&&i<=profile.worldNext)launchAdventure(i);else{$runtime.run=null;home();worldMap();}}
        else if($runtime.run.mode==='worldmix'){launchWorldMix();}
        else if($runtime.run.mode==='flow'){if($runtime.run.lv<2)launchFlow();else{$runtime.run=null;home();events();}}
        else if($runtime.run.mode==='custom'){$runtime.run=null;home();openEditor(true);}
        else if($runtime.run.mode==='lab'){let lv=$runtime.run.lv+1;if(lv<LAB_TITLES.length)launchLab(lv);else{home();labPicker();}}
        else if($runtime.run.mode==='labrandom'){launchLabRandom();}
        else if ($runtime.run.mode === 'zen')
            launchZen();
        else if ($runtime.run.mode === 'endless')
            launchEnd();
        else {
            $runtime.run = null;
            home();
        } }, 'primary'], ...($runtime.run.mode === 'endless' ? [] : [[tr('replay'), () => restart(true)]]), [tr('home'), () => { delete profile.slots[$runtime.slot]; persist(); $runtime.run = null; home(); }]]);let dbl=document.getElementById('doubleReward');if(dbl)dbl.onclick=()=>{let token=$runtime.session;demoAd('rewarded', (ru?'Дополнительно ':'Extra ')+cash(run.gain),()=>{if(token!==$runtime.session||run!==$runtime.run)return;let n=claimDouble(profile,run);if(n){checkpoint();track('earn',{source:'ad_double',amount:n});}victoryModal();},victoryModal,'double');}; }
export function lossModal() { let run=$runtime.run;if(!run)return;if(run.lossBreakPending){run.lossBreakPending=false;checkpoint();if(!introAdGrace(profile,run.mode,run.lv)&&interstitialEnabled()&&consumeInterstitial(profile,run.mode,true)){persist();demoAd('interstitial','',lossModal,lossModal,'loss');return;}} openModal('lose', `<h2>${tr(queueInfo($runtime.g, $runtime.s).overflow ? 'overflow' : 'lose')}</h2><p>${movesText($runtime.run.used,lang())} · ${tr('par')} ${$runtime.g.par}</p>`, [[tr('retry'), () => { if ($runtime.run.mode === 'endless') {
            profile.endStreak = 0;
            delete profile.slots.endless;
            persist();
            launchEnd();
        }
        else
            restart(true); }, 'primary'], ...($runtime.history.length ? [[tr('undo'), undo]] : []), ...(!queueInfo($runtime.g, $runtime.s).overflow ? [[tr('extra'), extra]] : []), [tr('home'), home]]); }

export function launchLab(lv){start('lab',lv,lv*7919+71,'lab:'+lv);}
export function launchLabRandom(){let old=profile.slots.labrandom;if(old&&old.status!=='win')start('labrandom',old.lv,old.seed,'labrandom');else start('labrandom',0,Date.now()>>>0,'labrandom',false);}
export function labPicker(){openModal('labPicker',`<div class="eyebrow">CREATIVE REVOLUTION</div><h2>${tr('lab')}</h2><p>${tr('labDesc')}</p><div class="labList">${LAB_TITLES.map((t,i)=>`<button data-lab="${i}"><span class="labNum">${i+1}</span><b>${t[lang()]}</b><small>${artStars(profile.labStars[i]||0)||'·'}</small></button>`).join('')}</div>`,[[tr('labRandom'),launchLabRandom,'primary'],[tr('close'),closeModal]]);$('sheet').querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>launchLab(+b.dataset.lab));}
export function renderLabTools(){let el=$('labTools');if(!$runtime.g?.lab||!Object.keys($runtime.g.tools).length){el.hidden=true;el.innerHTML='';return;}el.hidden=false;let ts=['blade',...Object.keys($runtime.g.tools)],key=JSON.stringify([$runtime.tool,$runtime.s.charges,$runtime.lock,lang()]);if(el.dataset.key===key&&el.children.length===ts.length)return;el.dataset.key=key;el.innerHTML=ts.map(t=>`<button data-tool="${t}" class="${($runtime.tool||'blade')===t?'chosen':''}" aria-pressed="${($runtime.tool||'blade')===t}" ${t!=='blade'&&!$runtime.s.charges[t]?'disabled':''}>${art(t)}<span>${tr('tool_'+t)}${t==='blade'?'':' · '+$runtime.s.charges[t]}</span></button>`).join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>{if($runtime.lock)return;$runtime.tool=b.dataset.tool;if($runtime.hintLine&&($runtime.hintLine.tool||'blade')!==$runtime.tool)$runtime.hintLine=null;renderLabTools();$runtime.dirty=true;schedule();});}

export function analyticsPanel(){flushActivity();const t=(ru,en)=>lang()?en:ru,data=analyticsExport(),m=data.summary,q=data.quality,fmt=v=>v==null?'—':Math.round(v*10)/10,stat=(name,value)=>`<div><small>${name}</small><b>${value}</b></div>`;openModal('analytics',`<h2>${t('Статистика игры','Game statistics')}</h2><p>${t('Локальные данные с V7.9. Ничего не отправляется.','Local data since V7.9. Nothing is transmitted.')}</p><div class="studioStats qualityStats">${stat(t('Сессии','Sessions'),m.sessions)}${stat(t('Победы','Wins'),m.wins)}${stat(t('Минуты','Minutes'),Math.round(m.activeMs/60000))}${stat(t('Поражения','Losses'),m.losses)}${stat(t('Побед / сессию','Wins / session'),fmt(m.winPerSession))}${stat(t('Доля поражений','Loss share'),m.lossShare==null?'—':fmt(m.lossShare*100)+'%')}</div><h3>${t('Экономика','Economy')}</h3><div class="studioStats ledgerStats">${stat(t('Записано доходов','Recorded income'),cash(q.money.earn))}${stat(t('Записано расходов','Recorded spending'),cash(q.money.spend))}</div><h3>${t('Диагностика анимаций','Animation diagnostics')}</h3><div class="studioStats qualityStats">${stat('FPS',fmt(m.meanAnimationFps))}${stat(t('Кадры > 33 мс','Frames > 33 ms'),m.slowFrames==null?'—':fmt(m.slowFrames*100)+'%')}${stat(t('Замеры','Samples'),m.frameSamples)}${stat(t('Ошибки JS','JS errors'),m.scriptErrors+m.unhandledRejections)}</div><p>${t('FPS измеряется только во время анимаций. Возвраты D1/D7/D30 в экспорте относятся к этому устройству, не ко всей аудитории.','FPS samples cover animations only. D1/D7/D30 returns in the export describe this device, not the player population.')}</p><label>${t('Экспорт для тестирования','Test export')}<textarea id="metricsExport" readonly rows="5" aria-label="${t('Статистика','Statistics')}"></textarea></label>`,[[t('Настройки','Settings'),openSettings],[tr('close'),closeModal,'primary']]);$('metricsExport').value=JSON.stringify({version:BUILD_VERSION,...data},null,2);$('metricsExport').onclick=()=>$('metricsExport').select();}

export function currencyInfo(){let t=(ru,en)=>lang()?en:ru,perks=[['hints','hint',t('Точные инструменты','Precision tools'),t('Скидка на подсказки','Hint discount')],['orders','factory',t('Логистика','Logistics'),t('Бонус к заказам фабрики','Factory order bonus')],['capacity','packing',t('Вместительный склад','Storage capacity'),t('Запас пассивного дохода','Offline income storage')]],themes=[['Sorbet','#f1e5fa','#fff5dc'],['Mint','#e1f7ed','#bbedd7'],['Peach','#ffe4d5','#ffefc2'],['Ocean','#deefff','#b9defa'],['Berry','#f8ddf1','#e9d8fa'],['Aurora','#e1e2ff','#c6f7e9']];
openModal('currencyInfo',`<h2>${t('Магазин','Studio shop')}</h2><div class="shopBalance">${art('cash')}<div><small>${t('Баланс · игровые доллары','Balance · game dollars')}</small><strong>${cash(profile.coins)}</strong></div></div><p>${t('Улучшай мастерскую и покупай оформление. Повтор и отмена всегда бесплатны.','Upgrade your studio and buy themes. Retry and undo are always free.')}</p><div class="shopAd"><div>${art('cash')}<b>${t('Бесплатные игровые $','Free game dollars')}</b><small id="shopAdStatus">${t('Доступно: ','Available: ')}${shopAdLeft(profile)}/5${shopAdWait(profile)?' · '+t('Через ','In ')+shopAdWait(profile)+t(' мин',' min'):''}</small></div><button id="shopAdButton" class="primary" ${shopAdLeft(profile)?'':'disabled'}>${t('Реклама','Ad')} · +$50</button></div><div class="shopSection">${t('Улучшения','Upgrades')}</div>${perks.map(([key,ico,title,desc])=>{let l=profile.perks[key],price=perkPrice(profile,key);return `<div class="shopRow">${art(ico)}<div><b>${title} · ${l}/${key==='capacity'?4:5}</b><small>${desc} ${key==='capacity'?factoryHours(profile)+(lang()?' h':' ч'):(key==='orders'?'+':'−')+l*(key==='orders'?10:6)+'%'}</small></div><button class="secondary" data-perk="${key}" ${price===null||profile.coins<price?'disabled':''}>${price===null?t('Макс.','Max'):cash(price)}</button></div>`}).join('')}<div class="shopSection">${t('Оформление главной','Home themes')}</div><div class="shopThemes">${themes.map(([name,a,b],i)=>`<button data-theme="${i}" class="${profile.theme===i?'selected':''}" ${!profile.ownedThemes.includes(i)&&profile.coins<THEME_PRICES[i]?'disabled':''}><span style="background:linear-gradient(135deg,${a},${b})"></span><b>${name}</b><small>${profile.theme===i?t('Выбрано','Selected'):profile.ownedThemes.includes(i)?t('Выбрать','Select'):cash(THEME_PRICES[i])}</small></button>`).join('')}</div><p>${t('Валюта виртуальная, не имеет реальной стоимости и не выводится. '+(nativeMonetization()?'Рекламные награды доступны при подключённой сети.':'Реклама демонстрационная; реальные платежи не подключены.'),'Virtual currency has no monetary value and cannot be withdrawn. '+(nativeMonetization()?'Ad rewards require a connected provider.':'Ads are simulated; no real payments.'))}</p>`,[[t('Цели мастерской','Studio goals'),goalsPanel],[t('Без рекламы','Remove ads'),realPurchasesPanel],[t('Закрыть','Close'),closeModal]]);
$('shopAdButton').onclick=()=>{if(!shopAdLeft(profile))return;demoAd('rewarded','+$50',()=>{if(claimShopAd(profile)){persist();track('earn',{source:'ad_shop',amount:50});renderHome();}currencyInfo();},currencyInfo,'shop');};$('sheet').querySelectorAll('[data-perk]').forEach(b=>b.onclick=()=>{let k=b.dataset.perk,price=perkPrice(profile,k);if(buyPerk(profile,k)){persist();track('spend',{source:'perk_'+k,amount:price});renderHome();currencyInfo();}});$('sheet').querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{let i=+b.dataset.theme,price=profile.ownedThemes.includes(i)?0:THEME_PRICES[i];if(buyTheme(profile,i)){persist();if(price)track('spend',{source:'theme',amount:price});renderHome();currencyInfo();}});}

// Clearly labeled local test adapter; a future SDK must call completion only on verified reward.
export function demoAd(kind,reward,onComplete,onCancel,placement=kind){if(nativeMonetization()){void nativeAdFlow(kind,reward,onComplete,onCancel,placement);return;}const ru=!lang(),t=(a,b)=>ru?a:b,session=$runtime.session;let settled=false;function done(completed){if(settled||session!==$runtime.session||$runtime.modalKind!=='demoAd')return;settled=true;markRewardAd(profile);persist();track(completed?'ad_demo_complete':'ad_demo_skip',{kind,placement});(completed?onComplete:onCancel)?.();}track('ad_demo_open',{kind,placement});openModal('demoAd',`<h2>${t('Тестовая реклама','Test ad')}</h2><div class="adDemo">${art('events')}<b>${t('Демонстрация рекламного сценария','Ad placement preview')}</b><p>${t('Реальный рекламный SDK ещё не подключён. Показ не приносит доход.','No live ad SDK is connected. This preview generates no revenue.')}</p>${reward?`<strong>${reward}</strong>`:''}</div>`,[[t(kind==='rewarded'?'Завершить тест · награда':'Закрыть тест','Complete test'+(kind==='rewarded'?' · reward':'')),()=>done(true),'primary'],[t('Пропустить','Skip'),()=>done(false)]]);document.querySelector('#sheet .sheetClose').onclick=()=>done(false);}
export function requestMode(key,name,launch,back=home){if(modeOwned(profile,key)){launch();return;}let price=MODE_PRICES[key],ru=!lang(),t=(a,b)=>ru?a:b;openModal('modeUnlock',`<h2>${name}</h2><div class="adDemo">${art('lock')}<b>${t('Открыть навсегда','Unlock forever')}</b><strong>${cash(price)}</strong></div><div class="statline"><span>${t('Баланс','Balance')}</span><strong>${cash(profile.coins)}</strong></div><p>${t('Оплата только игровыми долларами.','Game dollars only.')}</p>`,[[t('Открыть · ','Unlock · ')+cash(price),()=>{if(modeOwned(profile,key))return;if(buyMode(profile,key)){persist();track('spend',{source:'unlock_'+key,amount:price});renderHome();launch();}},'primary'],[tr('cancel'),back]]);document.querySelector('#sheet .sheetActions .primary').disabled=profile.coins<price;}

export function refreshShopAd(){if($runtime.modalKind!=='currencyInfo')return;const el=document.getElementById('shopAdStatus'),btn=document.getElementById('shopAdButton');if(!el||!btn)return;let left=shopAdLeft(profile),wait=shopAdWait(profile);el.textContent=(lang()?'Available: ':'Доступно: ')+left+'/5'+(wait?' · '+(lang()?'In ':'Через ')+wait+(lang()?' min':' мин'):'');btn.disabled=!left;}

// Native ad flow never falls back to granting a demonstration reward.
async function nativeAdFlow(kind,reward,onComplete,onCancel,placement){
 const session=$runtime.session,ru=!lang(),t=(a,b)=>ru?a:b;
 if(!monetization.available()||monetization.busy()){track('ad_request',{kind,placement});track('ad_result',{kind,placement,status:'unavailable'});if(kind==='rewarded')toast(t('Реклама недоступна','Ad unavailable'));onCancel?.();return;}
 const id=Symbol('ad');$runtime.activeAd=id;
 openModal('nativeAd',`<h2>${t('Реклама','Ad')}</h2><p>${t('Открываем рекламный ролик…','Opening ad…')}</p>`,[]);
 const close=$('sheet').querySelector('.sheetClose');close.disabled=true;close.onclick=()=>{};
 track('ad_request',{kind,placement});
 const r=await monetization.ad(kind,placement);
 if($runtime.activeAd!==id||session!==$runtime.session||$runtime.modalKind!=='nativeAd')return;
 $runtime.activeAd=null;
 const granted=kind==='rewarded'&&r.status==='rewarded'&&acceptAdReceipt(profile,r.receipt);
 if(granted){markRewardAd(profile);track('ad_reward',{kind,placement});onComplete?.();persist();}
 else {track('ad_result',{kind,placement,status:r.status});onCancel?.();if(kind==='rewarded')toast(t('Награда не получена','No reward received'));}
}
export async function realPurchasesPanel(){
 const ru=!lang(),t=(a,b)=>ru?a:b,session=$runtime.session;
 openModal('realPurchases',`<h2>${t('Без рекламы','Remove ads')}</h2><div class="adDemo">${art('events')}<b>${t('Отключение обязательной рекламы','Remove forced ads')}</b><p>${t('Добровольные ролики за награды останутся доступны.','Optional reward ads remain available.')}</p><p id="purchaseStatus">${t('Покупки пока недоступны.','Purchases are not available yet.')}</p></div>`,[[t('Магазин','Shop'),currencyInfo],[tr('close'),closeModal]]);
 if(!nativeMonetization()||!monetization.available())return;
 const panel=$('sheet').querySelector('#purchaseStatus');
 const live=()=>session===$runtime.session&&$runtime.modalKind==='realPurchases'&&panel.isConnected;
 const draw=async()=>{if(!live())return;panel.textContent=monetization.owned()?t('Обязательная реклама отключена.','Forced ads removed.'):t('Проверяем доступность покупки…','Checking availability…');const product=monetization.owned()?null:await monetization.product();if(!live())return;panel.textContent=monetization.owned()?t('Обязательная реклама отключена.','Forced ads removed.'):product?t('Разовая покупка','One-time purchase'):t('Покупка недоступна.','Purchase unavailable.');const actions=document.createElement('div');actions.className='sheetActions purchaseActions';
 const add=(label,method)=>{const b=document.createElement('button');b.className=method==='purchase'?'primary':'secondary';b.textContent=label;b.onclick=async()=>{if(!live()||monetization.busy())return;for(const child of actions.children)child.disabled=true;const r=await monetization.entitlement(method);if(!live())return;if(r.status==='verified'){actions.remove();await draw();}else{panel.textContent=r.status==='pending'?t('Ожидает подтверждения.','Purchase pending.'):t('Покупка не подтверждена.','Purchase not confirmed.');for(const child of actions.children)child.disabled=false;}};actions.append(b);};
 if(product)add(t('Купить · ','Buy · ')+product.priceLabel,'purchase');add(t('Восстановить покупки','Restore purchases'),'restore');$('sheet').querySelector('.sheetHead').append(actions);};
 await monetization.entitlement();await draw();
}
