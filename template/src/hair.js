// Hair and hats made in code, sized to a head: a shaped cap plus locks, curls or a bun. Or load your own model.
//   style: 'bald' | 'buzz' | 'short' | 'messy' | 'spiky' | 'swoop' | 'curtain' | 'mop' | 'curly' | 'afro' | 'bob' | 'long' | 'ponytail' | 'pigtails' | 'bun'
//          'sides' (bald on top) | 'tresses' (very long, for under a scarf) | 'under' (what shows below a helmet)
// Head coordinates: the origin is the bottom of the head, y is up, +z is the face.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tube, outline } from './rig.js';
import { rng, cv, tex } from './draw.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a point on the head's outline `u` of the way around (0 = back, 0.25 = the person's right, 0.5 = front), pushed out by `off`
function rim(h, u, off = 0) { const t = u * 2 * Math.PI, s = -Math.sin(t), c = -Math.cos(t), k = Math.pow(Math.pow(Math.abs(s), h.n) + Math.pow(Math.abs(c), h.n), -1 / h.n); return [s * k * (h.w / 2 + off), c * k * (h.d / 2 + off)]; }

// the cap: a shell over the head. front / side / back = how low the hairline sits there, as a share of the head's height
function cap(h, o, seed = 1) {
  const y1 = h.h + o.t;
  return tube({ a: h.w / 2 + o.t, b: h.d / 2 + o.t, n: h.n, y0: 0, y1, rt: h.r + o.t * 0.9, rb: 0.02, rows: 14, around: 96, shape: (x, y, z, u) => {
    const d = Math.abs(u - 0.5), lowF = mix(o.side, o.front, sstep(0.27, 0.15, d)), low = mix(lowF, o.back, sstep(0.30, 0.44, d)) + 0.012 * Math.sin(u * 56 + seed) + 0.008 * Math.sin(u * 131 + seed * 2);
    return [x, y1 - (y1 - y) * (y1 - h.h * low) / y1, z];
  } });
}
// rings of points along a lock, sewn together; the first and the last point of a ring are the same place, so the picture on it can end there
function tuft(pos, uv, idx, seg, ar) {
  const w = ar + 1; for (let j = 0; j < seg; j++) for (let i = 0; i < ar; i++) { const a = j * w + i, b = a + 1, c = a + w, d = b + w; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= seg; j++) { const a = j * w, b = a + ar, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) n.setXYZ(k, x / l, y / l, z / l); }
  g.userData.lock = true; return g;
}
// a rounded shell of hair with a hairline of any shape, and points on it for strands to lie along (u as in rim(): 0.5 = front)
function dome(h, o) {
  const hx = h.w / 2 + o.T, hz = h.d / 2 + o.T, y1 = h.h + o.top, R = o.R, lobe = o.hump || ((x, z) => o.lobes * Math.exp(-Math.pow((Math.abs(x) - 0.31) / 0.23, 2)) * sstep(-0.45, 0.10, z) - o.part * Math.exp(-Math.pow(x / 0.05, 2)) * sstep(-0.30, 0.25, z)), H = { n: o.n, w: hx * 2, d: hz * 2 };
  const hair = u => { const d = Math.abs(u - 0.5); return o.low(d, u) + o.jag * (0.6 * Math.sin(u * 173 + o.sd) + 0.4 * Math.sin(u * 91 + o.sd * 2)); };
  const geo = tube({ a: hx, b: hz, n: o.n, y0: 0, y1, rt: R, rb: 0.03, rows: 22, around: 192, shape: (x, y, z, u) => { const yy = y1 - (y1 - y) * (y1 - h.h * hair(u)) / y1, top = sstep(h.h * 0.80, y1, yy), tuck = 1 - 0.05 * sstep(h.h * 0.70, h.h * 0.30, yy); return [x * tuck, yy + lobe(x, z) * top, z * tuck]; } });
  // height of the top at a place, a point part of the way from the crown to the edge, and a point on the side at a share of the head's height
  const inset = (x, z) => { const a = Math.abs(x) / hx, b = Math.abs(z) / hz, q = Math.pow(Math.pow(a, o.n) + Math.pow(b, o.n), 1 / o.n); return Math.max(0, 1 - q); };
  const y = (x, z) => { const e = Math.min(1, inset(x, z) * Math.min(hx, hz) / R), k = 1 - e; return y1 - R * (1 - Math.sqrt(Math.max(0, 1 - k * k))) + lobe(x, z); };
  const over = (u, k, off = 0, zc = 0) => { const [ex, ez] = rim(H, u), x = ex * k, z = zc * (1 - k) + ez * k; return [x * (1 + off * 0.4), y(x, z) + off, z * (1 + off * 0.4)]; };
  const side = (u, yf, off = 0) => { const yy = h.h * yf, tuck = 1 - 0.05 * sstep(h.h * 0.70, h.h * 0.30, yy), k = Math.max(0, (yy - (y1 - R)) / R), ins = R * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, k) * Math.min(1, k)))), [ex, ez] = rim(H, u), l = Math.hypot(ex, ez), f = (l * tuck - ins + off) / l; return [ex * f, yy, ez * f]; };
  return { geo, y, over, side, hx, hz };
}
// a strand along any number of points: flat, lying on the head, tapering to a tip; blunt keeps some width at the end
function strand(pts, w, th, seg = 14, ar = 6, blunt = 0) {
  const C = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), pos = [], uv = [], idx = [], N = V(0, 0, 0), B = V(0, 0, 0);
  for (let j = 0; j <= seg; j++) {
    const t = j / seg, P = C.getPoint(t), T = C.getTangent(t); N.set(P.x, Math.max(0, P.y - 0.75), P.z); if (P.y < 0.2) N.set(P.x * 0.35, 0, P.z); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(0, 1, 0); N.normalize(); B.crossVectors(T, N).normalize();
    const k = Math.max(blunt * (1 - Math.pow(t, 6)), Math.pow(1 - Math.pow(t, 2.4), 0.85)) * (0.42 + 0.58 * Math.min(1, t * 3.0)), ww = Math.max(0.003, w * 0.5 * k), tt = Math.max(0.002, th * k);
    for (let i = 0; i <= ar; i++) { const a = i / ar * 2 * Math.PI, c = Math.cos(a) * ww, s = Math.sin(a) * tt; pos.push(P.x + B.x * c + N.x * s, P.y + B.y * c + N.y * s, P.z + B.z * c + N.z * s); uv.push(i / ar, t); }
  }
  return tuft(pos, uv, idx, seg, ar);
}
const round = (g, x, y, z) => { g.translate(x, y, z); g.userData.ball = true; return g; }, blob = (x, y, z, s) => round(new THREE.SphereGeometry(s, 16, 11), x, y, z);      // a curl
const turnOf = u => ((u % 1) + 1) % 1;
// one layer of locks, combed from a place on top over the edge of the head. a = [from, to] around the head (0 = back, 0.25 = the person's right,
// 0.5 = front), root(k, u) = where on top they start, tip(d, k) = how low they end, as a share of the head's height (d = 0 front .. 0.5 back),
// lift = how far they stand off the head, flick = how far the tips turn out, sway = how far they turn sideways on the way down
function comb(P, D, r, o) {
  for (let i = 0; i < o.n; i++) {
    const k = (i + 0.5 + (r() - 0.5) * (o.mess ?? 0.4)) / o.n, u = mix(o.a[0], o.a[1], k), d = Math.abs(turnOf(u) - 0.5), [x0, z0] = o.root(k, u), tip = o.tip(d, k) + (r() - 0.5) * (o.jag ?? 0.06), s = typeof o.sway === 'function' ? o.sway(d, k) : (o.sway || 0) * (r() - 0.35), lift = o.lift * (0.8 + 0.4 * r()), fl = o.flick * (0.5 + r()), at = (q, f) => turnOf(u + s * q);
    P.push(strand([[x0, D.y(x0, z0) + o.off * 0.5, z0], D.over(at(0.1), 0.52, o.off + lift * 0.6), D.over(at(0.35), 0.86, o.off + lift), D.side(at(0.6), 0.95, o.off + lift * 0.9), D.side(at(1), mix(0.95, tip, 0.55), o.off + lift * 0.5), D.side(at(1.4), tip, o.off + fl)], o.w * (0.85 + r() * 0.3), o.th, 18, 8, o.blunt || 0));
  }
}
// locks drawn back from the hairline to a tie at `to`
function tied(P, D, r, o) {
  for (let i = 0; i < o.n; i++) {
    const k = (i + 0.5 + (r() - 0.5) * 0.3) / o.n, u = turnOf(mix(o.a[0], o.a[1], k)), d = Math.abs(u - 0.5), A = D.side(u, o.low(d), 0.004), B = D.side(u, mix(o.low(d), 0.97, 0.5), 0.022), C = D.over(u, 0.80, 0.030), m = mix(0.35, 0.65, r()), M = [mix(C[0], o.to[0], m), 0, mix(C[2], o.to[2], m)]; const onTop = Math.abs(M[0]) < D.hx * 0.9 && Math.abs(M[2]) < D.hz * 0.9, flat = o.to[1] < D.y(0, 0) * 0.75;
    P.push(strand(flat && d > 0.2 ? [A, B.map((x, q) => mix(x, o.to[q], 0.45) * (q === 0 ? 1.03 : 1)), o.to] : [A, B, C, [M[0], onTop ? D.y(M[0], M[2]) + 0.030 : mix(C[1], o.to[1], m), M[2]], o.to], o.w * (0.85 + r() * 0.3), o.th, 18, 8, 0.45));
  }
}
// a bunch of hair hanging from a tie: from `at`, first out along `out`, then down to height `bot`
function tail(P, r, o) {
  for (let i = 0; i < o.n; i++) {
    const a = i / o.n * 6.283 + r(), q = o.fat * (0.45 + 0.55 * r()), x = Math.cos(a) * q, z = Math.sin(a) * q, l = o.bot + (r() - 0.5) * 0.16, X = o.at[0] + o.out[0], Z = o.at[2] + o.out[2], yt = o.at[1] + o.out[1];
    P.push(strand([[o.at[0] + x * 0.15, o.at[1] + z * 0.15, o.at[2]], [mix(o.at[0], X, 0.7) + x * 0.6, yt + 0.02 + Math.abs(z) * 0.3, mix(o.at[2], Z, 0.7) + z * 0.6], [X + x, mix(yt, l, 0.35), Z + z], [X * (1 + 0.04 * r()) + x * 0.9, mix(yt, l, 0.72), Z + z * 0.9], [X + (o.curl || 0) * Math.sign(o.out[0] || (r() - 0.5)) + x * 0.35, l, Z + z * 0.35 - (o.out[0] ? 0 : (o.curl || 0))]], o.w * (0.85 + r() * 0.3), o.th, 20, 8, 0.25));
  }
  const ring = new THREE.TorusGeometry(o.fat * 0.42, 0.045, 8, 20), v = V(...o.out).normalize(); ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), v)); ring.translate(o.at[0] + v.x * 0.05, o.at[1] + v.y * 0.05, o.at[2] + v.z * 0.05); ring.userData.band = true; P.push(ring);
}

const STYLES = {
  bald: () => [],
  buzz: (h, r, sd) => [cap(h, { t: 0.035, front: 0.80, side: 0.62, back: 0.48 }, sd)],
  short(h, r, sd) {                                    // neat: combed forward into a short fringe
    const low = d => mix(mix(0.84, 0.64, sstep(0.10, 0.17, d)), 0.42, sstep(0.25, 0.40, d)), D = dome(h, { T: 0.045, top: 0.13, R: 0.36, n: 2.8, lobes: 0, part: 0, low: d => low(d) + 0.02, jag: 0.012, sd }), P = [D.geo];
    comb(P, D, r, { n: 26, a: [0, 1], root: () => [(r() - 0.5) * 0.16, -0.24], tip: low, off: 0.002, lift: 0.026, flick: 0.004, w: 0.24, th: 0.030, jag: 0.05, sway: 0.03 });
    comb(P, D, r, { n: 10, a: [0.365, 0.635], root: k => [(k - 0.5) * 0.55, -0.02 + r() * 0.1], tip: d => 0.815 - d * 0.35, off: 0.026, lift: 0.036, flick: 0.018, w: 0.20, th: 0.032, jag: 0.06, sway: 0.05 }); return P;
  },
  messy(h, r, sd) {                                    // thick and tousled: two layers of heavy locks from the crown, the tips turned out
    const low = d => mix(mix(0.80, 0.56, sstep(0.09, 0.18, d)), 0.36, sstep(0.25, 0.40, d)), D = dome(h, { T: 0.075, top: 0.21, R: 0.46, n: 2.5, lobes: 0, part: 0, low: d => low(d) + 0.05, jag: 0.015, sd }), P = [D.geo], root = () => [(r() - 0.5) * 0.30, -0.14 + (r() - 0.5) * 0.22];
    comb(P, D, r, { n: 21, a: [0, 1], root, tip: low, off: 0.006, lift: 0.050, flick: 0.055, w: 0.36, th: 0.062, jag: 0.10, sway: 0.07 });
    comb(P, D, r, { n: 15, a: [0.03, 1.03], root, tip: d => low(d) + 0.12, off: 0.058, lift: 0.075, flick: 0.10, w: 0.29, th: 0.058, jag: 0.14, sway: 0.10 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r() * 0.5, q = 0.10 + r() * 0.10, x = Math.cos(a) * q, z = -0.12 + Math.sin(a) * q, l = 0.24 + r() * 0.14, y = D.y(x, z); P.push(strand([[x * 0.4, y - 0.02, -0.12 + (z + 0.12) * 0.4], [x * 1.5, y + 0.10, -0.12 + (z + 0.12) * 1.5], [x * 1.5 + Math.cos(a) * l, y + 0.11 + r() * 0.05, -0.12 + (z + 0.12) * 1.5 + Math.sin(a) * l]], 0.23, 0.055, 12, 8)); }      // short tufts on the crown
    return P;
  },
  spiky(h, r, sd) {                                    // big pointed locks that stand up and lean outward
    const low = d => mix(mix(0.82, 0.58, sstep(0.09, 0.17, d)), 0.38, sstep(0.25, 0.40, d)), D = dome(h, { T: 0.07, top: 0.16, R: 0.42, n: 2.6, lobes: 0, part: 0, low, jag: 0.02, sd }), P = [D.geo];
    comb(P, D, r, { n: 18, a: [0, 1], root: () => [0, -0.12], tip: d => low(d) - 0.01, off: 0.004, lift: 0.040, flick: 0.085, w: 0.34, th: 0.060, jag: 0.10, sway: 0.04 });
    for (const [n, a, b, len, w] of [[15, 1.00, 0.84, 0.26, 0.40], [11, 0.84, 0.58, 0.40, 0.42], [6, 0.54, 0.24, 0.46, 0.42]]) for (let i = 0; i < n; i++) {      // three rings: each lock climbs from the edge towards the crown and ends in a point that stands up
      const u = turnOf((i + 0.5 + (r() - 0.5) * 0.4) / n), C = D.over(u, b, 0.10), q = Math.hypot(C[0], C[2]) || 1, L = len * (0.85 + r() * 0.4), o = 0.34 + r() * 0.12;
      P.push(strand([a > 0.95 ? D.side(u, 0.84, 0.01) : D.over(u, a, 0.0), D.over(u, (a + b) / 2, 0.06), C, [C[0] + C[0] / q * L * o + 0.04, C[1] + L, C[2] + C[2] / q * L * o + 0.03]], w, 0.095, 16, 8)); }
    return P;
  },
  swoop(h, r, sd) {                                    // a side part (on the person's right), swept over to the left and lifted at the front
    const px = -0.24, low = (d, u) => mix(mix(0.90, u > 0.5 ? 0.62 : 0.66, sstep(0.05, 0.16, d)), 0.42, sstep(0.25, 0.40, d)), hump = (x, z) => 0.10 * Math.exp(-Math.pow((x - 0.10) / 0.42, 2)) * sstep(-0.3, 0.45, z) - 0.05 * Math.exp(-Math.pow((x - px) / 0.07, 2)) * sstep(-0.35, 0.30, z);
    const D = dome(h, { T: 0.055, top: 0.17, R: 0.44, n: 2.6, hump, low, jag: 0.012, sd }), P = [D.geo];
    comb(P, D, r, { n: 15, a: [0.76, 1.24], root: () => [(r() - 0.5) * 0.1, -0.22], tip: d => low(d, 0), off: 0.002, lift: 0.030, flick: 0.004, w: 0.28, th: 0.036, jag: 0.05 });      // the back and the sides behind the ears
    for (const [n, off, w, th] of [[9, 0.006, 0.36, 0.060], [7, 0.050, 0.25, 0.050]]) for (let i = 0; i < n; i++) {      // over the top to the left, the front ones highest
      const k = (i + 0.2 + r() * 0.5) / n, z0 = mix(0.40, -0.30, k), up = mix(0.12, 0.02, sstep(0, 0.6, k)), a = mix(-0.035, 0.150, k), b = mix(0.030, 0.215, k), e = mix(0.125, 0.285, k), tip = mix(0.80, 0.58, sstep(0, 0.8, k)) + (r() - 0.5) * 0.06;
      P.push(strand([[px + 0.02, D.y(px + 0.05, z0) + off * 0.5, z0], D.over(0.5 + a, 0.62, off + 0.03 + up * 0.8), D.over(0.5 + b, 0.92, off + 0.035 + up), D.side(0.5 + mix(b, e, 0.55), 0.95, off + 0.045 + up * 0.6), D.side(0.5 + e, tip, off + 0.02 + r() * 0.04)], w * (0.9 + r() * 0.2), th, 18, 8)); }
    for (let i = 0; i < 7; i++) { const k = (i + r() * 0.5) / 7, z0 = mix(0.36, -0.26, k), u = 0.5 - mix(0.110, 0.285, k); P.push(strand([[px - 0.02, D.y(px - 0.06, z0), z0], D.over(u, 0.80, 0.02), D.side(u, 0.95, 0.03), D.side(u - 0.006, mix(0.68, 0.56, k) + (r() - 0.5) * 0.05, 0.008)], 0.27, 0.040, 14, 8)); }      // down the right side
    return P;
  },
  curtain(h, r, sd) {                                  // a middle part: two soft lobes, heavy locks that fall to both sides, short above the ears
    const low = d => { const f = mix(0.95, 0.77, sstep(0.0, 0.045, d)), t = mix(f, 0.62, sstep(0.06, 0.13, d)), e = mix(t, 0.74, sstep(0.196, 0.226, d)); return mix(e, 0.345, sstep(0.30, 0.375, d)) - 0.15 * Math.exp(-Math.pow((d - 0.180) / 0.014, 2)); };
    const D = dome(h, { T: 0.046, top: 0.355, R: 0.50, n: 2.7, lobes: 0.095, part: 0.085, low, jag: 0.012, sd }), P = [D.geo];
    for (const s of [-1, 1]) for (const [n, off, dl, w, th] of [[6, 0.004, 0.022, 0.330, 0.020], [5, 0.014, -0.010, 0.230, 0.017], [4, 0.022, -0.045, 0.075, 0.013]]) for (let i = 0; i < n; i++) {   // the fringe
      const k = (i + 0.10 + r() * 0.45) / n, u = 0.5 + s * mix(0.030, 0.172, k), z0 = mix(0.34, -0.16, k), tip = mix(0.690, 0.545, k * k) + dl + (r() - 0.5) * 0.075;
      P.push(strand([[s * 0.012, D.y(s * 0.02, z0) + off * 0.4, z0], D.over(u, 0.42, off + 0.006), D.over(u, 0.80, off + 0.016), D.side(u, 0.99, off + 0.026), D.side(u, 0.82, off + 0.024), D.side(u + s * (0.003 + r() * 0.009), tip, off - 0.022)], w * (0.9 + r() * 0.25), th, 18, 8)); }
    for (let i = 0; i < 21; i++) {                     // sides, back and nape
      const e = (i + r() * 0.35) / 20.6, u = (0.672 + e * 0.656) % 1, d = Math.abs(u - 0.5), s = u > 0.5 ? 1 : -1, tip = low(d) + (r() - 0.6) * 0.05;
      P.push(strand([[s * 0.03, D.y(s * 0.03, -0.12), -0.12], D.over(u, 0.5, 0.006), D.over(u, 0.85, 0.014), D.side(u, 0.985, 0.020), D.side(u, mix(0.97, tip, 0.5), 0.020), D.side(u, tip, -0.014)], 0.310 * (0.9 + r() * 0.2), 0.020, 16, 8)); }
    return P;
  },
  mop(h, r, sd) {                                      // a deep side part (on the person's right): big glossy locks swept over to the left, flicked out at the tips
    const px = -0.17, hump = (x, z) => 0.10 * Math.exp(-Math.pow((x - 0.20) / 0.36, 2)) + 0.045 * Math.exp(-Math.pow((x + 0.47) / 0.18, 2)) - 0.12 * Math.exp(-Math.pow((x - px) / 0.08, 2)) * sstep(-0.35, 0.30, z);
    const low = (d, u) => { const L = u > 0.5, f = L ? mix(0.90, 0.72, sstep(0.0, 0.12, d)) : mix(0.90, 0.70, sstep(0.03, 0.11, d)), t = mix(f, L ? 0.58 : 0.54, sstep(0.10, 0.17, d)); return mix(t, 0.44, sstep(0.27, 0.40, d)); };
    const D = dome(h, { T: 0.125, top: 0.225, R: 0.56, n: 2.35, hump, low, jag: 0.015, sd }), P = [D.geo]; 
    const put = (pts, w, th, seg = 18) => P.push(strand(pts, w * (0.92 + r() * 0.2), th, seg, 8));
    for (const [n, off, w, th, sh] of [[8, 0.010, 0.390, 0.070, 0], [7, 0.050, 0.250, 0.055, 0.5]]) for (let i = 0; i < n; i++) {      // over the top to the left
      const k = (i + sh + (r() - 0.5) * 0.3) / (n - 0.5), z0 = mix(0.46, -0.34, k), y0 = D.y(px + 0.06, z0), tip = mix(0.635, 0.470, k) + (r() - 0.5) * 0.06, a = mix(0.030, 0.200, k), b = mix(0.075, 0.250, k), c = mix(0.108, 0.285, k), e = mix(0.140, 0.320, k), fl = 0.06 + r() * 0.07;
      put([[px + 0.02, y0 + off * 0.5, z0], D.over(0.5 + a, mix(0.50, 0.58, k), off + 0.030), D.over(0.5 + b, 0.90, off + 0.040), D.side(0.5 + c, 0.93, off + 0.050), D.side(0.5 + mix(c, e, 0.6), mix(0.76, 0.68, k), off + 0.045), D.side(0.5 + e, tip, off + fl)], w, th); }
    for (const [n, off, w, th, sh] of [[6, 0.010, 0.330, 0.066, 0], [5, 0.046, 0.200, 0.050, 0.5]]) for (let i = 0; i < n; i++) {     // down the right side
      const k = (i + sh + (r() - 0.5) * 0.3) / (n - 0.5), z0 = mix(0.44, -0.30, k), u = 0.5 - mix(0.086, 0.310, k), tip = mix(0.575, 0.455, k) + (r() - 0.5) * 0.08;
      put([[px - 0.02, D.y(px - 0.06, z0) + off * 0.5, z0], D.over(u, 0.60, off + 0.020), D.over(u, 0.90, off + 0.034), D.side(u, 0.95, off + 0.044), D.side(u - 0.006, 0.74, off + 0.036), D.side(u - 0.012, tip, off + 0.010 + r() * 0.04)], w, th); }
    for (const [n, off, w, th, sh] of [[9, 0.010, 0.350, 0.066, 0], [8, 0.046, 0.220, 0.050, 0.5]]) for (let i = 0; i < n; i++) {     // the back
      const e = (i + sh + (r() - 0.5) * 0.3) / (n - 0.5), u = (0.800 + e * 0.400) % 1, tip = 0.405 + (r() - 0.5) * 0.09, x0 = 0.06 * Math.cos(e * 3.1);
      put([[x0, D.y(x0, -0.18) + off * 0.5, -0.18], D.over(u, 0.52, off + 0.020, -0.10), D.over(u, 0.86, off + 0.036, -0.10), D.side(u, 0.95, off + 0.046), D.side(u, 0.68, off + 0.040), D.side(u + (r() - 0.5) * 0.02, tip, off + 0.02 + r() * 0.06)], w, th); }
    for (const [a, tip, w] of [[-0.030, 0.72, 0.13], [0.014, 0.74, 0.12], [-0.074, 0.665, 0.13]]) put([[px, D.y(px, 0.40), 0.40], D.over(0.5 + a, 0.80, 0.030), D.side(0.5 + a, 0.97, 0.050), D.side(0.5 + a * 1.1, 0.84, 0.045), D.side(0.5 + a * 1.25 + 0.006, tip, 0.012)], w, 0.026);     // loose wisps over the forehead
    return P;
  },
  tresses(h, r, sd) {                                  // very long hair under a scarf: heavy rolls down the back, two falls over the chest, the face left clear
    const D = dome(h, { T: 0.055, top: 0.08, R: 0.36, n: 2.6, lobes: 0, part: 0.02, low: d => mix(mix(0.92, 0.66, sstep(0.05, 0.13, d)), 0.02, sstep(0.17, 0.30, d)), jag: 0.01, sd }), P = [D.geo], hz = h.d / 2, hx = h.w / 2;
    for (let L = 0; L < 2; L++) for (let i = 0; i < 8; i++) {                                                                       // the back
      const x = mix(-1, 1, (i + 0.5 * L + r() * 0.15) / 7.7), ph = 0.9 * i + r() * 0.8, wv = k => (0.02 + 0.03 * k) * Math.sin(k * 2.1 + ph), z0 = -hz - 0.15 - 0.10 * L, bot = -1.78 + 0.22 * Math.abs(x) - r() * 0.16, q = 1 - Math.pow(Math.abs(x), 3) * 0.45;
      P.push(strand([[x * 0.25, h.h * 0.80, -0.20], [x * hx * 0.92, h.h * 0.62, -hz * q - 0.04], [x * (hx + 0.17), h.h * 0.20, (z0 + 0.03) * q], [x * (hx + 0.38) + wv(0), -0.32, z0 * q - 0.09], [x * 1.28 + wv(1), -0.86, z0 * q - 0.16], [x * 1.24 + wv(2), -1.34, z0 * q - 0.15], [x * 1.02 + wv(3), bot, z0 * q - 0.06]], 0.370, 0.150, 28, 10, 0.55)); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const o = i * 0.078, ph = r() * 6.28, wv = k => 0.035 * Math.sin(k + ph);       // two heavy falls: along the cheek and over the chest, and behind the shoulder
      P.push(strand([[s * (hx - 0.03), h.h * 0.56, 0.14 - o], [s * (hx + 0.05), h.h * 0.30, 0.26 - o * 0.8], [s * (hx + 0.03 - o * 0.4), 0.06 * h.h, 0.52 - o * 0.3], [s * (0.62 - o) + wv(1), -0.40, 0.68 + 0.02 * i], [s * (0.60 - o) + wv(2), -1.02, 0.66], [s * (0.52 - o) + wv(3), -1.55 - 0.05 * i, 0.60]], 0.135, 0.085, 24, 10, 0.55));
      P.push(strand([[s * (hx - 0.02), h.h * 0.54, -0.20 - o * 0.6], [s * (hx + 0.07), h.h * 0.24, -0.22 - o * 0.6], [s * (hx + 0.10), -0.10, -0.32 - o * 0.7], [s * (0.80 - o) + wv(1), -0.75, -0.60 - 0.03 * i], [s * (0.80 - o) + wv(2), -1.40, -0.66], [s * (0.74 - o) + wv(3), -1.95 + 0.06 * i, -0.56]], 0.150, 0.095, 24, 10, 0.55)); }
    return P;
  },
  under(h, r, sd) {                                    // short hair that shows under a helmet: a low fringe, sides and nape
    const D = dome(h, { T: 0.045, top: 0.02, R: 0.16, n: h.n, lobes: 0, part: 0, low: d => mix(mix(0.72, 0.46, sstep(0.12, 0.22, d)), 0.40, sstep(0.27, 0.42, d)), jag: 0.03, sd }), P = [D.geo];
    for (let i = 0; i < 26; i++) { const u = mix(0.27, 0.73, (i + r() * 0.7) / 26), d = Math.abs(u - 0.5); P.push(strand([D.side(u, 0.90, 0.005), D.side(u, 0.80, 0.016), D.side(u, mix(0.665, 0.47, sstep(0.08, 0.22, d)) + (r() - 0.5) * 0.07, 0.0)], 0.10, 0.018, 7)); }
    return P;
  },
  curly: (h, r, sd, o) => curls(h, r, sd, o.size || 1, 76),
  afro: (h, r, sd, o) => curls(h, r, sd, (o.size || 1) * 1.7, 120),
  bob(h, r, sd) {                                      // to the chin, with a straight fringe
    const low = d => mix(0.76, 0.02, sstep(0.135, 0.175, d)), D = dome(h, { T: 0.085, top: 0.17, R: 0.44, n: 2.7, lobes: 0, part: 0, low: d => low(d) + 0.03, jag: 0.008, sd }), P = [D.geo], root = () => [(r() - 0.5) * 0.12, -0.10];
    comb(P, D, r, { n: 24, a: [0.665, 1.335], root, tip: () => 0.0, off: 0.004, lift: 0.028, flick: -0.020, w: 0.30, th: 0.045, jag: 0.05, blunt: 0.6 });
    comb(P, D, r, { n: 11, a: [0.352, 0.648], root: k => [(k - 0.5) * 0.4, 0.0], tip: () => 0.745, off: 0.006, lift: 0.034, flick: 0.004, w: 0.21, th: 0.034, jag: 0.035, blunt: 0.6 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = 0.5 + s * (0.150 + i * 0.022); P.push(strand([D.over(u, 0.75, 0.03), D.side(u, 0.95, 0.045), D.side(u, 0.5, 0.05), D.side(u - s * 0.006, 0.02 - i * 0.02, 0.020)], 0.19, 0.045, 14, 8, 0.5)); }      // the locks beside the face
    return P;
  },
  long(h, r, sd) {                                     // parted in the middle, over the shoulders and down the back
    const low = d => mix(mix(0.93, 0.60, sstep(0.02, 0.13, d)), 0.0, sstep(0.155, 0.20, d)), D = dome(h, { T: 0.075, top: 0.15, R: 0.42, n: 2.6, lobes: 0.03, part: 0.05, low, jag: 0.008, sd }), P = [D.geo], hx = h.w / 2, hz = h.d / 2;
    for (let L = 0; L < 2; L++) for (let i = 0; i < 9 - L; i++) {                                                              // the back
      const x = mix(-1, 1, (i + 0.5 * L + 0.2 + r() * 0.25) / 8.6), z0 = -hz - 0.10 - 0.05 * L, bot = -1.02 + 0.16 * Math.abs(x) - r() * 0.10, wv = k => 0.025 * Math.sin(k * 2 + i * 1.7);
      P.push(strand([[x * 0.2, D.y(x * 0.2, -0.1), -0.10], D.over(turnOf(-x * 0.20), 0.85, 0.02 + 0.03 * L), [x * (hx + 0.02), h.h * 0.62, z0 * (1 - 0.35 * x * x)], [x * (hx + 0.08), h.h * 0.08, z0 * (1 - 0.25 * x * x)], [x * (hx + 0.10) + wv(1), -0.50, z0 - 0.02], [x * (hx + 0.06) + wv(2), bot, z0 + 0.02]], 0.36, 0.060, 24, 8, 0.45)); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) { const k = (i + r() * 0.3) / 8, u = 0.5 + s * mix(0.128, 0.262, k), z0 = mix(0.36, -0.16, k); P.push(strand([[s * 0.02, D.y(s * 0.03, z0), z0], D.over(0.5 + s * mix(0.075, 0.24, k), 0.55, 0.02), D.over(0.5 + s * mix(0.105, 0.255, k), 0.88, 0.03), D.side(u, 0.90, 0.036), D.side(u, 0.45, 0.032), D.side(u, 0.0, 0.028)], 0.33, 0.044, 18, 8, 0.75)); }      // from the part down past the cheeks
      for (let i = 0; i < 3; i++) { const o = i * 0.10; P.push(strand([D.side(0.5 + s * 0.150, 0.62, 0.02), D.side(0.5 + s * 0.155, 0.10, 0.035), [s * (0.66 - o), -0.22, 0.60], [s * (0.68 - o), -0.52, 0.64], [s * (0.60 - o), -0.80 + 0.05 * i, 0.60]], 0.20, 0.055, 18, 8, 0.4)); }      // two falls over the chest
    }
    return P;
  },
  ponytail(h, r, sd) {                                 // combed back and tied high
    const low = d => mix(mix(0.90, 0.60, sstep(0.09, 0.17, d)), 0.30, sstep(0.25, 0.42, d)), D = dome(h, { T: 0.040, top: 0.07, R: 0.30, n: 2.8, lobes: 0, part: 0, low, jag: 0.010, sd }), P = [D.geo], to = [0, h.h * 0.92, -h.d / 2 - 0.08];
    tied(P, D, r, { n: 34, a: [0, 1], low, to, w: 0.19, th: 0.024 }); tail(P, r, { n: 11, at: to, out: [0, 0.10, -0.26], fat: 0.17, bot: -0.42, w: 0.26, th: 0.075, curl: 0.10 }); return P;
  },
  pigtails(h, r, sd) {                                 // a middle part, a fringe and a bunch on each side
    const low = d => mix(mix(0.80, 0.58, sstep(0.11, 0.17, d)), 0.26, sstep(0.25, 0.42, d)), D = dome(h, { T: 0.045, top: 0.08, R: 0.32, n: 2.8, lobes: 0.02, part: 0.03, low, jag: 0.010, sd }), P = [D.geo];
    for (const s of [-1, 1]) { const to = [s * (h.w / 2 + 0.06), h.h * 0.56, -0.16]; tied(P, D, r, { n: 13, a: s < 0 ? [0.02, 0.36] : [0.64, 0.98], low, to, w: 0.22, th: 0.026 }); tail(P, r, { n: 9, at: to, out: [s * 0.24, 0.06, -0.02], fat: 0.16, bot: 0.02, w: 0.25, th: 0.08, curl: 0.12 }); }
    comb(P, D, r, { n: 9, a: [0.375, 0.625], root: k => [(k - 0.5) * 0.35, 0.05], tip: () => 0.765, off: 0.008, lift: 0.030, flick: 0.006, w: 0.21, th: 0.032, jag: 0.05, sway: 0.03 }); return P;
  },
  bun(h, r, sd) {                                      // combed back into a bun
    const low = d => mix(mix(0.90, 0.60, sstep(0.09, 0.17, d)), 0.32, sstep(0.25, 0.42, d)), D = dome(h, { T: 0.040, top: 0.07, R: 0.30, n: 2.8, lobes: 0, part: 0, low, jag: 0.010, sd }), P = [D.geo], to = [0, h.h * 1.00, -h.d / 2 + 0.02], R = 0.30;
    tied(P, D, r, { n: 34, a: [0, 1], low, to, w: 0.19, th: 0.024 }); const c = [0, h.h * 1.10, -h.d / 2 - 0.05], ball = new THREE.SphereGeometry(R, 24, 16); P.push(round(ball, ...c));
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = f => [c[0] + Math.cos(a + f * 1.5) * R * 1.03 * Math.sin(f * 2.6 + 0.25), c[1] + R * 1.03 * Math.cos(f * 2.6 + 0.25), c[2] + Math.sin(a + f * 1.5) * R * 1.03 * Math.sin(f * 2.6 + 0.25)]; P.push(strand([0, 0.25, 0.5, 0.75, 1].map(q), 0.24, 0.045, 16, 8, 0.6)); }      // wound round it
    return P;
  },
  sides(h, r, sd) {                                    // bald on top: thick hair round the sides and the back
    const low = d => mix(0.50, 0.24, sstep(0.26, 0.40, d)), y1 = h.h * 0.74, at = (u, y, off) => { const [x, z] = rim(h, turnOf(u), off); return [x, h.h * y, z]; };
    const P = [tube({ a: h.w / 2 + 0.05, b: h.d / 2 + 0.05, n: h.n, y0: 0, y1, rt: 0.05, rb: 0.03, rows: 8, around: 120, shape: (x, y, z, u) => { const d = Math.abs(u - 0.5), k = mix(0.86, 1, sstep(0.238, 0.262, d)); return [x * k, y1 - (y1 - y) * (y1 - h.h * (low(d) + 0.012 * Math.sin(u * 131 + sd))) / y1, z * k]; } })];      // in front it slips under the skin
    for (let L = 0; L < 2; L++) for (let i = 0; i < 21; i++) { const u = mix(0.716, 1.284, (i + 0.5 * L + r() * 0.4) / 21), d = Math.abs(turnOf(u) - 0.5), e = 0.5 - d < 0.03 ? 0 : 1, s = turnOf(u) > 0.5 ? 1 : -1, b = low(d) + (r() - 0.5) * 0.07 + 0.10 * L; P.push(strand([at(u, 0.775 - 0.05 * L, 0.0), at(u + s * 0.004, 0.72 - 0.05 * L, 0.075 + 0.02 * L), at(u + s * 0.010, mix(0.70, b, 0.55), 0.085 + 0.02 * L), at(u + s * 0.018 * e, b, 0.05 + 0.05 * r())], 0.21, 0.045, 12, 8)); }
    return P;
  },
};
function curls(h, r, sd, size, n) {
  const P = [cap(h, { t: 0.05, front: 0.84, side: 0.52, back: 0.36 }, sd)];
  for (let i = 0; i < n; i++) { const u = r(), yf = 0.46 + r() * 0.62, s = (0.13 + r() * 0.08) * size; if (Math.abs(u - 0.5) < 0.21 && yf < 0.86) continue; const [x, z] = rim(h, u, 0.02 + s * 0.35), top = Math.max(0, (yf - 0.9) / 0.18), k = 1 - 0.75 * top * top; P.push(blob(x * k, Math.min(h.h * yf, h.h + 0.04 + s * 0.4), z * k, s)); }
  return P;
}

// ---- the paint. Hair is matte and drawn, the way the hair of a blocky game character is: a flat colour with dark lines along every lock, a few
// lighter ones, darker at the root, the tip and the edges. No shine and no relief: a glossy smooth surface is what makes hair look like plastic.
// One picture per colour: the upper half holds 16 different locks side by side, the lower half the hair that lies on the head.
const COLS = 16, PAINTED = new Map();
const tone = (hex, k) => { const c = new THREE.Color(hex), t = k < 0 ? 0 : 1, a = Math.abs(k); return '#' + new THREE.Color(c.r + (t - c.r) * a, c.g + (t - c.g) * a, c.b + (t - c.b) * a).getHexString(); };
function paintHair(colour, res = 1) {
  const key = colour + '|' + res; if (PAINTED.has(key)) return PAINTED.get(key);
  const c = cv(Math.round(2048 * res), Math.round(1024 * res)), g = c.getContext('2d'), r = rng(31), Q = 2048 / COLS, L = new THREE.Color(colour).getHSL({}).l, up = L < 0.05 ? 0.055 : L < 0.2 ? 0.10 : 0.22; g.scale(c.width / 2048, c.height / 1024); g.lineCap = 'round';
  const base = tone(colour, 0), deep = tone(colour, -0.72), dark = tone(colour, -0.45), lite = tone(colour, up), pale = tone(colour, up * 1.8);
  const fade = (x, y, w, h, across, stops) => { const q = across ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h); for (const [k, a] of stops) q.addColorStop(k, deep + Math.round(a * 255).toString(16).padStart(2, '0')); g.fillStyle = q; g.fillRect(x, y, w, h); };
  const wisp = (x0, y0, x1, y1, bend, w, col) => { const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + w, my, x1, y1); g.quadraticCurveTo(mx - w, my, x0, y0); g.fillStyle = col; g.fill(); };      // thin at both ends
  for (let i = 0; i < COLS; i++) {
    const x = i * Q, w = Q * 0.80; g.save(); g.beginPath(); g.rect(x, 0, Q, 512); g.clip(); g.fillStyle = dark; g.fillRect(x, 0, Q, 512); g.fillStyle = tone(colour, i % 3 === 0 ? -0.10 : i % 3 === 1 ? 0.02 : -0.03); g.fillRect(x, 0, w, 512);
    for (let n = 0; n < 3; n++) { const a = x + w * (0.24 + 0.52 * (n + r()) / 3), y0 = 40 + r() * 90; wisp(a, y0, a + (r() - 0.5) * 10, y0 + 170 + r() * 160, (r() - 0.5) * 12, 3 + r() * 5, (n % 2 ? pale : lite) + 'd8'); }
    for (let n = 0; n < 5; n++) { const a = x + w * (0.12 + 0.76 * (n + 0.2 + r() * 0.6) / 5), y0 = r() * 90; wisp(a, y0, a + (r() - 0.5) * 10, 300 + r() * 212, (r() - 0.5) * 14, 1.6 + r() * 2.6, (n % 2 ? dark : deep) + 'c8'); }
    fade(x, 0, w, 512, false, [[0, 0.55], [0.20, 0], [0.74, 0], [1, 0.45]]); fade(x, 0, w, 512, true, [[0, 0.80], [0.10, 0.10], [0.2, 0], [0.8, 0], [0.90, 0.10], [1, 0.80]]); g.restore();
  }
  g.fillStyle = tone(colour, -0.07); g.fillRect(0, 512, 2048, 512); for (let n = 0; n < 150; n++) { const a = r() * 2080 - 16, y0 = 512 + r() * 170, k = r(); wisp(a, y0, a + (r() - 0.5) * 26, 780 + r() * 244, (r() - 0.5) * 24, 2 + r() * 4.5, k < 0.30 ? lite + 'c0' : (k < 0.65 ? dark : deep) + 'a8'); }
  fade(0, 512, 2048, 512, false, [[0, 0.10], [0.4, 0], [0.82, 0.05], [1, 0.42]]); void base; const t = tex(c); PAINTED.set(key, t); return t;
}
// where a part lies on that picture: a lock gets a column of its own (four fifths of it for the side you see), a curl too, the rest lies in the lower half
function lay(g, i) {
  const u = g.attributes.uv, col = i * 7 % COLS, put = (a, x, t) => u.setXY(a, (col + (x <= 0.5 ? 0.02 + x * 1.52 : 0.80 + (x - 0.5) * 0.36)) / COLS, 0.995 - 0.48 * t);
  for (let a = 0; a < u.count; a++) { const x = u.getX(a), v = u.getY(a); if (g.userData.lock) put(a, x, v); else if (g.userData.band) u.setXY(a, 0.5 / COLS, 0.006); else if (g.userData.ball) put(a, Math.abs((x * 4) % 2 - 1) * 0.5, 1 - 0.78 * v); else u.setXY(a, x, 0.005 + 0.48 * v); }
}
export const hairMaterial = (colour, res) => new THREE.MeshPhysicalMaterial({ map: paintHair(colour, res), roughness: 0.90, specularIntensity: 0.14, side: THREE.DoubleSide });

// hair and a hat on one head: what would poke through the hat lies close to the head instead. c = the hat's inside: { y: its lower edge, a, b: half its
// width and depth, H: how high it goes }, or { ring: true, y, a, b } for a band that presses the hair in all the way round
function tuck(g, c) {
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const q = Math.hypot(x / c.a, z / c.b), most = c.ring ? mix(0.96, 3, sstep(0.07, 0.30, Math.abs(y - c.y))) : mix(0.90, 2, sstep(c.y - 0.05, c.y - 0.36, y)), e = Math.min(q, most);
    if (q > most) { x *= most / q; z *= most / q; } if (!c.ring && e < 1) y = Math.min(y, c.y + c.H * 0.84 * Math.sqrt(1 - e * e)); p.setXYZ(i, x, y, z);
  }
}
// hair for a head: makeHair(person.hd, { style: 'messy', color: '#3b2314', seed: 3, res: 0.5 for someone far away }, the inside of the hat over it)
export function makeHair(h, o = {}, cover = null) {
  const style = o.style || 'short'; if (!STYLES[style]) throw new Error(`no hair style "${style}". Styles: ${Object.keys(STYLES).join(', ')}`);
  const parts = STYLES[style](h, rng(o.seed || 7), o.seed || 7, o).map((g, i) => { lay(g, i); const q = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); return q; });
  if (!parts.length) return null; if (cover) for (const g of parts) tuck(g, cover);
  const m = new THREE.Mesh(mergeGeometries(parts), hairMaterial(o.color || '#3b2314', o.res)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}
export const HAIR_STYLES = Object.keys(STYLES);

// a ribbed knit hat with a folded cuff, worn above the eyes
export function beanie(h, colour = '#15191c') {
  const G = new THREE.Group(), mt = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.86 }), rib = (x, y, z, u) => { const k = 1 + 0.028 * Math.cos(u * 2 * Math.PI * 36); return [x * k, y, z * k]; }, s = h.h / 1.22;
  const cuff = tube({ a: h.w / 2 + 0.10, b: h.d / 2 + 0.10, n: 2.5, y0: 0.83 * s, y1: 1.16 * s, rt: 0.08, rb: 0.08, rows: 5, around: 288, shape: rib });
  const dome = tube({ a: h.w / 2 + 0.055, b: h.d / 2 + 0.055, n: 2.4, y0: 1.02 * s, y1: 1.78 * s, rt: 0.60, rb: 0.02, rows: 10, around: 288, shape: rib });
  for (const g of [cuff, dome]) { const m = new THREE.Mesh(g, mt); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m); } G.userData.inside = { y: 0.83 * s, a: h.w / 2 + 0.06, b: h.d / 2 + 0.06, H: 0.92 * s }; return G;
}

// The scalp under a loaded hair model: a thin layer in the hair's dark colour on the top, the sides and the back of the head, so no skin shows
// between the strands. o = { color, front, temple, side, back } = how low it comes down at each place (1 = the top of the head, 0 = the chin)
export function scalp(h, o) {
  const N = 96, L = 12, O = outline(h.w / 2 + 0.014, h.d / 2 + 0.014, h.n, N), key = [[0, o.front ?? 1], [0.16, o.front ?? 1], [0.27, o.temple ?? 0.82], [0.42, o.side ?? 0.56], [0.62, o.side ?? 0.56], [0.80, o.back ?? 0.16], [1, o.back ?? 0.16]], P = [], I = [];
  const low = d => { for (let i = 1; i < key.length; i++) if (d <= key[i][0]) { const [a, p] = key[i - 1], [b, q] = key[i]; return mix(p, q, sstep(a, b, d)); } return key[key.length - 1][1]; };
  for (let j = 0; j <= L; j++) for (let i = 0; i <= N; i++) { const A = O[i % N], y0 = low(Math.abs(i / N - 0.5) * 2) * h.h, y = y0 + (h.h + 0.012 - y0) * j / L, e = Math.max(0, y - (h.h - h.r)) / h.r, k = e > 0 ? h.r * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, e) ** 2))) : 0; P.push(A[0] * (1 - k / (h.w / 2)), y, A[1] * (1 - k / (h.d / 2))); }
  for (let j = 0; j < L; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; I.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1); }
  const c = P.length / 3; P.push(0, h.h + 0.013, 0); for (let i = 0; i < N; i++) I.push(L * (N + 1) + i, L * (N + 1) + i + 1, c);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: o.color || '#1d120b', roughness: 0.9, specularIntensity: 0.14, side: THREE.DoubleSide })); m.receiveShadow = true; m.frustumCulled = false; return m;
}
// Your own hair or hat model. Use files you made or have the right to use.
//   { file: 'assets/hair/mine.glb' }                      any glTF/GLB; it is centred on the head and fitted to its width
//   { file: ..., fit: 1.2, y: 0.1, color: '#402010' }     fit = width as a multiple of the head's; y = raise; color = repaint
//   { file: ..., under: { color: '#1d120b' } }            a scalp in that colour under it (see scalp above)
//   { mesh: 'assets/hair/mine' }                          mine.json { p, n, uv, i } (flat arrays) + mine.png, centred on the head
export async function loadHair(h, o) {
  if (o.mesh) {
    const j = await (await fetch(o.mesh + '.json')).json(), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(j.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(j.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(j.uv, 2)); g.setIndex(j.i);
    const t = await new THREE.TextureLoader().loadAsync(o.mesh + '.png'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
  }
  const root = (await new GLTFLoader().loadAsync(o.file)).scene, G = new THREE.Group(); root.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(root), c = b.getCenter(V(0, 0, 0)), sz = b.getSize(V(0, 0, 0)), k = (o.fit ?? 1.15) * h.w / Math.max(sz.x, 1e-6);
  root.position.set(-c.x, -c.y, -c.z); G.add(root); G.scale.setScalar(k);
  root.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (o.color) { m.material = m.material.clone(); m.material.map = null; m.material.color = new THREE.Color(o.color); } });
  return G;
}
