// Canvas basics used by every painted picture: seeded random numbers, canvases, textures and a few strokes.
import * as THREE from 'three';
export const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
// A painted picture lives in ordinary memory, not in the browser's graphics process (that kept every one of them twice),
// and it is emptied as soon as its texture has reached the graphics card. gpu: true = one that is drawn again on every frame.
export const cv = (w, h, gpu) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (!gpu) c.getContext('2d', { willReadFrequently: true }); return c; };
// Pictures go to the graphics card one at a time: the driver then uses one transfer buffer again and again instead of keeping
// one for every picture (that alone took several hundred MB of ordinary memory). main.js sets wait().
export const GPU = { wait() {}, sent(t, w, h) { t.onUpdate = null; if (w * h > 1e5) GPU.wait(); } };
export function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; if (o.bump) t.format = THREE.RedFormat; t.onUpdate = () => { GPU.sent(t, c.width, c.height); c.width = c.height = 1; }; return t;
}
const INK = '#0d0b0b';
export const el = (g, x, y, rx, ry, fill, lw = 0, rot = 0, st = INK) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.stroke(); } };
export const ln = (g, pts, lw = 0.02, st = INK) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.lineWidth = lw; g.strokeStyle = st; g.stroke(); };
export const qd = (g, x0, y0, cx, cy, x1, y1, lw = 0.02, st = INK) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.lineWidth = lw; g.strokeStyle = st; g.stroke(); };
export const poly = (g, pts, fill, lw = 0, st = INK) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.stroke(); } };
