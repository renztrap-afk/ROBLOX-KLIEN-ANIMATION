// Drawing helpers for everything flat: smooth shapes, stars, hearts, paws, printed letters, and a child's own handwriting.
import { rng } from './draw.js';
// a smooth closed (or open) curve through points [[x, y], ...]
export function sm(g, P, open) {
  const n = P.length, at = i => open ? P[Math.max(0, Math.min(n - 1, i))] : P[(i + n) % n]; g.beginPath(); g.moveTo(...P[0]);
  for (let i = 0; i < (open ? n - 1 : n); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (!open) g.closePath();
}
export const fs = (g, fill, lw, st) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = st; g.stroke(); } };
export const blob = (g, P, fill, lw, st) => { sm(g, P); fs(g, fill, lw, st); };
export const curve = (g, P, lw, st) => { sm(g, P, true); fs(g, null, lw, st); };
export const oval = (g, x, y, a, b, fill, lw, st, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); fs(g, fill, lw, st); };
export const glow = (g, x, y, r, c0, c1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
export const slope = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };
export const star = (g, x, y, r, fill, lw, st, rot = 0, n = 5, inn = 0.46) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / n, d = i % 2 ? r * inn : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); fs(g, fill, lw, st); };
export const heart = (g, x, y, r, fill, lw, st) => { g.beginPath(); g.moveTo(x, y + r * 0.95); g.bezierCurveTo(x - r * 1.55, y - r * 0.05, x - r * 0.95, y - r * 1.10, x, y - r * 0.35); g.bezierCurveTo(x + r * 0.95, y - r * 1.10, x + r * 1.55, y - r * 0.05, x, y + r * 0.95); g.closePath(); fs(g, fill, lw, st); };
export const paw = (g, x, y, r, fill) => { oval(g, x, y + r * 0.35, r * 0.62, r * 0.50, fill); for (const [a, b, q] of [[-0.78, -0.18, 0.24], [-0.28, -0.62, 0.27], [0.28, -0.62, 0.27], [0.78, -0.18, 0.24]]) oval(g, x + a * r, y + b * r, q * r, q * r * 1.22, fill); };
export const rr = (g, x, y, w, h, r, fill, lw, st) => { g.beginPath(); g.roundRect(x, y, w, h, r); fs(g, fill, lw, st); };
// printed letters; typeSize = the size at which the words fit into max pixels
export const typeSize = (g, s, size, max) => { g.font = `700 ${size}px MontserratB, Montserrat, sans-serif`; const w = g.measureText(s).width; return w > max ? size * max / w : size; };
export const type = (g, s, x, y, size, fill, o = {}) => { g.font = `700 ${size}px MontserratB, Montserrat, sans-serif`; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle'; if (o.lw) { g.lineWidth = o.lw; g.lineJoin = 'round'; g.strokeStyle = o.st; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };

// a child's letters: strokes on a 4 wide, 6 high grid (y down)
const L = {
  A: '0,6 2,0 4,6|0.8,4 3.2,4', B: '0,6 0,0 2.6,0.2 3.2,1.5 2.4,2.8 0,3|2.4,2.8 3.7,4.3 2.8,6 0,6', C: '3.8,1.1 2.4,0 0.7,0.9 0,3 0.7,5.2 2.4,6 3.9,5', D: '0,0 0,6 2.2,5.8 3.8,4.2 3.8,1.9 2.2,0.2 0,0', E: '3.6,0 0,0 0,6 3.7,6|0,3 2.9,3', F: '3.6,0 0,0 0,6|0,3 2.8,3', G: '3.7,1.1 2.3,0 0.6,0.9 0,3 0.7,5.2 2.3,6 3.8,5 3.8,3.3 2.2,3.3',
  H: '0,0 0,6|3.8,0 3.8,6|0,3 3.8,3', I: '1,0 1,6', J: '2.9,0 2.9,4.8 1.8,6 0.4,5.6 0,4.6', K: '0,0 0,6|3.7,0 0.1,3.4 3.9,6', L: '0,0 0,6 3.4,6', M: '0,6 0.3,0 2.2,3.8 4.2,0 4.5,6', N: '0,6 0,0 3.8,6 3.8,0', O: '2,0 0.4,1.1 0,3 0.5,5 2,6 3.5,5 4,3 3.6,1.1 2,0', P: '0,6 0,0 2.6,0.1 3.7,1.6 2.7,3.2 0,3.3', Q: '2,0 0.4,1.1 0,3 0.5,5 2,6 3.5,5 4,3 3.6,1.1 2,0|2.4,4.4 4.2,6.4', R: '0,6 0,0 2.6,0.1 3.6,1.6 2.6,3.1 0,3.2|1.8,3.2 3.9,6',
  S: '3.6,0.9 2.1,0 0.4,0.7 0.4,2.2 2,2.9 3.6,3.8 3.6,5.3 2,6 0,5.2', T: '0,0 4.2,0|2.1,0 2.1,6', U: '0,0 0,4.4 1,5.8 2.7,5.8 3.8,4.4 3.8,0', V: '0,0 2,6 4,0', W: '0,0 1.1,6 2.4,1.8 3.8,6 4.9,0', X: '0,0 3.8,6|3.8,0 0,6', Y: '0,0 2,3 4,0|2,3 2,6', Z: '0,0 3.8,0 0,6 3.9,6',
  0: '2,0 0.4,1.1 0,3 0.5,5 2,6 3.4,5 3.8,3 3.4,1.1 2,0', 1: '0.4,1.3 1.8,0 1.8,6', 2: '0.2,1.5 1.4,0.1 3.2,0.5 3.5,2 0,6 3.9,6', 3: '0.2,0.5 2.2,0 3.5,1.4 1.6,2.8 3.7,4.2 2.4,6 0,5.4', 4: '2.9,6 2.9,0 0,4.1 4.1,4.1', 5: '3.5,0 0.6,0 0.3,2.6 2.4,2.3 3.7,4 2.6,6 0.1,5.5', 6: '3.2,0.2 0.8,2.2 0,4.4 1.3,6 3.2,5.7 3.6,4 2.3,2.9 0.3,3.8', 7: '0,0 3.9,0 1.4,6', 8: '2,0 0.5,0.8 0.7,2.3 3.2,3.5 3.7,5 2,6 0.2,5 0.7,3.5 3.2,2.2 3.4,0.8 2,0', 9: '3.6,2 2.2,3.3 0.4,2.6 0.3,0.9 1.9,0 3.5,0.8 3.6,3.5 2.4,6',
  $: '3.5,1.2 2,0.4 0.4,1 0.5,2.3 2,2.9 3.5,3.7 3.5,5 2,5.6 0.2,4.9|2,-0.8 2,6.8', '!': '0.6,0 0.6,4|0.6,5.7 0.6,5.9', "'": '0.5,0 0.3,1.4', '.': '0.4,5.8 0.5,6', ',': '0.6,5.6 0.3,6.8', '-': '0.2,3 2.4,3', ':': '0.5,1.8 0.5,2|0.5,4.8 0.5,5', '&': '3.9,6 0.8,1.6 1.2,0.2 2.5,0.3 2.5,1.6 0.3,3.8 0.8,5.8 2.4,5.8 3.9,3.6', '+': '0,3 3,3|1.5,1.5 1.5,4.5', '?': '0.2,1.2 1.6,0 3.2,0.8 2.8,2.4 1.6,3.2 1.6,4.2|1.6,5.7 1.6,5.9', 'É': '3.6,0 0,0 0,6 3.7,6|0,3 2.9,3|1.4,-1 2.7,-2.2', '/': '0,6 2.6,0',
};
// the strokes of one letter; a small letter is written as a capital, an accent the list does not have is left out, anything else is a question mark
const glyph = c => { const u = c.toUpperCase(); return L[u] || L[u.normalize('NFD')[0]] || L['?']; };
export const strokes = c => glyph(c).split('|').map(p => p.split(' ').map(q => q.split(',').map(Number)));
const wide = s => Math.max(0.9, ...s.split(/[| ]/).map(p => +p.split(',')[0]));
export const handWidth = (s, h) => { let x = 0; for (const c of s) x += c === ' ' ? 2.4 : wide(glyph(c)) + 1.35; return (x - 1.35) * h / 6; };
export const handFit = (s, h, max) => Math.min(h, h * max / Math.max(1, handWidth(s, h)));      // the height at which the words fit into max pixels
// hand(g, text, left, top, height, colour, { lw, seed, wild, align, under }): under = a second, wider coat below the letters
export function hand(g, s, x, y, h, col, o = {}) {
  const r = rng(o.seed || 3), k = h / 6, lw = o.lw || h * 0.13, w = o.wild ?? 1; if (o.align === 'center') x -= handWidth(s, h) / 2; const plan = [];
  for (const c of s) { if (c === ' ') { x += 2.4 * k; continue; } const S = glyph(c), a = (r() - 0.5) * 0.13 * w, dy = (r() - 0.5) * 0.7 * k * w, q = 1 + (r() - 0.5) * 0.13 * w, ww = wide(S); for (const p of S.split('|')) plan.push(p.split(' ').map(z => { const [u, v] = z.split(',').map(Number), a1 = (u - ww / 2) * q, b1 = (v - 3) * q; return [x + (ww / 2 + a1 * Math.cos(a) - b1 * Math.sin(a) + (r() - 0.5) * 0.16 * w) * k, y + (3 + a1 * Math.sin(a) + b1 * Math.cos(a) + (r() - 0.5) * 0.16 * w) * k + dy]; })); x += (ww + 1.35) * k; }
  g.save(); g.lineCap = g.lineJoin = 'round'; const go = (c, l) => plan.forEach(P => { const sharp = P.length < 4 && P.length > 2; if (sharp || P.length === 2) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); } else sm(g, P, true); g.lineWidth = l; g.strokeStyle = c; g.stroke(); }); if (o.under) go(o.under, lw + (o.edge || h * 0.09)); go(col, lw); if (o.light) { g.globalAlpha = 0.5; g.translate(-lw * 0.15, -lw * 0.18); go(o.light, lw * 0.22); } g.restore();
}
