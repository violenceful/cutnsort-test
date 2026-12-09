// Local-only, bounded analytics. Legacy counters remain for save compatibility.
import { persist, profile } from './storage.js';
import { qualityEvent, qualityActive, qualityDay, qualityFrame, qualitySummary } from './quality.js';
let activeFrom=typeof document!=='undefined'&&document.hidden?null:Date.now(),lastHidden=null,sessionDay=null,sessionStarted=false;
export function analyticsStart(now=Date.now()){if(activeFrom===null)return;sessionDay=qualityDay(now);sessionStarted=true;track('session_start',{},now);}
export function flushActivity(now=Date.now()){if(activeFrom!==null){const ms=Math.max(0,Math.min(now-activeFrom,60000));profile.metrics.activeMs+=ms;qualityActive(profile.quality,now,ms);activeFrom=now;if(sessionStarted&&sessionDay!==qualityDay(now)){sessionDay=qualityDay(now);track('session_start',{},now);}}persist();}
export function activityVisible(visible,now=Date.now()){if(visible){if(activeFrom===null){activeFrom=now;if(!sessionStarted||lastHidden===null||now-lastHidden>=1800000||sessionDay!==qualityDay(now))analyticsStart(now);}}else if(activeFrom!==null){flushActivity(now);activeFrom=null;lastHidden=now;}}
export function track(ev,d={},now=Date.now()){if(!/^[a-z_0-9]{1,40}$/.test(ev)||['constructor','prototype','__proto__'].includes(ev))return;const m=profile.metrics;m.counts[ev]=(m.counts[ev]||0)+1;if(ev==='start'&&d.mode)m.modes[d.mode]=(m.modes[d.mode]||0)+1;profile.log.push({ev,at:now,...d});profile.log=profile.log.slice(-250);qualityEvent(profile.quality,ev,d,now);persist();}
export function analyticsFrame(interval,cpu){qualityFrame(profile.quality,interval,cpu);}
export function analyticsError(kind){if(kind==='script'||kind==='promise'){profile.quality.errors[kind]++;persist();}}
export function analyticsExport(now=Date.now()){return {schema:1,scope:'local_device_only',window:'up_to_90_observed_utc_days',summary:qualitySummary(profile.quality,now),quality:profile.quality,legacyMetrics:profile.metrics,recentEvents:profile.log};}
