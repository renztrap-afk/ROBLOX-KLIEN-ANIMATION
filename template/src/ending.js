// The ending card: two framed moments from the film side by side over a blurred copy, a ring drawn around one of
// them, falling specks and a beating icon, opened by a colour flash. Set in film/story.js:
//   ending: { kind: 'moments', moments: [{ shot: 'gives', at: 0.7, crop: [120, 330, 840] }, { shot: 'doctor', at: 0.5 }],
//             icon: 'heart', ring: 1, flash: [0.16, 0.62, 0.22], hold: 0.85 }
// crop = [left, top, width] of the 1080 x 1920 frame to show in the cell. ring = which cell gets the ring (0, 1 or null).
import * as THREE from 'three';
import { W, H } from './engine.js';
import { cv, rng } from './draw.js';

const ICONS = {
  heart: g => { const p = new Path2D('M0,86 C-118,8 -108,-84 -52,-84 C-22,-84 -6,-64 0,-46 C6,-64 22,-84 52,-84 C108,-84 118,8 0,86 Z'); g.shadowColor = 'rgba(255,40,30,.8)'; g.shadowBlur = 46; const q = g.createLinearGradient(0, -90, 0, 90); q.addColorStop(0, '#ff6a5a'); q.addColorStop(0.45, '#f5302c'); q.addColorStop(1, '#b3101a'); g.fillStyle = q; g.fill(p); g.shadowColor = 'transparent'; g.save(); g.clip(p); g.globalAlpha = 0.55; g.fillStyle = '#ffd5cc'; g.beginPath(); g.ellipse(-50, -52, 30, 17, -0.6, 0, 7); g.fill(); g.restore(); },
  // a heart that was hurt and is healing: glossy red, with a white bandage wound around it
  mended: g => {
    const P = k => new Path2D(`M0,${94 * k} C${-6 * k},${88 * k} ${-72 * k},${26 * k} ${-93 * k},0 C${-126 * k},${-40 * k} ${-104 * k},${-92 * k} ${-56 * k},${-92 * k} C${-28 * k},${-92 * k} ${-9 * k},${-76 * k} 0,${-55 * k} C${9 * k},${-76 * k} ${28 * k},${-92 * k} ${56 * k},${-92 * k} C${104 * k},${-92 * k} ${126 * k},${-40 * k} ${93 * k},0 C${72 * k},${26 * k} ${6 * k},${88 * k} 0,${94 * k} Z`), p = P(1);
    g.shadowColor = 'rgba(255,44,34,.8)'; g.shadowBlur = 46; const q = g.createLinearGradient(-30, -92, 34, 94); q.addColorStop(0, '#ff6b58'); q.addColorStop(0.42, '#f7352c'); q.addColorStop(1, '#d3121c'); g.fillStyle = q; g.fill(p); g.shadowColor = 'transparent';
    g.save(); g.clip(p); g.filter = 'blur(7px)'; g.lineWidth = 15; g.strokeStyle = 'rgba(120,0,14,.60)'; g.save(); g.translate(-5, -7); g.stroke(p); g.restore(); g.lineWidth = 7; g.strokeStyle = 'rgba(255,205,190,.75)'; g.save(); g.translate(5, 7); g.stroke(p); g.restore();   // round: dark towards the lower right, a light rim on the upper left
    g.filter = 'blur(5px)'; g.fillStyle = 'rgba(255,240,235,.85)'; g.beginPath(); g.ellipse(-60, -70, 25, 11, -0.42, 0, 7); g.fill(); g.beginPath(); g.ellipse(48, -76, 20, 8, 0.16, 0, 7); g.fill(); g.filter = 'none'; g.restore();
    // the bandage: two turns, a little thicker than the heart
    const turn = (y0, y1, h, sag) => { const b = new Path2D(); b.moveTo(-126, y0 - h); b.quadraticCurveTo(0, (y0 + y1) / 2 - h + sag, 126, y1 - h); b.lineTo(126, y1 + h); b.quadraticCurveTo(0, (y0 + y1) / 2 + h + sag, -126, y0 + h); b.closePath(); return b; };
    g.save(); g.clip(P(1.045)); for (const [y0, y1, h] of [[14, -24, 25], [-8, -38, 21]]) { const b = turn(y0, y1, h, 9), m = (y0 + y1) / 2 + 5, c = g.createLinearGradient(-8, m - h, 8, m + h); c.addColorStop(0, '#ffffff'); c.addColorStop(0.55, '#f7f8fa'); c.addColorStop(1, '#ccd2db'); g.shadowColor = 'rgba(92,0,10,.62)'; g.shadowBlur = 11; g.shadowOffsetY = 6; g.fillStyle = c; g.fill(b); g.shadowColor = 'transparent'; g.save(); g.clip(b); g.filter = 'blur(1.6px)'; g.lineWidth = 2.4; for (const [d, o] of [[-0.42, .16], [0.10, .13], [0.55, .20]]) { g.strokeStyle = `rgba(110,122,142,${o})`; g.beginPath(); g.moveTo(-126, y0 + d * h); g.quadraticCurveTo(0, (y0 + y1) / 2 + 9 + d * h + 5 * d, 126, y1 + d * h); g.stroke(); } g.filter = 'none'; g.restore(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(120,132,150,.42)'; g.stroke(b); }
    const s = g.createLinearGradient(-110, 0, 110, 0); s.addColorStop(0, 'rgba(120,130,150,.42)'); s.addColorStop(0.13, 'rgba(120,130,150,0)'); s.addColorStop(0.87, 'rgba(120,130,150,0)'); s.addColorStop(1, 'rgba(120,130,150,.50)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = s; for (const [y0, y1, h] of [[14, -24, 25], [-8, -38, 21]]) g.fill(turn(y0, y1, h, 9)); g.restore();   // it goes around: darker at both sides
  },
  star: g => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? 42 : 96; i ? p.lineTo(Math.cos(a) * d, Math.sin(a) * d) : p.moveTo(Math.cos(a) * d, Math.sin(a) * d); } p.closePath(); g.shadowColor = 'rgba(255,200,30,.8)'; g.shadowBlur = 46; const q = g.createLinearGradient(0, -96, 0, 96); q.addColorStop(0, '#fff29a'); q.addColorStop(0.5, '#ffc928'); q.addColorStop(1, '#e08a0a'); g.fillStyle = q; g.fill(p); g.shadowColor = 'transparent'; },
};
export const ENDING_ICONS = Object.keys(ICONS);

// kind 'photo': one wide snapshot between two thin white lines, over a dark blurred copy of itself, opened by a coloured flash.
// The picture is not a moment of the film: film/shots.js returns it as `photo` ({ set, cam, act, ... } like any shot).
//   ending: { kind: 'photo', icon: 'heart', flash: [18, 153, 20], hold: 0.85 }
// or it is a real photo, for a true story (yours, or with the family's OK):
//   ending: { kind: 'photo', image: 'assets/photo/them.jpg', focus: [0.5, 0.4], icon: 'heart', hold: 3 }
function makePhoto(engine, E) {
  const A = cv(W, H, true), B = cv(W, H, true), I = cv(560, 640, true), out = cv(W, H, true), tx = new THREE.CanvasTexture(out); tx.colorSpace = THREE.NoColorSpace; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; let key = '';
  const T = 'final', icon = ICONS[E.icon || 'heart']; if (E.icon && E.icon !== 'none' && !icon) throw new Error(`ending: no icon "${E.icon}". Icons: ${ENDING_ICONS.join(', ')}, none`);
  // main.js loads the photo into E.picture. focus = the point of it (0..1) that stays in the middle
  const fill = (g, im, x, y, w, h, fx, fy) => { const s = Math.max(w / im.width, h / im.height), a = w / s, b = h / s, sx = Math.min(im.width - a, Math.max(0, im.width * fx - a / 2)), sy = Math.min(im.height - b, Math.max(0, im.height * fy - b / 2)); g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, a, b, x, y, w, h); };
  const photo = im => { const [fx, fy] = E.focus || [0.5, 0.5], H0 = E.height ?? 885, y0 = E.crop ?? 517, a = A.getContext('2d'), b = B.getContext('2d'); a.save(); a.filter = `brightness(${E.dim ?? 1})`; fill(a, im, 0, y0, W, H0, fx, fy); a.restore(); b.save(); b.filter = 'blur(26px) brightness(.58) saturate(1.10)'; fill(b, im, -60, -60, W + 120, H + 120, fx, fy); b.restore(); };
  const prepare = (render, n) => { // the snapshot is drawn once, in full quality, and kept
    if (E.picture) { if (key !== 'photo') { photo(E.picture); key = 'photo'; } return; }
    const N = Math.max(n, 40); if (key === T + N) return; const f = render(N); engine.caption(''); f.white = 0; f.flash = null; f.zoomBlur = 0; engine.present(f, T, N); const g = A.getContext('2d'); g.save(); g.filter = `brightness(${E.dim ?? 0.94})`; g.drawImage(engine.r.domElement, 0, 0, W, H); g.restore();
    const b = B.getContext('2d'); b.save(); b.filter = 'blur(24px) brightness(.54) saturate(1.15)'; b.drawImage(A, -W * 0.22, -H * 0.22, W * 1.44, H * 1.44); b.restore(); key = T + N;
  };
  return { photo: true, prepare, draw(t, s, render, tier, n, anySet) {
    prepare(render, n); const g = out.getContext('2d'), k = (t - s.t0) * 60, u = Math.min(1, k / 24), z = 1 + 0.22 * Math.pow(1 - u, 3) + (E.drift ? E.drift * k : 0.0006 * Math.max(0, 50 - k)), cy = E.y ?? 945, h = (E.height ?? 885) * z, y0 = cy - h / 2, y1 = cy + h / 2;
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(B, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, W, H);
    const src = (E.height ?? 885); g.drawImage(A, 0, (E.crop ?? 517), W, src, (W - W * z) / 2, y0, W * z, h);
    for (const [y, d] of [[y0, -1], [y1, 1]]) { const q = g.createLinearGradient(0, y, 0, y + d * 78); q.addColorStop(0, 'rgba(255,255,255,.46)'); q.addColorStop(0.35, 'rgba(255,255,255,.20)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, Math.min(y, y + d * 78), W, 78); g.fillStyle = '#fff'; g.fillRect(0, y - 2.5, W, 5); }
    // drifting dust
    const r = rng(9); g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, vx = (r() - 0.5) * 5, vy = 1.2 + r() * 4.6, q = 3 + r() * r() * 11, a = r() * 6.28 + k * (r() - 0.5) * 0.09, l = 1 + r() * 1.7, o = 0.30 + r() * 0.65; g.save(); g.globalAlpha = o; g.translate(((x + vx * k) % W + W) % W, (y + vy * k) % H); g.rotate(a); g.beginPath(); g.moveTo(-q * l, 0); g.quadraticCurveTo(0, -q * 0.55, q * l, -q * 0.15); g.quadraticCurveTo(q * 0.2, q * 0.5, -q * l, 0); g.fill(); g.restore(); }
    if (E.icon !== 'none') { // the icon, with a fading, growing echo of itself and a glow that settles
      const c = I.getContext('2d'); c.clearRect(0, 0, 560, 640); c.save(); c.translate(280, 330); { const q = ((k / 60) * (E.beat ?? 2.3) + (E.phase ?? 0)) % 1, b = (E.iconSize ?? 1.3) * (1 + 0.13 * Math.exp(-Math.pow((q - 0.20) * 8, 2)) + 0.07 * Math.exp(-Math.pow((q - 0.46) * 9, 2))); c.scale(b, b); icon(c); } c.restore(); const pop = 1.24 * (1 + 0.24 * Math.pow(1 - Math.min(1, k / 9), 3)), cx = 540, iy = E.iconY ?? 1372, e = Math.min(1, k / 34), put = (m, a, gl) => { g.save(); g.globalAlpha = a; g.translate(cx, iy); g.scale(m, m); g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = gl; g.drawImage(I, -280, -330); g.restore(); };
      put(pop * (1.03 + 0.28 * e), 0.42 * (1 - e) + 0.05, 0); put(pop, 1, 20 + 16 * Math.exp(-k / 6)); }
    { // the flash: everything half as bright again, then a coloured light screened over it, both gone after half a second
      const c = E.flash || [18, 153, 20], F = E.fade ?? 30, a = Math.pow(Math.max(0, 1 - k / F), 1.2), up = 0.5 * Math.min(1, Math.exp(-(k - 6) / 9)) * Math.min(1, Math.max(0, F - k) / 10); // the last ten pictures ease it out, so it never stops with a step
      if (a > 0) { g.globalAlpha = up; g.globalCompositeOperation = 'lighter'; g.drawImage(out, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'screen'; g.fillStyle = `rgb(${c.map(x => Math.round(x * a)).join(',')})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    }
    tx.needsUpdate = true; engine.present({ set: anySet, t, camAt: () => ({ f: 1e6 }), grade: { bloom: 0, vig: 0.14 }, flash: null, k: 0 }, tier, n, tx);
  } };
}

export function makeEnding(engine, E, T) {
  if (E.kind === 'photo') return makePhoto(engine, E);
  const M = E.moments || []; if (M.length !== 2) throw new Error('ending: give two moments, e.g. moments: [{ shot: "first", at: 0.5 }, { shot: "last", at: 0.5 }]');
  if (E.icon && E.icon !== 'none' && !ICONS[E.icon]) throw new Error(`ending: no icon "${E.icon}". Icons: ${ENDING_ICONS.join(', ')}, none`);
  const times = M.map(m => m.t ?? T.shot(m.shot).at(m.at ?? 0.5)), crops = [M[0].crop || [120, 330, 840], M[1].crop || [90, 420, 900]];
  const A = cv(W, H, true), B = cv(W, H, true), out = cv(W, H, true), tx = new THREE.CanvasTexture(out); tx.colorSpace = THREE.NoColorSpace; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; let key = '';
  const grab = (t, render, tier, n, c) => { const f = render(t, n); engine.caption(''); f.white = 0; f.flash = null; f.zoomBlur = 0; engine.present(f, tier, n); c.getContext('2d').drawImage(engine.r.domElement, 0, 0); };
  return { times, draw(t, s, render, tier, n, anySet) {
    if (key !== tier + n) { grab(times[0], render, tier, n, A); grab(times[1], render, tier, n, B); key = tier + n; }
    const g = out.getContext('2d'), u = (t - s.t0) / (s.t1 - s.t0), z = 1.10 - 0.07 * (1 - Math.pow(1 - u, 3)), y0 = 572, h = 740;
    g.lineCap = 'round'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);                                                  // nothing of the picture before may stay
    g.save(); g.filter = 'blur(34px) brightness(.62) saturate(1.15)'; for (const [im, x] of [[A, 0], [B, 540]]) g.drawImage(im, 200, 500, 640, 900, x - 60, -120, 660, 2160); g.restore();
    const cell = (im, x, [sx, sy, sw]) => { g.save(); g.beginPath(); g.rect(x, y0, 540, h); g.clip(); const w = sw / z, hh = w * h / 540; g.drawImage(im, sx + (sw - w) / 2, sy + (sw * h / 540 - hh) / 2, w, hh, x, y0, 540, h); g.restore(); }; cell(A, 0, crops[0]); cell(B, 540, crops[1]);
    g.fillStyle = '#fff'; g.fillRect(0, y0 - 5, W, 6); g.fillRect(0, y0 + h, W, 6); g.fillRect(537, y0, 6, h);
    const ring = E.ring === undefined ? 1 : E.ring; if (ring === 0 || ring === 1) { g.lineWidth = 15; g.strokeStyle = u < 0.35 ? '#ff5a1c' : '#f0321c'; g.beginPath(); g.arc(ring ? 846 : 234, y0 + 360, 215 * (1 + 0.12 * Math.max(0, 1 - u * 4)), -1.2, -1.2 + 6.2832 * Math.min(1, u * 4 + 0.5)); g.stroke(); }
    const r = rng(5); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = r() * W, y = ((r() + u * (0.12 + r() * 0.25)) % 1) * H, l = 8 + r() * 26; g.lineWidth = 2 + r() * 3; g.globalAlpha = 0.25 + r() * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.3, y + l); g.stroke(); } g.globalAlpha = 1;
    const icon = ICONS[E.icon ?? 'heart']; if (icon) { const beat = 1 + 0.12 * Math.exp(-Math.pow((u * 2.1 % 1 - 0.18) * 9, 2)) + 0.5 * Math.max(0, 1 - u * 7); g.save(); g.translate(536, 1350); g.scale(1.85 * beat, 1.85 * beat); icon(g); g.restore(); }
    tx.needsUpdate = true; const k = Math.exp(-u * 5.2), fl = E.flash || [0.16, 0.62, 0.22];
    engine.present({ set: anySet, t, camAt: () => ({ f: 1e6 }), grade: { bloom: 0, vig: 0.2 }, flash: [fl[0], fl[1], fl[2], 0.62 * k], k: 0 }, tier, n, tx);
  } };
}
