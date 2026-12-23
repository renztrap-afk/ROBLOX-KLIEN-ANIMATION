// The pictures: one entry per { shot } named in film/story.js. Times come from the voice, so nothing here is a fixed
// second: use s.t0 / s.t1 (the shot's start and end), s.at(0.5) (halfway), s.word('chip') (when that word is said).
//
// A shot is { set, mode, cam(t), act(t, c) } plus optional settings (all in references/sets.md, camera.md and lighting.md).
// c in act(t, c) holds c.cast (the people) and c.props. Everything is hidden at the start of a frame: act shows what the shot needs.
import { see, go, snap, kf, act, showDog, dogMood, setAt, moveTo, fist, holdBy, bow, kneel, carry, lerp, clamp, mix, io, out, lin, wob } from '../src/stage.js';
import { stand, sit, run, blend } from '../src/poses.js';
import { dogPose as pup, DOG_MOOD as MOOD } from '../src/dog.js';
import { VET } from '../src/vet.js';
import { flight, onGlobe, spot } from '../src/globe.js';

export function build(T) {
  const shots = {}, FROM = [47, 10], TO = [40, -84];                              // on the globe: where dad works, and home
  // def(name, { set, mode, K: the looks the camera moves through, act(t, c, s) })
  const def = (name, d) => { const s = T.shot(name); shots[name] = { ...d, cam: d.K ? go(s, d.K(s)) : t => d.cam(t, s), act: (t, c) => d.act(t, c, s) }; };
  const shiver = (P, t, k = 1) => { P.p[0] += 0.016 * k * Math.sin(t * 74); P.r[2] = (P.r[2] || 0) + 0.9 * k * Math.sin(t * 61); return P; };

  // 1. She comes running over the lawn and stops dead. The film opens on a blurred rush (automatic on the first shot).
  def('found', { set: 'yard', mode: 'day', K: s => [[0, { p: [-3.6, 2.6, 14.6], at: [-0.6, 2.7, 2.4], y: 860, roll: -5 }], [1, { p: [0.9, 1.7, 9.0], at: [-0.1, 2.5, 2.6], y: 850, roll: 1.5 }, snap(s)]],
    act(t, c, s) {
      const w = c.cast.mia, stop = s.at(0.46), u = 1 - (1 - clamp((t - s.t0) / (stop - s.t0))) ** 1.7, x = mix(-7.4, -1.6, u), A = run(w, [x, mix(-0.6, 2.2, u)], 66, 2 + u * 7), B = stand(w, [-1.6, 2.2], 62, { lean: 10 }), P = blend(A, B, io((t - stop + 0.05) / 0.18)), k = io((t - stop - 0.04) / 0.2);
      carry(P, w, 'L', k, Q => fist(Q, w, 'L', [0.35, 3.05, 1.75], [0.4, -0.4, -1])); carry(P, w, 'R', k, Q => fist(Q, w, 'R', [-1.55, 2.75, 3.75], [-1, -0.6, 0.2]));
      P.look = [1.5, 1.4, 3.1]; act(c, 'mia', P, [[s.t0, 'smile'], [stop, 'wow', 0.12]], t);
      showDog(c.props.pup, shiver(pup.sit(c.props.pup, [1.5, 3.1], -34), t), MOOD.sad, { look: [-1.2, 3.6, 3.4] });
    } });

  // 2. Down at his height: how small he is, and how he shakes. Her hand comes in.
  def('shiver', { set: 'yard', mode: 'day', K: () => [[0, { p: [0.2, 1.5, 7.4], at: [1.4, 1.35, 3.1], y: 830, roll: 4, ap: 0.06 }], [1, { p: [0.75, 1.15, 5.9], at: [1.45, 1.45, 3.1], y: 830, roll: -2, ap: 0.07 }]],
    act(t, c, s) {
      showDog(c.props.pup, shiver(pup.sit(c.props.pup, [1.5, 3.1], -16, { more: { head: [0, 4, 5 * wob(t, 3)] } }), t, 1.3), MOOD.sad, { look: [mix(0.4, -0.6, io((t - s.at(0.5)) / 0.3)), 2.2, 7] });
      const w = c.cast.mia, P = kneel(w, [-1.35, 3.0], 78, { lean: 12 }); fist(P, w, 'L', kf(t, [[s.at(0.35), [-0.3, 2.2, 3.4]], [s.at(0.75), [0.62, 1.72, 3.3], out]]), [0, 0.3, 1]); P.look = [1.5, 1.4, 3.1]; act(c, 'mia', P, 'plead', t);
    } });

  // 3. Her arm round him; she feels for a collar, and looks up at us.
  def('nocollar', { set: 'yard', mode: 'day', K: () => [[0, { p: [2.6, 2.5, 9.2], at: [0.5, 2.35, 3.1], y: 830, roll: -4, ap: 0.05 }], [1, { p: [1.0, 2.3, 7.3], at: [0.45, 2.4, 3.1], y: 830, roll: 2, ap: 0.06 }]],
    act(t, c, s) {
      const w = c.cast.mia, name = s.word('name') - 0.1, P = kneel(w, [-0.55, 2.7], 34, { lean: 10 }), feel = 0.10 * wob(t, 13) * (1 - io((t - name) / 0.2));
      fist(P, w, 'L', [1.35, 1.35 + feel, 3.75], [0.8, 0.2, -0.4]); fist(P, w, 'R', [0.05, 1.32 - feel, 4.25], [-0.8, -0.4, 0.2]); P.look = kf(t, [[name, [0.6, 1.3, 4]], [name + 0.2, [1.2, 2.6, 9]]]); act(c, 'mia', P, [[s.t0, 'worry'], [name, 'sad', 0.15]], t, { blink: name });
      showDog(c.props.pup, shiver(pup.sit(c.props.pup, [0.75, 3.7], 6), t, 0.5), MOOD.sad, { look: [1.2, 2.2, 8] });
    } });

  // 4. The camera races along the fence, poster after poster, to Mia, who holds the next one up to us.
  const FENCE = -23.28, Z = [-7.0, -5.3, -1.7, 0.0, 1.6, 6.9];                    // between the thick posts
  def('posters', { set: 'yard', mode: 'day', K: s => [[0, { p: [-17.6, 2.3, -9.6], at: [-23.2, 2.1, -7.4], y: 880, roll: -7, ap: 0.03 }], [1, { p: [-15.6, 2.9, 3.6], at: [-21.4, 3.0, 4.35], y: 800, roll: 2, ap: 0.04 }, snap(s, 0.88, 0.62)]],
    act(t, c, s) {
      const w = c.cast.mia, k = io((t - s.word('posters') + 0.34) / 0.22), P = stand(w, [-21.9, 4.5], 92, { lean: mix(9, 1, k) }), at = [-20.75, mix(1.7, 2.55, k), 4.5], n = [1, mix(-0.5, 0.05, k), -0.10];
      Z.forEach((z, i) => setAt(c.props['poster' + (i + 1)], [FENCE, 2.0 + 0.10 * Math.sin(i * 2.6), z], [1, 0, 0], [0, 1, 0.09 * Math.sin(i * 4.1 + 1)]));
      setAt(c.props.poster7, at, n); holdBy(P, w, at, 1.5, n, [0, 1, 0], { dn: 0.35 }); P.look = [-15.6, mix(2.4, 3.4, k), 3.8]; act(c, 'mia', P, [[s.t0, 'effort'], [s.word('posters') - 0.2, 'plead', 0.15]], t);
      showDog(c.props.pup, pup.sit(c.props.pup, [-20.9, 2.7], 82), MOOD.sad, { look: [-15.6, 3, 3.6], tilt: 9 });
    } });

  // 5. Night. The two of them on the rug, watching a door that stays shut.
  def('nobody', { set: 'home', mode: 'night', on: { front: [0.26, 0.30, 0.44], lamp: 0.9 }, K: () => [[0, { p: [-4.6, 2.7, 8.6], at: [-1.2, 2.3, 0.2], y: 850, roll: 3, ap: 0.05 }], [1, { p: [-3.4, 2.2, 6.6], at: [-1.3, 2.2, 0.2], y: 850, roll: -2, ap: 0.06 }]],
    act(t, c, s) {
      const w = c.cast.mia, P = sit(w, [-2.0, -0.2], 14, 0.08, { edge: 9, lean: 5 }); fist(P, w, 'L', [-0.55, 1.25, 0.55], [0.8, 0, -0.5]); P.head = [6, 18 + 4 * wob(t, 2.2), -5]; act(c, 'mia', P, 'sad', t, { blink: s.at(0.55) });
      showDog(c.props.pup, pup.lie(c.props.pup, [0.0, 0.7], 6, { ground: 0.08, chin: 0.85 }), MOOD.sad, { breath: wob(t, 6) });
    } });

  // 6. The vet lets the reader go over him, and it finds something. Mia waits at the other end of the table.
  const VETAT = [-3.95, -0.3];
  const tableDog = (c, at, yaw, mood, o) => showDog(c.props.pup, pup.sit(c.props.pup, at, yaw, { ground: VET.top + 0.085 }), mood, o);
  def('vet', { set: 'vet', mode: 'room', K: s => [[0, { p: [1.7, 6.3, 10.4], at: [0.3, 4.9, 0], y: 830, roll: 5, ap: 0.03 }], [1, { p: [-0.9, 5.5, 8.0], at: [-0.75, 5.0, 0], y: 820, roll: -1.5, ap: 0.04 }, snap(s, 0.72, 0.6)]],
    act(t, c, s) {
      const beep = s.word('chip') + 0.12, u = clamp((t - s.t0) / (beep - s.t0)), up = [0.85, 0.42, -0.1], at = [mix(-2.25, -1.70, io(u)) + 0.06 * wob(t, 9), 4.50 + 0.07 * wob(t, 7), 0.42], R = c.props.scanner, v = c.cast.vet, P = bow(v, VETAT, 80, 9);
      setAt(R, at, [0, 0.12, 1], up); R.userData.show('SEARCH', t < beep ? '. . .'.slice(0, 1 + 2 * (Math.floor((t - s.t0) * 9) % 3)) : 'FOUND'); R.userData.on(t < beep ? 0.8 : 1.3);
      fist(P, v, 'R', at.map((x, i) => x - 0.27 * up[i]), [-0.4, -1, 0.6]); fist(P, v, 'L', [-2.4, 3.6, -1.15], [-0.3, -1, -0.6]); P.look = [mix(0.4, -1.4, io((t - beep) / 0.15)), 4.9, 0.4]; act(c, 'vet', P, [[s.t0, 'focus'], [beep, 'wow', 0.12]], t);
      tableDog(c, [0.75, -0.05], -14, MOOD.alert, { look: [at[0] + 1.2, 5.4, 2.2] });
      const w = c.cast.mia, Q = stand(w, [3.95, 0.3], -92, { lean: 7 }); fist(Q, w, 'L', [2.75, 3.66, 1.05], [0.6, -1, 0.4]); fist(Q, w, 'R', [2.75, 3.66, -0.5], [0.6, -1, -0.4]); Q.look = [0, 4.9, 0.4]; act(c, 'mia', Q, 'worry', t);
    } });

  // 7. She reads it, and on the word "name" she turns the screen to us: her eyes in the loop, the name under them.
  def('reads', { set: 'vet', mode: 'room', K: s => [[0, { p: [1.9, 5.7, 3.4], at: [-2.9, 5.3, 0.1], y: 760, roll: -5, ap: 0.05 }], [0.55, { p: [0.9, 5.6, 2.3], at: [-2.6, 5.35, 0.2], y: 740, roll: -2, ap: 0.06 }, io], [1, { p: [0.25, 5.40, 1.36], at: [-1.95, 5.30, 0.48], y: 735, roll: 1, ap: 0.035, fo: [-2.2, 5.4, 0.4] }, out]],
    act(t, c, s) {
      const nm = s.word('name'), k = io((t - nm + 0.24) / 0.24), a = mix(-105, 68, k) * Math.PI / 180, at = [mix(-2.25, -1.95, k), 4.12, mix(0.75, 0.48, k)], R = c.props.scanner, v = c.cast.vet, P = bow(v, VETAT, 72, mix(6, 3, k));
      setAt(R, at, [Math.sin(a), 0.03, Math.cos(a)]); R.userData.show('OWNER', 'MIA'); R.userData.on(1.2); fist(P, v, 'R', [at[0], at[1] - 0.24, at[2]], [-0.2, -1, 0.8]); P.look = k < 0.5 ? [at[0], 4.8, at[2]] : [1.4, 5.3, 1.6];
      act(c, 'vet', P, [[s.t0, 'focus'], [s.at(0.36), 'shock', 0.12], [nm + 0.1, 'kind', 0.2]], t, { blink: s.at(0.2) });
    } });

  // 8. Mia, who has been looking for herself all along.
  def('hers', { set: 'vet', mode: 'room', K: s => [[0, { p: [-0.4, 5.6, 7.6], at: [3.1, 4.6, 0.4], y: 800, roll: -6, ap: 0.05 }], [1, { p: [1.3, 4.9, 4.7], at: [3.15, 4.55, 0.4], y: 790, roll: 2, ap: 0.07 }, snap(s, 0.8, 0.32)]],
    act(t, c, s) {
      const w = c.cast.mia, h = s.word('hers'), P = stand(w, [3.85, 0.5], -36, { lean: 3 }), k = io((t - h + 0.05) / 0.18); fist(P, w, 'L', [4.15, mix(2.9, 3.35, k), 1.85], [0.8, -1, 0]); fist(P, w, 'R', [2.55, mix(2.9, 3.35, k), 1.75], [-0.8, -1, 0]); P.look = [1.2, 4.9, 4.6];
      act(c, 'mia', P, [[s.t0, 'wide'], [h, 'joytears', 0.14]], t); tableDog(c, [2.0, 0.0], 62, dogMood(MOOD.alert, MOOD.joy, k), { look: [3.6, 4.7, 1.1], tail: { wag: 30 * wob(t, 22) } });
    } });

  // 9. Half a world away: dad, a box with a head sticking out of it, and the way home.
  def('sent', { set: 'globe', mode: 'space', shutter: 1 / 60, arcs: t => { const s = T.shot('sent'); return 0.60 * lin((t - s.at(0.08)) / s.dur); },
    K: () => [[0, { p: spot(36, -26, 10).toArray(), at: spot(47, 0, 3.4).toArray(), y: 760, roll: -34, ap: 0.03 }], [1, { p: spot(27, -46, 19).toArray(), at: spot(46, -46, 3).toArray(), y: 760, roll: 0, ap: 0.02 }, x => mix(io(x), out(x), 0.3)]],
    act(t, c, s) {
      const d = c.cast.dad, P = stand(d, [0, 0], 0); fist(P, d, 'R', [-1.15, 4.6 + 0.35 * wob(t, 17), 0.5].map(x => x * d.S / 1.3), [-1, -0.3, 0]); act(c, 'dad', P, 'joy', t); onGlobe(d, ...FROM, 262);
      const F = flight(FROM, TO, 0.17 + 0.70 * io((t - s.t0) / s.dur), 4.6, 1.2), n = spot(26, -34, 22).sub(F.p).toArray(), at = F.p.toArray(), up = F.up.toArray(), box = c.props.parcel, size = 2.2;
      setAt(box, at, n, up, 1.5); box.userData.open(2); showDog(c.props.pup, pup.sit(c.props.pup, [0, 0], 0, { size }), MOOD.joy, { ear: 0.8 }); moveTo(c.props.pup, F.p.addScaledVector(F.up, 0.1).toArray(), n, up);
    } });

  // 10. The door opens. She comes in from the right, past the camera, and into his arms.
  def('home', { set: 'home', mode: 'open', door: t => out((t - T.shot('home').at(0.02)) / 0.3), K: s => [[0, { p: [0.9, 3.4, 4.8], at: [5.8, 3.6, -7.3], y: 780, roll: -5, ap: 0.03 }], [1, { p: [0.4, 3.3, -3.9], at: [6.1, 3.3, -6.6], y: 780, roll: 2, ap: 0.04 }, snap(s, 0.6, 0.9)]],
    act(t, c, s) {
      const d = c.cast.dad, w = c.cast.mia, hug = s.at(0.70), P = blend(stand(d, [6.0, -8.3], -14), kneel(d, [6.1, -7.5], -24, { lean: 6 }), io((t - s.at(0.16)) / 0.32)), near = io((t - hug + 0.1) / 0.2);
      fist(P, d, 'L', kf(t, [[s.at(0.1), [8.0, 3.2, -6.8]], [hug - 0.06, [8.1, 3.4, -5.9]], [hug + 0.22, [6.9, 2.9, -5.15], io]]), [1, -0.4, 0]); fist(P, d, 'R', kf(t, [[s.at(0.1), [4.3, 3.2, -6.8]], [hug - 0.06, [4.4, 3.4, -5.9]], [hug + 0.22, [5.7, 2.7, -5.1], io]]), [-1, -0.4, 0]); P.look = [5.5, 3.9, -3]; act(c, 'dad', P, [[s.t0, 'grin'], [hug, 'beam', 0.15]], t);
      const u = clamp((t - s.t0) / (hug - s.t0)), at = [mix(7.4, 6.5, u), mix(1.7, -5.55, u)], A = run(w, at, 188, 1 + u * 9), B = stand(w, [6.5, -5.55], 190, { lean: 12 }), Q = blend(A, B, near); for (const [q, x] of [['L', 5.5], ['R', 7.0]]) carry(Q, w, q, near, X => fist(X, w, q, [x, 4.0, -7.1], [0, 1, 0])); act(c, 'mia', Q, 'joy', t);
      const v = clamp((t - s.t0 - 0.08) / (s.t1 - s.t0 - 0.12)); showDog(c.props.pup, pup.run(c.props.pup, [mix(2.3, 4.4, v), mix(1.5, -4.8, v)], 162, v * 21), MOOD.joy);
    } });

  // The closing picture: not a moment of the film, but a snapshot of all three, taken in the evening light.
  const photo = { set: 'yard', mode: 'gold', shutter: 0, cam: () => see([0.25, 3.9, 13.6], [0.0, 3.05, 4.4], { x: 540, y: 955, roll: 1.6, ap: 0.018 }), act(t, c) {
    const d = c.cast.dad, w = c.cast.mia, g = c.props.pup, P = kneel(d, [1.15, 3.9], -8), Q = stand(w, [-1.45, 4.5], 14, { lean: 0 });
    fist(P, d, 'L', [1.75, 1.85, 5.65], [1, -0.4, 0]); fist(P, d, 'R', [-0.15, 1.75, 5.75], [-0.6, -1, 0]); P.head = [4, 0, 6]; act(c, 'dad', P, 'beam', t, { life: 0 });                  // the puppy in his arms
    fist(Q, w, 'L', [-0.05, 2.75, 5.75], [0.4, -0.6, 0.6]); fist(Q, w, 'R', [-2.7, 1.9, 5.1], [-1, -0.4, 0]); Q.head = [-6, 0, -8]; act(c, 'mia', Q, 'joy', t, { life: 0 });
    showDog(g, pup.sit(g, [0.72, 5.55], -4, { ground: 1.55 }), MOOD.joy, { look: [0.2, 3.6, 13] });
  } };

  return { shots, photo, decor: {
    yard: { house: { color: '#bfe0d8', roof: '#6d5a50', shutter: '#f4efe2', doorColor: '#e0732e' } },
    home: { dog: false, family: [{ skin: '#b9774a', hair: '#1c120b', shirt: '#a01222' }, { skin: '#b9774a', hair: '#2a1a10', shirt: '#ffb02e', long: true }] },
    globe: { home: TO, from: { dad: [...FROM, 262] }, crowd: false },
  } };
}
