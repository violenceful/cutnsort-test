import { analyticsFrame } from './analytics.js';
// CUT & SORT — render
import { labCell } from './revolution.js';
import { renderMeshes3 } from './webgl.js';
import { GL } from './palette.js';
import { components, hit } from './core.js';
import { $, board, ctx, fctx, fx } from './dom.js';
import { drawFX } from './effects.js';
import { palette } from './localization.js';
import { sprites, material, materialSpecs } from './materials.js';
import { $runtime } from './runtime.js';
import { profile } from './storage.js';
export function updateOffsets(immediate = false) { if (!$runtime.g)
    return; if($runtime.g.lab){for(let o of $runtime.offsets){o.tx=o.ty=0;if(immediate||profile.settings.motion){o.x=o.y=o.vx=o.vy=0;}}return;} let cps = components($runtime.g, $runtime.s), midX = ($runtime.g.w - 1) / 2, midY = ($runtime.g.h - 1) / 2; for (let cp of cps) {
    let x = cp.reduce((n, i) => n + $runtime.g.cells[i].x, 0) / cp.length - midX, y = cp.reduce((n, i) => n + $runtime.g.cells[i].y, 0) / cp.length - midY;
    let n = Math.hypot(x, y) || 1;
    let spread = cps.length > 1 ? Math.min(.40, Math.max(.21, cps.length * .078)) : 0;
    for (let i of cp) {
        let o = $runtime.offsets[i];
        o.tx = x / n * spread;
        o.ty = y / n * spread;
        if (immediate || profile.settings.motion) {
            o.x = o.tx;
            o.y = o.ty;
        }
    }
} }
export function resize() { let r = board.getBoundingClientRect(), ar = $('app').getBoundingClientRect(); let d = Math.min(profile.settings.graphics==='low'?1:profile.settings.graphics==='high'?2:1.5, devicePixelRatio || 1); fx.width = Math.max(1, Math.round(ar.width * d)); fx.height = Math.max(1, Math.round(ar.height * d)); fctx.setTransform(d, 0, 0, d, 0, 0); $runtime.fxDirty = true; if (!$runtime.g || !r.width || !r.height)
    return; board.width = Math.round(r.width * d); board.height = Math.round(r.height * d); ctx.setTransform(d, 0, 0, d, 0, 0); let large=Math.max($runtime.g.w,$runtime.g.h)>=16,pad=large?12:24;let c = Math.min((r.width - pad) / $runtime.g.w, (r.height - pad-2) / $runtime.g.h); c = Math.max(5, c); $runtime.layout = { w: r.width, h: r.height, x: (r.width - c * $runtime.g.w) / 2, y: (r.height - c * $runtime.g.h) / 2, cell: c, d, ax: r.left - ar.left, ay: r.top - ar.top }; sprites(); $runtime.dirty = true; schedule(); }
export function xy(i) { let c = labCell($runtime.g,$runtime.s,i), o = $runtime.offsets[i], z = $runtime.layout.cell; return [$runtime.layout.x + (c.x + o.x) * z, $runtime.layout.y + (c.y + o.y) * z]; }
export function center(i) { let [x, y] = xy(i), z = $runtime.layout.cell; return [x + z / 2, y + z / 2]; }
export function endpoints(L) { let a = []; let w = $runtime.g.w, h = $runtime.g.h; function add(x, y) { if (x >= -1e-6 && x <= w + 1e-6 && y >= -1e-6 && y <= h + 1e-6 && !a.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-5))
    a.push([x, y]); } if (L.type === 'V') {
    add(L.k, 0);
    add(L.k, h);
} if (L.type === 'H') {
    add(0, L.k);
    add(w, L.k);
} if (L.type === 'A') {
    add(0, L.k);
    add(w, w + L.k);
    add(-L.k, 0);
    add(h - L.k, h);
} if (L.type === 'B') {
    add(0, L.k);
    add(w, L.k - w);
    add(L.k, 0);
    add(L.k - h, h);
} return a.slice(0, 2); }
export function drawLine(a, color, dash = []) { if (!a)
    return; let ps = endpoints(a); if (ps.length !== 2)
    return; let z = $runtime.layout.cell; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo($runtime.layout.x + ps[0][0] * z, $runtime.layout.y + ps[0][1] * z); ctx.lineTo($runtime.layout.x + ps[1][0] * z, $runtime.layout.y + ps[1][1] * z); ctx.stroke(); ctx.restore(); }
// Paint a softly rounded, tinted ice bridge on the same board layer as the tiles.
function drawFrostBond(a,b,z,ca,cb,seed,patterns,mat){
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const w=Math.max(5.5,z*.40),h=Math.max(4.5,z*.25),r=h*.46;
    const tint=(hex,amount)=>{const v=parseInt(hex.slice(1),16);return `rgb(${[v>>16,(v>>8)&255,v&255].map((c,k)=>Math.round(c*(1-amount)+[229,243,250][k]*amount)).join(',')})`;};
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,r);ctx.fillStyle='#496b8540';ctx.fill();
    ctx.beginPath();ctx.roundRect(-w/2,-h/2-.45,w,h,r);ctx.clip();
    let g=ctx.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,tint(ca,.57));g.addColorStop(.5,'#e6f4f8');g.addColorStop(1,tint(cb,.57));ctx.globalAlpha=.95;ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2-1,w,h+1);
    let light=ctx.createLinearGradient(0,-h/2,0,h/2);light.addColorStop(0,'#ffffffc0');light.addColorStop(.40,'#ffffff10');light.addColorStop(1,'#69839c52');ctx.fillStyle=light;ctx.fillRect(-w/2,-h/2-1,w,h+1);ctx.globalAlpha=1;
    // Fine crystal fissure; a distinctive seam even on glass and ice materials.
    ctx.lineWidth=Math.max(.65,z*.022);ctx.lineCap='round';ctx.strokeStyle=[2,6,9].includes(mat)?'#55788dbd':'#7798acb3';ctx.beginPath();ctx.moveTo(-w*.09,-h*.48);ctx.lineTo(w*.07,-h*.14);ctx.lineTo(-w*.03,h*.07);ctx.lineTo(w*.13,h*.45);ctx.moveTo(w*.07,-h*.14);ctx.lineTo(w*.29,-h*.32);ctx.stroke();
    ctx.fillStyle='#ffffffb8';for(let j=0;j<4;j++){let u=((seed*17+j*31)%89)/89,v=((seed*41+j*19)%83)/83;ctx.beginPath();ctx.arc((u-.5)*w*.78,(v-.5)*h*.66,Math.max(.35,z*.013),0,Math.PI*2);ctx.fill();}
    ctx.restore();
    if(patterns){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.strokeStyle='#325e76';ctx.lineWidth=1.1;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,r);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-h*.3);ctx.lineTo(0,h*.3);ctx.moveTo(-h*.25,0);ctx.lineTo(h*.25,0);ctx.stroke();ctx.restore();}
}
export function drawBoard(dt) {
    if (!$runtime.g || $runtime.screen !== 'game')
        return;
    let z = $runtime.layout.cell, pl = palette(), spec=materialSpecs[material()];
    ctx.clearRect(0, 0, $runtime.layout.w, $runtime.layout.h);
    ctx.save(); if($runtime.shake>0){if(!profile.settings.motion&&profile.settings.shake)ctx.translate(Math.sin($runtime.shake*135)*$runtime.shake*12,0);$runtime.shake=Math.max(0,$runtime.shake-dt);}
    for (let o of $runtime.offsets) {
        if(profile.settings.motion){o.x=o.tx;o.y=o.ty;o.vx=o.vy=0;}else{let k=140+80*spec.bounce,damp=19-5*spec.bounce;for(let remain=Math.min(dt,.05);remain>0;){let step=Math.min(remain,.008);o.vx=((o.vx||0)+(o.tx-o.x)*k*step)*Math.exp(-damp*step);o.vy=((o.vy||0)+(o.ty-o.y)*k*step)*Math.exp(-damp*step);o.x+=o.vx*step;o.y+=o.vy*step;remain-=step;}if(Math.abs(o.tx-o.x)+Math.abs(o.ty-o.y)+Math.abs(o.vx||0)+Math.abs(o.vy||0)<.006){o.x=o.tx;o.y=o.ty;o.vx=o.vy=0;}}
    }
    ctx.save();
    ctx.fillStyle = '#7b598622';
    ctx.beginPath();
    ctx.ellipse($runtime.layout.w / 2, $runtime.layout.y + $runtime.g.h * z + 5, Math.min($runtime.g.w * z * .43, $runtime.layout.w * .44), Math.min(8, z * .17), 0, 0, 7);
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < $runtime.g.edges.length; i++) {
        let e = $runtime.g.edges[i];
        if (!$runtime.s.hp[i] || !$runtime.s.alive[e.a] || !$runtime.s.alive[e.b])
            continue;
        let a = center(e.a), b = center(e.b);
        ctx.lineCap = 'round';
        ctx.lineWidth = z * .36;
        ctx.strokeStyle = pl[labCell($runtime.g,$runtime.s,e.a).c];
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
        if (labCell($runtime.g,$runtime.s,e.a).c !== labCell($runtime.g,$runtime.s,e.b).c) {
            ctx.strokeStyle = pl[labCell($runtime.g,$runtime.s,e.b).c];
            ctx.beginPath();
            ctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
            ctx.lineTo(...b);
            ctx.stroke();
        }
        if ($runtime.g.chain?.includes(i)) {
            ctx.strokeStyle = '#ffcb52';
            ctx.lineWidth = Math.max(3, z * .16);
            ctx.beginPath();
            ctx.moveTo(a[0] * .63 + b[0] * .37, a[1] * .63 + b[1] * .37);
            ctx.lineTo(a[0] * .37 + b[0] * .63, a[1] * .37 + b[1] * .63);
            ctx.stroke();
        }
        if($runtime.g.lab&&(e.metal||e.heal||e.glue&&!$runtime.s.usedEdge[i]||e.lock!=null&&$runtime.s.alive[e.lock]||e.magnet)){ctx.strokeStyle=e.glue&&!$runtime.s.usedEdge[i]?'#ff8b38':e.metal?'#e4edf5':e.lock!=null&&$runtime.s.alive[e.lock]?'#ffcd49':e.magnet?'#c198ff':'#55e6bd';ctx.lineWidth=Math.max(4,z*.17);ctx.beginPath();ctx.moveTo(a[0]*.63+b[0]*.37,a[1]*.63+b[1]*.37);ctx.lineTo(a[0]*.37+b[0]*.63,a[1]*.37+b[1]*.63);ctx.stroke();}

    }
    const meshes=[],live3d=profile.settings.graphics==='high'&&!profile.settings.patterns&&$runtime.drag&&$runtime.g.cells.length<=100;
    for (let i = 0; i < $runtime.g.cells.length; i++)
        if ($runtime.s.alive[i]) {
            let [x, y] = xy(i);
            let drag=$runtime.drag,cell=labCell($runtime.g,$runtime.s,i),near=drag?Math.max(0,1-Math.hypot(cell.x+.5-drag.q[0],cell.y+.5-drag.q[1])/1.65):0,sq=profile.settings.motion?0:spec.soft*near*.55;
            meshes.push({x:x+z/2,y:y+z/2,z:z*.81,c:pl[cell.c],m:material(),stretch:1+sq,angle:-.14+sq*.45,cell:cell.c});
            if (!live3d)ctx.drawImage($runtime.spr[cell.c], x-z*sq/2, y+z*sq/2, z*(1+sq),z*(1-sq));
        }
    // 3D tiles are already cached for ordinary draws. In high quality and during touch,
    // render the entire current geometry with live deformation, avoiding duplicate 2D layers.
    if (live3d && meshes.length){
        let d=Math.min(1.5,$runtime.layout.d), w=$runtime.layout.w,h=$runtime.layout.h;
        let layer=renderMeshes3(w*d,h*d,meshes.map(o=>({...o,x:o.x*d,y:o.y*d,z:o.z*d})),1);
        if(layer)ctx.drawImage(layer,0,0,w,h);else for(let o of meshes){let sq=o.stretch-1;ctx.drawImage($runtime.spr[o.cell],o.x-z*(1+sq)/2,o.y-z*(1-sq)/2,z*(1+sq),z*(1-sq));}
    }
    // Frosted capsule follows the seam, not a separate diamond icon.
    for(let i=0;i<$runtime.g.edges.length;i++){
        let e=$runtime.g.edges[i];if($runtime.s.hp[i]!==2||!$runtime.s.alive[e.a]||!$runtime.s.alive[e.b])continue;
        let a=center(e.a),b=center(e.b),ca=pl[labCell($runtime.g,$runtime.s,e.a).c],cb=pl[labCell($runtime.g,$runtime.s,e.b).c];
        drawFrostBond(a,b,z,ca,cb,i,profile.settings.patterns,material());
    }
    if($runtime.g.lab){const marks={chameleon:'↻',mystery:'?',layer:'▣',energy:'✦',key:'⚿',wild:'★',portal:'◎',magnet:'⊕',rotate:'↶',paint:'◐'};for(let i=0;i<$runtime.g.cells.length;i++){let c=labCell($runtime.g,$runtime.s,i);if(c.target){let [tx,ty]=c.target;ctx.save();ctx.strokeStyle='#9167d5';ctx.setLineDash([4,4]);ctx.lineWidth=2;ctx.strokeRect($runtime.layout.x+tx*z+5,$runtime.layout.y+ty*z+5,z-10,z-10);ctx.restore();}if(!$runtime.s.alive[i]||!marks[c.kind]||$runtime.s.usedCell[i])continue;let [x,y]=center(i);ctx.save();ctx.font=`bold ${Math.max(14,z*.34)}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#3b285d';ctx.strokeText(marks[c.kind],x,y);ctx.fillStyle='#fff';ctx.fillText(marks[c.kind],x,y);if(c.next!=null){ctx.beginPath();ctx.arc(x+z*.27,y-z*.27,z*.105,0,Math.PI*2);ctx.fillStyle=pl[c.next];ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}ctx.restore();}}
    if ($runtime.hintLine && !$runtime.preview)
        drawLine($runtime.hintLine, '#247b67', [7, 5]);
    if ($runtime.preview) {
        let h = hit($runtime.g, $runtime.s, $runtime.preview);
        for (let i of h) {
            let e = $runtime.g.edges[i], a = center(e.a), b = center(e.b);
            ctx.save();
            ctx.strokeStyle = $runtime.s.hp[i] === 2 ? '#46c9ff' : '#fff';
            ctx.shadowColor = '#287a66';
            ctx.shadowBlur = 5;
            ctx.lineWidth = Math.max(3, z * .13);
            ctx.beginPath();
            ctx.moveTo(...a);
            ctx.lineTo(...b);
            ctx.stroke();
            ctx.restore();
        }
        drawLine($runtime.preview, '#124e43', [6, 4]);
    }
    if ($runtime.drag) {
        ctx.save();
        ctx.strokeStyle = ['#ffffff','#5be5b1','#ffd166','#ce92ff','#ff997d','#4acbff','#b580ff','#b9e66c','#ff5676','#77f5e1'][profile.blade] || '#fff';
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 8;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo($runtime.drag.p[0] * z + $runtime.layout.x, $runtime.drag.p[1] * z + $runtime.layout.y);
        ctx.lineTo($runtime.drag.q[0] * z + $runtime.layout.x, $runtime.drag.q[1] * z + $runtime.layout.y);
        ctx.stroke();
        ctx.restore();
    }
    if($runtime.cutFlash){let f=$runtime.cutFlash;f.t+=dt;if(!profile.settings.motion){ctx.globalAlpha=Math.max(0,1-f.t/.24);drawLine(f.a,'#fff');ctx.globalAlpha=1;}if(f.t>=.24)$runtime.cutFlash=null;}
    ctx.restore();$runtime.dirty = false;
}
export function schedule() { if (!$runtime.raf&&!$runtime.nativeInactive)
    $runtime.raf = requestAnimationFrame(frame); }
let qualityPreviousAnimationFrame=null;
export function frame(t) { const frameStarted=performance.now(),previous=qualityPreviousAnimationFrame; qualityPreviousAnimationFrame=null; $runtime.raf = 0; let dt = Math.min(.05, Math.max(.001, (t - ($runtime.lastFrame || t - 16)) / 1000)); $runtime.lastFrame = t; let moving = $runtime.offsets.some(o => Math.abs(o.x-o.tx)+Math.abs(o.y-o.ty)+Math.abs(o.vx||0)+Math.abs(o.vy||0)>.006); let flash=$runtime.cutFlash||$runtime.shake>0; if ($runtime.dirty || moving || flash)
    drawBoard(dt); let effects = $runtime.flights.length || $runtime.sparks.length; if (effects || $runtime.fxDirty)
    drawFX(dt); if(previous!==null&&!document.hidden&&!$runtime.nativeInactive)analyticsFrame(t-previous,performance.now()-frameStarted); if (moving || effects || flash){qualityPreviousAnimationFrame=t; schedule();} }
