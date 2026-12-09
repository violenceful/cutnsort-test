// CUT & SORT original vector identity, no external dependencies or assets.
export const BUILD_VERSION='7.9.0';
let iconSerial=0;
const iconPal={purple:['#bba0fa','#7647c6','#4c2b93'],green:['#a4e7a9','#3aa569','#246747'],blue:['#a3ddfa','#4d9cdb','#32649f'],pink:['#ffc4df','#e76e9b','#a74778'],gold:['#fff1a7','#edb540','#a56a24'],teal:['#a6eee4','#43afa4','#2a7776'],red:['#ffc1b4','#e8786d','#ae4a53']};
const iconShapes={
 home:['purple','<path d="M8 28 32 8l24 20-5 5-4-3v23H17V30l-4 3z"/><path class="detail" d="M27 53V36h10v17"/>'],
 levels:['purple','<rect x="9" y="9" width="21" height="21" rx="6"/><rect x="34" y="9" width="21" height="21" rx="6"/><rect x="9" y="34" width="21" height="21" rx="6"/><rect x="34" y="34" width="21" height="21" rx="6"/>'],
 daily:['gold','<rect x="9" y="14" width="46" height="40" rx="9"/><path class="detail" d="M11 25h42M21 10v12m22-12v12m-20 17 6 6 13-14"/>'],
 weekly:['purple','<rect x="9" y="14" width="46" height="40" rx="9"/><path class="detail" d="M11 25h42M21 10v12m22-12v12"/><path class="white" d="m32 28 4 7 8 1-6 6 1 8-7-4-7 4 1-8-6-6 8-1z"/>'],
 zen:['teal','<path d="M7 39c0-7 5-12 11-13 1-10 9-16 17-13 6 1 9 5 11 11 8 0 12 6 12 13 0 9-7 14-16 14H20C12 51 7 47 7 39Z"/><path class="detail" d="M17 39c6-7 9 5 15 0s9 5 15 0"/>'],
 collection:['gold','<rect x="8" y="25" width="48" height="29" rx="8"/><path d="M8 28V21Q8 10 20 10h24q12 0 12 11v7z"/><path class="detail" d="M9 29h46"/><rect class="white" x="26" y="24" width="12" height="14" rx="3"/><circle class="dark" cx="32" cy="30" r="2"/>'],
 factory:['purple','<path d="M8 53V25l15 9V22l14 10V13h13v40z"/><path class="detail" d="M16 43h8m7 0h8M43 18h5"/>'],
 events:['blue','<path d="M17 17h30c7 0 9 8 11 22 2 13-6 16-13 8l-7-7H26l-7 7C12 55 4 52 6 39c2-14 4-22 11-22Z"/><path class="detail" d="M14 30h14m-7-7v14"/><circle class="white" cx="44" cy="27" r="4"/><circle class="white" cx="51" cy="34" r="3"/>'],
 worlds:['blue','<circle cx="32" cy="32" r="24"/><path fill="#72cc9d" stroke="#328866" stroke-width="1" d="m13 19 10-9 13 4 1 10-10 6 4 11-10 5-8-10zm30 11 11 2-3 15-12 5-3-13z"/>'],
 bonus:['pink','<rect x="10" y="25" width="44" height="30" rx="6"/><rect x="7" y="19" width="50" height="12" rx="5"/><path class="detail" d="M32 20v33M32 19c-20 0-19-18-8-13 5 2 8 13 8 13 0 0 3-11 8-13 11-5 12 13-8 13Z"/>'],
 endless:['purple','<path d="M32 26c-8-11-14-14-21-9-13 10-3 33 11 27 5-2 8-7 10-10 4 6 9 12 16 11 19-4 14-32 0-32-7 0-12 7-16 13Z"/><path class="detail" d="M15 26c4-5 9 2 17 9s13 9 18 2"/>'],
 flow:['blue','<path d="M5 38c10-4 12-27 28-28 15-1 24 11 23 22-8-7-19-4-22 4-4 12-15 17-29 11Z"/><path class="detail" d="M9 42c17 3 21-16 30-19 6-2 11 1 15 5"/>'],
 master:['gold','<path d="m8 17 13 13 11-21 11 21 13-13-5 32H13z"/><path class="detail" d="M15 43h34"/><circle class="white" cx="32" cy="35" r="4"/>'],
 lab:['purple','<path d="M23 7h18v7h-5v12l17 23c3 5 0 9-6 9H17c-6 0-9-4-6-9l17-23V14h-5Z"/><path fill="#e2d4ff" d="M17 43c10-8 19 7 30-1l7 12H10Z"/><circle class="white" cx="29" cy="37" r="3"/><circle class="white" cx="38" cy="48" r="4"/>'],
 editor:['teal','<rect x="7" y="11" width="39" height="45" rx="8"/><path class="detail" d="M15 24h21m-21 9h15m-15 9h12"/><path fill="#f2bd50" stroke="#ae752d" stroke-width="2" d="m31 43 18-30 8 5-18 30-10 4z"/>'],
 trophy:['gold','<path d="M18 10h28v15c0 12-6 18-14 18s-14-6-14-18Z"/><path class="outline" d="M18 16H8v6c0 10 7 13 14 13m24-19h10v6c0 10-7 13-14 13"/><path d="M27 41h10v9h12v7H15v-7h12z"/>'],
 star:['gold','<path d="m32 5 8 17 19 3-14 14 3 20-16-9-16 9 3-20L5 25l19-3Z"/><path class="shine" d="m32 12-6 15-13 2 12 4 7 13z"/>'],
 lock:['purple','<path class="outline" d="M19 29V19a13 13 0 0 1 26 0v10"/><rect x="12" y="25" width="40" height="32" rx="9"/><circle class="white" cx="32" cy="38" r="4"/><path class="detail" d="M32 42v5"/>'],
 unlock:['green','<path class="outline" d="M19 29V19a13 13 0 0 1 26 0"/><rect x="12" y="25" width="40" height="32" rx="9"/><path class="detail" d="m23 41 6 6 12-13"/>'],
 cash:['green','<g transform="rotate(-10 32 32)"><rect class="dark" x="6" y="22" width="52" height="32" rx="6"/><rect x="6" y="13" width="52" height="34" rx="6"/><rect x="12" y="19" width="40" height="22" rx="4" fill="none" stroke="#d7f6d2" stroke-width="2"/><circle fill="#e2f6d4" cx="32" cy="30" r="10"/><path fill="none" stroke="#32784e" stroke-width="2.6" stroke-linecap="round" d="M36 25c-8-5-13 4-4 5 9 1 4 10-4 5m4-13v16"/></g>'],
 candy:['pink','<path class="outline" d="M32 35v23"/><circle cx="32" cy="24" r="21"/><path class="detail" d="M32 10c17 0 17 25 0 25-12 0-12-17 0-17 6 0 6 9 0 9"/>'],
 leaf:['green','<path d="M10 51C3 20 19 8 54 7c1 31-17 49-44 44Z"/><path class="detail" d="M9 56 46 15M25 40l-1-14m12 2 12 1"/>'],
 gem:['purple','<path d="m8 23 11-14h26l11 14-24 34Z"/><path class="detail" d="M8 23h48M19 9l-3 14 16 34 16-34-3-14M32 9l-16 14m16-14 16 14"/>'],
 shell:['teal','<path d="M32 55C12 54 4 42 5 28 6 16 18 5 32 9c14-4 26 7 27 19 1 14-7 26-27 27Z"/><path class="detail" d="M32 53 15 20m17 33-4-40m4 40 4-40m-4 40 17-33"/>'],
 robot:['blue','<path class="outline" d="M32 16V9"/><circle cx="32" cy="7" r="4"/><rect x="9" y="17" width="46" height="37" rx="12"/><rect class="dark" x="16" y="25" width="32" height="17" rx="6"/><circle class="white" cx="25" cy="33" r="3"/><circle class="white" cx="39" cy="33" r="3"/><path class="detail" d="M27 48h10"/>'],
 planet:['purple','<circle cx="32" cy="32" r="22"/><ellipse cx="32" cy="32" rx="32" ry="10" transform="rotate(-28 32 32)" fill="none" stroke="#e9b35d" stroke-width="5"/><path class="shine" d="M18 25q0-12 14-13-9 6-9 14z"/>'],
 blade:['blue','<path d="M10 53 40 9l14-3-6 15-30 39z"/><path class="detail" d="m18 44 26-34"/><path fill="#8e61cd" stroke="#50358c" stroke-width="2" d="m7 50 12-12 10 8-12 13z"/>'],
 laser:['red','<path d="m8 44 25-25 12 12-25 25z"/><path class="detail" d="m39 24 15-15m-3 11 7-2m-15-6 2-8"/>'],
 pulse:['gold','<path d="m36 4-24 32h17l-3 24 26-34H35z"/><path class="detail" d="m30 30 10-13"/>'],
 freeze:['blue','<path class="outline" d="M32 7v50M10 19l44 26M10 45l44-26M25 12l7 8 7-8M25 52l7-8 7 8M12 27l11-2-2-10M52 37l-11 2 2 10M12 37l11 2-2 10M52 27l-11-2 2-10"/><circle cx="32" cy="32" r="7"/>'],
 paint:['pink','<path d="m23 37 25-28 8 7-25 29z"/><path fill="#ad7a54" stroke="#724631" stroke-width="2" d="M31 45c-1 13-13 14-24 9 7-4 3-15 15-15Z"/>'],
 hint:['gold','<path d="M20 40c-14-12-8-31 12-31s26 19 12 31l-4 7H24Z"/><rect x="23" y="46" width="18" height="10" rx="4"/><path class="detail" d="M32 42V27m-6 0h12"/>'],
 undo:['purple','<path d="M26 9 5 28l21 19V35h13c9 0 12 7 7 14 17-5 16-28 0-32-6-2-13-1-20-1z"/>'],
 restart:['blue','<path d="M48 13a24 24 0 1 0 8 25l-9-2a15 15 0 1 1-7-17l-8 9h25V5z"/>'],
 extra:['green','<rect x="8" y="8" width="48" height="48" rx="15"/><path class="detail" stroke-width="7" d="M32 19v26M19 32h26"/>'],
 cutting:['purple','<path class="outline" d="m18 43 34-32M18 21l34 32"/><circle cx="15" cy="18" r="9"/><circle cx="15" cy="46" r="9"/>'],
 sorting:['pink','<path d="M7 11h50L39 35v16l-14 5V35Z"/><path class="detail" d="M15 19h34"/>'],
 packing:['teal','<path d="m8 20 24-13 24 13v30L32 60 8 50Z"/><path class="detail" d="m8 20 24 12 24-12M32 32v26M20 14l24 12"/>'],
 music:['purple','<path d="M25 14 53 7v36c-1 9-20 13-20 2 0-5 5-9 12-9V20l-12 3v26c-1 9-20 13-20 2 0-5 5-9 12-9Z"/>'],
 sound:['blue','<path d="M8 23h12L35 11v42L20 41H8Z"/><path class="outline" d="M44 21q13 11 0 22m7-30q20 19 0 38"/>'],
 vibration:['purple','<rect x="19" y="8" width="26" height="48" rx="7"/><path class="detail" d="M29 49h6"/><path class="outline" d="M10 20 6 32l4 12m44-24 4 12-4 12"/>'],
 graphics:['teal','<rect x="6" y="10" width="52" height="36" rx="7"/><path d="M26 44h12v9h10v5H16v-5h10z"/><path class="detail" d="m13 37 14-14 8 7 10-11 7 8"/>'],
 language:['blue','<circle cx="32" cy="32" r="24"/><path class="detail" d="M9 32h46M32 8c-18 14-18 34 0 48m0-48c18 14 18 34 0 48"/>'],
 stats:['purple','<rect x="9" y="29" width="12" height="27" rx="4"/><rect x="26" y="19" width="12" height="37" rx="4"/><rect x="43" y="8" width="12" height="48" rx="4"/>'],
 settings:['purple','<path d="m25 5 14 0 3 8 8-1 7 12-5 7 5 7-7 12-8-1-3 9H25l-3-9-8 1-7-12 5-7-5-7 7-12 8 1Z"/><circle class="dark" cx="32" cy="32" r="11"/><circle fill="#f5ebff" cx="32" cy="31" r="7"/>'],
 motion:['blue','<path d="M8 36 25 13h27L35 36H24l-8 15H5z"/><path class="detail" d="M11 20h8M38 43h17M31 51h14"/>'],
 patterns:['teal','<circle cx="16" cy="17" r="10"/><rect x="33" y="7" width="21" height="21" rx="5"/><path d="m16 33 13 22H3z"/><path d="m44 33 13 11-13 12-13-12z"/>'],
 info:['blue','<circle cx="32" cy="32" r="25"/><circle class="white" cx="32" cy="19" r="4"/><path class="detail" d="M32 29v17"/>'],
 share:['blue','<path d="m32 5 17 17H38v21H26V22H15z"/><path class="outline" d="M12 31v21h40V31"/>'],
 search:['purple','<circle cx="27" cy="26" r="17"/><circle fill="#f1e7ff" cx="27" cy="26" r="10"/><path class="outline" d="m40 40 15 15"/>'],
 eraser:['pink','<path d="m7 39 28-29q4-4 9 0l11 11q4 5 0 9L29 55H21Z"/><path fill="#d5e7f2" stroke="#7996a9" d="m7 39 14-14 20 20-12 10H21Z"/><path class="detail" d="M26 52h27"/>'],
 check:['green','<circle cx="32" cy="32" r="24"/><path class="detail" d="m18 32 10 10 18-21"/>'],
 pause:['purple','<rect x="12" y="10" width="16" height="44" rx="6"/><rect x="36" y="10" width="16" height="44" rx="6"/>'],
 chest:['gold','<rect x="8" y="25" width="48" height="29" rx="7"/><path d="M8 28V21Q8 10 20 10h24q12 0 12 11v7z"/><path class="detail" d="M18 11v43m28-43v43M9 29h46"/><rect class="white" x="26" y="24" width="12" height="14" rx="3"/>'],
 medal:['gold','<path fill="#a17de9" stroke="#7552c6" d="M16 5h13l9 23-10 5Zm20 0h13L36 33l-10-5Z"/><circle cx="32" cy="41" r="18"/><path class="white" d="m32 28 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/>'],
 boss:['red','<path d="m8 17 13 13 11-21 11 21 13-13-5 32H13z"/><path class="detail" d="M15 43h34"/><circle class="white" cx="32" cy="35" r="4"/>'],
 import:['teal','<path d="M26 7h12v24h13L32 51 13 31h13Z"/><path class="outline" d="M8 42v14h48V42"/>'],
 export:['blue','<path d="M26 49h12V25h13L32 5 13 25h13Z"/><path class="outline" d="M8 42v14h48V42"/>'],
 copy:['purple','<rect x="8" y="7" width="34" height="42" rx="6"/><rect x="20" y="17" width="36" height="41" rx="6"/><path class="detail" d="M28 30h20m-20 9h20m-20 9h13"/>'],
 asmr:['pink','<rect x="20" y="6" width="24" height="34" rx="12"/><path class="outline" d="M12 29v4a20 20 0 0 0 40 0v-4M32 53v5m-11 0h22"/><path class="detail" d="M25 17h14m-14 7h14m-14 7h14"/>'],
 sparkle:['gold','<path d="m32 5 7 20 20 7-20 7-7 20-7-20-20-7 20-7Z"/><path class="shine" d="m32 9-5 19-17 4 17 2 5 18Z"/>'],
 order:['teal','<rect x="10" y="10" width="44" height="47" rx="7"/><rect class="white" x="22" y="6" width="20" height="10" rx="3"/><path class="detail" d="m18 28 4 4 7-8m3 5h14m-28 13 4 4 7-8m3 5h14"/>']
};
export const iconNames=Object.keys(iconShapes);
export function art(k){let [pal,shape]=iconShapes[k]||iconShapes.info,[a,b,d]=iconPal[pal],id='csArt'+(++iconSerial);return `<svg class="artIcon" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><ellipse cx="32" cy="59" rx="23" ry="3" fill="${d}" opacity=".13"/><g fill="url(#${id})" stroke="${d}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${shape.replaceAll('class="detail"','fill="none" stroke="#fff" stroke-opacity=".87" stroke-width="3.2"').replaceAll('class="white"','fill="#fff9e6" stroke="none"').replaceAll('class="dark"',`fill="${d}" stroke="none"`).replaceAll('class="shine"','fill="#fff" opacity=".42" stroke="none"').replaceAll('class="outline"',`fill="none" stroke="${d}" stroke-width="5"`)}</g></svg>`;}
export function worldArt(ico){return art(({ '🍭':'candy','🌿':'leaf','💎':'gem','🐚':'shell','🤖':'robot','🪐':'planet'})[ico]||'worlds');}
export function cash(n){return '$'+Math.max(0,Number(n)||0).toLocaleString(document.documentElement.lang==='en'?'en-US':'ru-RU');}
export function movesText(n,english){return n+' '+(english?(n===1?'cut':'cuts'):(n%100>=11&&n%100<=14?'ходов':n%10===1?'ход':n%10>=2&&n%10<=4?'хода':'ходов'));}
export function artStars(n){return n>0?`<span class="miniStars" aria-label="${n}/3">${Array.from({length:Math.min(3,n)},()=>art('star')).join('')}</span>`:'';}

const functionalPaths={back:'M15 5l-7 7 7 7',forward:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6 6 18',search:'M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 6 6',check:'m5 12 5 5 9-10',play:'M8 5l12 7-12 7z'};
export const lineIconNames=Object.keys(functionalPaths);
export function lineIcon(k){return `<svg class="lineIcon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${functionalPaths[k]||functionalPaths.forward}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;}
