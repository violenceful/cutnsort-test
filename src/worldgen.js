import { WORLD_LEVELS, WORLDS, ALL_MASKS } from './worlds.js';
import { makeLevel, createLab, addQueue } from './generator.js';
import { fresh, resolve } from './core.js';
import { solve, simulate, orderForFeel } from './solver.js';
import { RNG } from './random.js';
import { candidates, f } from './geometry.js';
import { addChain } from './mechanics.js';
import { customLevel } from './editor.js';
export function worldLevel(lv,seed,procedural=false){let r=RNG(seed),i=procedural?Math.floor(r()*WORLD_LEVELS.length):lv;let spec=WORLD_LEVELS[i];if(!spec)throw Error('Unknown world level');let [name,cuts,ice]=spec.design,w=WORLDS[spec.world],g;
 if(/^L\d+$/.test(name)){let kind=+name.slice(1);g=createLab(kind,procedural?((seed-(seed%18)+kind)>>>0):kind*7919+71,procedural?'labrandom':'lab');}
 else if(spec.role==='treasure'){let off=procedural?Math.floor(r()*6):i%6, c=x=>String((x+off)%6);let rows=(i===42?['........','........','..0011..','..0011..','..2222..','........','........','........']:['........','........','..0011..','..0221..','..3333..','........','........','........']).map(row=>row.replace(/[0-5]/g,x=>c(+x)));g=customLevel({v:1,rows,mods:[{i:19,kind:'layer',next:+c(2)},...(i===48?[{i:28,kind:'layer',next:+c(3)}]:[])],ice:i===48?[26]:[],material:w.material,limit:12});g.name='chest';g.kind=2;g.limit=g.par+2;}
 else {let ids=cuts.split(' ');if(procedural&&r()<.4){let mask=ALL_MASKS[name],width=Math.max(...mask.map(s=>s.length));ids=ids.map(id=>id.startsWith('V')?'V'+(width-Number(id.slice(1))):id);}
 if(procedural){let mask=ALL_MASKS[name],width=Math.max(...mask.map(s=>s.length)),height=mask.length,opts=candidates(width,height,true).filter(a=>!ids.includes(a.id)&&mask.some((row,y)=>[...row].some((c,x)=>c==='1'&&[[x+1,y],[x,y+1]].some(([u,v])=>mask[v]?.[u]==='1'&&f(a,x+.5,y+.5)*f(a,u+.5,v+.5)<0))));let extra=Math.floor(r()*4);while(extra--&&opts.length)ids.push(opts.splice(Math.floor(r()*opts.length),1)[0].id);}
 g=makeLevel(ALL_MASKS[name],ids,ice||0,procedural?seed:12017+i*971,name,ids.some(id=>/[AB]/.test(id[0]))||i>20);if(procedural&&r()<.28)addChain(g);let s=fresh(g);resolve(g,s);let sol=solve(g,s,6000);if(!sol?.path.length||!simulate(g,s,sol.path)){if(procedural)return worldLevel(i,seed,false);throw Error('Invalid authored design '+i+' '+name);}g.solution=orderForFeel(g,s,sol.path);g.par=g.solution.length;g.exact=sol.exact;if(procedural&&r()<.25)addQueue(g,s,g.solution);g.limit=g.par+(spec.role==='mega'?8:!procedural&&(spec.role==='intro'||spec.role==='perfect')?0:spec.role==='master'?1:Math.max(2,Math.ceil(g.par*.45)));}
 g.world=spec.world;g.worldIndex=i;g.role=spec.role==='rest'&&g.par>3?'puzzle':spec.role;g.worldMaterial=w.material;g.seed=seed;return g;}

export function flowLevel(lv,seed){if(!Number.isInteger(lv)||lv<0||lv>2)throw Error("Invalid flow stage");let w=(seed>>>0)%6, first=WORLDS.slice(0,w).reduce((n,a)=>n+a.levels.length,0);let indices=WORLDS[w].levels.map((d,i)=>i).filter(i=>!/^L/.test(WORLDS[w].levels[i][0])&&!WORLDS[w].levels[i][3]);let j=indices[(Math.floor(seed/6)+lv*3)%indices.length];let g=worldLevel(first+j,seed);g.role="flow";g.flowWave=lv+1;return g;}
