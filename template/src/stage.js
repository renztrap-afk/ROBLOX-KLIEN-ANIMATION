// What every shot is made with: a camera that is told where a thing should appear in the picture, and bodies that are told where
// their hands should be. Pure maths; positions in studs, angles in degrees.
import * as THREE from 'three';
import { clamp, mix, ease, D } from './camera.js';
import { LENS_K } from './engine.js';
import { stand, put, STAND } from './poses.js';
import { BUILDS } from './cast.js';
import { faces, blinkAt } from './faces.js';

export { clamp, mix, ease, D };
export const lin = ease.lin, io = ease.io, out = ease.out, LENS = 1371;           // 1371 = the picture is 70 degrees high
// how high the eyes of a standing person are, from their description in film/people.js: eyeLine(people.girl)
export const eyeLine = (p, ground = 0) => { const b = BUILDS[p.build || 'adult'], h = { ...b.head, ...(p.head || {}) }; return ground + (STAND + 0.96 + (p.headY ?? b.headY ?? 0.08) + h.h / 2 + 0.05 - (p.look?.eyeY || 0)) * (p.scale ?? b.scale); };

// ---- small vector maths
export const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
export const turn = r => { const [a, b, c] = [r[0] * D, r[1] * D, (r[2] || 0) * D], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); return ([x, y, z]) => { [x, y] = [x * cc - y * sc, x * sc + y * cc]; [y, z] = [y * cb - z * sb, y * sb + z * cb]; return [x * ca + z * sa, y, -x * sa + z * ca]; }; };
export const wob = (t, k, s = 0) => Math.sin(t * k + s);
// values over time: kf(t, [[time, value, ease of arriving], ...]); a value is a number or a list
export const kf = (t, K, e = io) => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1][0]) { const u = (K[i + 1][2] || e)((t - K[i][0]) / (K[i + 1][0] - K[i][0])), a = K[i][1], b = K[i + 1][1]; return typeof a === 'number' ? mix(a, b, u) : lerp(a, b, u); } return K[K.length - 1][1]; };
// something thrown: from a to b between two moments, h = how high above the straight line
export const toss = (t, t0, t1, a, b, h = 1) => { const u = clamp((t - t0) / (t1 - t0)), p = lerp(a, b, u); p[1] += 4 * h * u * (1 - u); return p; };

// ---- the camera
export const quint = k => 1 - Math.pow(1 - clamp(k), 5);
// the snap: most of the way in half a second, then a slow drift to the cut. share = how much of the way the snap covers
export const snap = (s, share = 0.82, secs = 0.5, from = 0) => u => { const d = s.dur * (1 - from), v = clamp((u - from) / (1 - from)), q = Math.min(secs, d) / d; return share * quint(Math.min(v / q, 1)) + (1 - share) * v; };
// the camera at p that shows the point `at` at the picture position x, y (0-1080, 0-1920)
export function see(p, at, o = {}) {
  const f = o.f || LENS, ro = (o.roll || 0) * D, X = (o.x ?? 540) - 540, Y = 960 - (o.y ?? 640), k = 1 + LENS_K * ((X / 540) ** 2 + (Y / 960) ** 2), u = X * k / f, v = Y * k / f, a = u * Math.cos(ro) - v * Math.sin(ro), b = u * Math.sin(ro) + v * Math.cos(ro), n = Math.hypot(a, b, 1);
  const d = sub(at, p), h = Math.hypot(d[0], d[2]) || 1e-6, L = len(d), be = Math.atan2(d[0], -d[2]), yaw = be - Math.asin(clamp(L * a / (n * h), -1, 1)), fh = h * Math.cos(be - yaw), pitch = Math.atan2(d[1], fh) - Math.asin(clamp(L * b / (n * Math.hypot(fh, d[1])), -1, 1));
  const c = { p: p.slice(), yaw, pitch, roll: ro, f, aperture: o.ap ?? 0.05, focus: L / n };
  if (o.fo) c.focus = Math.max(0.4, dot(sub(o.fo, p), [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)])); return c;
}
// between two looks { p, at, x, y, f, roll, ap, fo }: the camera swings round what it looks at, and comes nearer in even steps of size
const between = (A, B, u) => {
  const at = lerp(A.at, B.at, u), a = sub(A.p, A.at), b = sub(B.p, B.at), la = len(a), lb = len(b), d = unit(lerp(unit(a), unit(b), u)), l = la * Math.pow(lb / la, u), q = (k, x) => mix(A[k] ?? x, B[k] ?? x, u);
  return see(add(at, d, l), at, { x: q('x', 540), y: q('y', 640), f: Math.exp(mix(Math.log(A.f || LENS), Math.log(B.f || LENS), u)), roll: q('roll', 0), ap: q('ap', 0.05), fo: A.fo || B.fo ? lerp(A.fo || A.at, B.fo || B.at, u) : null });
};
const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
const pan = (A, B, u) => { const a = see(A.p, A.at, A), b = see(B.p, B.at, B), y = near(a.yaw, b.yaw); return { p: lerp(a.p, b.p, u), yaw: mix(a.yaw, B.long ? y - Math.sign(y - a.yaw) * 2 * Math.PI : y, u), pitch: mix(a.pitch, b.pitch, u), roll: mix(a.roll, b.roll, u), f: Math.exp(mix(Math.log(a.f), Math.log(b.f), u)), aperture: mix(a.aperture, b.aperture, u), focus: 1 / mix(1 / a.focus, 1 / b.focus, u) }; };
// a move through looks: go(s, [[0, look], [1, look, ease]]); times are parts of the shot. pan: true = it turns on the spot (a whip)
export const go = (s, K) => t => {
  const u = clamp((t - s.t0) / s.dur); let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const [a, A] = K[i], [b, B, e] = K[i + 1], v = (e || lin)(clamp((u - a) / (b - a))); return B.pan ? pan(A, B, v) : between(A, B, v);
};

// ---- bodies
// the middle of a fist goes to `at`; the elbow points along `pole`
export const fist = (P, who, side, at, pole, hand = [0, 0, 0]) => {
  pole = pole || [side === 'L' ? 0.5 : -0.5, -1, -0.2]; const S = who.S, k = side === 'L' ? 1 : -1, B = who.B, half = B.armLen / 2, sh = add(P.p, turn(P.r)([k * B.shoulder[0] * S, B.shoulder[1] * S, 0])), l1 = half * S, l2 = (half + who.fist) * S, d = sub(at, sh), L = clamp(len(d), 0.62 * S, (l1 + l2) * 0.992), u = unit(d);
  const cosA = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sinA = Math.sqrt(1 - cosA * cosA); let q = add(pole, u, -dot(pole, u)); q = unit(len(q) < 1e-4 ? [0, -1, 0.01] : q);
  const el = add(add(sh, u, l1 * cosA), q, l1 * sinA), end = add(sh, u, L), wr = add(el, sub(end, el), half * S / l2); P['a' + side] = { to: wr, pole, hand }; return P;
};
// the same, but the hand is turned in the room: its opening points along `open`, its flat side looks toward `face`
export const grip = (P, who, side, at, pole, open, face) => { const o = unit(open); P['a' + side] = { to: add(at, o, -who.fist * who.S), pole: pole || [side === 'L' ? 0.5 : -0.5, -1, -0.2], grip: [o, unit(face)] }; return P; };
// where a pose has the wrist (whether the arm was given by angles or by a point), and which way its elbow points
export const wrist = (P, who, side) => { const q = P['a' + side] || { fk: [0, 0, 0], bend: 8 }, k = side === 'L' ? 1 : -1; if (q.to) return { pole: [k * 0.5, -1, -0.2], ...q }; const S = who.S, B = who.B, h = B.armLen / 2 * S, b = (q.bend || 0) * D, T = turn(P.r), F = turn([q.fk[1], q.fk[0], q.fk[2]]), sh = add(P.p, T([k * B.shoulder[0] * S, B.shoulder[1] * S, 0])), el = add(sh, T(F([0, -h, 0]))), to = add(sh, T(F([0, -h - h * Math.cos(b), h * Math.sin(b)]))), m = sub(el, lerp(sh, to, 0.5)); return { to, pole: len(m) > 0.02 * S ? unit(m) : [k * 0.5, -1, -0.2] }; };
// the hand leaves the hold it has in P and reaches the one that `put` gives it at k = 1: carry(P, who, 'L', k, Q => fist(Q, who, 'L', at))
export const carry = (P, who, side, k, put) => { k = clamp(k); if (k <= 0) return P; const a = 'a' + side, A = wrist(P, who, side), Q = { ...P }; put(Q); if (k >= 1) { P[a] = Q[a]; return P; } const Z = wrist(Q, who, side); P[a] = { to: lerp(A.to, Z.to, k), pole: lerp(A.pole, Z.pole, k), ...(A.grip && Z.grip ? { grip: [unit(lerp(A.grip[0], Z.grip[0], k)), unit(lerp(A.grip[1], Z.grip[1], k))] } : k > 0.5 ? (Z.grip ? { grip: Z.grip } : { hand: Z.hand || [0, 0, 0] }) : (A.grip ? { grip: A.grip } : { hand: A.hand || [0, 0, 0] })) }; return P; };
// both hands hold a flat thing by its left and right edge. n = the way its picture looks, up = its top. dn = how far below its middle the hands are
export const holdBy = (P, who, at, w, n, up, o = {}) => { const N = unit(n), U = unit(add(up, N, -dot(up, N))), X = cross(U, N), a = who.fist * who.S * 0.25, my = turn([P.r[0], 0, 0])([1, 0, 0]), s = dot(X, my) > 0 ? 1 : -1; for (const [side, k] of [['L', 1], ['R', -1]]) grip(P, who, side, add(add(at, X, s * k * (w / 2 - a)), U, -(o.dn || 0)), o.pole ? o.pole.map((x, i) => i ? x : x * k) : null, X.map(x => -x * s * k), dot(N, turn([P.r[0], 0, 0])([0, 0, 1])) > 0 ? N : N.map(x => -x)); return P; };
// stand and bow from the hips by `deg`, feet where they are
export const bow = (who, at, yaw, deg, o = {}) => { const S = who.S, P = stand(who, at, yaw, { ...o, lean: deg }), f = [Math.sin(yaw * D), 0, Math.cos(yaw * D)], h = 0.94 * S, d = o.back ?? 0.25; P.p = add([at[0], (o.ground || 0) + 2.04 * S, at[1]], [f[0] * Math.sin(deg * D) - f[0] * d * Math.sin(deg * D), Math.cos(deg * D), f[2] * Math.sin(deg * D) - f[2] * d * Math.sin(deg * D)], h); return P; };
// on both knees, upright
export const kneel = (who, [x, z], yaw, o = {}) => { const S = who.S, g = o.ground || 0, f = [Math.sin(yaw * D), Math.cos(yaw * D)], l = [Math.cos(yaw * D), -Math.sin(yaw * D)], le = o.lean ?? 4, P = { p: [x + f[0] * 0.94 * S * Math.sin(le * D), g + (1.16 + 0.94 * Math.cos(le * D) - (o.sink || 0)) * S, z + f[1] * 0.94 * S * Math.sin(le * D)], r: [yaw, le, 0], head: [0, 0, 0], aL: { fk: [-8, 0, 8], bend: 16 }, aR: { fk: [-8, 0, -8], bend: 16 } }; for (const [q, k] of [['L', 1], ['R', -1]]) P['l' + q] = { to: [x - f[0] * 0.72 * S + l[0] * k * 0.46 * S, g + 0.36 * S, z - f[1] * 0.72 * S + l[1] * k * 0.46 * S], pole: [f[0], -0.5, f[1]], foot: [78, yaw, 0] }; return P; };
// show a person: pose, a face or a run of faces [[time, face, seconds], ...], blinks at the given times
export const act = (c, name, P, face, t, o = {}) => { const w = c.cast[name]; w.root.position.set(0, 0, 0); w.root.quaternion.identity(); w.sharp = globalThis.__playing ? 1 : o.sharp || 1; let f = Array.isArray(face) ? faces(t, face) : faces(t, [[0, face]]); if (o.blink) f = blinkAt(f, t, ...[].concat(o.blink)); if (o.eyes) f = { ...f, ...o.eyes }; P.face = f; put(w, P, t, o.life ?? 0.8); return w; };
// ---- a dog (dog.js)
const whole = m => ({ jaw: 0, tongue: 0, ear: 0, earBack: 0, ...m, eyes: { open: 1, squint: 0, brow: 0, sad: 0, wet: 0, big: 1, px: 0, py: 0, ...(m.eyes || {}) } });
// between two moods: dogMood(DOG_MOOD.sad, DOG_MOOD.joy, k)
export const dogMood = (a, b, k) => { const A = whole(a), B = whole(b), o = { eyes: {} }; for (const i in A) if (i !== 'eyes') o[i] = mix(A[i], B[i], k); for (const i in A.eyes) o.eyes[i] = mix(A.eyes[i], B.eyes[i], k); return o; };
// a pose with a mood over it, and anything extra (look, tail, eyes, ...) on top
export const showDog = (dog, P, mood, o = {}) => { const m = mood || {}; dog.pose({ ...P, ...m, ...o, tail: { ...(P.tail || {}), ...(m.tail || {}), ...(o.tail || {}) }, eyes: { ...(P.eyes || {}), ...(m.eyes || {}), ...(o.eyes || {}) } }); dog.visible = true; return dog; };

// ---- things. up = where their top points, n = the way their front looks
const M4 = new THREE.Matrix4(), v3 = a => new THREE.Vector3(...a);
export const setAt = (obj, at, n, up = [0, 1, 0], s = 1) => { const z = v3(n).normalize(), x = v3(up).cross(z).normalize(), y = z.clone().cross(x); obj.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, z)); obj.position.set(...at); obj.scale.setScalar((obj.userData.scale || 1) * s); obj.visible = true; return obj; };
// a person (c.cast.x.root) or a dog (c.props.x) that was posed at the origin, moved somewhere else and turned: on a globe, in a box, upside down
export const moveTo = (obj, at, n, up = [0, 1, 0]) => { const s = obj.scale.x; setAt(obj, at, n, up); obj.scale.setScalar(s); obj.updateMatrixWorld(true); return obj; };
// a thing that lies flat (an open book, a binder): n = the way its open pages look, up = the top of the page
export const setFlat = (obj, at, n, up, s = 1) => { const y = v3(n).normalize(), z = v3(up).negate(), x = y.clone().cross(z).normalize(); z.copy(x).cross(y); obj.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, z)); obj.position.set(...at); obj.scale.setScalar((obj.userData.scale || 1) * s); obj.visible = true; return obj; };
