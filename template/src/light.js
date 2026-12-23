// The light of the sets yard, home, vet, classroom and globe. One rig (four shadowed lamps and a sun) moves from set to set, so all sets share their shaders
// and shadow pictures. A set lists its lamps once; each shot says which of them shine and how strongly.
import * as THREE from 'three';
import { Engine, traceVPLs, cosDir, seq } from './engine.js';
import { makeFx } from './fx.js';
import { cv, tex, rng } from './draw.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const part = x => x - Math.floor(x), sum = c => c[0] + c[1] + c[2], R2 = (j, k) => part(0.5 + j * k), A = 0.7548776662466927, B = 0.5698402909980532;
const tint = k => k === undefined ? [1, 1, 1] : Array.isArray(k) ? k : [k, k, k];
let RIG; const rig = () => { if (!RIG) { const g = new THREE.Group(); RIG = { g, L: Engine.addLights(g, { far: 95, sun: true, sunBox: 26 }), box: 26 }; } return RIG; };

// a flat lamp: a corner, two sides, the way it faces, and its power
export const panel = (c, u, v, n, flux, o = {}) => ({ at: (a, b) => V(c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b), n: V(...n).normalize(), flux, a: 1.45, soft: 2, ...o });
// the open sky: far lamps all over the dome. c = brightness from straight up, low = near the horizon
export const dome = (c, o = {}) => ({ dome: true, c, low: o.low || c, r: 62, a: o.a ?? 0.42, trace: 0 });
// one rough box for tracing the bounce light: [x0,x1],[y0,y1],[z0,z1], colour
export const rough = () => { const gi = [], add = (x, y, z, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0]), new THREE.MeshBasicMaterial()); m.position.set((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2); m.userData.albedo = a; m.updateMatrixWorld(true); gi.push(m); return m; }; return { gi, add }; };

// hundreds of small bounce lights gathered into a few that stand for them (for the fast preview)
function gather(all, n) {
  if (!all.length) return []; const W = all.map(q => sum(q.c)), far = (q, m) => q.p.distanceToSquared(m.p) / 40 + 2.2 * q.d.distanceToSquared(m.d); let M = [all[W.indexOf(Math.max(...W))]], own = [];
  while (M.length < Math.min(n, all.length)) { let best = -1, k = 0; all.forEach((q, i) => { const x = W[i] * Math.min(...M.map(m => far(q, m))); if (x > best) { best = x; k = i; } }); M.push(all[k]); }
  for (let r = 0; r < 10; r++) { own = all.map(q => { let k = 0, b = 1e9; M.forEach((m, i) => { const x = far(q, m); if (x < b) { b = x; k = i; } }); return k; });
    M = M.map((m, k) => { const p = V(0, 0, 0), d = V(0, 0, 0), c = [0, 0, 0]; let w = 0; all.forEach((q, i) => { if (own[i] !== k) return; w += W[i]; p.addScaledVector(q.p, W[i]); d.addScaledVector(q.d, W[i]); for (let j = 0; j < 3; j++) c[j] += q.c[j]; }); return w ? { p: p.divideScalar(w), d: d.lengthSq() > 1e-6 ? d.normalize() : m.d, c, a: 1.4, k: m.k } : m; }); }
  return M;
}

// set = the set object to fill in, gi = rough boxes, lamps = { name: panel(...) | dome(...) | { sun: true, ... } }, modes = { name: { on, sun, amb, main, box } }
export function lightUp(set, gi, lamps, modes, o = {}) {
  const r = rig(), S = set.scene; set.lights = r.L; set.mirrors ||= []; set.fx = makeFx(S, o.kinds || {}); set.gains = {}; set.lamps = lamps;
  for (const k in lamps) { const e = lamps[k]; e.v = e.trace === 0 || !gi.length ? [] : traceVPLs(gi, [{ flux: e.flux, emit: e.emit || ((a, b, c, d) => ({ p: e.at(a, b), d: cosDir(e.n, c, d) })) }], { count: e.trace || 120, bounces: e.bounces || 3, seed: 21, desat: o.desat ?? 0.35 }).map(q => ({ ...q, k })); }
  const plans = new Map(); let cur = null;
  const aimed = (K, c, d, w) => ({ p: V(K.from[0] + (c - 0.5) * K.size, K.from[1] + (d - 0.5) * K.size, K.from[2] + (c + d - 1) * K.size * 0.4), d: V(K.to[0] - K.from[0], K.to[1] - K.from[1], K.to[2] - K.from[2]).normalize(), c: K.color.map(x => x * w), a: K.angle ?? 0.6, soft: 1 });
  set.enter = (s, ctx) => {
    if (r.g.parent !== S) S.add(r.g); const m = modes[s.mode || Object.keys(modes)[0]]; if (!m) throw new Error(`shot "${s.name}": no light "${s.mode}". Lights: ${Object.keys(modes).join(', ')}`);
    const box = s.box || m.box || 26; if (r.box !== box) { r.box = box; const c = r.L.sun.shadow.camera; Object.assign(c, { left: -box, right: box, top: box, bottom: -box }); c.updateProjectionMatrix(); }
    const on = { ...m.on, ...(s.on || {}) }; for (const k in on) { if (!lamps[k]) throw new Error(`shot "${s.name}": no lamp "${k}". Lamps: ${Object.keys(lamps).join(', ')}`); if (!sum(tint(on[k]))) delete on[k]; }
    const lamp = k => k ? { color: [420, 380, 320], size: 2, ...k } : null; cur = { on, main: s.main || m.main, key: lamp(s.key), rim: lamp(s.rim), sun: s.sun === undefined ? m.sun : s.sun, amb: s.amb || m.amb || [0.03, 0.03, 0.03], bounce: s.bounce ?? m.bounce ?? 1, mid: s.mid || m.mid || [0, 2, 0], id: JSON.stringify([on, s.main || m.main, !!s.key, !!s.rim, s.bounce ?? m.bounce ?? 1]) };
    set.gains = {}; o.enter?.(s, ctx, m); set.mode = s.mode || Object.keys(modes)[0];
  };
  const plan = n => { // which lamp shines in which of a picture's n draws: each lamp carries its full share whatever n is
    const key = n + cur.id; let P = plans.get(key); if (P) return P; const names = Object.keys(cur.on), main = cur.main || names[0]; let list = names.filter(k => k !== main && !lamps[k].hidden); if (cur.key) list.push('@key'); if (cur.rim) list.push('@rim'); let half = 1; if (!list.length && main) { list = [main]; half = 0.5; }
    const kinds = Array.from({ length: n }, (_, i) => list[i % list.length]), cnt = {}, idx = kinds.map(k => (cnt[k] = (cnt[k] || 0) + 1) - 1);
    const all = []; for (const k of names) { const t = tint(cur.on[k]); for (const q of lamps[k].v) all.push({ ...q, c: q.c.map((x, i) => x * t[i] * cur.bounce) }); }
    if (n <= 8) P = { main, half, kinds, cnt, idx, few: gather(all, n) };
    else { const W = all.map(q => sum(q.c)), tot = W.reduce((a, b) => a + b, 0), picks = [], cdf = []; let a = 0; for (const w of W) cdf.push(a += w); let j = 0; for (let i = 0; i < 2 * n && tot > 0; i++) { const u = (i + 0.5) / (2 * n) * tot; while (j < all.length - 1 && cdf[j] < u) j++; const q = all[j]; picks.push({ ...q, c: q.c.map(x => x * tot / (2 * W[j])) }); } const mixd = picks.map((_, i) => picks[(i * 37 + 11) % picks.length]); P = { main, half, kinds, cnt, idx, picks: gcd(37, picks.length) === 1 ? mixd : picks.map((_, i) => picks[Math.floor(i / 2) + (i % 2) * n]) }; }
    plans.set(key, P); if (plans.size > 400) plans.delete(plans.keys().next().value); return P;
  };
  const one = (k, c, d, w, i) => { const g = (set.gains[k] ?? 1) * (set.gains.all ?? 1) * w; if (k === '@key') return aimed(cur.key, c, d, g); if (k === '@rim') return aimed(cur.rim, c, d, g); const e = lamps[k], t = tint(cur.on[k]);
    if (e.dome) { const v = cosDir(V(0, 1, 0), c * 0.97, d), h = 1 - v.y; return { p: V(...cur.mid).addScaledVector(v, e.r), d: v.clone().negate(), c: e.c.map((x, q) => (x + (e.low[q] - x) * h) * t[q] * g * e.r * e.r), a: e.a, soft: 1 }; }
    return { p: e.at(c, d), d: (e.aim || e.n).clone(), c: e.flux.map((x, q) => x / Math.PI * t[q] * g * (e.gain || 1)), a: e.a, soft: e.soft }; };
  set.lightSample = (i, n) => {
    const P = plan(n), s = [], F = set.fx.light, a = seq(i, 0), b = seq(i, 1), all = set.gains.all ?? 1; if (P.main) s.push(one(P.main, R2(i, A), R2(i, B), P.half, i));
    if (F) s.push({ p: F.p, d: F.to.clone().sub(F.p).normalize(), c: F.c, a: 0.62, soft: 1 }); else if (P.kinds[i]) { const k = P.kinds[i], j = P.idx[i], o2 = P.half < 1 ? 0.25 : 0; s.push(one(k, part(R2(j, A) + o2), part(R2(j, B) + o2), P.half * n / P.cnt[k], i)); }
    const gk = q => (set.gains[q.k] ?? 1) * all; if (P.few) { const q = P.few[i]; if (q) s.push({ ...q, soft: 13, c: q.c.map(x => x * n * gk(q)) }); } else if (P.picks.length) for (const j of [i * 2, i * 2 + 1]) { const q = P.picks[j]; s.push({ ...q, soft: 13, c: q.c.map(x => x * gk(q)) }); }
    const N = cur.sun, g = (set.gains.sun ?? 1) * all, w = N && (N.wide ?? 0.03); return { spots: s, sun: N && g > 0 ? { at: V(...(N.at || cur.mid)), d: V(N.d[0] + (a - 0.5) * w, N.d[1] + (b - 0.5) * w, N.d[2] + (a - b) * w * 0.6).normalize(), c: N.c.map(x => x * g) } : null, amb: cur.amb.map(x => x * all * (set.gains.amb ?? 1)) };
  };
  set.update = (t, s, ctx) => { set.gains = s.glow ? s.glow(t) : {}; if (s.sunAt) cur.sun = s.sunAt(t); if (s.keyAt) cur.key = { size: 2, ...s.keyAt(t) }; o.update?.(t, s, ctx); set.fx.update(t, ctx, s.cam(t), !s.noEvents); };
  set.grades = {}; for (const k in modes) set.grades[k] = modes[k].grade || {}; set.personScale = 1; set.stage ||= { at: [0, 0], ground: 0, room: 14 };
  return set;
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;

// sunlight that comes in through an opening and bounces on from where it lands (its direct light is the engine's own sun)
export const beam = (c, u, v, d, flux, o = {}) => { const D = V(...d).normalize(); return { hidden: true, flux, emit: (a, b) => ({ p: V(c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b), d: D.clone() }), ...o }; };

// specks of dust drifting through the light, soft and out of focus; none right at the lens
export function motes(S, box, n = 150, o = {}) {
  const c = cv(32, 32), g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(0.35, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: o.size || 0.035, sizeAttenuation: true, map: tex(c), transparent: true, opacity: o.opacity ?? 0.45, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(...(o.color || [1.4, 1.26, 1.0])) })), r = rng(o.seed || 77), P = [], [x, y, z] = box, h = y[1] - y[0];
  for (let i = 0; i < n; i++) P.push([x[0] + r() * (x[1] - x[0]), r() * h, z[0] + r() * (z[1] - z[0]), r() * 6.28, 0.12 + r() * 0.25, 0.05 + r() * 0.12]);
  m.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); m.frustumCulled = false; m.castShadow = false; m.userData.gi = false; m.renderOrder = 9; S.add(m); const a = m.geometry.attributes.position;
  return (t, eye, on = true) => { m.visible = on; if (!on) return; P.forEach(([px, py, pz, p, s, v], i) => { let X = px + 0.35 * Math.sin(t * s * 2 + p), Y = y[0] + ((py - v * t) % h + h) % h, Z = pz + 0.30 * Math.cos(t * s * 1.7 + p * 2); if (Math.hypot(X - eye[0], Y - eye[1], Z - eye[2]) < (o.near || 3)) Y = -40; a.setXYZ(i, X, Y, Z); }); a.needsUpdate = true; };
}
// a glowing copy of a place made of plain boxes, used for what shiny things reflect
export function envOf(engine, boxes, at = [0, 4, 0], blur = 0.012) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(engine.r); for (const [c, x, y, z] of boxes) { const m = new THREE.Mesh(new THREE.BoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0]), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set((x[0] + x[1]) / 2 - at[0], (y[0] + y[1]) / 2 - at[1], (z[0] + z[1]) / 2 - at[2]); s.add(m); }
  s.updateMatrixWorld(true); const t = pm.fromScene(s, blur, 0.1, 200).texture; pm.dispose(); return t;
}
// give every material of a set the picture it reflects
export function reflectIn(S, env, k = 0.6, out) { S.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !m.userData.mirror) { const ex = m.defines && 'EXTERIOR' in m.defines; m.envMap = ex && out ? out : env; if (m.envMapIntensity === 1) m.envMapIntensity = ex ? 0.85 : k; } }); }
