// The smallest set: a roll of coloured paper, floor and wall in one, under three soft lamps. It has two uses:
//   - looking at people and things with nothing around them:   node tools/stills.mjs <film> --cast studio
//   - the pattern for a set of your own: copy this file, build your place where step 1 is, and hand the maker over in film/shots.js:
//        return { shots, sets: { kitchen: makeKitchen } }
// The film may choose its colour:   return { shots, decor: { studio: { color: '#f2b8a0' } } }
import * as THREE from 'three';
import { mesh, M } from './kit.js';
import { panel, rough, lightUp, envOf, reflectIn } from './light.js';

export async function makeStudio(engine, o = {}) {
  const S = new THREE.Scene(), col = new THREE.Color(o.color || '#8fc4e8'), c = [col.r, col.g, col.b]; S.background = col;

  // 1. What stands there. y is up, the floor is y = 0, sizes are studs, people face +z: so the wall is behind them, at z = -10.
  const back = -10, round = 6, wide = 40, line = [[34, 0]]; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; line.push([back + round - Math.sin(a) * round, round - Math.cos(a) * round]); } line.push([back, 36]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(line.flatMap(([z, y]) => [-wide, y, z, wide, y, z])), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(line.length * 4), 2));
  g.setIndex(line.slice(1).flatMap((_, i) => { const k = i * 2; return [k, k + 1, k + 2, k + 1, k + 3, k + 2]; })); g.computeVertexNormals(); mesh(S, g, M(col, { roughness: 0.95 }), null, null, { cast: false });

  // 2. The same place as a few plain boxes: the light that bounces off floor and walls is worked out from these.
  const q = rough(); q.add([-wide, wide], [-0.3, 0], [back, 34], c); q.add([-wide, wide], [0, 30], [back - 0.4, back], c);

  // 3. What shiny things reflect: glowing boxes, [colour, x, y, z], seen from the middle of the place.
  const lit = c.map(x => 0.25 + x * 0.6), env = envOf(engine, [[lit, [-20, 20], [-0.2, 0], [-10, 20]], [lit, [-20, 20], [0, 22], [-10.2, -10]], [[1.1, 1.1, 1.1], [-20, 20], [22, 22.2], [-10, 20]], [[5, 4.9, 4.7], [-13, -12], [5, 14], [4, 14]], [[2.4, 2.5, 2.7], [12, 13], [3, 12], [4, 14]], [[0.7, 0.7, 0.75], [-20, 20], [0, 22], [20, 20.2]]]); reflectIn(S, env, 0.6);

  // 4. The lamps (a corner, two sides, the way it faces, power for red green blue), and the kinds of light a shot may ask for with `mode`.
  const set = { scene: S, name: 'studio', env, stage: { at: [0, 0], ground: 0, room: 22 } };
  return lightUp(set, q.gi, { key: panel([-15, 7, 9], [7, 0, 6], [0, 8, 0], [0.62, -0.5, -0.62], [2700, 2620, 2480]), fill: panel([9, 3, 15], [6, 0, -6], [0, 9, 0], [-0.62, -0.25, -0.62], [1050, 1090, 1160]), top: panel([-9, 17, -7], [18, 0, 0], [0, 0, 14], [0, -1, 0], [1650, 1650, 1690]) }, {
    soft: { on: { key: 1, fill: 1, top: 1 }, main: 'key', amb: [0.05, 0.05, 0.055], mid: [0, 3, 0], grade: { expo: 1, sat: 1.08, con: 1.08, vig: 0.10, bloom: 0.04, bloomTh: 1.4 } },
    dark: { on: { key: 0.55, fill: 0.10, top: 0.12 }, main: 'key', amb: [0.012, 0.013, 0.020], mid: [0, 3, 0], grade: { expo: 1, sat: 1.06, con: 1.12, vig: 0.35, bloom: 0.08, bloomTh: 1.1 } },
  });
}
