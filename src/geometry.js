// CUT & SORT — geometry
export function line(id) { return { type: id[0], k: Number(id.slice(1)), id }; }
export function f(L, x, y) { return L.type === 'V' ? x - L.k : L.type === 'H' ? y - L.k : L.type === 'A' ? y - x - L.k : x + y - L.k; }
export function candidates(w, h, diag) { let a = []; for (let i = 1; i < w; i++)
    a.push(line('V' + i)); for (let i = 1; i < h; i++)
    a.push(line('H' + i)); if (diag) {
    for (let i = -w + 1; i < h; i++)
        a.push(line('A' + (i + .5)));
    for (let i = 1; i < w + h - 1; i++)
        a.push(line('B' + (i + .5)));
} return a; }
