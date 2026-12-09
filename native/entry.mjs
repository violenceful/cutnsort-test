import {makeNativeMonetization} from './monetization.mjs';
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Preferences} from '@capacitor/preferences';
import {Haptics,ImpactStyle,NotificationType} from '@capacitor/haptics';
import {makeSaveJournal} from './save.mjs';
async function boot(){
  if(Capacitor.isNativePlatform()){
    let local;try{local=window.localStorage;}catch{local={getItem:()=>null,setItem:()=>{throw Error("Local storage unavailable");}};}
    const journal=await makeSaveJournal({preferences:Preferences,local,onError:e=>console.warn('Native save retry pending',e)});
    const monetization=await makeNativeMonetization();
    window.CSNative={...journal,monetization,platform:Capacitor.getPlatform(),haptic(n){const p=Array.isArray(n)?Haptics.notification({type:NotificationType.Success}):Haptics.impact({style:n>=16?ImpactStyle.Medium:ImpactStyle.Light});return p.catch(e=>console.warn('Haptics unavailable',e));},exit:()=>App.exitApp()};
    await App.addListener('appStateChange',({isActive})=>{window.dispatchEvent(new CustomEvent('cs-native-state',{detail:{isActive}}));if(!isActive)void journal.flush();});
    if(Capacitor.getPlatform()==='android')await App.addListener('backButton',()=>window.dispatchEvent(new Event('cs-native-back')));
  }
  await import('./game.js');
}
boot().catch(error=>{console.error(error);const el=document.createElement('div');el.setAttribute('role','alert');el.style.cssText='position:fixed;inset:0;z-index:9999;background:#fff8ee;color:#493362;display:grid;place-content:center;text-align:center;padding:24px;gap:16px;font:600 16px system-ui';const text=document.createElement('p');text.textContent=/^ru/i.test(navigator.language)?'Не удалось открыть сохранение или запустить игру. Данные не сброшены. Попробуй снова.':'Could not load the save or start the game. Your data has not been reset. Please retry.';const btn=document.createElement('button');btn.textContent=/^ru/i.test(navigator.language)?'Повторить':'Retry';btn.onclick=()=>location.reload();el.append(text,btn);document.body.append(el);});
