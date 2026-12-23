// Your own song under a film, the way the big story Shorts do it: the instrumental plays under the whole story, and the chorus
// comes in WITH its vocals on the first picture of the closing photo. It is one song all the way, so it never jumps: the
// instrumental is simply started so far into the song that the chorus lands on the photo.
//   node tools/song.mjs <song file>        the tempo, where its choruses could start, and good lengths for the closing photo
//   node tools/song.mjs <film>             the same for the song named in film/story.js, fitted to that film
// In film/story.js (tools/sound.mjs then does the rest):
//   sound: { music: { song: 'audio/song.mp3', instrumental: 'audio/instrumental.mp3', chorus: '1:12.4', level: 0.85 } }
//     instrumental   the same recording without the singing. Many songs are released with one, and music libraries offer it as a
//                    "stem"; a separation program (Demucs, for example) makes one from the song. It may start earlier or later
//                    than the song and be louder or quieter: it is lined up by itself.
//     chorus         minutes:seconds in the song. Leave it out to let the tool choose.
// Use a song you may use. A known song can be claimed or blocked by YouTube and TikTok even when only its chorus is heard.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
import { args, loadFilm, ffmpeg, ffmpegPath, readWav, say, fail } from './lib.mjs';

const R = 48000, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), dB = p => 10 * Math.log10(p + 1e-12);
export const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`, seconds = c => typeof c === 'number' ? c : String(c).split(':').reduce((s, x) => s * 60 + parseFloat(x), 0);
export function decode(file) {
  if (!fs.existsSync(file)) fail('No such sound file: ' + file); if (!ffmpegPath()) fail('ffmpeg was not found (see the README).'); const tmp = path.join(os.tmpdir(), `blocky-song-${process.pid}-${Math.random().toString(36).slice(2)}.wav`);
  try { ffmpeg(['-i', file, '-t', '600', '-vn', '-ac', '2', '-ar', String(R), '-c:a', 'pcm_s16le', tmp]); return readWav(tmp).ch; } catch (e) { fail(`Cannot read ${file}: ${String(e.message).slice(0, 300)}`); } finally { fs.rmSync(tmp, { force: true }); }
}
// ---- small tools for sound
const mono = ch => { const o = new Float32Array(ch[0].length), b = ch[1] || ch[0]; for (let i = 0; i < o.length; i++) o[i] = (ch[0][i] + b[i]) / 2; return o; };
function average(v, n) { n = Math.max(1, Math.round(n)); const c = new Float64Array(v.length + 1), o = new Float32Array(v.length); for (let i = 0; i < v.length; i++) c[i + 1] = c[i] + v[i]; for (let i = 0; i < v.length; i++) { const a = Math.max(0, i - (n >> 1)), b = Math.min(v.length, i - (n >> 1) + n); o[i] = (c[b] - c[a]) / (b - a); } return o; }        // over n values, same length
function biquad(x, [b0, b1, b2, a1, a2]) { const y = new Float32Array(x.length); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + p; p = b1 * x[i] - a1 * v + q; q = b2 * x[i] - a2 * v; y[i] = v; } return y; }
const wave = (f, Q) => { const w = 2 * Math.PI * f / R; return [Math.cos(w), Math.sin(w) / (2 * Q)]; };
const lowPass = f => { const [c, a] = wave(f, 0.707), n = 1 + a; return [(1 - c) / 2 / n, (1 - c) / n, (1 - c) / 2 / n, -2 * c / n, (1 - a) / n]; }, highPass = f => { const [c, a] = wave(f, 0.707), n = 1 + a; return [(1 + c) / 2 / n, -(1 + c) / n, (1 + c) / 2 / n, -2 * c / n, (1 - a) / n]; };
const bell = (f, Q, gain) => { const [c, a] = wave(f, Q), A = 10 ** (gain / 40), n = 1 + a / A; return [(1 + a * A) / n, -2 * c / n, (1 - a * A) / n, -2 * c / n, (1 - a / A) / n]; };
const TURN = new Map();
function fft(re, im, back = false) {                                                       // in place, length a power of two
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= n; s <<= 1) { const h = s >> 1, key = back ? -s : s; if (!TURN.has(key)) TURN.set(key, [Float64Array.from({ length: h }, (_, k) => Math.cos(2 * Math.PI * k / s)), Float64Array.from({ length: h }, (_, k) => (back ? 1 : -1) * Math.sin(2 * Math.PI * k / s))]); const [C, S] = TURN.get(key); for (let i = 0; i < n; i += s) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, x = re[q] * C[k] - im[q] * S[k], y = re[q] * S[k] + im[q] * C[k]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
  if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const meanOf = a => { let s = 0; for (const x of a) s += x; return s / Math.max(1, a.length); }, spread = a => { const m = meanOf(a); let s = 0; for (const x of a) s += (x - m) ** 2; return Math.sqrt(s / Math.max(1, a.length)); }, scaled = a => { const m = meanOf(a), d = spread(a) + 1e-9; return Array.from(a, x => (x - m) / d); };

// ---- tempo and beats: how suddenly the sound gets stronger in 31 bands, the distance at which that repeats, and the best chain of beats
function beats(x) {
  const r = R / 4, hop = 128, n = 1024, taps = 33, F = Float64Array.from({ length: taps }, (_, i) => { const k = i - (taps - 1) / 2; return (k ? Math.sin(Math.PI * k / 4.4) / (Math.PI * k) : 1 / 4.4) * (0.54 + 0.46 * Math.cos(2 * Math.PI * k / (taps - 1))); }), y = new Float32Array(Math.floor(x.length / 4));      // a quarter of the samples is enough
  for (let i = 0; i < y.length; i++) { let s = 0; const o = i * 4 - (taps - 1) / 2; for (let k = 0; k < taps; k++) s += F[k] * (x[o + k] || 0); y[i] = s; }
  const N = 1 + Math.floor((y.length - n) / hop), fps = r / hop, half = n / 2 + 1; if (N < 400) fail('The song is too short to find its beat: give the chorus yourself (chorus: \'1:12.4\').');
  const edges = [...new Set([...Array.from({ length: 9 }, (_, i) => 30 + 370 * i / 8), ...Array.from({ length: 24 }, (_, i) => 400 * ((r / 2 - 1) / 400) ** (i / 23))])].sort((a, b) => a - b), bands = edges.length - 1, band = new Int16Array(half), pitch = new Int16Array(half).fill(-1);
  for (let k = 0; k < half; k++) { const f = k * r / n; band[k] = clamp(edges.findIndex(e => e > f) - 1, 0, bands - 1); if (f > edges[bands]) band[k] = bands - 1; if (f > 90 && f < 2100) pitch[k] = ((Math.round(12 * Math.log2(f / 440)) % 12) + 12) % 12; }
  const A = new Float32Array(N * bands), C = new Float32Array(N * 12), win = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))), re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < N; i += 2) {                                                         // two windows in one transform: one in the real part, one in the imaginary part
    const two = i + 1 < N; for (let k = 0; k < n; k++) { re[k] = y[i * hop + k] * win[k]; im[k] = two ? y[(i + 1) * hop + k] * win[k] : 0; } fft(re, im);
    for (let k = 0; k < half; k++) { const j = (n - k) % n, a = (re[k] + re[j]) / 2, b = (im[k] - im[j]) / 2, c = (im[k] + im[j]) / 2, d = (re[j] - re[k]) / 2, m0 = a * a + b * b, m1 = c * c + d * d; A[i * bands + band[k]] += Math.sqrt(m0); if (pitch[k] >= 0) C[i * 12 + pitch[k]] += m0; if (two) { A[(i + 1) * bands + band[k]] += Math.sqrt(m1); if (pitch[k] >= 0) C[(i + 1) * 12 + pitch[k]] += m1; } }
  }
  let top = 0; for (const a of A) if (a > top) top = a; for (let i = 0; i < A.length; i++) A[i] = Math.log1p(100 * A[i] / (top + 1e-9));
  let on = new Float32Array(N); const low = new Float32Array(N); for (let i = 3; i < N; i++) { let s = 0, l = 0; for (let b = 0; b < bands; b++) { const d = Math.max(0, A[i * bands + b] - A[(i - 3) * bands + b]); s += d; if (b < 4) l += d; } on[i] = s / bands; low[i] = l / 4; }
  const calm = average(on, 43); for (let i = 0; i < N; i++) on[i] = Math.max(0, on[i] - calm[i]); const sd = spread(on) + 1e-9; on = on.map(v => v / sd);
  const same = lag => { let s = 0; for (let i = 0; i + lag < N; i++) s += on[i] * on[i + lag]; return s; }; let best = [-1, 0]; const L0 = Math.floor(60 * fps / 190), L1 = Math.ceil(60 * fps / 50), S = {};
  for (let l = L0 - 1; l <= L1 + 1; l++) { S[l] = same(l); const bpm = 60 * fps / l; if (bpm > 50 && bpm < 190) { const s = S[l] * Math.exp(-0.5 * (Math.log2(bpm / 92) / 0.8) ** 2); if (s > best[0]) best = [s, l]; } }                                           // songs are mostly around 92
  const l = best[1], p = l + 0.5 * (S[l - 1] - S[l + 1]) / (S[l - 1] - 2 * S[l] + S[l + 1] + 1e-12), g0 = Math.round(0.5 * p), g1 = Math.round(2 * p), D = Float64Array.from(on), B = new Int32Array(N).fill(-1);
  for (let i = g1; i < N; i++) { let m = -1e18, w = 0; for (let g = g0; g <= g1; g++) { const v = D[i - g] - 90 * Math.log(g / p) ** 2; if (v > m) { m = v; w = g; } } D[i] = on[i] + m; B[i] = i - w; }
  let i = N - 1; for (let k = N - 1; k > N - 1 - 2 * p; k--) if (D[k] > D[i]) i = k; const T = []; while (i > 0) { T.push(i); i = B[i]; } return { T: T.reverse(), fps, on, low, C, tempo: 60 * fps / p };
}
// ---- where the choruses start: strong parts that come back, on the first beat of a bar, right after something quieter
export function choruses(ch, need = 0) {
  const x = mono(ch), { T, fps, on, low, C, tempo } = beats(x), m = T.length - 1; if (m < 40) fail('No steady beat was found: give the chorus yourself (chorus: \'1:12.4\' in film/story.js).');
  const step = Math.round(R / fps), pow = average(x.map(v => v * v), 4 * step), E = [], K = [], hit = [], boom = [], most = (a, t) => { let q = 0; for (let i = Math.max(0, t - 2); i < Math.min(a.length, t + 3); i++) q = Math.max(q, a[i]); return q; };
  for (let i = 0; i < m; i++) { const a = T[i], b = Math.max(a + 1, T[i + 1]); let e = 0; const k = new Array(12).fill(0); for (let j = a; j < b; j++) { e += pow[Math.min(pow.length - 1, j * step)]; for (let c = 0; c < 12; c++) k[c] += C[j * 12 + c] || 0; } E.push(dB(e / (b - a) + 1e-8)); const q = k.map(v => Math.sqrt(v / (b - a))), mid = meanOf(q), z = q.map(v => v - mid), len = Math.hypot(...z) + 1e-9; K.push(z.map(v => v / len)); hit.push(most(on, a)); boom.push(most(low, a)); }
  const like = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), mix = (a, b) => K[0].map((_, c) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(m, b); i++) { s += K[i][c]; n++; } return n ? s / n : 0; }), change = K.map((_, i) => i ? 1 - like(mix(i - 2, i), mix(i, i + 2)) : 0), zb = scaled(boom), zc = scaled(change), zh = scaled(hit);
  let phase = 0, top = -1e9; for (let p = 0; p < 4; p++) { let s = 0, n = 0; for (let i = p; i < m; i += 4) { s += zb[i] + zc[i]; n++; } if (s / n > top) { top = s / n; phase = p; } }                                                  // bars start where the bass hits and the harmony changes
  const all = [], sd = Math.max(1.5, spread(E)), mean = meanOf(E), span = (a, b) => meanOf(E.slice(Math.max(0, a), b));
  for (let i = phase; i < m - 8; i += 4) { if (i < 8) continue; const w = Math.min(16, m - i); let back = 0; for (let j = 0; j <= m - w; j++) if (Math.abs(j - i) >= w) { let s = 0; for (let k = 0; k < w; k++) s += like(K[i + k], K[j + k]); back = Math.max(back, s / w); }
    all.push([T[i] / fps + 0.025, (span(i, i + w) - mean) / sd + 1.2 * (span(i, i + 4) - span(i - 8, i)) / sd + 2 * back + 0.25 * zh[i]]); }
  const list = []; for (const q of all.sort((a, b) => b[1] - a[1])) { if (list.every(u => Math.abs(u[0] - q[0]) > 2.2 * 240 / tempo)) list.push(q); if (list.length === 6) break; }
  const late = list.filter(q => q[0] >= need - 1 && q[1] > list[0][1] - 1.2);                                                                                                                                                                     // better one that leaves room for the whole story before it
  return { tempo, best: (late.length ? late : list)[0][0], times: list.map(q => q[0]).sort((a, b) => a - b) };
}
// ---- how many samples b is late against a (an instrumental often starts a little earlier or later than the song), and how well the two fit together (1 = the same recording)
function lineUp(a, b) {
  const Q = 96, shape = z => { const y = biquad(biquad(mono(z), highPass(80)), lowPass(2000)), o = new Float64Array(Math.floor(y.length / Q)); for (let i = 0; i < o.length; i++) { let s = 0; for (let k = 0; k < Q; k++) s += Math.abs(y[i * Q + k]); o[i] = s / Q; } const m = meanOf(o); return o.map(v => v - m); }, p = shape(a), q = shape(b);
  let n = 1; while (n < p.length + q.length) n <<= 1; const pr = new Float64Array(n), pi = new Float64Array(n), qr = new Float64Array(n), qi = new Float64Array(n); pr.set(p); qr.set(q); fft(pr, pi); fft(qr, qi);
  for (let i = 0; i < n; i++) { const x = pr[i] * qr[i] + pi[i] * qi[i], y = pr[i] * qi[i] - pi[i] * qr[i]; pr[i] = x; pi[i] = y; } fft(pr, pi, true); let k = 0; for (let i = 1; i < n; i++) if (pr[i] > pr[k]) k = i; const rough = (k < n / 2 ? k : k - n) * Q;
  const o = Math.floor(Math.max(Math.max(0, -rough) + 200, Math.min(a[0].length, b[0].length - rough) / 3)), W = 5 * R; let best = [-2, rough];
  for (let d = rough - 160; d <= rough + 160; d++) { if (o + d < 0 || o + d + W > b[0].length || o + W > a[0].length) continue; let s = 0, u = 0, v = 0; for (let i = 0; i < W; i += 3) { const x = a[0][o + i], y = b[0][o + d + i]; s += x * y; u += x * x; v += y * y; } s /= Math.sqrt(u * v) + 1e-9; if (s > best[0]) best = [s, d]; }
  return { shift: best[1], fit: best[0] };
}

// ---- the film's music track: the instrumental up to the photo, the song itself from there. photo = when the closing card comes, length = the film's length (seconds)
export function songTrack({ song, instrumental, chorus, photo, length, log = () => { } }) {
  const x = decode(song), y = decode(instrumental), n = x[0].length, found = chorus === undefined || chorus === 'auto' ? choruses(x, photo) : null; let c0 = found ? found.best : seconds(chorus);
  if (!(c0 >= 0) || c0 * R > n - R) fail(`The chorus is set to ${clock(c0)}, but the song is ${clock(n / R)} long.`); log(found ? `chorus at ${clock(c0)} (chosen; it could also be ${found.times.filter(t => t !== c0).map(clock).join(', ')})` : `chorus at ${clock(c0)}`);
  const { shift, fit } = lineUp(x, y); if (fit < 0.25) fail(`The instrumental does not fit the song (likeness ${fit.toFixed(2)} of 1): it is probably another version, with another speed or key. Use the instrumental of the same recording.`);
  const P = Math.round(photo * R), N = Math.round(length * R), i0 = Math.max(0, Math.round((c0 - photo - 1) * R)), i1 = Math.min(n, Math.round((c0 + length - photo + 2) * R)), piece = (z, d) => z.map(a => { const o = new Float32Array(i1 - i0); for (let i = 0; i < o.length; i++) o[i] = a[i0 + i + d] || 0; return o; }), full = piece(x, 0), inst = piece(y, shift);
  const bass = z => { let s = 0; for (const c of z) for (const v of biquad(c, lowPass(150))) s += v * v; return s; }, gain = clamp(Math.sqrt(bass(full) / (bass(inst) + 1e-12)), 0.3, 3); for (const c of inst) for (let i = 0; i < c.length; i++) c[i] *= gain; log(`instrumental lined up: ${(shift / R * 1000).toFixed(0)} ms, level x${gain.toFixed(2)}, likeness ${fit.toFixed(2)}`);
  // the photo comes on the first sung syllable, not somewhere before it: the singing is what the song has and the instrumental has not
  const sung = biquad(biquad(mono(full.map((c, k) => c.map((v, i) => v - inst[k][i]))), highPass(250)), lowPass(4000)), h = R / 100, env = average(sung.map(v => v * v), 3 * h), e = []; for (let i = 0; i < env.length; i += h) e.push(dB(env[i]));
  const at = c0 - i0 / R, near = e.filter((_, i) => i / 100 > at && i / 100 < at + 4).sort((a, b) => a - b), loud = near[Math.floor(near.length * 0.9)] ?? 0; let pick = [6, 0]; for (let i = 8; i < e.length - 10; i++) { const t = i / 100; if (Math.abs(t - at) > 0.7 || e[i + 10] < loud - 14) continue; const s = e[i + 8] - e[i - 8] - 9 * Math.abs(t - at); if (s > pick[0]) pick = [s, t]; }
  if (pick[1]) { log(`the first sung syllable is ${((pick[1] - at) * 1000).toFixed(0)} ms from there: the photo comes with it`); c0 = pick[1] + i0 / R - 0.02; }
  const off = Math.round(c0 * R) - P - i0, bed = [0, 1].map(() => new Float32Array(N)), last = [0, 1].map(() => new Float32Array(N)); let first = N; for (let i = 0; i < N; i++) { const j = i + off; if (j < 0 || j >= full[0].length || j + i0 < 0) continue; if (i < first) first = i; for (const c of [0, 1]) { bed[c][i] = (inst[c] || inst[0])[j]; last[c][i] = (full[c] || full[0])[j]; } }
  if (first > 0 && first < P) {                                                            // the chorus comes too early in the song: its first bars are repeated before it, joined on the bar
    const tempo = found ? found.tempo : choruses(x).tempo, bar = Math.round(240 / tempo * R), reps = Math.ceil(first / bar), from = reps * bar, f = Math.round(0.05 * R); if (from + first + f > N) fail(`The chorus is at ${clock(c0)}, but the story before the photo is ${photo.toFixed(1)} s long and the song has too little music before it. Pick a later chorus.`);
    for (const c of bed) { const head = c.slice(from, from + first), join = c.slice(from + first, from + first + f); c.set(head, 0); for (let i = 0; i < f && first + i < N; i++) c[first + i] = c[first + i] * i / f + (join[i] || 0) * (1 - i / f); } log(`the chorus comes early in the song: the first ${(first / R).toFixed(1)} s repeat ${reps} bar${reps === 1 ? '' : 's'}`);
  }
  // levels: under the voice the song is evened out gently, with a small dip where speech is understood; the photo is wide open
  const pw = new Float32Array(N); for (let i = 0; i < P; i++) pw[i] = (bed[0][i] ** 2 + bed[1][i] ** 2) / 2; const even = average(average(pw.subarray(0, P), 2.5 * R).map(v => clamp(-19.5 - dB(v + 1e-9), -14, 14)), 2.5 * R); let s = 0; for (let i = P; i < N; i++) s += (last[0][i] ** 2 + last[1][i] ** 2) / 2; const open = 10 ** ((-10.2 - dB(s / Math.max(1, N - P))) / 20), f = Math.round(0.02 * R);
  return bed.map((c, k) => { const u = biquad(c.subarray(0, P), bell(2600, 0.7, -3)), o = new Float32Array(N); for (let i = 0; i < N; i++) { const q = i < P ? clamp((i - P + f) / f, 0, 1) : 1, v = i < P ? u[i] * 10 ** (even[i] / 20) * (1 - q) + last[k][i] * open * q : last[k][i] * open; o[i] = Math.abs(v) > 0.8 ? Math.sign(v) * (0.8 + 0.2 * Math.tanh((Math.abs(v) - 0.8) / 0.2)) : v; } return o; });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { pos } = args(); if (!pos[0]) fail('Give a song or a film:\n  node tools/song.mjs my-song.mp3\n  node tools/song.mjs <film>'); let file = path.resolve(pos[0]), film = null;
  if (fs.existsSync(path.join(file, 'film', 'story.js'))) { film = await loadFilm(file); const m = film.story.sound?.music; if (!m?.song) fail('film/story.js names no song. Put it there like this:\n  sound: { music: { song: \'audio/song.mp3\', instrumental: \'audio/instrumental.mp3\' } }'); file = path.resolve(file, m.song); }
  const x = decode(file), card = film?.T.shots.find(s => s.ending), photo = card ? card.t0 : 0, r = choruses(x, photo), bar = 240 / r.tempo;
  say(`${path.basename(file)}   ${clock(x[0].length / R)} long, about ${r.tempo.toFixed(0)} beats a minute`); say(`a chorus could start at: ${r.times.map(t => clock(t) + (t === r.best ? ' (best guess)' : '')).join('   ')}`); if (card) say(`the closing photo comes at ${photo.toFixed(2)} s, so the film would start ${clock(Math.max(0, r.best - photo))} into the song`);
  say(`good lengths for the photo (ending.hold): ${[0.5, 1, 2].map(k => bar * k).filter(t => t > 1.2 && t < 6).map(t => t.toFixed(2)).join(' or ')} s (half a bar, a bar, two bars)`); say(`the icon on the photo beats with the song at  ending.beat: ${(r.tempo / 60).toFixed(3)}`); say('Listen to the places it names: only you can hear which one is the chorus people know.');
}
