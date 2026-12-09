// V7.2 — persistent ad scheduling and virtual reward rules. No live ad SDK.
export const MODE_PRICES=Object.freeze({daily:350,bonus:600,zen:900,weekly:1200,endless:1800,worldmix:2500,flow:3000,master:4000,lab:5000,editor:6000});
export const CUT_PRICES=Object.freeze([50,100,300]);
export const SHOP_AD_REWARD=50, SHOP_AD_LIMIT=5, SHOP_AD_WINDOW=3600000, AD_COOLDOWN=60000;
export function adDefaults(){return {shop:[],zenWins:0,wins:0,last:0};}
export function adState(p){return p.ads||(p.ads=adDefaults());}
export function cleanAds(p,now=Date.now()){let a=adState(p);a.shop=a.shop.filter(t=>Number.isFinite(t)&&t>now-SHOP_AD_WINDOW).sort((a,b)=>a-b).slice(-SHOP_AD_LIMIT);return a;}
export function shopAdLeft(p,now=Date.now()){return Math.max(0,SHOP_AD_LIMIT-cleanAds(p,now).shop.length);}
export function shopAdWait(p,now=Date.now()){return shopAdLeft(p,now)?0:Math.max(1,Math.ceil((cleanAds(p,now).shop[0]+SHOP_AD_WINDOW-now)/60000));}
export function claimShopAd(p,now=Date.now()){if(!shopAdLeft(p,now))return false;adState(p).shop.push(now);p.coins+=SHOP_AD_REWARD;return true;}
export function paidCutPrice(run){return CUT_PRICES[run?.paidExtra??Math.min(3,run?.extra||0)]??null;}
export function buyPaidCut(p,run){let price=paidCutPrice(run);if(price===null||p.coins<price)return null;p.coins-=price;run.paidExtra=(run.paidExtra??Math.min(3,run.extra||0))+1;return price;}
export function modeOwned(p,key){return !Object.hasOwn(MODE_PRICES,key)||!!p.unlockedModes?.includes(key);}
export function buyMode(p,key){if(!Object.hasOwn(MODE_PRICES,key))return false;if(modeOwned(p,key))return true;if(p.coins<MODE_PRICES[key])return false;p.coins-=MODE_PRICES[key];(p.unlockedModes||(p.unlockedModes=[])).push(key);return true;}
export function recordAdWin(p,mode){let a=adState(p);if(mode==='zen')a.zenWins++;else if(!['custom','shared'].includes(mode))a.wins++;}
export function canInterstitial(p,mode,loss=false,now=Date.now()){let a=adState(p);if(['custom','shared'].includes(mode))return false;if(!loss&&mode==='zen')return a.zenWins>=3;if(now-a.last<AD_COOLDOWN)return false;if(loss)return true;return a.wins>=5&&now-a.last>=180000;}
export function consumeInterstitial(p,mode,loss=false,now=Date.now()){let a=adState(p);if(!canInterstitial(p,mode,loss,now))return false;if(!loss){if(mode==='zen')a.zenWins=0;else a.wins=0;}a.last=now;return true;}
export function markRewardAd(p,now=Date.now()){adState(p).last=now;}
export function claimDouble(p,run){if(!run||run.status!=='win'||!Number.isSafeInteger(run.gain)||run.gain<=0||run.doubleClaimed)return 0;run.doubleClaimed=true;p.coins+=run.gain;return run.gain;}

// Grace applies only to initial campaign progress, not Zen or other modes.
export function introAdGrace(p,mode,lv){return mode==='adventure'&&lv>=0&&lv<10&&(p.worldNext||0)<=10&&(p.next||0)<10;}
