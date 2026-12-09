// CUT & SORT — solver
import { apply, hit } from './core.js';
import { queueInfo } from './mechanics.js';
export function solveBase(g, s, budget = 1800) { if(g.axisProof){let path=[];for(let a of g.actions){let n=0;for(let i of a.edges){let e=g.edges[i];if(s.alive[e.a]&&s.alive[e.b]&&g.cells[e.a].c!==g.cells[e.b].c)n=Math.max(n,s.hp[i]);}for(let k=0;k<n;k++)path.push(a.id);}return {path,exact:true,nodes:0};} let needs = g.edges.map((e, i) => s.alive[e.a] && s.alive[e.b] && g.cells[e.a].c !== g.cells[e.b].c ? s.hp[i] : 0); let ids = needs.map((v, i) => v ? i : -1).filter(i => i >= 0); if (!ids.length)
    return { path: [], exact: true, nodes: 0 }; let loc = new Map(ids.map((id, i) => [id, i])), cov = g.actions.map(a => a.edges.filter(i => loc.has(i)).map(i => loc.get(i))), v = ids.map(i => needs[i]); let by = v.map(() => []); cov.forEach((a, i) => a.forEach(k => by[k].push(i))); if (by.some(a => !a.length))
    return null; let rem = v.slice(), best = []; while (rem.some(x => x)) {
    let k = -1, m = 0;
    cov.forEach((a, i) => { let n = a.reduce((n, j) => n + (rem[j] > 0), 0); if (n > m) {
        m = n;
        k = i;
    } });
    if (k < 0)
        return null;
    best.push(k);
    cov[k].forEach(i => { if (rem[i])
        rem[i]--; });
} let nodes = 0, stopped = false, seen = new Map(); function dfs(r, left, path) { if (++nodes > budget) {
    stopped = true;
    return null;
} let sum = r.reduce((a, b) => a + b, 0); if (!sum)
    return path.slice(); if (left <= 0)
    return null; let mx = 0; for (let a of cov)
    mx = Math.max(mx, a.reduce((n, i) => n + (r[i] > 0), 0)); if (sum > mx * left || r.some(x => x > left))
    return null; let key = r.join(''); if ((seen.get(key) || 0) >= left)
    return null; seen.set(key, left); let pick = -1, small = Infinity; for (let i = 0; i < r.length; i++)
    if (r[i] && by[i].length < small) {
        pick = i;
        small = by[i].length;
    } let order = by[pick].slice().sort((a, b) => cov[b].reduce((n, i) => n + (r[i] > 0), 0) - cov[a].reduce((n, i) => n + (r[i] > 0), 0) || a - b); for (let i of order) {
    let next = r.slice();
    cov[i].forEach(j => { if (next[j])
        next[j]--; });
    let z = dfs(next, left - 1, [...path, i]);
    if (z)
        return z;
    if (stopped)
        return null;
} return null; } for (let d = 1; d < best.length; d++) {
    seen.clear();
    let z = dfs(v, d, []);
    if (z) {
        best = z;
        break;
    }
    if (stopped)
        break;
} return { path: best.map(i => g.actions[i].id), exact: !stopped, nodes }; }
export function simulate(g, s, path, check = true) { let z = JSON.parse(JSON.stringify(s)), valid = [], peak = queueInfo(g, z).waiting.length; if (check && queueInfo(g, z).overflow)
    return null; for (let id of path) {
    let a = g.actions.find(a => a.id === id);
    if (!a || !hit(g, z, a).length)
        continue;
    apply(g, z, a);
    valid.push(id);
    let q = queueInfo(g, z);
    peak = Math.max(peak, q.waiting.length);
    if (check && q.overflow)
        return null;
} return z.alive.some(Boolean) ? null : { path: valid, peak, state: z }; }
export function orderForFeel(g, s, path) { let z = JSON.parse(JSON.stringify(s)), left = path.slice(), out = []; while (left.length) {
    let k = -1, best = -1, bz;
    for (let i = 0; i < left.length; i++) {
        let a = g.actions.find(a => a.id === left[i]);
        if (!a || !hit(g, z, a).length)
            continue;
        let n = JSON.parse(JSON.stringify(z)), r = apply(g, n, a), score = r.groups.reduce((v, r) => v + r.cp.length, 0) * 100 + r.groups.length * 10 + r.hits.length;
        if (score > best) {
            best = score;
            k = i;
            bz = n;
        }
    }
    if (k < 0)
        break;
    out.push(left.splice(k, 1)[0]);
    z = bz;
} return z.alive.some(Boolean) ? path : out; }
export function solve(g, s, budget = 1800) { if(g.witnesses){let z=JSON.parse(JSON.stringify(s)),path=[];for(let id of g.solution){let a=g.actions.find(a=>a.id===id);if(!hit(g,z,a).length)continue;apply(g,z,a);path.push(id);if(queueInfo(g,z).overflow)break;}if(!z.alive.some(Boolean)&&!queueInfo(g,z).overflow){let lower=g.witnesses.reduce((n,i)=>{let e=g.edges[i];return n+(s.alive[e.a]&&s.alive[e.b]?s.hp[i]:0);},0);if(path.length===lower)return {path,exact:true,nodes:0};let alternative=solveBase(g,s,Math.min(budget,1000));if(alternative?.path.length<path.length&&simulate(g,s,alternative.path))return alternative;return {path,exact:false,nodes:0};}} if(g.lab)return solveLab(g,s,budget); let base = solveBase(g, s, budget); if (!base)
    return null; if(!g.axisProof)base.path = orderForFeel(g, s, base.path); if (!g.queue)
    return base; if (queueInfo(g, s).overflow)
    return null; let candidates = [base.path, g.solution || [], base.path.slice().reverse()]; for (let p of candidates) {
    let r = simulate(g, s, p);
    if (r)
        return { path: r.path, exact: base.exact && r.path.length === base.path.length, nodes: base.nodes };
} let nodes = 0, seen = new Map(); let max = Math.min(12, base.path.length + 3); function dfs(z, left) { if (++nodes > budget)
    return null; if (!z.alive.some(Boolean))
    return []; if (!left)
    return null; let key = z.alive.join('') + '|' + z.hp.join(''); if ((seen.get(key) || 0) >= left)
    return null; seen.set(key, left); let cand = []; for (let a of g.actions) {
    if (!hit(g, z, a).length)
        continue;
    let n = JSON.parse(JSON.stringify(z)), res = apply(g, n, a), q = queueInfo(g, n);
    if (q.overflow)
        continue;
    let weight = res.groups.reduce((v, r) => v + r.cp.length, 0) * 5 + res.hits.length - q.waiting.length * 8;
    cand.push({ a, n, weight });
} cand.sort((a, b) => b.weight - a.weight); for (let { a, n } of cand) {
    let p = dfs(n, left - 1);
    if (p)
        return [a.id, ...p];
    if (nodes > budget)
        break;
} return null; } for (let depth = base.path.length; depth <= max && nodes < budget; depth++) {
    seen.clear();
    let path = dfs(s, depth);
    if (path)
        return { path, exact: false, nodes };
} return null; }

// Breadth-first search over the same state transitions used by player gestures.
// A found shortest route is exact within the declared discrete action set; exhaustion is unknown.
export function solveLab(g,s,budget=1800){if(queueInfo(g,s).overflow)return null;let nodes=0,front=[{s,path:[]}],seen=new Set([JSON.stringify(s)]);for(let n=0;n<front.length;n++){let {s:z,path}=front[n];if(!z.alive.some(Boolean))return {path,exact:true,nodes};if(path.length>=12)continue;for(let a of g.actions){if(!hit(g,z,a).length)continue;let v=JSON.parse(JSON.stringify(z));apply(g,v,a);if(queueInfo(g,v).overflow)continue;let key=JSON.stringify(v);if(seen.has(key))continue;if(++nodes>budget)return null;seen.add(key);front.push({s:v,path:[...path,a.id]});}}return null;}
