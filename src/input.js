// CUT & SORT — input
import { labCell } from './revolution.js';
import { hit } from './core.js';
import { track } from './analytics.js';
import { board } from './dom.js';
import { f } from './geometry.js';
import { tr } from './localization.js';
import { schedule } from './render.js';
import { $runtime } from './runtime.js';
import { doCut } from './session.js';
import { note } from './ui.js';
export function point(e) { let r = board.getBoundingClientRect(); return [(e.clientX - r.left - $runtime.layout.x) / $runtime.layout.cell, (e.clientY - r.top - $runtime.layout.y) / $runtime.layout.cell]; }
export function snap(p, q) { let dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy); if (len < Math.max(.7, 15 / $runtime.layout.cell))
    return null; let x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, best = null, score = Infinity; for (let a of $runtime.g.actions) {
    if($runtime.g.lab&&(a.tool||'blade')!==($runtime.tool||'blade'))continue; let crossed = ($runtime.g.lab?hit($runtime.g,$runtime.s,a):(a.geometric || a.edges)).some(i => { let e = $runtime.g.edges[i]; if (!$runtime.s.hp[i] || !$runtime.s.alive[e.a] || !$runtime.s.alive[e.b])
        return false; let u = labCell($runtime.g,$runtime.s,e.a), v = labCell($runtime.g,$runtime.s,e.b), mx = (u.x + v.x + 1) / 2, my = (u.y + v.y + 1) / 2; let t = ((mx - p[0]) * dx + (my - p[1]) * dy) / (len * len); return t >= -.05 && t <= 1.05 && Math.abs((mx - p[0]) * dy - (my - p[1]) * dx) / len < .63; });
    if (!crossed)
        continue;
    let normal = a.type === 'V' ? [1, 0] : a.type === 'H' ? [0, 1] : a.type === 'A' ? [-Math.SQRT1_2, Math.SQRT1_2] : [Math.SQRT1_2, Math.SQRT1_2];
    let ang = Math.abs((dx * normal[0] + dy * normal[1]) / len);
    let dist = Math.abs(f(a, x, y)) / (a.type === 'A' || a.type === 'B' ? Math.SQRT2 : 1);
    let sc = dist + ang * 2.7;
    if (ang < .38 && dist < .64 && sc < score) {
        score = sc;
        best = a;
    }
} return best; }
export function pointerEnd(e, commit) { if (!$runtime.drag || $runtime.drag.id !== e.pointerId)
    return; let a = commit ? snap($runtime.drag.p, point(e)) : null; let moved = Math.hypot($runtime.drag.q[0] - $runtime.drag.p[0], $runtime.drag.q[1] - $runtime.drag.p[1]) > .4; $runtime.drag = null; $runtime.preview = null; $runtime.dirty = true; if (a)
    doCut(a);
else if (commit && moved) {
    note(tr('nohit'));
    track('miss', { lv: $runtime.run.lv, mode: $runtime.run.mode });
} schedule(); }
