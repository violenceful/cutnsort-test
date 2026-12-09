// CUT & SORT — modes
import { tr } from './localization.js';
import { start } from './session.js';
import { profile } from './storage.js';
import { closeModal, openModal } from './ui.js';
export const day = () => { let d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function launchCamp(lv = profile.next) { start('camp', lv, (lv * 7919 + 13) >>> 0, 'camp:' + lv); }
export function launchDaily() { let d = day(); if (profile.daily[d]) {
    openModal('dailyDone', `<h2>${tr('daily')}</h2><p>${tr('dailyDone')}</p>`, [[tr('close'), closeModal, 'primary'],[tr('replay'),()=>start('daily',22,+d.replaceAll('-',''),'daily:'+d,false)]]);
    return;
} start('daily', 22, +d.replaceAll('-', ''), 'daily:' + d); }
export function launchZen() { let old = profile.slots.zen; if (old && old.status === 'play')
    start('zen', old.lv, old.seed, 'zen');
else
    start('zen', 12, (Date.now() >>> 0), 'zen', false); }
export function launchEnd() { let old = profile.slots.endless; if (old && old.status !== 'win')
    start('endless', old.lv, old.seed, 'endless');
else
    start('endless', 8 + profile.endStreak, ((profile.endStreak + 1) * 7159 + 53) >>> 0, 'endless', false); }
export function launchBonus() { let d = day(), key = 'bonus:' + d; start('bonus', 0, +d.replaceAll('-', '') + 17, key, profile.slots[key]?.status !== 'win'); }
export function launchMaster() { let l = Math.max(8, Math.max(profile.next,profile.worldNext) + 5); start('master', l, (l * 9713 + 11) >>> 0, 'master:' + l); }
export function weekKey() { let d = new Date(); let utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((utc / 86400000 + 3) / 7); }
export function launchWeekly() { let w = weekKey(), key = 'weekly:' + w; start('weekly', 30, (w * 19471 + 19) >>> 0, key, profile.slots[key]?.status !== 'win'); }
