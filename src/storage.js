import { qualityEmpty, qualityRestore } from './quality.js';
import { MODE_PRICES, adDefaults } from './ads.js';
// CUT & SORT — storage
import { labStateOK } from './revolution.js';
import { ALL_MASKS, WORLD_COUNT } from './worlds.js';
import { validateDesign, editorDefault } from './editor.js';
import { $runtime } from './runtime.js';
export const KEY = 'cut-sort-v5.0';
export const clone = x => JSON.parse(JSON.stringify(x));
export let profile = { v: 1, next: 0, coins: 40, stars: {}, settings: { sound: true, asmr: 75, ui: 65, music: 0, shake: true, quality: true, graphics: 'auto', last3d: 'auto', vibration: true, patterns: false, motion: false, lang: 'ru' }, material: 0, slots: {}, daily: {}, log: [] };
profile.labStars = {}; profile.tipSeen = {};
profile.worldStars = {}; profile.worldNext=0; profile.custom=editorDefault(); profile.worldRewards=[]; profile.flow={seed:0,wave:0,done:false};
profile.album = [];
profile.factory = { level: 0, pending: 0, last: Date.now(), work:0, orders:0 };
profile.metrics={counts:{}, modes:{}, activeMs:0, variant:"control"}; profile.budget=null; profile.quality=qualityEmpty();
profile.best = 0;
profile.endStreak = 0;
profile.achievements = [];
profile.blade = 0;
profile.ownedBlades = [0];
profile.adReceipts=[];profile.ads=adDefaults();profile.unlockedModes=[];profile.perks={hints:0,rescue:0,orders:0,capacity:0};profile.goalClaims=[];profile.theme=0;profile.ownedThemes=[0];
export let storageOK = true;
try {
    let raw = globalThis.CSNative?.initialSave ?? (localStorage.getItem(KEY) || localStorage.getItem('cut-sort-v4.1'));
    if (!raw && typeof navigator!=='undefined') profile.settings.lang=/^ru(?:-|$)/i.test(navigator.language||'ru')?'ru':'en';
    if (raw) {
        let p = JSON.parse(raw);
        if (p && p.v === 1) {
            const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
            profile.next = int(p.next, 100000); if(p.tipSeen&&typeof p.tipSeen==='object')for(const [k,v] of Object.entries(p.tipSeen))if(/^(welcome|early_\d{1,2}|milestone_\d{1,2}|lab_\w{1,24}|custom|mechanic_(queue|chain|ice|diag))$/.test(k)&&v===true)profile.tipSeen[k]=true;
            profile.worldNext=int(p.worldNext,WORLD_COUNT); for(let [k,v] of Object.entries(p.worldStars||{}))if(/^\d+$/.test(k)&&+k<WORLD_COUNT&&Number.isInteger(v)&&v>=1&&v<=3)profile.worldStars[k]=v; profile.worldRewards=Array.isArray(p.worldRewards)?p.worldRewards.filter(x=>Number.isInteger(x)&&x>=0&&x<6):[]; try{profile.custom=validateDesign(p.custom)}catch{} if(p.flow&&Number.isInteger(p.flow.seed)&&p.flow.seed>=0&&p.flow.seed<=4294967295&&Number.isInteger(p.flow.wave)&&p.flow.wave>=0&&p.flow.wave<3)profile.flow={seed:p.flow.seed,wave:p.flow.wave,done:!!p.flow.done};
            if(p.labStars&&typeof p.labStars==='object')for(let [k,v] of Object.entries(p.labStars))if(/^\d+$/.test(k)&&+k<18&&Number.isInteger(v)&&v>=1&&v<=3)profile.labStars[k]=v;
            profile.coins = int(p.coins, 10000000);
            profile.material = int(p.material, 11);
            for (let k of Object.keys(profile.settings)) {
                if(k==='graphics'){if(['auto','high','low','2d'].includes(p.settings?.graphics))profile.settings.graphics=p.settings.graphics;}
                else if(k==='last3d'){if(['auto','high','low'].includes(p.settings?.last3d))profile.settings.last3d=p.settings.last3d;else if(['auto','high','low'].includes(p.settings?.graphics))profile.settings.last3d=p.settings.graphics;}
                else if (k === 'lang') {
                    if (['ru', 'en'].includes(p.settings?.lang))
                        profile.settings.lang = p.settings.lang;
                }
                else if (['asmr','ui','music'].includes(k)) { if (Number.isFinite(p.settings?.[k])) profile.settings[k] = Math.max(0,Math.min(100,p.settings[k])); }
                else if (typeof p.settings?.[k] === 'boolean')
                    profile.settings[k] = p.settings[k];
            }
            if (p.stars && typeof p.stars === 'object')
                for (let [k, v] of Object.entries(p.stars))
                    if (/^\d+$/.test(k) && Number.isInteger(v) && v >= 1 && v <= 3)
                        profile.stars[k] = v;
            if ((globalThis.CSNative?.initialSave || localStorage.getItem(KEY)) && p.slots && typeof p.slots === 'object')
                profile.slots = p.slots;
            if (p.daily && typeof p.daily === 'object')
                profile.daily = p.daily;
            if (Array.isArray(p.log))
                profile.log = p.log.slice(-250).filter(e => e && typeof e === 'object');
            if (Array.isArray(p.album))
                profile.album = p.album.filter(k => Object.hasOwn(ALL_MASKS, k));
            else if (!(globalThis.CSNative?.initialSave || localStorage.getItem(KEY))) {
                let oldNames = ['bar', 'heart', 'gift', 'apple', 'fish', 'diamond', 'bear', 'cup', 'flower', 'cake', 'cat', 'butterfly', 'icecream', 'house', 'rocket', 'robot', 'tree', 'shell', 'gem', 'crown', 'planet', 'whale', 'ship', 'owl', 'turtle', 'star', 'sun', 'butterfly', 'robot', 'planet'];
                profile.album = [...new Set(Object.keys(profile.stars).map(k => oldNames[+k]).filter(Boolean))];
            }
            ;
            if (p.factory && typeof p.factory === 'object') {
                profile.factory = { level: int(p.factory.level, 24), pending: int(p.factory.pending, 10000), last: Number.isFinite(p.factory.last) ? p.factory.last : Date.now(), work:int(p.factory.work,100000), orders:int(p.factory.orders,100000) };
            }
            if(p.budget && /^\d{4}-\d{2}-\d{2}$/.test(p.budget.day))profile.budget={day:p.budget.day,earned:int(p.budget.earned,90)};
            profile.quality=qualityRestore(p.quality);
            if(p.metrics&&typeof p.metrics==='object'){for(let k of ['counts','modes'])for(let [n,v] of Object.entries(p.metrics[k]||{}))if(/^[a-z_]{1,30}$/.test(n)&&!['constructor','prototype','__proto__'].includes(n))profile.metrics[k][n]=int(v,100000000);profile.metrics.activeMs=int(p.metrics.activeMs,Number.MAX_SAFE_INTEGER);}
            if (Array.isArray(p.achievements))
                profile.achievements = p.achievements.filter(x => ['first', 'five', 'chapter', 'collector', 'streak', 'factory','world','campaign','delivery'].includes(x));
            profile.best = int(p.best, 100000);
            profile.endStreak = int(p.endStreak, 100000);
            profile.blade = int(p.blade, 9);
            for(let key of Object.keys(profile.perks))profile.perks[key]=int(p.perks?.[key],key==='capacity'?4:5);
            if(Array.isArray(p.goalClaims))profile.goalClaims=[...new Set(p.goalClaims.filter(k=>typeof k==='string'&&/^(journey_(10|25|50|100|250|500|[1-9]000|10000)|delivery_(1|5|15|30|60|120|250|500)|collection_(5|15|30|45|60))$/.test(k)))];
            if(Array.isArray(p.adReceipts))profile.adReceipts=[...new Set(p.adReceipts.filter(x=>typeof x==='string'&&x.length>0&&x.length<=256))].slice(-2048);
            if(p.ads&&typeof p.ads==='object'){profile.ads.shop=Array.isArray(p.ads.shop)?p.ads.shop.filter(Number.isFinite).slice(-5):[];profile.ads.zenWins=int(p.ads.zenWins,10000000);profile.ads.wins=int(p.ads.wins,10000000);profile.ads.last=Number.isFinite(p.ads.last)?p.ads.last:0;}
            if(Array.isArray(p.unlockedModes))profile.unlockedModes=[...new Set(p.unlockedModes.filter(k=>Object.hasOwn(MODE_PRICES,k)))];else {for(let k of Object.keys(MODE_PRICES)){let mk=k==='editor'?'custom':k;if(profile.metrics.modes[mk]||Object.keys(profile.slots).some(s=>s===mk||s.startsWith(mk+':'))||k==='lab'&&profile.metrics.modes.labrandom)profile.unlockedModes.push(k);}}
            if(profile.perks.rescue){profile.coins+=[150,350,750,1500,3000].slice(0,profile.perks.rescue).reduce((a,b)=>a+b,0);profile.perks.rescue=0;}
            if(Array.isArray(p.ownedThemes))profile.ownedThemes=[...new Set([0,...p.ownedThemes.filter(x=>Number.isInteger(x)&&x>0&&x<6)])];
            profile.theme=profile.ownedThemes.includes(p.theme)?p.theme:0;
            if (Array.isArray(p.ownedBlades))
                profile.ownedBlades = [...new Set([0, ...p.ownedBlades.filter(x => Number.isInteger(x) && x > 0 && x < 10)])];
            if(!profile.ownedBlades.includes(profile.blade))profile.blade=0;
        }
    }
}
catch (e) {
    storageOK = false;
}
export function persist() { const raw=JSON.stringify(profile); if(globalThis.CSNative){try{globalThis.CSNative.save(raw);}catch(e){console.warn("Native save failed",e);}} try {
    localStorage.setItem(KEY, raw);
    storageOK = true;
}
catch (e) {
    storageOK = false;
} }
export function checkpoint() { if (!$runtime.run || !$runtime.s)
    return; $runtime.run.state = clone($runtime.s); $runtime.run.history = clone($runtime.history.slice(-50)); $runtime.run.hint = $runtime.hintLine?.id ?? null; if($runtime.run.mode==='adventure'&&$runtime.run.status==='win')delete profile.slots[$runtime.slot];else profile.slots[$runtime.slot] = clone($runtime.run); persist(); }
export function validState(st) { if($runtime.g.lab)return labStateOK($runtime.g,st); if (!st || !Array.isArray(st.alive) || !Array.isArray(st.hp) || !Array.isArray(st.got) || st.alive.length !== $runtime.g.cells.length || st.hp.length !== $runtime.g.edges.length || st.got.length !== 6)
    return false; if (!st.alive.every(v => v === 0 || v === 1) || !st.hp.every((v, i) => Number.isInteger(v) && v >= 0 && v <= 1 + $runtime.g.edges[i].ice))
    return false; let rem = Array(6).fill(0); $runtime.g.cells.forEach((c, i) => { if (!st.alive[i])
    rem[c.c]++; }); return rem.every((v, i) => v === st.got[i]); }
export function validInt(v, max = 100000) { return Number.isInteger(v) && v >= 0 && v <= max; }
