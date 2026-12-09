import { paidCutPrice } from './ads.js';
// CUT & SORT — economy
import { WORLDS, worldProgress, ORIGINAL_WORLD_COUNT, ALL_MASKS } from './worlds.js';
import { profile } from './storage.js';
export const FACTORY_MAX=24;
export const factoryRate = level => level ? 1 + level + Math.max(0,level-12) : 0;
export const factoryPrice = level => level>=6?Math.round(1250+550*(level-6)+35*(level-6)**2):level?Math.round(100*1.65**(level-1)):60;
export const factoryGate = level => level>=12?100+500*(level-12):5+level*3;
export function economyDay(now=Date.now()){let d=new Date(now);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function bonusBudget(p,now=Date.now()){let key=economyDay(now);p.budget ||= {day:key,earned:0};if(key>p.budget.day)p.budget={day:key,earned:0};return p.budget;}
export const CAPACITY_PRICES=[250,650,1500,3000];
export const factoryHours=p=>4+Math.max(0,Math.min(4,p.perks?.capacity||0));
export function factoryAccrue(p=profile,now=Date.now()) {let f=p.factory;if(now<f.last)return 0;let rate=factoryRate(f.level);if(worldProgress(p)<5||!rate){f.last=now;return 0;}let hours=factoryHours(p),elapsed=Math.min(hours*3600e3,now-f.last),amount=Math.floor(elapsed/3600e3*rate),cap=hours*rate;if(amount){let before=f.pending;f.pending=Math.max(before,Math.min(cap,before+amount));f.last=now-(elapsed-amount*3600e3/rate);return f.pending-before;}return 0;}
export function factoryUpgrade(p,now=Date.now()){let f=p.factory,price=factoryPrice(f.level);if(f.level>=FACTORY_MAX||worldProgress(p)<factoryGate(f.level)||p.coins<price)return false;factoryAccrue(p,now);p.coins-=price;f.level++;f.last=Math.max(f.last,now);return true;}
export function factoryClaim(p,now=Date.now()){factoryAccrue(p,now);let n=p.factory.pending;p.factory.pending=0;p.coins+=n;return n;}
export function factoryOrder(p){let f=p.factory,orders=f.orders||0,target=Math.max(5,Math.min(25,5+2*orders)-Math.floor(Math.max(0,f.level-1)/3)),base=35+5*Math.min(10,orders)+Math.floor(Math.max(0,worldProgress(p)-100)/100)*3+15*Math.max(0,f.level-1)+20*Math.max(0,f.level-12);return {target,done:f.work||0,reward:Math.round(base*(1+.1*(p.perks?.orders||0)))};}
export const PERK_PRICES=[150,350,750,1500,3000];
export const THEME_PRICES=[0,180,450,900,1800,3600];
export const BLADE_PRICES=[0,80,160,240,450,750,1200,2000,3200,5000];
export function perkPrice(p,key){return (key==='capacity'?CAPACITY_PRICES:PERK_PRICES)[p.perks?.[key]||0]??null;}
export function buyPerk(p,key,now=Date.now()){if(!['hints','orders','capacity'].includes(key))return false;let price=perkPrice(p,key);if(price===null||p.coins<price||!p.perks)return false;if(key==='capacity')factoryAccrue(p,now);p.coins-=price;p.perks[key]++;return true;}
export function helpPrice(p,g,run,kind){if(!run||!g)return 0;if(kind==='rescue')return paidCutPrice(run);if(['zen','custom','shared'].includes(run.mode)||g.lab&&run.mode==='lab'&&run.lv<3)return 0;let base=Math.min(250,70+5*g.par);return Math.max(50,Math.round(base*(1-.06*(p.perks?.hints||0))));}
export function payHelp(p,g,run,kind){let price=helpPrice(p,g,run,kind);if(price===null||p.coins<price)return null;p.coins-=price;return price;}
export function buyTheme(p,id){if(!Number.isInteger(id)||id<0||id>=THEME_PRICES.length||!Array.isArray(p.ownedThemes))return false;if(!p.ownedThemes.includes(id)){let cost=THEME_PRICES[id];if(p.coins<cost)return false;p.coins-=cost;p.ownedThemes.push(id);}p.theme=id;return true;}

export function factoryDeliver(p){let f=p.factory,o=factoryOrder(p);if(!f.level||o.done<o.target)return 0;f.work-=o.target;f.orders=(f.orders||0)+1;p.coins+=o.reward;return o.reward;}
// First-clear payout, 1-based level. The first 100 levels retain the exact requested amounts.
export function campaignBase(level){level=Math.max(1,Math.floor(level)||1);return level<=5?5:level<=50?10:level<=100?20:level<=1000?25:30+10*Math.max(0,Math.ceil(level/1000)-2);}
export function campaignReward(level,par){return campaignBase(level)+(level>100?Math.min(10,Math.max(0,Math.floor((par-5)/5))):0);}
export function awardWin(profile, run, g, slot, now=Date.now()) { let stars = run.mode === 'zen' ? 0 : run.assist === 0 && run.used <= g.par ? 3 : run.assist <= 1 && run.extra === 0 ? 2 : 1; run.stars = stars; run.gain = 0; if (!['custom','shared'].includes(run.mode)&&Object.hasOwn(ALL_MASKS,g.name)&&!profile.album.includes(g.name)) {profile.album.push(g.name);run.newFigure=true;} if (run.mode === 'endless') {
    profile.endStreak++;
    profile.best = Math.max(profile.best, profile.endStreak);
    run.gain = 8;
} if(run.mode==='lab'){let old=profile.labStars[run.lv]||0;profile.labStars[run.lv]=Math.max(old,stars);run.gain=Math.max(0,stars-old)*5+(old?0:10);}
if(run.mode==='flow'&&profile.flow&&profile.flow.seed===run.seed&&profile.flow.wave===run.lv){if(run.lv===2)profile.flow.done=true;else profile.flow.wave++;}
if(run.mode==='adventure'){let old=profile.worldStars[run.lv]||0;profile.worldStars[run.lv]=Math.max(old,stars);run.gain=old?0:campaignReward(run.lv+1,g.par);if(run.lv===profile.worldNext){profile.worldNext++;if(!old&&run.lv>=100&&profile.worldNext%100===0){run.chapterBonus=Math.min(600,150+5*Math.floor(profile.worldNext/100));run.gain+=run.chapterBonus;}}let first=WORLDS.slice(0,g.world).reduce((n,w)=>n+w.levels.length,0);if(run.lv<ORIGINAL_WORLD_COUNT&&!profile.worldRewards.includes(g.world)&&WORLDS[g.world].levels.every((_,i)=>profile.worldStars[first+i])){profile.worldRewards.push(g.world);run.worldComplete=true;run.gain+=100;}}
if (run.mode === 'camp') {
    let old = profile.stars[run.lv] || 0;
    run.gain = old ? 0 : campaignReward(run.lv+1,g.par);
    profile.stars[run.lv] = Math.max(old, stars);
    if (run.lv === profile.next)
        profile.next++;
} if (run.mode === 'weekly' && !profile.daily[slot]) {
    profile.daily[slot] = stars;
    run.gain = 85;
} if (run.mode === 'bonus' && !profile.daily[slot]) {
    profile.daily[slot] = stars;
    run.gain = 20;
} if (run.mode === 'daily' && !profile.daily[slot.slice(6)]) {
    profile.daily[slot.slice(6)] = stars;
    run.gain = 50;
}
// Bonus modes share a modest daily coin budget, independent of restart or seed.
if(['endless','worldmix','labrandom','flow','master'].includes(run.mode)){
    const request={endless:8,worldmix:12,labrandom:8,flow:run.lv===2?24:0,master:15}[run.mode];
    const b=bonusBudget(profile,now);run.gain=Math.min(request,Math.max(0,90-b.earned));b.earned+=run.gain;
}
if(profile.factory?.level && run.gain>0 && ['camp','adventure','daily','weekly','lab'].includes(run.mode))profile.factory.work=(profile.factory.work||0)+1;
profile.coins += run.gain; return stars; }

// Permanent goals: cumulative progress, no reset, no deadline or ad requirement.
export const GOAL_TRACKS=Object.freeze({
 journey:[[10,25],[25,50],[50,100],[100,200],[250,350],[500,500],[1000,800],[2000,1100],[3000,1400],[4000,1700],[5000,2000],[6000,2300],[7000,2600],[8000,2900],[9000,3200],[10000,5000]],
 delivery:[[1,30],[5,75],[15,150],[30,250],[60,500],[120,900],[250,1500],[500,2500]],
 collection:[[5,25],[15,75],[30,180],[45,350],[60,650]],
});
export function goalProgress(p,key){return key==='journey'?worldProgress(p):key==='delivery'?(p.factory?.orders||0):key==='collection'?(p.album?.length||0):0;}
export function studioGoals(p){return Object.entries(GOAL_TRACKS).map(([key,steps])=>{let progress=goalProgress(p,key),claimed=0,available=[],next=null;for(const [target,reward] of steps){let id=key+'_'+target;if(p.goalClaims?.includes(id)){claimed++;continue;}const item={id,target,reward};if(progress>=target)available.push(item);else if(!next)next=item;}return {key,progress,claimed,total:steps.length,available,next};});}
export function claimStudioGoals(p,key){let g=studioGoals(p).find(x=>x.key===key);if(!g||!g.available.length)return 0;p.goalClaims ||= [];let total=0;for(let item of g.available){p.goalClaims.push(item.id);total+=item.reward;}p.coins+=total;return total;}
