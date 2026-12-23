// Page entry. Reads the film (film/story.js, film/people.js, film/shots.js, audio/words.json), builds the sets and
// people it uses, then window.renderOut(t) draws second t of the film: a pure function of t, so any frame can be
// drawn in any order (that is what lets the preview scrub and the renderer work in chunks).
// Quality: "live" while playing (few samples, half size); the picture refines itself when paused.
//          ?q=final&n=56 (used by render.js and the stills tool) draws every frame at full quality.
import * as THREE from 'three';
import { Engine, W, H } from './engine.js';
import { GPU } from './draw.js';
import { makeCast } from './cast.js';
import { makeProps } from './props.js';
import { SETS } from './sets.js';
import { timeline } from './timeline.js';
import { drawCaptions, captionKey } from './captions.js';
import { makeEnding } from './ending.js';
import { whipIn, whiteOut, orbit } from './camera.js';
import { stand } from './poses.js';
import { story } from '../film/story.js';
import { people, props as propList } from '../film/people.js';
import './wardrobe.js';
import { build } from '../film/shots.js';

const q = new URLSearchParams(location.search), FINAL = q.get('q') === 'final', N_FINAL = +(q.get('n') || 56), N_LIVE = +(q.get('ln') || 6), NOCAP = q.get('cap') === '0', FPS = 60, EMBEDDED = window.top !== window;   // embedded: another program shows this page in its own player
// things people hold, and dogs, take the light of the place they are in, the way the people do
function relight(root, env, outdoor, fill) {
  const u = root.userData, key = [env.uuid, outdoor, fill].join(); if (u.litBy === key) return; const again = u.litOut !== outdoor; u.litBy = key; u.litOut = outdoor;
  root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m.isMeshStandardMaterial) continue; m.userData.shine ??= m.envMapIntensity === 1 ? (m.metalness > 0.5 ? 1.1 : 0.45) : m.envMapIntensity; m.envMap = env; m.envMapIntensity = outdoor ? (m.metalness > 0.5 ? 1.2 : Math.max(fill, m.userData.shine * 0.8)) : m.userData.shine; if (outdoor) m.defines = { ...(m.defines || {}), EXTERIOR: '' }; else if (m.defines) delete m.defines.EXTERIOR; if (again) m.needsUpdate = true; } });
}
const fail = e => { console.error(e); window.ERR = String(e && e.stack || e); document.title = 'ERROR ' + (e && e.message || e); const d = document.getElementById('err'); if (d) { d.textContent = 'This film has a problem:\n\n' + (e && e.message || e); d.style.display = 'block'; } };

(async () => {
  const quick = await import('../film/quick.js').then(m => m.quick || {}, () => ({}));       // written by tools/quick.mjs: how much lighter or darker the fast preview is than the finished picture
  const canvas = document.getElementById('c'), engine = new Engine(canvas); window.__engine = engine; GPU.wait = () => engine.r.getContext().finish();
  // Windows can take the graphics card away (sleep, driver restart, no memory left). Painted pictures are not kept in memory after
  // they are sent to the card, so the page starts again; after three times in a row it stops and says why.
  canvas.addEventListener('webglcontextlost', () => { window.READY = false; });
  canvas.addEventListener('webglcontextrestored', () => { const k = 'graphics-lost', n = +(sessionStorage.getItem(k) || 0) + 1; sessionStorage.setItem(k, n); if (n > 3) fail(new Error('The graphics card was reset several times, most likely because its memory is full. Close other heavy programs and reload.')); else location.reload(); });
  setTimeout(() => sessionStorage.removeItem('graphics-lost'), 60000);
  await document.fonts.load('700 80px MontserratB');
  const words = await fetch('audio/words.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const T = timeline(story, words, FPS), film = build(T), LOOK = q.get('look'); let DUR = T.dur;
  // every shot named in the story needs its picture in film/shots.js
  const SHOTS = T.shots.map(s => { if (s.ending) return s; const d = film.shots[s.name]; if (!d) throw new Error(`film/story.js has a shot "${s.name}" but film/shots.js does not define it`); for (const k of ['set', 'cam', 'act']) if (!d[k]) throw new Error(`shot "${s.name}" needs "${k}"`); return Object.assign(s, d); });
  for (const k in film.shots) if (!T.shots.find(s => s.name === k)) T.problems.push(`film/shots.js defines "${k}" but the story never cuts to it`);
  // ?look=cast: a turntable of every person instead of the film (second i = person i, turning once; the last second = everyone)
  if (LOOK === 'cast') {
    const names = Object.keys(people), setName = q.get('set') || SHOTS[0].set, row = (c, k) => { const st = c.set.stage || { at: [0, 0], ground: 0 }, sc = c.set.personScale || 1; return [st.at[0] + (k - (names.length - 1) / 2) * 3.4 * sc, st.at[1]]; };
    const one = (name, i) => ({ name: 'cast_' + name, index: i, t0: i, t1: i + 1, set: setName, shutter: 0, cam: t => { const p = ctx.cast[name], st = ctx.sets[setName].stage || { at: [0, 0], ground: 0 }, y = (st.ground || 0) + 3.6 * p.S; return orbit([st.at[0], y, st.at[1]], 9.6 * p.S, (t - i) * 360 + 18, 0.4 * p.S, 1700, 0, { aperture: 0.03 }); }, act: (t, c) => { const st = c.set.stage || { at: [0, 0], ground: 0 }, p = stand(c.cast[name], st.at, 0, { ground: st.ground || 0 }); p.face = people[name].expression || 'smile'; c.cast[name].pose(p); } });
    const all = { name: 'cast_all', index: names.length, t0: names.length, t1: names.length + 1, set: setName, shutter: 0, cam: () => { const st = ctx.sets[setName].stage || { at: [0, 0], ground: 0 }, sc = ctx.sets[setName].personScale || 1; const wide = (names.length * 3.4 + 1.5) * sc, d = Math.min(wide / 1.02, st.room || 14); return orbit([st.at[0], (st.ground || 0) + 3.2 * sc, st.at[1]], d, 0, 1.0 * sc, 1080 * d / wide, 0, { aperture: 0.03 }); }, act: (t, c) => names.forEach((n, k) => { const p = stand(c.cast[n], row(c, k), 0, { ground: c.set.stage?.ground || 0 }); p.face = 'smile'; c.cast[n].pose(p); }) };
    SHOTS.length = 0; names.forEach((n, i) => SHOTS.push(one(n, i))); SHOTS.push(all); DUR = names.length + 1; T.cues.length = 0; story.ending = null; story.open = 'none';
  }
  const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0 - 1 / (2 * FPS)) s = x; return s; };       // half a frame early, so a cut lands on its frame
  window.VH_SCENES = SHOTS.map(s => ({ name: s.name, t0: s.t0, t1: s.t1 })); window.__config = { width: W, height: H, fps: FPS, dur: DUR, duration: DUR };
  window.__film = { title: story.title || 'Untitled', dur: DUR, fps: FPS, draft: T.draft, problems: T.problems, shots: window.VH_SCENES, cues: T.cues.map(c => ({ t0: c.t0, top: c.top, bottom: c.bottom, colour: c.colour })) };
  document.title = (story.title || 'Blocky short') + (T.draft ? ' (draft timing)' : '');

  // only the sets this film uses are built
  const ctx = { engine, THREE, T, story, sets: {} }, makers = { ...SETS, ...(film.sets || {}) };
  for (const s of SHOTS) if (!s.ending && !ctx.sets[s.set]) { if (!makers[s.set]) throw new Error(`shot "${s.name}": no set "${s.set}". Sets: ${Object.keys(makers).join(', ')}`); ctx.sets[s.set] = await makers[s.set](engine, (film.decor || {})[s.set] || {}); }
  ctx.cast = await makeCast(people); ctx.props = await makeProps(propList || {});
  for (const e of LOOK ? [] : film.events || []) { const set = ctx.sets[e.set]; if (!set) throw new Error(`event "${e.kind}": no set "${e.set}" in this film`); if (!set.fx) throw new Error(`the set "${e.set}" plays no effects`); set.fx.add(e); }
  if (story.ending && story.ending.image) story.ending.picture = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`ending: no picture at ${story.ending.image}`)); i.src = story.ending.image; });   // a real photo on the closing card
  const first = ctx.sets[SHOTS[0].set], ending = story.ending && story.ending.kind !== 'none' ? makeEnding(engine, story.ending, T) : null;
  let last = -1, idle = 0;

  const PHOTO = film.photo && { name: 'photo', index: -2, t0: 0, t1: 1, dur: 1, ...film.photo }; if (ending && ending.photo && !PHOTO && !story.ending.image) throw new Error('ending: kind "photo" needs a picture: return { shots, photo: { set, cam, act } } from film/shots.js');
  function frame(t, only) {
    let s = only || shotAt(t); if (s.ending) s = SHOTS[s.index - 1];
    const set = ctx.sets[s.set], fr = { t, set, shot: s, shutter: s.shutter ?? 1 / 80, mirrors: s.mirrors || set.mirrorsFor?.(s) || set.mirrors.map(m => m.name).slice(0, 2), grade: s.grade || set.grades?.[s.mode || 'room'] || {}, k: s.k };
    set.enter?.(s, ctx); const out = set.outside ? [...Object.keys(ctx.cast), ...Object.keys(ctx.props)] : s.outdoor || [], scale = set.personScale || 1;
    for (const k in ctx.cast) { const p = ctx.cast[k], o = out.includes(k); if (p.root.parent !== set.scene) set.scene.add(p.root); p.lit(o && set.streetEnv ? set.streetEnv : set.env, o, set.outdoorFill ?? 0.8); p.size(scale * (s.sizes?.[k] ?? 1)); }
    for (const k in ctx.props) relight(ctx.props[k], out.includes(k) && set.streetEnv ? set.streetEnv : set.env, out.includes(k), set.outdoorFill ?? 0.8);
    for (const k of out) if (!ctx.cast[k] && !ctx.props[k]) throw new Error(`shot "${s.name}": outdoor lists "${k}", who is not in film/people.js`);
    const c = { ...ctx, set, shot: s };
    fr.pose = ts => {
      for (const k in ctx.cast) ctx.cast[k].root.visible = false;
      for (const k in ctx.props) { const p = ctx.props[k]; if (p.parent !== set.scene) set.scene.add(p); p.visible = false; p.userData.scale = scale; }
      const tt = Math.min(Math.max(ts, s.t0), s.t1 - 1e-4); s.act(tt, c); set.update?.(tt, s, c);
    };
    fr.camAt = ts => s.cam(Math.min(Math.max(ts, s.t0), s.t1 - 1e-4)); Object.assign(fr, s.post ? s.post(t, set.grades || {}) : {});
    if (s.index === 0 && story.open !== 'none') fr.zoomBlur = Math.max(fr.zoomBlur || 0, Math.min(1, Math.max(0, t - 0.02) / 0.07) * whipIn(t, 0.05, 0.22)); // one sharp picture (it is the cover), then a short blurred rush
    if (ending && SHOTS[s.index + 1]?.ending) fr.white = Math.max(fr.white || 0, whiteOut(t, s.t1, story.ending.white ?? 0.5)); // and whites out into the ending card
    return fr;
  }
  const captions = t => engine.caption(NOCAP ? '' : captionKey(t, T, story.captions), g => drawCaptions(g, t, T, story.captions));
  const snapshot = n2 => { window.__playing = false; const f = frame(0.5, PHOTO); engine.accumulate(f, 'final', 0, n2, n2); return f; };
  // __playing: the picture is only shown for a moment. Faces are then painted at normal size and only when they change visibly; paused and rendered pictures get every detail
  function draw(t, tier, n) {
    window.__playing = tier === 'live';
    const s = shotAt(t); if (s.ending) engine.caption(''); else captions(t);                                            // the closing card has no caption
    if (s.ending && ending.photo) return ending.draw(t, s, snapshot, tier, n, first);
    if (s.ending) return ending.draw(t, s, (tt, n2) => { const f = frame(tt); engine.accumulate(f, tier, 0, n2, n2); return f; }, tier, n, first);
    const fr = frame(t), qk = tier === 'live' && quick[fr.shot.name]; if (qk) fr.grade = { ...fr.grade, tint: (fr.grade.tint || [1, 1, 1]).map((x, i) => x * qk[i]) };   // the fast picture, brought to the light of the finished one
    engine.accumulate(fr, tier, 0, n, n); engine.present(fr, tier, n);
  }
  window.renderOut = function (t) {
    t = Math.min(Math.max(+t || 0, 0), DUR - 1e-4); last = t; clearTimeout(idle);
    try { if (FINAL) return draw(t, 'final', N_FINAL); draw(t, 'live', N_LIVE); } catch (e) { fail(e); throw e; }
    idle = setTimeout(() => refine(t), 220);
  };
  function refine(t) { // the preview sharpens itself while paused
    const s = shotAt(t); if (s.ending) return; const fr = frame(t), n = 48; let i = 0;
    const step = () => { if (last !== t) return; window.__playing = false; engine.accumulate(fr, 'final', i, Math.min(n, i + 3), n); i += 3; if (i % 12 === 0 || i >= n) { captions(t); engine.present(fr, 'final', Math.min(i, n)); } if (i < n) idle = setTimeout(step, 0); }; step();
  }
  window.__ctx = ctx; window.__frame = frame; window.__quick = quick;                                                                        // for tools that check the movement without drawing
  // draw one sample of every shot now, so every shader is compiled before the first cut
  for (const s of SHOTS) if (!s.ending) for (const t of [s.t0 + 0.05, (s.t0 + s.t1) / 2]) { const f = frame(Math.min(t, s.t1 - 0.01)); engine.accumulate(f, FINAL ? 'final' : 'live', 0, 1, 1); engine.present(f, FINAL ? 'final' : 'live', 1); }
  if (ending && ending.photo && !FINAL) ending.prepare(snapshot, 48);                                              // the preview draws the closing picture before it starts, so it does not stop for it
  window.renderOut(+(q.get('t') || 0)); window.READY = true;
  if (T.problems.length) console.warn('Film problems:\n- ' + T.problems.join('\n- '));
  if (!FINAL && !EMBEDDED && q.get('ui') !== '0') (await import('./player.js')).startPlayer({ T, story, shots: SHOTS, dur: DUR, fps: FPS });
})().catch(fail);
