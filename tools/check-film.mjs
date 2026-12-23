// Checks a film from its code, before anything is rendered. It draws or poses every picture, so it finds what stills cannot show.
//   node tools/check-film.mjs <film>                      all four checks
//   node tools/check-film.mjs <film> --only order,speed   some of them
//   node tools/check-film.mjs <film> --from 4 --to 9      flicker and movement only between these seconds
// When order fails, the two versions of the picture are saved side by side in <film>/stills, and the things that moved are named.
// order      the same moment gives the same picture whatever was drawn before it (the renderer draws the film in pieces, so it has to)
// flicker    single pictures that do not belong, and light that jumps inside a shot
// movement   a camera, hand, head or thing that jumps from one picture to the next, or that comes and goes in the middle of a shot
// speed      how many pictures a second the preview manages in every shot
// "order" has to pass. The others are places to look at: a slap or a flash is a jump too, when you meant it.
import fs from 'node:fs'; import path from 'node:path'; import { args, filmDir, openFilm, say } from './lib.mjs';
const { pos, opt } = args(), dir = filmDir(pos[0]), only = typeof opt.only === 'string' ? opt.only.split(',') : ['order', 'flicker', 'movement', 'speed'], want = n => only.includes(n), from = +(opt.from || 0), to = +(opt.to || 1e9); let bad = 0;
const at = (t, s) => `${t.toFixed(2)} s, ${s.name} (${Math.round((t - s.t0) * 60)} pictures after the cut)`, list = (title, L, none) => { say(`\n${title}`); if (!L.length) say('  ' + none); for (const x of L.slice(0, 14)) say('  ' + x); if (L.length > 14) say(`  ... and ${L.length - 14} smaller ones`); };

if (want('flicker') || want('speed') || want('movement')) {
  const film = await openFilm(dir, { quality: 'live', samples: 6, captions: false }), errs = []; film.page.on('pageerror', e => errs.push(String(e.message)));
  say(`${film.info.dur.toFixed(2)} s, ${film.info.shots.length} shots${film.info.draft ? ', draft timing' : ''}; ready in ${(film.loadMs / 1000).toFixed(1)} s`); for (const p of film.info.problems) say('problem: ' + p);
  if (want('movement')) {
    // every picture is posed, not drawn: where the camera, the heads, the hands, the feet and the things are
    const shots = await film.page.evaluate((from, to) => {
      const { T, THREE, cast, props } = window.__ctx, v = new THREE.Vector3(), out = [], shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }, parts = {};
      for (const k in props) { const L = [], dog = !!props[k].userData.pose; props[k].traverse(o => { if (L.length < (dog ? 60 : 10) && (o === props[k] || (!o.isMesh && o.children.length))) L.push(o); }); parts[k] = L; }
      for (const s of T.shots) { if (s.ending || s.t1 <= from || s.t0 >= to) continue; const rows = [];
        for (let f = Math.round(s.t0 * 60); f < Math.round(s.t1 * 60); f++) { const t = f / 60 + 1e-4, fr = window.__frame(t); fr.pose(t); fr.set.scene.updateMatrixWorld(true); const c = fr.camAt(t), j = {}, put = (n, o) => { if (o) { o.getWorldPosition(v); j[n] = [v.x, v.y, v.z]; } };
          for (const k in cast) { const p = cast[k]; if (!p.root.visible) continue; put(k + "'s head", p.head?.isObject3D ? p.head : p.neck); for (const [q, n] of [['L', 'left'], ['R', 'right']]) { put(`${k}'s ${n} hand`, p.arm[q].wr); put(`${k}'s ${n} foot`, p.leg[q].wr || p.leg[q].an || p.leg[q].m); } }
          for (const k in parts) if (props[k].visible) parts[k].forEach((o, i) => { if (shown(o)) put(i ? `${k} (part ${i})` : k, o); });
          rows.push({ cam: [...c.p], turn: [c.yaw || 0, c.pitch || 0, c.roll || 0], f: c.f || 1371, j }); }
        out.push({ name: s.name, t0: s.t0, rows }); }
      return out; }, from, to);
    const len = a => Math.hypot(...a), sub = (a, b) => a.map((x, i) => x - b[i]), found = [];
    for (const s of shots) { const R = s.rows, T = i => s.t0 + i / 60, jump = (get, scale, name) => { let best = [0, 0, 0, 0]; for (let i = 1; i < R.length - 1; i++) { const a = get(R[i - 1]), b = get(R[i]), c = get(R[i + 1]); if (!a || !b || !c) continue; const u = sub(b, a), w = sub(c, b), k = scale(R[i], b), e = len(sub(w, u)) * k; if (e > best[0]) best = [e, i, len(u) * k, len(w) * k]; } if (best[0] > 45) found.push([best[0], `${name}: ${at(T(best[1]), s)}, moves ${best[2].toFixed(0)} then ${best[3].toFixed(0)} pixels`, s.name + name.split(/'| \(/)[0]]); };
      jump(r => r.cam, () => 100, 'the camera'); jump(r => r.turn, r => r.f, 'the camera turns');
      for (const n of new Set(R.flatMap(r => Object.keys(r.j)))) { jump(r => r.j[n], (r, p) => r.f / Math.max(0.8, len(sub(p, r.cam))), n); for (let i = 1; i < R.length; i++) if (!R[i].j[n] !== !R[i - 1].j[n]) found.push([55, `${n} ${R[i].j[n] ? 'appears' : 'disappears'} at ${at(T(i), s)}`, s.name + n.split(/'| \(/)[0] + (R[i].j[n] ? '+' : '-')]); } }
    const seen = {}; list('movement (biggest change of speed from one picture to the next; 1080 pixels = the width of the picture)', found.sort((a, b) => b[0] - a[0]).filter(x => (seen[x[2]] = (seen[x[2]] || 0) + 1) <= 1).map(x => x[1]), 'nothing jumps');
  }
  if (want('flicker') || want('speed')) {
    const R = await film.page.evaluate(async (from, to) => {
      const src = document.getElementById('c'), W = 72, H = 128, s = document.createElement('canvas'); s.width = W; s.height = H; const g = s.getContext('2d', { willReadFrequently: true }), out = [];
      const diff = (a, b) => { let m = 0; for (let i = 0; i < a.length; i += 4) m += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return m / (a.length * 0.75); };
      for (const q of window.VH_SCENES) { if (q.t1 <= from || q.t0 >= to) continue; let p1 = null, p2 = null; const rows = [];
        for (let f = Math.round(q.t0 * 60); f < Math.round(q.t1 * 60); f++) { const t0 = performance.now(); window.renderOut(f / 60 + 1e-4); g.drawImage(src, 0, 0, W, H); const d = new Float32Array(g.getImageData(0, 0, W, H).data), ms = performance.now() - t0; let L = 0; for (let i = 0; i < d.length; i += 4) L += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
          rows.push({ L: L / (W * H), ms, odd: 0 });                                                 // odd: how far the picture is from the middle of its two neighbours, against how much they differ
          if (p2) { let e = 0; for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) e += Math.abs(p1[i + c] - (d[i + c] + p2[i + c]) / 2); rows[rows.length - 2].odd = e / (d.length * 0.75) / (diff(d, p2) / 2 + 1); } p2 = p1; p1 = d; }
        out.push({ name: q.name, t0: q.t0, rows }); await new Promise(r => setTimeout(r, 0)); }
      return out; }, from, to);
    if (want('flicker')) { const F = [], J = []; for (const s of R) s.rows.forEach((r, i) => { if (r.odd > 1.25) F.push([r.odd, at(s.t0 + i / 60, s)]); if (i && !(s === R[R.length - 2] && R[R.length - 1].name === 'ending' && i > s.rows.length - 14) && Math.abs(r.L - s.rows[i - 1].L) > 7) J.push([Math.abs(r.L - s.rows[i - 1].L), `${at(s.t0 + i / 60, s)}: brightness ${s.rows[i - 1].L.toFixed(0)} -> ${r.L.toFixed(0)} of 255`]); }); const by = (a, b) => b[0] - a[0]; list('flicker: single pictures that do not fit between their neighbours', F.sort(by).map(x => x[1]), 'none'); list('flicker: light that jumps inside a shot', J.sort(by).map(x => x[1]), 'none'); }
    if (want('speed')) { say('\nspeed of the preview (6 pictures a frame, half size)'); for (const s of R) { const m = s.rows.reduce((a, r) => a + r.ms, 0) / s.rows.length; say(`  ${s.name.padEnd(14)} ${(1000 / m).toFixed(0).padStart(4)} frames a second   ${m.toFixed(0)} ms`); } }
  }
  if (errs.length) { bad++; say('\nERRORS on the page: ' + [...new Set(errs)].join(' | ')); }
  await film.close();
}
if (want('order')) {
  const film = await openFilm(dir, { samples: 6 }), r = await film.page.evaluate(() => {
    const src = document.getElementById('c'), s = document.createElement('canvas'); s.width = 270; s.height = 480; const g = s.getContext('2d', { willReadFrequently: true }), T = [], { cast, props } = window.__ctx; for (const q of window.VH_SCENES) for (const u of [0.02, 0.5, 0.97]) T.push([q.t0 + (q.t1 - q.t0) * u, q.name]);
    // where everybody and everything stood, as one number each: names what moved when a picture differs
    const stand = () => { const o = {}; for (const [k, r] of [...Object.entries(cast).map(([k, p]) => [k, p.root]), ...Object.entries(props)]) { let h = 0; if (r.visible) r.traverse(n => { if (!n.visible) return; const e = n.matrixWorld.elements; for (const j of [0, 5, 6, 10, 12, 13, 14]) h = (h * 31 + Math.round(e[j] * 1000)) % 2147483647; }); o[k] = h; } return o; };
    const shot = t => { window.renderOut(t); g.drawImage(src, 0, 0, 270, 480); return { d: g.getImageData(0, 0, 270, 480), who: stand() }; }, first = T.map(x => shot(x[0])), n = T.length; let step = 7; const share = (a, b) => b ? share(b, a % b) : a; while (share(step, n) > 1) step++;
    const out = [], both = document.createElement('canvas'); both.width = 540; both.height = 480; const bg = both.getContext('2d');
    for (let k = 0; k < n; k++) { const i = (k * step + 3) % n, now = shot(T[i][0]), d = now.d.data, f = first[i].d.data; let m = 0, c = 0; for (let j = 0; j < d.length; j++) { const e = Math.abs(d[j] - f[j]); if (e > m) m = e; if (e > 2) c++; } if (m <= 2) continue; bg.putImageData(first[i].d, 0, 0); bg.putImageData(now.d, 270, 0); const card = T[i][1] === 'ending', who = card ? [] : Object.keys(now.who).filter(q => now.who[q] !== first[i].who[q]); out.push({ t: T[i][0], pic: both.toDataURL('image/jpeg', 0.9), say: `${T[i][0].toFixed(2)} s, ${T[i][1]}: up to ${m} of 255, ${(c / d.length * 100).toFixed(1)} % of the picture; ${card ? 'the closing card itself (src/ending.js)' : who.length ? 'stands differently: ' + who.join(', ') : 'everybody stands the same, so it is the light, a face or a painted thing'}` }); }
    return { n, out }; });
  await film.close(); list(`order: ${r.n} moments drawn forwards and in a mixed order`, r.out.map(x => x.say), 'the same picture every time');
  if (r.out.length) { bad++; const d = path.join(dir, 'stills'); fs.mkdirSync(d, { recursive: true }); for (const x of r.out.slice(0, 6)) fs.writeFileSync(path.join(d, `order_${x.t.toFixed(2)}.jpg`), Buffer.from(x.pic.split(',')[1], 'base64')); say(`  Something remembers the frame before it. In cam() and act() everything must follow from t; look for a thing that is only set in some frames.\n  Both versions side by side: ${path.join(d, 'order_*.jpg')}`); }
}
process.exit(bad ? 1 : 0);
