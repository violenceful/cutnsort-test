import { art } from './identity.js';
// CUT & SORT — dom
export const $ = id => document.getElementById(id);
export const I = { home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>', levels:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>', daily:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>', zen:'<path d="M3 8c4-5 5 5 9 0s5 5 9 0M3 15c4-5 5 5 9 0s5 5 9 0"/>', collection:'<path d="m12 2 9 7-9 13L3 9zM3 9h18M8 9l4 13 4-13M8 9l4-7 4 7"/>', factory:'<path d="M3 21V10l7 4V8l7 4V4h4v17zM7 18h2m4 0h2m4 0h1"/>', events:'<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>', back: '<path d="m14 5-7 7 7 7"/>', undo: '<path d="m9 6-5 5 5 5M4 11h10a5 5 0 0 1 0 10h-3"/>', hint: '<path d="M9 18h6m-5 3h4M8 15a6 6 0 1 1 8 0l-1 1H9z"/>', restart: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>', extra: '<path d="M12 5v14M5 12h14"/>' };
export const svg = k => k==='back'?`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`:art(k);
export const board = $('board');
export const ctx = board.getContext('2d');
export const fx = $('fx');
export const fctx = fx.getContext('2d');
