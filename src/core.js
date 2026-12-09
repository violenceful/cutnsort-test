// CUT & SORT — core
import { labFresh, labResolve, labHit, labApply, labTotals, labComponents } from './revolution.js';
export function fresh(g) { if(g.lab)return labFresh(g); return { alive: g.cells.map(() => 1), hp: g.edges.map(e => 1 + e.ice), got: Array(6).fill(0) }; }
export function components(g, s) { if(g.lab)return labComponents(g,s); let adj = g.cells.map(() => []); g.edges.forEach((e, i) => { if (s.hp[i] && s.alive[e.a] && s.alive[e.b]) {
    adj[e.a].push(e.b);
    adj[e.b].push(e.a);
} }); let seen = new Set(), out = []; for (let i = 0; i < g.cells.length; i++)
    if (s.alive[i] && !seen.has(i)) {
        let stack = [i], cp = [];
        seen.add(i);
        while (stack.length) {
            let k = stack.pop();
            cp.push(k);
            for (let n of adj[k])
                if (!seen.has(n)) {
                    seen.add(n);
                    stack.push(n);
                }
        }
        out.push(cp);
    } return out; }
export function resolve(g, s) { if(g.lab)return labResolve(g,s); let out = []; for (let cp of components(g, s)) {
    let c = g.cells[cp[0]].c;
    if (cp.every(i => g.cells[i].c === c)) {
        cp.forEach(i => s.alive[i] = 0);
        s.got[c] += cp.length;
        out.push({ c, cp });
    }
} return out; }
export function hit(g, s, a) { if(g.lab)return labHit(g,s,a); return a.edges.filter(i => { let e = g.edges[i]; return s.hp[i] > 0 && s.alive[e.a] && s.alive[e.b]; }); }
export function apply(g, s, a) { if(g.lab)return labApply(g,s,a); let h = hit(g, s, a); if (!h.length)
    return null; h.forEach(i => s.hp[i]--); return { hits: h, groups: resolve(g, s) }; }
export function total(g,s) { if(g.lab&&s)return labTotals(g,s); let a = Array(6).fill(0); g.cells.forEach(c => a[c.c]++); return a; }
