// Provider-neutral contract. No live provider, network requests or real charges in this build.
export const REMOVE_ADS_SKU='remove_ads';
export function createMonetization({provider=()=>null,timeoutMs=120000}={}){
 let busy=false, serial=0, removeAds=false, known=false;const seen=new Set();
 const available=()=>!!provider();
 async function invoke(method,args){
  const p=provider();if(!p||typeof p[method]!=='function')return {status:'unavailable'};
  if(busy)return {status:'busy'};busy=true;let timer;
  try{return await Promise.race([Promise.resolve().then(()=>p[method](args)),new Promise(resolve=>{timer=setTimeout(()=>resolve({status:'timeout'}),timeoutMs);})]);}
  catch{return {status:'error'};}finally{clearTimeout(timer);busy=false;}
 }
 async function ad(kind,placement){
  if(!['rewarded','interstitial'].includes(kind))return {status:'error'};
  if(kind==='interstitial'&&removeAds)return {status:'suppressed'};
  const requestId=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${++serial}`;
  const r=await invoke('showAd',{kind,placement,requestId});
  if(r?.requestId!==requestId)return {status:['unavailable','busy','timeout','error'].includes(r?.status)?r.status:'invalid'};
  if(kind==='interstitial')return {status:r.status==='dismissed'?'dismissed':'skipped'};
  if(r.status!=='rewarded'||r.verified!==true||typeof r.receipt!=='string'||!r.receipt||r.receipt.length>256)return {status:'skipped'};
  if(seen.has(r.receipt))return {status:'duplicate'};seen.add(r.receipt);return {status:'rewarded',receipt:r.receipt};
 }
 async function product(){const r=await invoke('getProduct',{sku:REMOVE_ADS_SKU});return r?.sku===REMOVE_ADS_SKU&&typeof r.priceLabel==='string'&&r.priceLabel.length<=64&&r.priceLabel.trim()?{priceLabel:r.priceLabel}:null;}
 async function entitlement(method='getEntitlements'){
  if(!['getEntitlements','purchase','restore'].includes(method))return {status:'error'};
  const r=await invoke(method,{sku:REMOVE_ADS_SKU});
  if(r?.status==='verified'&&r.verified===true&&typeof r.removeAds==='boolean'){removeAds=r.removeAds;known=true;return {status:'verified',removeAds};}
  return {status:['pending','cancelled','unavailable','busy','timeout','error'].includes(r?.status)?r.status:'unverified'};
 }
 return {ad,product,entitlement,available,owned:()=>removeAds,known:()=>known,busy:()=>busy};
}
export const monetization=createMonetization({provider:()=>globalThis.CSNative?.monetization||null});
export function nativeMonetization(){return !!globalThis.CSNative;}
export function interstitialEnabled(){return !nativeMonetization()||monetization.available()&&monetization.known()&&!monetization.owned();}
// Persisted replay guard for native reward receipts. No server security is implied.
export function acceptAdReceipt(p,receipt){if(typeof receipt!=='string'||!receipt||receipt.length>256)return false;const list=p.adReceipts||(p.adReceipts=[]);if(list.includes(receipt))return false;list.push(receipt);if(list.length>2048)list.splice(0,list.length-2048);return true;}
