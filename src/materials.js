import { worldProgress, ALL_MASKS } from './worlds.js';
// CUT & SORT — deterministic, cached procedural material artwork
import { softwareTile3 } from './software3d.js';
import { meshTile3 } from './webgl.js';
import { palette } from './localization.js';
import { GL } from './palette.js';
import { RNG } from './random.js';
import { $runtime } from './runtime.js';
import { profile } from './storage.js';
export const matUnlock = [0,5,12,22,28,34,42,50,58,66,78,90];
export const materialSpecs = [
 {soft:.20, bounce:1.0, dust:5, gravity:240, life:.55, kind:'drop',freq:550},
 {soft:.06,bounce:.65,dust:8,gravity:420,life:.45,kind:'crumb',freq:2400},
 {soft:0,bounce:.45,dust:9,gravity:290,life:.65,kind:'shard',freq:4900},
 {soft:.03,bounce:.12,dust:15,gravity:340,life:.65,kind:'grain',freq:1050},
 {soft:.02,bounce:.2,dust:11,gravity:250,life:.65,kind:'curl',freq:1750},
 {soft:.01,bounce:.24,dust:10,gravity:390,life:.52,kind:'crumb',freq:1550},
 {soft:0,bounce:.5,dust:9,gravity:320,life:.62,kind:'shard',freq:6200},
 {soft:0,bounce:.15,dust:8,gravity:330,life:.6,kind:'curl',freq:1200},
 {soft:.04,bounce:.8,dust:5,gravity:350,life:.4,kind:'crumb',freq:2100},
 {soft:0,bounce:.35,dust:12,gravity:300,life:.65,kind:'shard',freq:4600},
 {soft:.08,bounce:.6,dust:9,gravity:190,life:.75,kind:'drop',freq:3100},
 {soft:.12,bounce:.5,dust:11,gravity:160,life:.85,kind:'drop',freq:360}
];
export function material(){if($runtime.screen==='game'&&Number.isInteger($runtime.g?.worldMaterial))return $runtime.g.worldMaterial;return Math.max(0,Math.min(profile.material,matUnlock.findLastIndex(x=>worldProgress(profile)>=x)));}
export function shade(hex,k){let v=parseInt(hex.slice(1),16);return `rgb(${[v>>16,(v>>8)&255,v&255].map(n=>Math.max(0,Math.min(255,n+k))).join(',')})`;}
const cache=new Map();
export function tileArt(c,m,z=144,symbol=''){
 z=Math.max(16,Math.min(256,Math.ceil(z)));let gpuTile=meshTile3(c,m,z,symbol);if(gpuTile)return gpuTile;let key=[c,m,z,symbol,profile.settings.graphics].join('|');if(cache.has(key))return cache.get(key);
 if(profile.settings.graphics!=='2d'){let tile=softwareTile3(c,m,z,symbol);if(cache.size>=100)cache.clear();cache.set(key,tile);return tile;}
 let b=document.createElement('canvas');b.width=b.height=z;let x=b.getContext('2d');x.scale(z/100,z/100);let r=RNG(437+m*111+parseInt(c.slice(1),16)),round=[19,13,8,7,17,8,10,7,14,9,13,15][m],p=5,w=90;
 const shape=()=>{x.beginPath();x.roundRect(p,p,w,w,round)};
 const poly=(pts,fill)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=fill;x.fill()};
 x.shadowColor='#25203955';x.shadowBlur=4;x.shadowOffsetY=3;x.fillStyle=shade(c,-55);shape();x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
 let g=x.createLinearGradient(10,4,82,100);g.addColorStop(0,shade(c, m===3||m===7?30:92));g.addColorStop(.24,shade(c,27));g.addColorStop(.55,c);g.addColorStop(.86,shade(c,-25));g.addColorStop(1,shade(c,-65));x.fillStyle=g;shape();x.fill();x.save();shape();x.clip();
 if(m===0||m===6||m===9){let h=x.createRadialGradient(34,22,1,39,35,69);h.addColorStop(0,'#ffffff8e');h.addColorStop(.45,'#ffffff0a');h.addColorStop(.8,'#ffffff00');h.addColorStop(1,'#2c12454a');x.fillStyle=h;x.fillRect(0,0,100,100);for(let i=0;i<13;i++){let a=12+r()*76,d=15+r()*65,s=1+r()*3;x.beginPath();x.arc(a,d,s,0,Math.PI*2);x.strokeStyle='#fff4';x.lineWidth=.8;x.stroke();} x.strokeStyle='#ffffff94';x.lineWidth=3.4;x.beginPath();x.moveTo(17,70);x.quadraticCurveTo(22,90,58,87);x.stroke();if(m===6){poly([[6,7],[28,7],[94,72],[94,92]],'#ffffff35');poly([[7,40],[7,49],[52,94],[64,94]],'#fff3');}}
 if(m===1){for(let i=-100;i<160;i+=29){x.strokeStyle='#fff7';x.lineWidth=10;x.beginPath();x.moveTo(i,100);x.lineTo(i+80,0);x.stroke();}for(let i=0;i<35;i++){x.fillStyle='#fff8';x.beginPath();x.arc(r()*100,r()*100,.6+r()*1.1,0,7);x.fill();}}
 if(m===2){poly([[5,5],[95,5],[76,27],[24,27]],'#fff8');poly([[95,5],[95,95],[76,73],[76,27]],'#15104045');poly([[5,95],[95,95],[76,73],[24,73]],'#190c3f55');poly([[5,5],[24,27],[24,73],[5,95]],'#ffffff42');poly([[24,27],[76,27],[50,50]],'#ffffff45');poly([[76,27],[76,73],[50,50]],'#ffffff16');poly([[76,73],[24,73],[50,50]],'#110b362e');poly([[24,73],[24,27],[50,50]],'#fff3');x.strokeStyle='#fff9';x.lineWidth=.9;x.strokeRect(24,27,52,46);}
 if(m===3||m===4||m===5||m===7){let n=m===3?1800:m===4?180:m===5?330:190;for(let i=0;i<n;i++){let a=r()*100,d=r()*100,s=.28+r()*(m===3?1.4:2);x.fillStyle=i%3?'#fff5':'#26131b33';x.fillRect(a,d,s,s*(m===4?2:1));}if(m===5){for(let j of [24,51,78]){x.fillStyle='#45253944';x.fillRect(6,j,88,3);x.fillStyle='#fff5';x.fillRect(6,j+3,88,2);}}if(m===7){for(let i=0;i<12;i++){x.strokeStyle=i%2?'#fff4':'#49251835';x.lineWidth=1.2+r()*2;x.beginPath();let y=8+i*8;x.moveTo(0,y);x.bezierCurveTo(27,y-8,59,y+8,100,y-3);x.stroke();}}if(m===4){x.strokeStyle='#fff5';x.lineWidth=2;x.beginPath();x.roundRect(15,15,70,70,13);x.stroke();}}
 if(m===10||m===11){for(let i=0;i<35;i++){x.fillStyle=m===10?`hsla(${i*47},90%,75%,.35)`:'#fff9';x.beginPath();x.arc(r()*100,r()*100,.5+r()*2,0,7);x.fill();}}
 if(m!==3&&m!==7){let hi=x.createLinearGradient(0,9,0,37);hi.addColorStop(0,'#ffffffb0');hi.addColorStop(1,'#ffffff00');x.fillStyle=hi;x.beginPath();x.ellipse(45,21,32,12,-.12,0,7);x.fill();}x.restore();shape();x.strokeStyle=m===3||m===7?'#fff4':'#ffffff9a';x.lineWidth=1.5;x.stroke();
 if(symbol){x.fillStyle='#17233c';x.strokeStyle='#fff';x.lineWidth=3;x.font='900 48px system-ui';x.textAlign='center';x.textBaseline='middle';x.strokeText(symbol,50,53);x.fillText(symbol,50,53);}
 if(cache.size>=100)cache.clear();cache.set(key,b);return b;
}
export function sprites(){let z=$runtime.layout.cell*$runtime.layout.d,m=material();$runtime.spr=palette().map((c,i)=>tileArt(c,m,z,profile.settings.patterns?GL[i]:''));}
