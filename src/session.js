import { paidCutPrice, buyPaidCut, recordAdWin, introAdGrace } from './ads.js';
// CUT & SORT — session
import { customLevel } from './editor.js';
import { awardWin, helpPrice, payHelp } from './economy.js';
import { track } from './analytics.js';
import { sound, vibrate } from './audio.js';
import { apply, fresh, hit, resolve } from './core.js';
import { $ } from './dom.js';
import { animateCut } from './effects.js';
import { create, rescueLimit } from './generator.js';
import { palette, tr, lang } from './localization.js';
import { queueInfo } from './mechanics.js';
import { solve } from './solver.js';
import { resize, schedule, updateOffsets } from './render.js';
import { $runtime } from './runtime.js';
import { checkpoint, clone, persist, profile, validInt, validState } from './storage.js';
import { cash } from './identity.js';
import { closeModal, lossModal, note, openModal, renderGame, toast, updateHUD, victoryModal, demoAd, levelTip } from './ui.js';
export function start(mode, lv, seed, key, restore = true, revision) { let saved=restore?profile.slots[key]:null; revision=revision??(saved&&saved.mode===mode&&saved.lv===lv&&saved.seed===seed?(saved.revision??65):(mode==='custom'?66:71)); document.querySelector('.toast')?.remove();clearTimeout($runtime.toastTimer);$runtime.session++; $runtime.tool='blade'; $runtime.lock = false; $runtime.drag = null; $runtime.preview = null; $runtime.hintLine = null; $runtime.lastNote = ''; $runtime.flights = []; $runtime.sparks = []; $runtime.cutFlash=null; $runtime.shake=0; closeModal(); $runtime.slot = key; $runtime.g = mode==='custom'?customLevel(profile.custom):create(lv, seed, mode,1800,revision); $runtime.s = fresh($runtime.g); resolve($runtime.g, $runtime.s); $runtime.run = { mode, lv, seed, revision, started: Date.now(), used: 0, extra: 0, paidExtra: 0, assist: 0, status: 'play', elapsed: 0, state: null, history: [], hint: null }; $runtime.history = []; let old = restore ? profile.slots[key] : null; if (old && old.mode === mode && old.lv === lv && old.seed === seed && validState(old.state) && validInt(old.used) && validInt(old.extra, Number.MAX_SAFE_INTEGER) && validInt(old.assist) && ['play', 'lose', 'win'].includes(old.status)) {
    $runtime.s = clone(old.state);
    $runtime.run = { ...$runtime.run, ...clone(old) }; $runtime.run.paidExtra=validInt(old.paidExtra,3)?old.paidExtra:Math.min(3,old.extra);
    $runtime.history = Array.isArray(old.history) ? old.history.filter(h => h && validState(h.state) && validInt(h.used)).slice(-50) : [];
    $runtime.hintLine = $runtime.g.actions.find(a => a.id === old.hint) || null;if($runtime.g.lab&&$runtime.hintLine)$runtime.tool=$runtime.hintLine.tool||'blade';
}
else if (old) {
    delete profile.slots[key];
} $runtime.offsets = $runtime.g.cells.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 })); updateOffsets(true); $runtime.screen = 'game'; $('home').classList.remove('active'); $('game').classList.add('active'); renderGame(); resize(); if (!$runtime.hintLine && (mode === 'camp'||mode==='adventure') && lv < 2 && $runtime.run.used === 0)
    $runtime.hintLine = $runtime.g.actions.find(a => a.id === $runtime.g.solution[0]); if($runtime.g.lab&&$runtime.run.used===0&&mode==='lab'&&lv<3){$runtime.hintLine=$runtime.g.actions.find(a=>a.id===$runtime.g.solution[0]);} updateHUD(); checkpoint(); track('start', { mode, lv, restore: !!old }); if ($runtime.run.status === 'win') {
    $runtime.lock = true;
    victoryModal();
}
else if ($runtime.run.status === 'lose' || remaining() <= 0 || queueInfo($runtime.g, $runtime.s).overflow) {
    $runtime.run.status = 'lose';
    $runtime.lock = true;
    lossModal();
}
else if (!$runtime.s.alive.some(Boolean)) {
    finish();
} else { levelTip(); } $runtime.dirty = true; schedule(); }
export function remaining() { return $runtime.run?.mode === 'zen' ? Infinity : $runtime.g.limit + $runtime.run.extra - $runtime.run.used; }
export function finish() { if ($runtime.run.status === 'win')
    return; $runtime.run.status = 'win'; $runtime.lock = true; let stars = awardWin(profile, $runtime.run, $runtime.g, $runtime.slot); if(!introAdGrace(profile,$runtime.run.mode,$runtime.run.lv))recordAdWin(profile,$runtime.run.mode); $runtime.run.winBreakPending=true; checkpoint(); if($runtime.run.gain)track('earn',{source:$runtime.run.mode,amount:$runtime.run.gain});if($runtime.run.mode==='adventure'&&$runtime.run.lv===1&&profile.worldNext>=2&&!profile.metrics.counts.tutorial_complete)track('tutorial_complete');if($runtime.run.mode==='adventure'&&[3,5,10,16,20,30].includes(profile.worldNext)&&!profile.metrics.counts['milestone_'+profile.worldNext])track('milestone_'+profile.worldNext); track('win', { mode: $runtime.run.mode, lv: $runtime.run.lv, used: $runtime.run.used, stars, assist: $runtime.run.assist, ms: Date.now() - ($runtime.run.started || Date.now()) }); vibrate([20, 30, 40]); if (!profile.settings.motion) {
    for (let i = 0; i < 45; i++)
        $runtime.sparks.push({ x: $runtime.layout.ax + $runtime.layout.w / 2, y: $runtime.layout.ay + $runtime.layout.h / 2, vx: (Math.random() - .5) * 220, vy: -Math.random() * 180, life: .8, t: 0, c: palette()[i % 6] });
} updateHUD(); let token = $runtime.session; setTimeout(() => { if (token === $runtime.session && $runtime.run?.status === 'win') {
    sound('win');
    victoryModal();
} }, profile.settings.motion ? 60 : 790); schedule(); }
export function doCut(a) { if ($runtime.lock || $runtime.run.status !== 'play')
    return false; let h = hit($runtime.g, $runtime.s, a); if (!h.length) {
    note(tr('nohit'));
    return false;
} $runtime.history.push({ state: clone($runtime.s), used: $runtime.run.used }); $runtime.run.used++; $runtime.hintLine = null; let beforePos=$runtime.g.lab?$runtime.s.pos.map(p=>p.slice()):null; let result = apply($runtime.g, $runtime.s, a); if(beforePos){for(let i=0;i<beforePos.length;i++){let o=$runtime.offsets[i];o.x+=beforePos[i][0]-$runtime.s.pos[i][0];o.y+=beforePos[i][1]-$runtime.s.pos[i][1];}if(!$runtime.s.charges[$runtime.tool])$runtime.tool='blade';} sound('cut',Math.max(1,result.hits.length)); vibrate(result.hits.length>6?16:10); if ($runtime.g.queue)
    updateHUD(); animateCut(a, result); updateOffsets(); checkpoint(); track('cut', { lv: $runtime.run.lv, line: a.id, groups: result.groups.length, mode: $runtime.run.mode, ms: Date.now() - ($runtime.run.lastAction || Date.now()) }); $runtime.run.lastAction = Date.now(); if(result.groups.length>1)track('combo',{groups:result.groups.length});updateHUD(); if (!$runtime.s.alive.some(Boolean))
    finish();
else if (remaining() <= 0 || queueInfo($runtime.g, $runtime.s).overflow) {
    $runtime.lock = true;
    $runtime.run.status = 'lose';
    $runtime.run.lossBreakPending=true;
    checkpoint();
    track('lose', { lv: $runtime.run.lv,mode:$runtime.run.mode });
    let token = $runtime.session;
    setTimeout(() => { if (token === $runtime.session && $runtime.run?.status === 'lose')
        lossModal(); }, profile.settings.motion ? 0 : 720);
}
else {
    if(result.events?.length)note(result.events.map(e=>tr('reaction_'+e.kind)).filter((v,i,a)=>a.indexOf(v)===i).join(' · '));
    else if (result.groups.length > 1)
        note(`${tr('combo')} ×${result.groups.length}`);
    else if ($runtime.run.mode === 'camp' && $runtime.run.lv < 2) {
        let sol = solve($runtime.g, $runtime.s);
        $runtime.hintLine = $runtime.g.actions.find(a => a.id === sol?.path[0]) || null;
        checkpoint();
    }
} $runtime.dirty = true; schedule(); return true; }
export function undo() { if (!$runtime.history.length || $runtime.run.status === 'win')
    return; let h = $runtime.history.pop(); $runtime.s = clone(h.state); $runtime.tool='blade'; $runtime.run.used = h.used; $runtime.run.assist++; $runtime.run.status = 'play'; $runtime.lock = false; $runtime.hintLine = null; $runtime.flights = []; $runtime.sparks = []; $runtime.cutFlash=null; $runtime.shake=0; updateOffsets(true); closeModal(); checkpoint(); track('undo', { lv: $runtime.run.lv,mode:$runtime.run.mode }); updateHUD(); $runtime.dirty = true; $runtime.fxDirty = true; schedule(); }
export function hint() { if ($runtime.lock || !$runtime.run)
    return; if ($runtime.hintLine) {
    toast(tr('hintShown'));
    return;
} let sol = solve($runtime.g, $runtime.s, 3500); if (!sol?.path.length) {
    toast(tr('hintFail'));
    return;
} if (sol.path.length > remaining()) {
    toast(tr('hintLimit'));
    return;
} let price=helpPrice(profile,$runtime.g,$runtime.run,'hint');if(profile.coins<price){toast((lang()?'Need ':'Нужно ')+cash(price));return;}let action=$runtime.g.actions.find(a=>a.id===sol.path[0]);if(!action)return;
$runtime.hintLine=action;if($runtime.g.lab)$runtime.tool=action.tool||'blade';payHelp(profile,$runtime.g,$runtime.run,'hint');$runtime.run.assist++;checkpoint();if(price)track('spend',{source:'hint',amount:price});track('hint',{lv:$runtime.run.lv,mode:$runtime.run.mode});updateHUD();$runtime.dirty=true;schedule(); }
export function restart(confirm = false) { if (!$runtime.run || $runtime.run.mode === 'endless' && $runtime.run.status === 'win')
    return; if (!confirm) {
    openModal('restart', `<h2>${tr('restart')}</h2><p>${tr('restartBody')}</p>`, [[tr('restart'), () => restart(true), 'primary'], [tr('cancel'), closeModal]]);
    return;
} let { mode, lv, seed } = $runtime.run, key = $runtime.slot; delete profile.slots[key]; persist(); track('restart', { lv,mode }); start(mode, lv, seed, key, false,$runtime.run.revision??65); }
export function extra() { if (!$runtime.run || $runtime.run.mode === 'zen' || $runtime.run.status === 'win' || queueInfo($runtime.g,$runtime.s).overflow)return;
 let accepted=false;const run=$runtime.run, token=$runtime.session,price=paidCutPrice(run),t=(ru,en)=>lang()?en:ru;
 const alive=()=>!accepted&&token===$runtime.session&&run===$runtime.run&&run.status!=='win'&&!queueInfo($runtime.g,$runtime.s).overflow;
 const back=()=>run.status==='lose'?lossModal():closeModal();
 const grant=(paid=null)=>{if(!alive())return;accepted=true;run.extra++;run.assist++;run.status='play';$runtime.lock=false;closeModal();checkpoint();if(paid)track('spend',{source:'rescue',amount:paid});track('extra',{lv:run.lv,mode:run.mode,source:paid?'cash':'ad'});updateHUD();};
 const buttons=[];if(price!==null)buttons.push([t('Купить за ','Buy for ')+cash(price),()=>{if(!alive())return;let paid=buyPaidCut(profile,run);if(paid===null){toast(tr('noCoins'));return;}grant(paid);},'primary']);
 buttons.push([t('Реклама · +1 разрез','Ad · +1 cut'),()=>{if(!alive())return;demoAd('rewarded',t('+1 разрез','+1 cut'),()=>grant(),()=>{if(alive())extra();},'extra');},price===null?'primary':'secondary']);buttons.push([tr('cancel'),back]);
 openModal('extra',`<h2>${tr('rescue')}</h2><p>${t('Один дополнительный разрез. За доллары — не более трёх за попытку; за добровольную рекламу — без лимита.','One extra cut. Up to three cash purchases per attempt; voluntary ads have no count limit.')}</p><div class="statline"><span>${t('Куплено за доллары','Cash cuts purchased')}</span><strong>${run.paidExtra}/3</strong></div><div class="statline"><span>${t('Баланс','Balance')}</span><strong>${cash(profile.coins)}</strong></div><p>${t('Повтор и отмена бесплатны.','Retry and undo are free.')}</p>`,buttons);if(price!==null&&profile.coins<price)document.querySelector('#sheet .sheetActions .primary').disabled=true;
}
