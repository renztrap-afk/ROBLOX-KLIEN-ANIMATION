// Faces that act. Every expression is a set of numbers, so one can turn into another, eyes can look around and blink, and tears run.
// Units: head studs, origin = the middle of the face, y down. A face is painted again only when its numbers change.
import * as THREE from 'three';
import { cv, el, ln, qd } from './draw.js';
import { mix, clamp } from './camera.js';

// open 0-1 = eyelids, squint = lower lid up, px py = where they look, arc = shape of a shut eye (-1 happy, 1 calm), iris / pupil = sizes,
// wet = tears standing in the eye, tl tr = a tear on its way down (0-1) on the left / right side of the picture, stream = wet cheeks,
// by = brow height, ba = inner end up (sad) or down (angry), bb = bend, mw = mouth half width, mo = opening, ms = smile, mx = moved sideways, teeth, tongue, wob = trembling lip
const N = { open: 1, squint: 0, px: 0, py: 0, arc: 1, iris: 1, pupil: 1, wet: 0, tl: 0, tr: 0, stream: 0, by: 0, ba: 0, bb: 0.5, mw: 0.10, mo: 0, ms: 0.15, mx: 0, my: 0, teeth: 0.6, tongue: 0.6, wob: 0, blush: 0.25, ew: 1, eh: 1, asym: 0 };
const mk = o => ({ ...N, ...o });
export const FACE = {
  neutral: mk({ mw: 0.085, ms: 0.05 }), smile: mk({ ms: 0.95, mw: 0.155, squint: 0.08 }), warm: mk({ ms: 0.9, mw: 0.165, open: 0.88, squint: 0.24, ba: 0.25 }),
  grin: mk({ ms: 0.9, mw: 0.21, mo: 0.15, squint: 0.22, by: 0.02 }), joy: mk({ ms: 1, mw: 0.235, mo: 0.27, open: 0, arc: -1, by: 0.05, teeth: 0.9 }),
  wow: mk({ mw: 0.115, mo: 0.22, ms: 0.1, by: 0.08, open: 1.14, pupil: 0.9, teeth: 0.3 }), gasp: mk({ mw: 0.080, mo: 0.13, ms: -0.1, by: 0.07, open: 1.10, iris: 0.9, ba: 0.35, teeth: 0 }),
  joytears: mk({ ms: 0.95, mw: 0.215, mo: 0.21, open: 0.92, squint: 0.42, ba: 0.75, by: 0.04, wet: 1, stream: 0.8, teeth: 0.8, iris: 1.2, pupil: 1.2 }),
  plead: mk({ ba: 0.95, by: 0.03, wet: 0.8, iris: 1.22, pupil: 1.36, ms: -0.45, mw: 0.075, py: -0.12 }), brave: mk({ ba: 0.6, wet: 0.6, ms: 0.4, mw: 0.11, iris: 1.14, pupil: 1.24, squint: 0.10 }),
  sad: mk({ ba: 0.9, ms: -0.75, mw: 0.105, open: 0.80, py: 0.35, wet: 0.35, iris: 1.1 }), worry: mk({ ba: 0.85, by: 0.03, ms: -0.4, mw: 0.10, wob: 0.6 }),
  cry: mk({ ba: 1, ms: -0.85, mw: 0.185, mo: 0.155, wob: 0.6, open: 0.74, squint: 0.30, wet: 1, stream: 1, teeth: 0.6, tongue: 0.7, my: 0.02 }), shock: mk({ by: 0.09, ba: 0.4, mw: 0.095, mo: 0.17, ms: -0.2, open: 1.20, iris: 0.78, pupil: 0.80, teeth: 0.2 }),
  asleep: mk({ open: 0, arc: 0.7, ms: -0.1, mw: 0.055, ba: 0.3 }), spent: mk({ open: 0.46, ba: 0.7, by: -0.01, ms: -0.5, mw: 0.10, py: 0.35 }),
  set: mk({ ba: -0.62, by: -0.01, ms: 0.10, mw: 0.105, bb: 0.3 }), proud: mk({ ba: -0.28, ms: 0.9, mw: 0.170, squint: 0.14 }),
  gentle: mk({ ba: 0.75, ms: -0.15, mw: 0.090, open: 0.72, squint: 0.05, wet: 0.45, iris: 1.12 }), grave: mk({ ba: 0.6, ms: -0.45, mw: 0.100, open: 0.74, py: 0.1 }),
  kind: mk({ ba: 0.45, ms: 0.85, mw: 0.150, open: 0.80, squint: 0.28 }), focus: mk({ ba: -0.2, ms: -0.05, mw: 0.070, open: 0.66, py: 0.6 }), effort: mk({ ba: -0.75, by: -0.03, ms: 0.1, mw: 0.150, mo: 0.085, open: 0.9, squint: 0.2, teeth: 1.2, tongue: 0, bb: 0.2 }),
  tiny: mk({ iris: 1.2, pupil: 1.3, ms: 0.95, mw: 0.165, mo: 0.15, by: 0.05 }),
  // comedy and trouble
  wide: mk({ by: 0.07, open: 1.10, iris: 0.97, pupil: 0.97, mw: 0.075, ms: 0 }), sideeye: mk({ px: 0.95, open: 0.86, ms: -0.10, mw: 0.10, ba: 0.15 }), smirk: mk({ ms: 0.6, mw: 0.12, mx: 0.05, asym: 0.5, by: 0.01, open: 0.85, px: 0.4 }),
  beam: mk({ ms: 1, mw: 0.215, mo: 0.20, open: 0, arc: -1, by: 0.03, teeth: 0.8 }), laugh: mk({ ms: 1, mw: 0.25, mo: 0.32, open: 0, arc: -1, by: 0.06, teeth: 0.9, tongue: 0.9 }), deadpan: mk({ open: 0.62, by: -0.01, bb: 0.15, ms: 0, mw: 0.085 }),
  worried: mk({ ba: 0.85, by: 0.04, ms: -0.35, mw: 0.10, open: 1.04, iris: 0.92, wob: 0.5 }), sweat: mk({ px: 0.9, ba: 0.75, by: 0.05, open: 1.06, iris: 0.94, pupil: 0.95, ms: -0.3, mw: 0.10, wob: 0.7 }),
  grit: mk({ ba: -0.8, by: -0.02, mw: 0.19, mo: 0.10, open: 0.92, squint: 0.12, teeth: 1.2, tongue: 0, bb: 0.2 }), angry: mk({ ba: -0.9, by: -0.02, bb: 0.2, ms: -0.5, mw: 0.12, open: 0.9, squint: 0.1 }),
  scream: mk({ by: 0.10, open: 1.22, iris: 0.72, pupil: 0.75, mw: 0.20, mo: 0.30, ms: -0.1, teeth: 0.5 }), pain: mk({ open: 0, arc: 0.6, ba: -0.7, by: -0.02, mw: 0.18, mo: 0.10, ms: -0.2, teeth: 1.2, tongue: 0 }),
};
Object.defineProperty(FACE, 'laughshut', { value: FACE.laugh });                 // its name in version 1.0
export const face = (name, o = {}) => ({ ...(FACE[name] || miss(name)), ...o });
const miss = n => { throw new Error(`no face named "${n}". Faces: ${[...Object.keys(FACE), ...Object.keys(DRAWN)].join(', ')}`); };
// a film's own drawings: addFaces({ name: g => { draw in the same units } }). They do not blend with the others.
const DRAWN = {}; export const addFaces = o => Object.assign(DRAWN, o);
export const faceMix = (a, b, k) => { const A = typeof a === 'string' ? face(a) : a, B = typeof b === 'string' ? face(b) : b, o = {}, u = clamp(k); for (const i in A) o[i] = mix(A[i], B[i], u); return o; };
// a run of expressions: faces(t, [[time, face], [time, face, seconds of change], ...])
export const faces = (t, K) => { let f = typeof K[0][1] === 'string' ? face(K[0][1]) : K[0][1]; for (let i = 1; i < K.length; i++) { const [t0, b, d = 0.16] = K[i]; if (t <= t0) break; const u = clamp((t - t0) / d); f = faceMix(f, b, u * u * (3 - 2 * u)); } return f; };
export const blinkAt = (f, t, ...at) => { let k = 1; for (const a of at) { const u = Math.abs(t - a - 0.055) / 0.075; if (u < 1) k = Math.min(k, u * u); } return k < 1 ? { ...f, open: f.open * k } : f; };

// ---- the drawing: flat black ink on the skin, white eyes with small black pupils, black mouths with white teeth: the way Roblox faces are drawn.
// No shading, no coloured eyes, no blush. x = this person's features (film/people.js: look): eye (size), apart, dots (plain black oval eyes),
// lashes, brow (colour), browW, browLen, noBrow, eyeY, mouthY, moustache (colour), glasses (true, a colour, or { color, square: true })
const K = '#0d0b0b', WH = '#fbfaf7', PINK = '#f08a9a', TEAR = '#a5e0ff', TEARD = '#2c7fb0';
const stroke = (g, w, c = K) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); }, run = (g, P) => { g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); };
export function paintFace(g, f, x = {}) {
  const E = x.eye || 1, ex = x.apart || (x.dots ? 0.185 : 0.222), ey = -0.050 + (x.eyeY || 0), brow = x.brow || K, up = Math.max(0, f.open - 1), low = [];
  for (const s of [-1, 1]) {
    const X = s * ex, op = Math.max(0, f.open * (1 + s * f.asym * 0.25)), c = Math.min(1, op), RX = (x.dots ? 0.044 : 0.148) * E * f.ew * (1 + up * 0.45), RY = (x.dots ? 0.082 : 0.140) * E * f.eh * (1 + up * 1.0); let top = ey - RY, bot = ey + RY * 0.8;
    if (op < 0.13) { const w = 0.108 * E; if (f.arc < 0) qd(g, X - w, ey + 0.030, X, ey - 0.135, X + w, ey + 0.030, 0.027, K); else qd(g, X - w, ey + 0.010 + s * 0.012, X, ey + 0.062 * f.arc + 0.012, X + w, ey + 0.010 - s * 0.012, 0.024, K); if (x.lashes) for (const k of [0.80, 1.05]) ln(g, [X + s * w * k, ey + 0.012 + (f.arc < 0 ? 0.012 : 0), X + s * (w * k + 0.030), ey + (f.arc < 0 ? -0.012 : 0.040)], 0.016, K); top = ey - 0.07; bot = ey + 0.04; }
    else if (x.dots) { // the classic plain eye: a black oval, a line when it narrows
      const q = Math.max(0.16, c * (1 - 0.62 * f.squint)), a = X + f.px * 0.030, b = ey + f.py * 0.030; el(g, a, b, RX * (0.9 + 0.35 * (1 - q)), RY * q, K); if (q > 0.45) el(g, a + 0.010, b - RY * q * 0.45, 0.012, 0.016 * q, WH); top = b - RY; bot = b + RY * q;
      if (x.lashes) for (const k of [0.2, 0.7]) ln(g, [a + s * RX * 0.8, b - RY * q * k, a + s * (RX + 0.036), b - RY * q * k - 0.026], 0.015, K);
    } else {
      // the opening: an oval cut by the upper lid (angry = down on the inside, sad = down on the outside) and raised from below by a smile
      const L = ey + RY * (1 - 2 * c), yi = L + Math.max(0, -f.ba) * 0.115 * (c > 0.98 ? 1 : 0.7) - Math.max(0, f.ba) * 0.02, yo = L + Math.max(0, f.ba) * (c > 0.98 ? 0.030 : 0.050) - Math.max(0, -f.ba) * 0.02, lo = ey + RY * (1 - 1.05 * f.squint), N = 44, T = [], B = [];
      for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, o = Math.sqrt(Math.max(0, 1 - u * u)), k = (u * s + 1) / 2, a = Math.max(ey - RY * o, yi + (yo - yi) * k), b = Math.min(ey + RY * o, lo - 0.030 * f.squint * (1 - u * u)); if (b - a > -0.004) { T.push([X + u * RX, Math.min(a, b)]); B.unshift([X + u * RX, b]); } }
      const at = q => T[Math.max(0, Math.min(T.length - 1, Math.round((q * 0.5 + 0.5) * (T.length - 1))))], mid = T.length >> 1; if (T.length > 2) {
        run(g, [...T, ...B]); g.closePath(); g.fillStyle = WH; g.fill(); g.save(); g.clip();
        const pr = clamp(0.041 * Math.pow(f.iris * f.pupil, 1.7), 0.020, 0.098) * E, ph = pr * 1.24, ty = T[mid][1], by = B[B.length - 1 - mid][1], IX = X - s * 0.012 + f.px * (RX - pr - 0.02), IY = (ty + by) / 2 + f.py * Math.max(0, (by - ty) / 2 - ph * 0.8);
        el(g, IX, IY, pr, ph, K); el(g, IX + pr * 0.30, IY - ph * 0.42, Math.max(0.010, pr * 0.30), Math.max(0.011, ph * 0.26), WH); if (pr > 0.058) el(g, IX - pr * 0.38, IY + ph * 0.40, pr * 0.17, ph * 0.15, WH);
        if (f.wet > 0) { const h = by - 0.052 * f.wet * E; g.beginPath(); g.moveTo(X - RX * 1.1, h + 0.016); g.quadraticCurveTo(X, h - 0.018, X + RX * 1.1, h + 0.016); g.lineTo(X + RX * 1.1, by + 0.1); g.lineTo(X - RX * 1.1, by + 0.1); g.closePath(); g.fillStyle = TEAR; g.fill(); stroke(g, 0.008, '#ffffff'); }
        g.restore(); g.lineJoin = g.lineCap = 'round'; run(g, B); stroke(g, 0.0145); run(g, T); stroke(g, 0.0225); top = Math.min(...T.map(p => p[1])); bot = by;
        if (x.lashes) for (const q of [0.62, 0.90]) { const [a, b] = at(q * s); ln(g, [a, b, a + s * 0.036, b - 0.034], 0.018, K); }
        if (c < 0.75 && f.ms < 0) qd(g, X - RX * 0.62, bot + 0.030, X, bot + 0.052, X + RX * 0.62, bot + 0.030, 0.012, K);
      }
    }
    low[s] = [X, bot];
    if (!x.noBrow) { const y = Math.min(top, ey - RY * 0.55) - (x.dots ? 0.075 : 0.060) - Math.max(-0.02, f.by) * 0.9 - (s * f.asym) * 0.05 + Math.max(0, -f.ba) * 0.028, l = 0.112 * (x.browLen || 1), a = y - 0.058 * f.ba, b = y + 0.046 * f.ba; g.lineCap = 'round'; qd(g, X - s * l, a, X - s * l * 0.05, (a + b) / 2 - 0.050 * f.bb * (f.ba < 0 ? 0.35 : 1), X + s * l, b, x.browW || 0.027, brow); }
  }
  // ---- the mouth
  const mx = f.mx, my = 0.262 + f.my + (x.mouthY || 0), w = f.mw, o = f.mo, sm = f.ms; g.lineCap = g.lineJoin = 'round';
  if (o < 0.035) {
    const m = my + sm * 0.085, e = my - sm * 0.032;
    if (f.wob > 0) { const k = f.wob * 0.017; g.beginPath(); g.moveTo(mx - w, e); g.bezierCurveTo(mx - w * 0.6, m - k * 2.4, mx - w * 0.3, m + k * 1.6, mx, m - k * 0.4); g.bezierCurveTo(mx + w * 0.3, m - k * 2.4, mx + w * 0.6, m + k * 1.6, mx + w, e); stroke(g, 0.023); } else qd(g, mx - w, e, mx, m, mx + w, e, 0.023, K);
    if (sm > 0.35) for (const s of [-1, 1]) qd(g, mx + s * (w - 0.020), e - 0.026, mx + s * (w + 0.022), e - 0.018, mx + s * (w + 0.016), e + 0.018, 0.014, K);
    if (sm < -0.3) qd(g, mx - 0.040, my + 0.066, mx, my + 0.054, mx + 0.040, my + 0.066, 0.012, K);
  } else {
    const sad = sm < -0.4, k = f.wob * 0.018, shape = () => { g.beginPath();
      if (sad) { g.moveTo(mx - w, my + o * 0.80); g.bezierCurveTo(mx - w * 0.92, my - o * 0.55, mx - w * 0.45, my - o * 0.80, mx, my - o * 0.80); g.bezierCurveTo(mx + w * 0.45, my - o * 0.80, mx + w * 0.92, my - o * 0.55, mx + w, my + o * 0.80); g.bezierCurveTo(mx + w * 0.5, my + o * 0.52 + k, mx - w * 0.5, my + o * 0.52 - k, mx - w, my + o * 0.80); }
      else { const e = my - 0.012 - sm * 0.040, d = e + (sm > 0 ? 0.030 * sm : -o * 0.42), b = my + o * 0.96; g.moveTo(mx - w, e + (sm > 0 ? 0 : o * 0.22)); g.quadraticCurveTo(mx, d + (sm > 0 ? 0.02 : -0.03), mx + w, e + (sm > 0 ? 0 : o * 0.22)); g.bezierCurveTo(mx + w * 1.02, my + o * 0.62, mx + w * 0.62, b, mx, b); g.bezierCurveTo(mx - w * 0.62, b, mx - w * 1.02, my + o * 0.62, mx - w, e + (sm > 0 ? 0 : o * 0.22)); } g.closePath(); };
    shape(); g.fillStyle = K; g.fill(); g.save(); g.clip(); const t0 = sad ? my - o * 0.80 : sm > 0 ? my - 0.012 - sm * 0.040 : my - o * 0.46, H = o * (sad ? 1.35 : 1.4);
    if (f.tongue > 0) el(g, mx, sad ? my + o * 0.62 : my + o * 0.98, w * 0.62, H * 0.30 * f.tongue, PINK);
    if (f.teeth > 0) { const h = Math.min(H * 0.46, 0.052 + 0.030 * f.teeth); g.fillStyle = WH; g.beginPath(); g.moveTo(mx - w * 1.1, t0 - 0.05); g.lineTo(mx + w * 1.1, t0 - 0.05); g.lineTo(mx + w * 1.1, t0 + h * 0.80); g.quadraticCurveTo(mx, t0 + h * (sad ? 1.0 : 1.35), mx - w * 1.1, t0 + h * 0.80); g.closePath(); g.fill(); if (f.teeth > 1) { g.fillRect(mx - w * 1.1, t0 - 0.05, w * 2.2, H * 2); ln(g, [mx - w, t0 + H * 0.46, mx + w, t0 + H * 0.46], 0.011, K); for (let a = -3; a <= 3; a++) ln(g, [mx + a * w * 0.30, t0 - 0.05, mx + a * w * 0.30, t0 + H * 1.2], 0.009, K); } }
    g.restore(); shape(); stroke(g, 0.024); if (sm > 0.35) for (const s of [-1, 1]) qd(g, mx + s * (w - 0.010), my - 0.052 - sm * 0.040, mx + s * (w + 0.030), my - 0.040 - sm * 0.040, mx + s * (w + 0.022), my + 0.004 - sm * 0.040, 0.015, K);
  }
  // ---- tears: flat, outlined, running down the cheek
  for (const [s, k] of [[-1, f.tl], [1, f.tr]]) {
    const [X0, y0] = low[s], X = X0 + s * 0.030, y1 = 0.54, at = u => [X + s * (0.016 * Math.sin(u * 4.6 + 0.3) + 0.030 * u), y0 + 0.006 + (y1 - y0) * u], band = (a, b, wd, col) => { run(g, Array.from({ length: 15 }, (_, i) => at(a + (b - a) * i / 14))); stroke(g, wd, col); };
    if (f.stream > 0) { const L = Math.min(1, f.stream); band(0, L, 0.062, TEARD); band(0, L, 0.044, TEAR); band(0.06, L * 0.86, 0.009, '#ffffff'); }
    if (k > 0 && k <= 1) { const [a, b] = at(k), r = 0.036 * Math.min(1, 0.45 + k * 5); g.beginPath(); g.moveTo(a, b - r * 2.0); g.bezierCurveTo(a + r * 0.5, b - r * 0.9, a + r, b - r * 0.3, a + r, b + r * 0.2); g.arc(a, b + r * 0.2, r, 0, Math.PI); g.bezierCurveTo(a - r, b - r * 0.3, a - r * 0.5, b - r * 0.9, a, b - r * 2.0); g.closePath(); g.fillStyle = TEAR; g.fill(); stroke(g, 0.011, TEARD); el(g, a - r * 0.32, b + r * 0.10, r * 0.24, r * 0.36, '#ffffff'); }
  }
}

function moustache(g, c, y) { g.save(); g.translate(0, y); g.beginPath(); g.moveTo(0, 0.085); g.bezierCurveTo(0.12, 0.03, 0.26, 0.07, 0.31, 0.19); g.bezierCurveTo(0.20, 0.15, 0.10, 0.165, 0, 0.15); g.bezierCurveTo(-0.10, 0.165, -0.20, 0.15, -0.31, 0.19); g.bezierCurveTo(-0.26, 0.07, -0.12, 0.03, 0, 0.085); g.closePath(); g.fillStyle = c; g.fill(); stroke(g, 0.016); g.restore(); }

function glasses(g, o, y) { const c = typeof o === 'string' ? o : o.color || '#17161a'; g.save(); g.translate(0, y); g.lineWidth = 0.030; g.strokeStyle = c; for (const s of [-1, 1]) { g.beginPath(); if (o.square) g.roundRect(s * 0.222 - 0.182, -0.222, 0.364, 0.318, 0.075); else g.ellipse(s * 0.222, -0.060, 0.186, 0.178, 0, 0, 7); g.stroke(); } ln(g, [-0.040, -0.085, 0.040, -0.085], 0.028, c); for (const s of [-1, 1]) ln(g, [s * 0.406, -0.085, s * 0.62, -0.115], 0.026, c); g.restore(); }

// one picture per person, painted when the expression changes. who.sharp = 2 for a face that fills the frame
const FW = 1000, FH = 620, FU = 555;
export function inkFace(who, f) {
  const x = who.spec.look || {}, own = typeof f === 'string' && !FACE[f] && DRAWN[f], q = own ? null : typeof f === 'string' ? face(f) : f, r = who.sharp || 1, fast = globalThis.__playing, st = fast ? 40 : 250; let key = r + (fast ? 'p' : ''); if (own) key += f; else for (const k in q) key += '|' + Math.round(q[k] * st);
  if (key === who.faceKey) return; who.faceKey = key;
  let L = who.liveFace; if (!L || L.r !== r) { if (L) L.t.dispose(); const c = cv(Math.round(FW * r), Math.round(FH * r), true), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.premultiplyAlpha = true; t.minFilter = THREE.LinearMipmapLinearFilter; L = who.liveFace = { c, t, r }; who.faceMat.map = t; who.faceMat.needsUpdate = true; }
  const g = L.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L.c.width, L.c.height); g.translate(FW * r / 2, FH * r / 2); g.scale(FU * r, FU * r); g.lineCap = g.lineJoin = 'round'; if (own) own(g); else paintFace(g, q, x); if (x.moustache) moustache(g, x.moustache, 0.02 + (x.mouthY || 0)); if (x.glasses) glasses(g, x.glasses, x.eyeY || 0); L.t.needsUpdate = true;
}
