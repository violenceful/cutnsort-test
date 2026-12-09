// CUT & SORT — generator
import { worldLevel, flowLevel } from './worldgen.js';
import { WORLDS, ALL_MASKS, WORLD_COUNT, ORIGINAL_WORLD_COUNT, campaignSpec, campaignSeed } from './worlds.js';
import { apply, fresh, resolve } from './core.js';
import { candidates, f, line } from './geometry.js';
import { AUTHOR, masks } from './levels.js';
import { addChain, queueInfo } from './mechanics.js';
import { labTemplate, LAB_TITLES } from './revolution.js';
import { RNG } from './random.js';
import { orderForFeel, solveBase, solve, simulate } from './solver.js';
export function makeLevel(mask, ids, ice, seed, name, diag = true) { let h = mask.length, w = Math.max(...mask.map(s => s.length)), cells = [], at = Array(w * h).fill(-1), lines = ids.map(line), r = RNG(seed), groups = new Map(); for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
        if (mask[y][x] === '1') {
            let sig = lines.map(L => f(L, x + .5, y + .5) > 0 ? '1' : '0').join('');
            if (!groups.has(sig))
                groups.set(sig, groups.size);
            let i = cells.length;
            at[y * w + x] = i;
            cells.push({ x, y, g: groups.get(sig), c: 0 });
        } let edges = []; for (let i = 0; i < cells.length; i++) {
    let { x, y } = cells[i];
    for (let [nx, ny] of [[x + 1, y], [x, y + 1]])
        if (nx < w && ny < h && at[ny * w + nx] >= 0) {
            let j = at[ny * w + nx];
            edges.push({ a: i, b: j, ice: 0 });
        }
} let neighbors = Array.from(groups, () => new Set()); for (let e of edges) {
    let a = cells[e.a].g, b = cells[e.b].g;
    if (a !== b) {
        neighbors[a].add(b);
        neighbors[b].add(a);
    }
} let gc = []; for (let g = 0; g < neighbors.length; g++) {
    let bad = new Set([...neighbors[g]].map(i => gc[i]));
    let opts = [0, 1, 2, 3, 4, 5].slice(0, Math.min(6, Math.max(2, ids.length + 1))).filter(c => !bad.has(c));
    gc[g] = opts.length ? opts[Math.floor(r() * opts.length)] : Math.floor(r() * 6);
} cells.forEach(c => c.c = gc[c.g]); let diff = edges.filter(e => cells[e.a].c !== cells[e.b].c); if (ice && diff.length) {
    let chosen = lines[(seed >>> 0) % lines.length];
    diff.forEach(e => { let a = cells[e.a], b = cells[e.b]; if (f(chosen, a.x + .5, a.y + .5) * f(chosen, b.x + .5, b.y + .5) < 0 && r() < .65)
        e.ice = 1; });
    if (!diff.some(e => e.ice))
        diff[0].ice = 1;
} let actions = candidates(w, h, diag).map(L => ({ ...L, edges: edges.map((e, i) => { let a = cells[e.a], b = cells[e.b]; return f(L, a.x + .5, a.y + .5) * f(L, b.x + .5, b.y + .5) < 0 ? i : -1; }).filter(i => i >= 0) })).filter(a => a.edges.length); return { w, h, cells, edges, actions, name, diag, ice, seed }; }
export function createLegacy(lv, seed, mode = 'camp', budget = 1800) { if(mode==='shared')return worldLevel(lv===100?0:lv,seed,lv===100); if(mode==='flow')return flowLevel(lv,seed); if(mode==='adventure'||mode==='worldmix')return worldLevel(lv,seed,mode==='worldmix'); if(mode==='lab'||mode==='labrandom')return createLab(lv,seed,mode); let g; if (mode === 'bonus') {
    g = makeLevel(['001111111100', '011111111110', '111111111111', '111111111111', '111111111111', '011111111110', '001111111100', '000111111000'], ['V3', 'V6', 'V9'], 0, seed, 'gem', false);
}
else if (mode === 'camp' && lv < AUTHOR.length) {
    let [name, ids, ice] = AUTHOR[lv];
    g = makeLevel(masks[name], ids, ice, lv * 971 + 5, name, lv >= 5);
}
else {
    let r = RNG(seed), keys = Object.keys(masks), name = keys[Math.floor(r() * keys.length)], mask = masks[name], w = Math.max(...mask.map(s => s.length)), h = mask.length, opts = candidates(w, h, true), n = 3 + Math.min(5, Math.floor(Math.max(0, lv - 20) / 15)), ids = [];
    while (ids.length < Math.min(n, opts.length)) {
        let L = opts.splice(Math.floor(r() * opts.length), 1)[0];
        ids.push(L.id);
    }
    g = makeLevel(mask, ids, lv >= 12, seed, name, true);
} if (mode !== 'zen' && mode !== 'bonus' && lv >= 10 && lv % 5 === 0)
    addChain(g); let s = fresh(g); resolve(g, s); let sol = solveBase(g, s, budget); if (!sol || !sol.path.length) {
    g = makeLevel(masks.bar, ['V2', 'H2', 'V4'], 0, seed, 'bar', true);
    s = fresh(g);
    resolve(g, s);
    sol = solve(g, s, budget);
} g.solution = orderForFeel(g, s, sol.path); g.par = g.solution.length; g.exact = sol.exact; if (mode !== 'zen' && mode !== 'bonus' && lv >= 6 && (lv % 3 === 0 || mode === 'daily'))
    addQueue(g, s, g.solution); g.limit = g.par + (mode === 'master' || mode === 'camp' && lv === 0 ? 0 : mode === 'camp' ? Math.max(1, Math.ceil(g.par * .45)) : 2); return g; }
export function addQueue(g, s, path) { let z = JSON.parse(JSON.stringify(s)), tot = queueInfo(g, z).totals, order = tot.map((n, c) => n && z.got[c] === n ? c : -1).filter(c => c >= 0); for (let i = 0; i < path.length; i++) {
    let a = g.actions.find(a => a.id === path[i]);
    if (a)
        apply(g, z, a);
    for (let c = 0; c < 6; c++)
        if (tot[c] && z.got[c] === tot[c] && !order.includes(c))
            order.push(c);
} if (order.length < 3)
    return; g.queue = order; g.capacity = 6; let w = simulate(g, s, path, false); if (w)
    g.capacity = Math.max(1, w.peak);
else
    delete g.queue; }

export function createLab(lv,seed,mode='lab'){let kind=mode==='lab'?lv%LAB_TITLES.length:(seed>>>0)%LAB_TITLES.length,g=labTemplate(kind,seed,mode==='labrandom'),s=fresh(g);resolve(g,s);let sol=solve(g,s,12000);if(!sol?.path.length)throw Error('Unsolved lab template '+kind);g.solution=sol.path;g.par=sol.path.length;g.exact=sol.exact;g.limit=g.par+2;return g;}

// V6.6: keep the V6.5 recipes available for old saves and old share codes.
export function challengeSlack(par, role='', mode='camp') {
    if (role==='intro'||role==='perfect'||mode==='master'||role==='master') return 0;
    return Math.max(1,Math.min(3,Math.ceil(par/5)));
}
export function rescueLimit(g){return Math.max(1,Math.min(3,Math.ceil(g.par/4)));}
export function create(lv,seed,mode='camp',budget=1800,revision=71){
    if(revision>=71&&mode==='shared')return lv===WORLD_COUNT?create(0,seed,'worldmix',budget,71):create(lv,seed,'adventure',budget,71);
    if(revision>=71&&mode==='adventure'&&lv>=ORIGINAL_WORLD_COUNT)return mosaicCampaign(lv,campaignSeed(lv),mode,71);
    if(revision>=71&&mode==='worldmix')return mosaicCampaign(ORIGINAL_WORLD_COUNT+(seed>>>0)%(WORLD_COUNT-ORIGINAL_WORLD_COUNT),seed>>>0,mode,71);
    if(revision>=69&&mode==='shared')return lv===WORLD_COUNT?create(0,seed,'worldmix',budget,69):create(lv,seed,'adventure',budget,69);
    if(revision>=69&&mode==='adventure'&&lv>=ORIGINAL_WORLD_COUNT)return mosaicCampaign(lv,campaignSeed(lv));
    if(revision>=69&&mode==='worldmix')return mosaicCampaign(ORIGINAL_WORLD_COUNT+(seed>>>0)%(WORLD_COUNT-ORIGINAL_WORLD_COUNT),seed>>>0,'worldmix');
    if(revision>=69){let g=create(lv,seed,mode,budget,66);return upgradeAngles(g,mode);}
    if(revision>=68&&mode==='shared')return lv===WORLD_COUNT?create(0,seed,'worldmix',budget,68):create(lv,seed,'adventure',budget,68);
    if(revision>=68&&mode==='adventure'&&lv>=ORIGINAL_WORLD_COUNT)return longCampaign(lv,campaignSeed(lv));
    if(revision>=68&&mode==='worldmix')return longCampaign(ORIGINAL_WORLD_COUNT+(seed>>>0)%(WORLD_COUNT-ORIGINAL_WORLD_COUNT),seed>>>0,'worldmix');
    const base=createLegacy(lv,seed,mode,budget);
    if(revision===65)return base;
    if(mode==='shared')return create(lv===100?0:lv,seed,lv===100?'worldmix':'adventure',budget,66);
    if(base.lab||base.role==='intro'||base.role==='perfect'||(mode==='camp'&&lv<3)||(mode==='adventure'&&lv<2)){
        base.limit=base.par+challengeSlack(base.par,base.role||(mode==='camp'&&lv===0?'intro':''),mode);
        return base;
    }
    const r=RNG((seed^Math.imul(lv+1,0x9e3779b1)^0x66cc)>>>0);
    const rank=mode==='adventure'||mode==='worldmix'?base.worldIndex:mode==='flow'?base.worldIndex:lv;
    const oldW=base.w,oldH=base.h,occ=new Set(base.cells.map(c=>c.x+','+c.y));
    // Large boards are introduced gradually, with short relief levels between them.
    let target=Math.max(oldW,oldH);
    if(rank>=12||['worldmix','weekly','endless','master'].includes(mode)){
        const ceiling=rank>=65||mode==='worldmix'||mode==='master'||mode==='weekly'?16:rank>=40?14:rank>=20?12:10;
        target=Math.max(target,Math.min(16,ceiling-Math.floor(r()*4)));
    }
    if((base.role==='boss3'||base.role==='mega')&&rank>=30)target=16;
    let scale=target/Math.max(oldW,oldH),w=Math.min(16,Math.max(oldW,Math.round(oldW*scale))),h=Math.min(16,Math.max(oldH,Math.round(oldH*scale)));
    if(target===16&&(base.role==='boss3'||base.role==='mega'||mode==='worldmix'&&r()<.4)){w=h=16;}
    const mask=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>occ.has(Math.floor(x*oldW/w)+','+Math.floor(y*oldH/h))?'1':'0').join(''));
    const diag=rank>=5,opts=candidates(w,h,diag).filter(a=>mask.some((row,y)=>[...row].some((c,x)=>c==='1'&&[[x+1,y],[x,y+1]].some(([u,v])=>mask[v]?.[u]==='1'&&f(a,x+.5,y+.5)*f(a,u+.5,v+.5)<0))));
    const difficulty=Math.max(2,Math.min(7,Math.round(base.par*.8)+Math.floor(rank/30)+Math.floor(r()*2)));
    const iceDensity=rank<5?0:Math.min(.26,.07+rank*.0025);
    for(let attempt=0;attempt<5;attempt++){
        const pool=opts.slice(),ids=[],count=Math.max(2,difficulty-attempt);
        while(ids.length<count&&pool.length){const a=pool.splice(Math.floor(r()*pool.length),1)[0];ids.push(a.id);}
        const g=makeLevel(mask,ids,0,(seed+Math.imul(attempt+1,971))>>>0,base.name,diag);
        // Sample every existing bond, regardless of color or intended solution.
        for(const e of g.edges)e.ice=r()<iceDensity?1:0;
        if(iceDensity){const inside=g.edges.filter(e=>g.cells[e.a].c===g.cells[e.b].c),outside=g.edges.filter(e=>g.cells[e.a].c!==g.cells[e.b].c);for(const arr of [inside,outside])if(arr.length&&!arr.some(e=>e.ice))arr[Math.floor(r()*arr.length)].ice=1;}
        g.ice=g.edges.some(e=>e.ice)?1:0;
        if(base.chain)addChain(g);
        let s=fresh(g);resolve(g,s);let sol=solveBase(g,s,9000);
        if(!sol?.exact||!sol.path.length)continue;
        const path=orderForFeel(g,s,sol.path);if(path.length!==sol.path.length||!simulate(g,s,path))continue;
        g.solution=path;g.par=path.length;g.exact=true;
        if(base.queue)addQueue(g,s,path);
        if(!simulate(g,s,path))continue;
        for(const k of ['world','worldIndex','role','worldMaterial','flowWave'])if(base[k]!==undefined)g[k]=base[k];
        g.seed=seed;g.limit=g.par+challengeSlack(g.par,g.role,mode);g.revision=66;return g;
    }
    // Guaranteed two-region fallback. One line suffices (twice if a boundary is frozen);
    // one frozen boundary also proves that two hits are necessary. Never publish an
    // approximate minimum merely because the bounded search ran out of nodes.
    const cut=opts[0],g=makeLevel(mask,[cut.id],0,seed,base.name,diag);
    for(const e of g.edges)e.ice=r()<iceDensity?1:0;
    const boundaries=g.edges.filter(e=>g.cells[e.a].c!==g.cells[e.b].c);
    if(iceDensity&&boundaries.length&&!boundaries.some(e=>e.ice))boundaries[0].ice=1;
    g.ice=g.edges.some(e=>e.ice)?1:0;g.solution=Array(boundaries.some(e=>e.ice)?2:1).fill(cut.id);g.par=g.solution.length;g.exact=true;
    for(const k of ['world','worldIndex','role','worldMaterial','flowWave'])if(base[k]!==undefined)g[k]=base[k];
    g.seed=seed;g.limit=g.par+challengeSlack(g.par,g.role,mode);g.revision=66;g.challengeFallback=true;
    let s=fresh(g);resolve(g,s);if(!simulate(g,s,g.solution))throw Error('Invalid fallback');return g;
}

// V6.8: on-demand, seed-stable campaign. Axis puzzles deliberately support only
// orthogonal cuts, making the minimum an exact sum of independent bond demands.
// Periodic legacy diagonals and dynamic lab challenges interrupt the mosaics.
export function longCampaign(lv,seed,mode='adventure'){
 const spec=campaignSpec(lv),world=WORLDS[spec.world],rank=(lv-100)/9899,r=RNG((seed^Math.imul(lv+1,0x9e3779b1)^0x6835beef)>>>0);
 const meta={world:spec.world,worldIndex:lv,worldMaterial:world.material,seed,revision:68};
 const index=lv-100;
 // Fixed campaign exceptions detected in the full 10,000-level uniqueness audit:
 // use a fresh mosaic rather than repeat a small legacy/special template.
 const uniqueMosaic=mode==='adventure'&&[1599,5124,6024,7274,9624].includes(lv);
 if(!uniqueMosaic&&lv!==WORLD_COUNT-1&&index%50===24){let g=createLab(0,seed,'labrandom');if(g.exact){Object.assign(g,meta,{role:'learn'});g.limit=g.par+challengeSlack(g.par,g.role,mode);return g;}}
 if(!uniqueMosaic&&lv!==WORLD_COUNT-1&&index%50===49){let g=create(0,seed,'worldmix',1800,66);if(g.exact){Object.assign(g,meta,{role:'master'});g.limit=g.par+challengeSlack(g.par,g.role,mode);return g;}}
 const names=world.levels.map(d=>d[0]).filter(n=>Object.hasOwn(ALL_MASKS,n)),name=names[Math.floor(r()*names.length)],shape=ALL_MASKS[name];
 const relief=index%13===7, dense=index%11===5||lv===WORLD_COUNT-1;
 let max=lv<250?14:lv<750?16:lv<1500?18:20;
 let size=relief?7+Math.floor(r()*4):dense?max:Math.max(9,max-Math.floor(r()*6));
 let sw=Math.max(...shape.map(row=>row.length)),sh=shape.length,rotate=r()<.5,flipX=r()<.5,flipY=r()<.5;
 let ow=rotate?sh:sw,oh=rotate?sw:sh,w=dense?size:Math.max(5,Math.round(size*ow/Math.max(ow,oh))),h=dense?size:Math.max(5,Math.round(size*oh/Math.max(ow,oh)));
 let selected=(n,count)=>{let options=Array.from({length:n-1},(_,i)=>i+1),chosen=[];while(chosen.length<count&&options.length)chosen.push(options.splice(Math.floor(r()*options.length),1)[0]);return chosen.sort((a,b)=>a-b);};
 const count=relief?2+Math.floor(r()*3):3+Math.floor(rank*6)+Math.floor(r()*4),xs=selected(w,Math.max(1,Math.floor(count*.5)+Math.floor(r()*3)-1)),ys=selected(h,Math.max(1,count-xs.length));
 const cols=rank<.12?3+Math.floor(r()*2):rank<.35?4+Math.floor(r()*2):6;
 const patches=Array.from({length:(xs.length+1)*(ys.length+1)},()=>Math.floor(r()*cols));
 // Local irregular pockets add genuine cell-level randomness without forcing
 // a repetitive cut along every row and column of a 20×20 board.
 const pockets=relief?[]:rank>.65?Array.from({length:index%7===0?2:1},()=>[Math.floor(r()*Math.max(1,w-3)),Math.floor(r()*Math.max(1,h-3)),3+Math.floor(r()*2)]):rank>.25&&index%4===0?[[Math.floor(r()*Math.max(1,w-2)),Math.floor(r()*Math.max(1,h-2)),2]]:[];
 let cells=[],edges=[],at=new Map(),actions=new Map();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let u=Math.min(ow-1,Math.floor(x*ow/w)),v=Math.min(oh-1,Math.floor(y*oh/h));if(flipX)u=ow-1-u;if(flipY)v=oh-1-v;
   if(!dense&&shape[rotate?u:v]?.[rotate?v:u]!=='1')continue;
   let gx=xs.filter(k=>x>=k).length,gy=ys.filter(k=>y>=k).length,gi=gy*(xs.length+1)+gx,c=patches[gi];if(pockets.some(([px,py,n])=>x>=px&&x<px+n&&y>=py&&y<py+n)&&r()<.65)c=Math.floor(r()*cols);
   at.set(y*w+x,cells.length);cells.push({x,y,g:gi,c});
 }
 let density=relief?.045:.08+.13*rank+r()*.045;
 for(let i=0;i<cells.length;i++){let {x,y}=cells[i];for(let [nx,ny,id] of [[x+1,y,'V'+(x+1)],[x,y+1,'H'+(y+1)]]){
  if(nx>=w||ny>=h||!at.has(ny*w+nx))continue;let j=at.get(ny*w+nx),e={a:i,b:j,ice:r()<density?1:0};
  if(!actions.has(id))actions.set(id,{...line(id),edges:[]});actions.get(id).edges.push(edges.length);edges.push(e);
 }}
 if(!edges.length)throw Error('Empty campaign geometry');
 if(!edges.some(e=>cells[e.a].c!==cells[e.b].c)){cells[edges[0].b].c=(cells[edges[0].a].c+1)%cols;}
 // Every unlike-color bond must be cut before either endpoint can be collected.
 // Exactly one of the allowed H/V actions crosses that bond. Therefore max HP
 // of its required bonds per line, summed over lines, is a lower bound achieved by the path.
 let path=[];for(let a of actions.values()){let n=0;for(let i of a.edges){let e=edges[i];if(cells[e.a].c!==cells[e.b].c)n=Math.max(n,1+e.ice);}for(let k=0;k<n;k++)path.push(a.id);}
 let g={...meta,w,h,cells,edges,actions:[...actions.values()],name,diag:false,axisProof:true,ice:edges.some(e=>e.ice)?1:0,role:relief?'rest':dense?'mega':'puzzle',par:path.length,solution:path,exact:true};
 g.limit=g.par+challengeSlack(g.par,g.role,mode);return g;
}

// V6.9: diagonal-rich arrangements with an independently checkable lower bound.
// A witness bond is crossed by exactly one planned action. Witness action sets
// are mutually disjoint, so their remaining hit counts add to a lower bound.
export function upgradeAngles(g,mode){
 if(g.actions.some(a=>a.type==='A'||a.type==='B'))return g;
 const old=g.actions.slice(), extra=candidates(g.w,g.h,true).filter(a=>a.type==='A'||a.type==='B');
 if(g.lab){g.actions=[...old,...extra.flatMap(a=>[{...a,edges:[]},...Object.keys(g.tools).map(tool=>({...a,id:tool+':'+a.id,tool,edges:[]}))])];}
 else {for(let a of extra){let edges=[];g.edges.forEach((e,i)=>{let p=g.cells[e.a],q=g.cells[e.b];if(f(a,p.x+.5,p.y+.5)*f(a,q.x+.5,q.y+.5)<0)edges.push(i);});if(!edges.length)continue;let geometric=edges.slice();if(g.chain?.some(i=>edges.includes(i)))edges=[...new Set([...edges,...g.chain])];g.actions.push({...a,edges,...(g.chain?{geometric}:{})});}}
 let s=fresh(g);resolve(g,s);let sol=solve(g,s,24000);
 if(sol?.exact&&sol.path.length&&simulate(g,s,sol.path)){g.solution=sol.path;g.par=sol.path.length;g.limit=g.par+challengeSlack(g.par,g.role,mode);g.exact=true;g.diag=true;g.revision=69;return g;}
 // Preserve legacy solvability if a dynamic level exceeds the search budget.
 g.actions=old;return g;
}
function connectedMask(rows){let h=rows.length,w=rows[0].length,seen=new Set(),best=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=y*w+x;if(rows[y][x]!=='1'||seen.has(k))continue;let q=[k];seen.add(k);for(let j=0;j<q.length;j++){let v=q[j],a=v%w,b=Math.floor(v/w);for(let [u,t] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){let z=t*w+u;if(u>=0&&u<w&&t>=0&&t<h&&rows[t][u]==='1'&&!seen.has(z)){seen.add(z);q.push(z);}}}if(q.length>best.length)best=q;}let keep=new Set(best);return rows.map((row,y)=>[...row].map((_,x)=>keep.has(y*w+x)?'1':'0').join(''));}
// V7.1: seeded connected growth with organically scattered enclosed holes.
export function freeformMask(w,h,seed,holes=true){
 const r=RNG(seed),n=w*h,solid=new Uint8Array(n),front=new Set(),centers=Array.from({length:3+Math.floor(r()*4)},()=>[r()*(w-1),r()*(h-1),.6+r()]);
 const near=k=>{let x=k%w,y=Math.floor(k/w),q=[];if(x)q.push(k-1);if(x<w-1)q.push(k+1);if(y)q.push(k-w);if(y<h-1)q.push(k+w);return q;};
 const fill=k=>{solid[k]=1;front.delete(k);for(let z of near(k))if(!solid[z])front.add(z);};
 const affinity=Array.from({length:n},(_,k)=>{let x=k%w,y=Math.floor(k/w);return Math.max(...centers.map(([a,b,c])=>c-2.6*Math.hypot((x-a)/w,(y-b)/h)))+.45*r();});
 let start=Math.floor(h/2)*w+Math.floor(w/2);fill(start);let target=Math.round(n*(.58+r()*.30));
 for(let i=1;i<target&&front.size;i++){let best=-1,score=-Infinity;for(let k of front){let a=affinity[k]+near(k).filter(z=>solid[z]).length*.12+r()*.9;if(a>score){best=k;score=a;}}fill(best);}
 const countConnected=()=>{let start=solid.indexOf(1);if(start<0)return 0;let seen=new Set([start]),q=[start];for(let i=0;i<q.length;i++)for(let z of near(q[i]))if(solid[z]&&!seen.has(z)){seen.add(z);q.push(z);}return q.length;};
 let total=solid.reduce((a,b)=>a+b,0),made=0;
 if(holes){let targetHoles=1+Math.floor(r()*Math.min(5,Math.max(1,Math.floor(n/65))));for(let tries=0;tries<50&&made<targetHoles;tries++){
  let eligible=[];for(let k=0;k<n;k++)if(solid[k]&&near(k).length===4&&near(k).every(z=>solid[z]))eligible.push(k);if(!eligible.length)break;
  let k=eligible[Math.floor(r()*eligible.length)],removed=[k];solid[k]=0;
  // Occasional 2–3-cell holes, only where the removed cells remain enclosed.
  for(let j=0;j<(n>=120?Math.floor(r()*3):0);j++){let cand=near(removed[removed.length-1]).filter(z=>solid[z]&&near(z).length===4&&near(z).every(v=>solid[v]||removed.includes(v)));if(!cand.length)break;let z=cand[Math.floor(r()*cand.length)];solid[z]=0;removed.push(z);}
  if(countConnected()===total-removed.length){total-=removed.length;made++;}else for(let z of removed)solid[z]=1;
 }}
 return {rows:Array.from({length:h},(_,y)=>Array.from(solid.slice(y*w,(y+1)*w)).join('')),holes:made};
}
export function mosaicCampaign(lv,seed,mode='adventure',revision=69){
 const spec=campaignSpec(lv),world=WORLDS[spec.world],rank=(lv-100)/9899,r=RNG((seed^Math.imul(lv+1,0x9e3779b1)^0x69af23cd)>>>0),index=lv-100;
 const meta={world:spec.world,worldIndex:lv,worldMaterial:world.material,seed,revision};
 // Keep tools, dynamic mechanics and ordered storage in the long campaign.
 if(lv!==WORLD_COUNT-1&&index%20===12&&!(mode==='adventure'&&[2172,2252,2832,3612,3692,3732,4132,4192,4672,4792,5672,5952,6132,6192,6232,6492,6532,6552,6752,6792,6832,6852,6892,7112,7212,7272,7292,7532,7572,7972,8212,8252,8412,8792,8832,8872,8992,9112,9192,9252,9532,9872,9992].includes(lv))){let g=upgradeAngles(createLab(0,seed,'labrandom'),mode);Object.assign(g,meta,{role:'learn'});g.limit=g.par+challengeSlack(g.par,g.role,mode);return g;}
 const names=[...new Set(world.levels.map(d=>d[0]).filter(n=>Object.hasOwn(ALL_MASKS,n)))];
 const relief=index%17===7, dense=index%17===5||lv===WORLD_COUNT-1, max=lv<250?14:lv<750?16:lv<1500?18:20;
 for(let attempt=0;attempt<14;attempt++){
  let name=names[Math.floor(r()*names.length)],shape=ALL_MASKS[name],size=relief?8+Math.floor(r()*3):dense?max:Math.max(9,max-Math.floor(r()*5)),sw=Math.max(...shape.map(row=>row.length)),sh=shape.length,rotate=r()<.5,flipX=r()<.5,flipY=r()<.5,ow=rotate?sh:sw,oh=rotate?sw:sh;
  let radial=!dense&&!relief&&index%4===0,w=dense||radial?size:Math.max(6,Math.round(size*ow/Math.max(ow,oh))),h=dense||radial?size:Math.max(6,Math.round(size*oh/Math.max(ow,oh)));
  let phase=r()*6.28,lobes=3+Math.floor(r()*5),style=index%3;
  let rows=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
   if(dense)return '1';if(radial){let X=(x+.5-w/2)/(w/2),Y=(y+.5-h/2)/(h/2),a=Math.atan2(Y,X),d=Math.hypot(X,Y),outer=.84+.15*Math.cos(lobes*a+phase)+.06*Math.sin((lobes+2)*a);return d<=outer&&(style!==1||d>.27+.08*Math.sin(3*a+phase))?'1':'0';}
   let u=Math.min(ow-1,Math.floor(x*ow/w)),v=Math.min(oh-1,Math.floor(y*oh/h));if(flipX)u=ow-1-u;if(flipY)v=oh-1-v;return shape[rotate?u:v]?.[rotate?v:u]==='1'?'1':'0';}).join(''));
  let shapeKind='template',holeCount=0;
  if(revision>=71&&lv!==WORLD_COUNT-1&&index%10<6){let p=freeformMask(w,h,(seed^Math.imul(lv+1,0x71abcde)^Math.imul(attempt+1,7919))>>>0,index%5!==0);rows=p.rows;holeCount=p.holes;shapeKind='freeform';name='abstract';}
  rows=connectedMask(rows);let cells=[],at=new Map(),edges=[],actions=candidates(w,h,true).map(a=>({...a,edges:[]})),byId=new Map(actions.map((a,i)=>[a.id,i])),covers=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rows[y][x]==='1'){at.set(y*w+x,cells.length);cells.push({x,y,g:0,c:0});}
  if(cells.length<12)continue;
  let density=relief?.045:.075+.12*rank+r()*.04;
  for(let i=0;i<cells.length;i++){let {x,y}=cells[i];for(let [nx,ny,ids] of [[x+1,y,['V'+(x+1),'A'+(y-x-.5),'B'+(x+y+1.5)]],[x,y+1,['H'+(y+1),'A'+(y-x+.5),'B'+(x+y+1.5)]]]){if(nx>=w||ny>=h||!at.has(ny*w+nx))continue;let j=at.get(ny*w+nx),k=edges.length,c=ids.map(id=>byId.get(id));if(c.some(v=>v===undefined))throw Error('Missing geometric action');edges.push({a:i,b:j,ice:r()<density?1:0});covers.push(c);for(let v of c)actions[v].edges.push(k);}}
  let maxHP=actions.map(a=>a.edges.some(i=>edges[i].ice)?2:1),selected=[],witnesses=[],reserved=new Set(),covered=new Set();
  let target=relief?3+Math.floor(r()*2):Math.min(17,5+Math.floor(rank*8)+Math.floor(r()*4));
  for(let step=0;step<target;step++){
   let options=[];for(let a=0;a<actions.length;a++){let L=actions[a];if(reserved.has(a)||L.edges.length<2)continue;let witnesses=L.edges.filter(i=>1+edges[i].ice===maxHP[a]&&covers[i].every(v=>!reserved.has(v)));if(!witnesses.length)continue;let gain=L.edges.reduce((n,i)=>n+!covered.has(i),0);let want=step===0?'A':step===1?'B':null;if(want&&L.type!==want)continue;let diagonal=L.type==='A'||L.type==='B',axisTurn=step%4===2||step%7===5;options.push({a,witnesses,score:(gain+2)*(axisTurn?(diagonal?.32:2.4):(diagonal?1.25:1))*(.25+r())});}
   if(!options.length){if(step<2)break;continue;}options.sort((a,b)=>b.score-a.score);let q=options[0],j=q.witnesses[Math.floor(r()*q.witnesses.length)];selected.push(q.a);witnesses.push(j);for(let v of covers[j])reserved.add(v);for(let i of actions[q.a].edges)covered.add(i);
  }
  if(selected.length<3||!selected.some(i=>actions[i].type==='A')||!selected.some(i=>actions[i].type==='B'))continue;
  let groups=new Map(),adj=[];for(let c of cells){let sig=selected.map(i=>f(actions[i],c.x+.5,c.y+.5)>0?'1':'0').join('');if(!groups.has(sig)){groups.set(sig,groups.size);adj.push(new Set());}c.g=groups.get(sig);}
  for(let e of edges){let a=cells[e.a].g,b=cells[e.b].g;if(a!==b){adj[a].add(b);adj[b].add(a);}}
  let cols=rank<.15?4:rank<.4?5:6,colors=[],order=adj.map((a,i)=>({i,score:a.size+r()})).sort((a,b)=>b.score-a.score);
  for(let {i} of order){let used=new Set([...adj[i]].map(j=>colors[j]));let opts=Array.from({length:cols},(_,j)=>j).filter(j=>!used.has(j));if(!opts.length)opts=Array.from({length:6},(_,j)=>j).filter(j=>!used.has(j));colors[i]=opts.length?opts[Math.floor(r()*opts.length)]:Math.floor(r()*6);}
  for(let c of cells)c.c=colors[c.g];if(witnesses.some(i=>cells[edges[i].a].c===cells[edges[i].b].c))continue;
  let path=[];for(let a of selected)for(let k=0;k<maxHP[a];k++)path.push(actions[a].id);
  let axis=0;for(let a of actions)if(a.type==='H'||a.type==='V'){let hp=0;for(let i of a.edges){let e=edges[i];if(cells[e.a].c!==cells[e.b].c)hp=Math.max(hp,1+e.ice);}axis+=hp;}
  if(axis<=path.length&&attempt<10)continue;
  let g={...meta,w,h,cells,edges,actions:actions.filter(a=>a.edges.length),name,diag:true,ice:edges.some(e=>e.ice)?1:0,role:relief?'rest':dense?'mega':index%13===4?'master':'puzzle',par:path.length,solution:path,exact:true,witnesses,axisMin:axis};
  if(index%11===6&&!relief){let old=g.actions.map(a=>({...a,edges:a.edges.slice()}));addChain(g);if(g.chain){let used=new Set(),valid=true;for(let i of witnesses){for(let a of g.actions.filter(a=>a.edges.includes(i))){if(used.has(a.id))valid=false;used.add(a.id);}}if(!valid){g.actions=old;delete g.chain;}else delete g.axisMin;}}
  let s=fresh(g);resolve(g,s);if(!simulate(g,s,path))continue;
  if(index%9===3&&!relief){addQueue(g,s,path);if(!simulate(g,s,path))delete g.queue;}
  if(revision>=71){g.shapeKind=shapeKind;g.holeCount=holeCount;}
  g.limit=g.par+challengeSlack(g.par,g.role,mode);return g;
 }
 // Certified fallback using the previous full diagonal generator, never axis-only mosaics.
 let g=upgradeAngles(create(0,seed,'worldmix',1800,66),mode);Object.assign(g,meta,{role:'puzzle',mosaicFallback:true});g.limit=g.par+challengeSlack(g.par,g.role,mode);return g;
}
