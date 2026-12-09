import { monetization, nativeMonetization } from './monetization.js';
import { BUILD_VERSION } from './identity.js';
import { track, activityVisible, flushActivity, analyticsStart, analyticsError } from './analytics.js';
import { WORLD_COUNT } from './worlds.js';
import { launchAdventure, launchWorldMix, worldMap } from './adventureui.js';
// CUT & SORT — main
import { graphicsInfo } from './webgl.js';
import { sound, sampleInfo, audio } from './audio.js';
import { album } from './collections.js';
import { apply, components, fresh, resolve } from './core.js';
import { $, board, svg } from './dom.js';
import { factory } from './factory.js';
import { create } from './generator.js';
import { point, pointerEnd, snap } from './input.js';
import { queueInfo } from './mechanics.js';
import { launchCamp, launchDaily, launchZen } from './modes.js';
import { COLORS } from './palette.js';
import { endpoints, resize, schedule } from './render.js';
import { $runtime } from './runtime.js';
import { doCut, extra, hint, restart, start, undo } from './session.js';
import { simulate, solve } from './solver.js';
import { checkpoint, persist, profile } from './storage.js';
import { events, home, levelPicker, openSettings, renderHome, currencyInfo, requestMode, refreshShopAd, welcomeTip } from './ui.js';
window.addEventListener('error',e=>{if(e instanceof ErrorEvent)analyticsError('script');});
window.addEventListener('unhandledrejection',()=>analyticsError('promise'));
['settingsHome', 'settingsGame'].forEach(id => $(id).innerHTML = svg('settings'));
$('back').innerHTML = svg('back');
for(let id of ['levels','daily','zen','collection','factory','events','navHome'])$(id).querySelector('span').innerHTML=svg(id==='navHome'?'home':id==='levels'?'worlds':id);
board.addEventListener('pointerdown', e => { if ($runtime.screen !== 'game' || $runtime.lock || $runtime.modalKind || $runtime.drag)
    return; e.preventDefault(); try {
    board.setPointerCapture(e.pointerId);
}
catch (_) { } if($runtime.g.lab){for(let o of $runtime.offsets){o.x=o.tx;o.y=o.ty;o.vx=o.vy=0;}} sound('touch'); let p = point(e); $runtime.drag = { id: e.pointerId, p, q: p }; $runtime.preview = null; $runtime.dirty = true; schedule(); });
board.addEventListener('pointermove', e => { if (!$runtime.drag || $runtime.drag.id !== e.pointerId)
    return; $runtime.drag.q = point(e); $runtime.preview = snap($runtime.drag.p, $runtime.drag.q); $runtime.dirty = true; schedule(); });
board.addEventListener('pointerup', e => pointerEnd(e, true));
board.addEventListener('pointercancel', e => pointerEnd(e, false));
board.addEventListener('lostpointercapture', e => pointerEnd(e, false));
$('play').onclick = () => profile.worldNext>=WORLD_COUNT?requestMode('worldmix','World mix',launchWorldMix):launchAdventure();
$('daily').onclick = () => requestMode('daily',document.documentElement.lang==='en'?'Daily':'Дневное испытание',launchDaily);
$('zen').onclick = () => requestMode('zen',document.documentElement.lang==='en'?'Zen':'Дзен',launchZen);
$('levels').onclick = worldMap;
$('collection').onclick = album;
$('factory').onclick = factory;
$('events').onclick = events;
$('navHome').onclick = () => { };
$('heroStage').onclick = () => { let e = $('heroStage'); if (e.classList.contains('sliced'))
    return; e.classList.add('sliced'); sound('cut'); setTimeout(() => { e.classList.remove('sliced'); sound('sort', 5); }, 550); };
let heroDown = null;
$('heroStage').onpointerdown = e => { heroDown = [e.clientX, e.clientY]; };
$('heroStage').onpointerup = e => { if (heroDown && Math.hypot(e.clientX - heroDown[0], e.clientY - heroDown[1]) > 25)
    $('heroStage').click(); heroDown = null; };
$('heroStage').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    $('heroStage').click();
} };
$('settingsHome').onclick = $('settingsGame').onclick = openSettings;
$('back').onclick = home;
$('undo').onclick = undo;
$('hint').onclick = hint;
$('restart').onclick = () => restart();
$('extra').onclick = extra;
window.addEventListener('resize', resize);
function nativePause(){$runtime.nativeInactive=true;activityVisible(false);$runtime.drag=null;$runtime.preview=null;$runtime.dirty=true;if($runtime.raf){cancelAnimationFrame($runtime.raf);$runtime.raf=0;}$runtime.lastFrame=0;if($runtime.run)checkpoint();else persist();audio?.suspend().catch(()=>{});}
window.addEventListener('cs-native-state',e=>{if(!e.detail.isActive){nativePause();}else{$runtime.nativeInactive=false;activityVisible(true);$runtime.lastFrame=0;resize();schedule();if(nativeMonetization()&&monetization.available()&&!monetization.busy())void monetization.entitlement();}});
window.addEventListener('cs-native-back',()=>{if($runtime.modalKind){$('sheet').querySelector('.sheetClose')?.click();return;}if($runtime.screen==='game'){home();return;}nativePause();Promise.resolve(globalThis.CSNative?.flush()).finally(()=>globalThis.CSNative?.exit());});
window.addEventListener('pagehide', () => { activityVisible(false); if ($runtime.run)
    checkpoint(); persist(); });
document.addEventListener('visibilitychange', () => { activityVisible(!document.hidden&&!$runtime.nativeInactive); if (document.hidden && $runtime.run)
    checkpoint(); });
new ResizeObserver(() => { if ($runtime.screen === 'game')
    resize(); }).observe($('boardWrap'));
let heart = ['0110110', '1111111', '1111111', '0111110', '0011100'];
$('heroArt').innerHTML = heart.flatMap((r, y) => [...r].map((v, x) => `<i class="${v === '0' ? 'empty' : ''}" style="--tile:${COLORS[x < 3 ? 0 : y < 2 ? 2 : 1]}"></i>`)).join('');
document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))sound('ui')},true);
document.title='CUT & SORT! — V'+BUILD_VERSION;
renderHome();
$('homeCoin').onclick=currencyInfo; $('homeCoin').setAttribute('role','button'); $('homeCoin').tabIndex=0; $('homeCoin').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();currencyInfo();}};
resize();
welcomeTip();
if(nativeMonetization()&&monetization.available())void monetization.entitlement();
analyticsStart();setInterval(refreshShopAd,15000);setInterval(()=>{if(!document.hidden&&!$runtime.nativeInactive)flushActivity()},30000);
window.CS5 = { graphicsInfo, sampleInfo, create, solve, apply, fresh, resolve, components, queueInfo, simulate, get: () => ({ g: $runtime.g, s: $runtime.s, run: $runtime.run, profile, slot: $runtime.slot, layout: $runtime.layout, screen: $runtime.screen, history: $runtime.history }), start, cut: id => { let a = $runtime.g.actions.find(a => a.id === id); return a && doCut(a); }, endpoints };
