// CUT & SORT — mechanics
import { labTotals } from './revolution.js';
export function queueInfo(g, s) { let totals = Array(6).fill(0); if(g.lab)totals=labTotals(g,s);else g.cells.forEach(c => totals[c.c]++); let order = g.queue || [], idx = 0; while (idx < order.length && s.got[order[idx]] >= totals[order[idx]])
    idx++; let waiting = order.slice(idx + 1).filter(c => s.got[c] > 0); return { active: order[idx], idx, waiting, overflow: !!g.queue && waiting.length > g.capacity, totals }; }
export function addChain(g) { let pair = null; for (let i = 0; i < g.edges.length && !pair; i++) {
    let e = g.edges[i];
    if (e.ice || g.cells[e.a].c === g.cells[e.b].c)
        continue;
    for (let j = i + 1; j < g.edges.length; j++) {
        let v = g.edges[j];
        if (!v.ice && g.cells[v.a].c !== g.cells[v.b].c && [e.a, e.b].some(k => k === v.a || k === v.b) && g.actions.some(a => a.edges.includes(i) !== a.edges.includes(j))) {
            pair = [i, j];
            break;
        }
    }
} if (pair) {
    g.chain = pair;
    for (let a of g.actions) {
        a.geometric = a.edges.slice();
        if (pair.some(i => a.edges.includes(i)))
            a.edges = [...new Set([...a.edges, ...pair])];
    }
} }
