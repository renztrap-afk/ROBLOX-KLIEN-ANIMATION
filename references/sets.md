# Places

Contents: which place · how a shot names one · yard · home · vet · classroom · globe · clinic · street · hospital ·
studio · what a shot may ask · events · building a new place

`docs/places.jpg` shows every place in every light (only the studio's `dark` is missing). All positions are studs (about 28 cm); y is up; people face +z at
yaw 0. Import the numbers instead of retyping them: `import { HOME } from '../src/home.js'`, `{ VET }` from `vet.js`,
`{ ROOM }` from `classroom.js`, `{ G }` from `clinic.js`, `{ H }` from `hospital.js`.

## Which place

| Set | Light modes (the first is the default) | Good for |
|---|---|---|
| `yard` | `day` `gold` | play, neighbours, a stall on the lawn, a goodbye at the road; `gold` for the closing picture |
| `home` | `day` `open` `cold` `night` `kitchen` `kday` `party` | family, waiting, worry at the kitchen table, somebody at the door, a birthday |
| `vet` | `room` `grave` | an animal in trouble, news, relief. With other words it is any examination room |
| `classroom` | `room` `tender` | a lesson, a talk after class, a lonely desk |
| `globe` | `space` | "people from all over the world", a journey, far away and home |
| `clinic` | `room` `street` | a waiting room with a glass wall, and the pavement outside it |
| `hospital` | (one) | a visit, a diagnosis, recovery, "ten years later" |
| `studio` | `soft` `dark` | one person on a plain colour; checking the cast |

Only the places a film uses are built, so a film with three loads in about ten seconds.

## How a shot names one

```js
nobody: { set: 'home', mode: 'night', cam, act, on: { lamp: 0.9 } }
```

The personal things in a place come once, from what `build()` returns:

```js
return { shots, decor: {
  yard: { house: { color: '#bfe0d8', roof: '#6d5a50', shutter: '#f4efe2', doorColor: '#e0732e' } },
  home: { dog: 'gold', note: ['I LOVE', 'REX'], banner: 'WELCOME HOME!',
          family: [{ skin: '#b9774a', hair: '#1c120b', shirt: '#a01222' }, { skin: '#b9774a', hair: '#2a1a10', shirt: '#ffb02e', long: true }] },
  classroom: { title: 'ART CLASS', lines: ['1. LOOK', '2. DRAW', '3. LAUGH'], picture: 'heart' },
  globe: { home: [40, -84], from: { dad: [47, 10, 262] }, crowd: false },
  studio: { color: '#f7b7a3' },
} };
```
`home.family` are the block people in the frames on the wall (the child last; `specs: true` = glasses), so they match
your cast. `home.dog`: a coat, or false for no dog in the pictures.

Each place below ends with a camera that works in it, to start from. `see(position, what it looks at, options)` is
explained in `camera.md`.

## The yard (`yard`)

The lawn's middle is (0, 0, 2). +z is the road, -z the house; the front door is at x 5.7. A pavement and the road run
along x beyond the lawn. A white picket fence stands at x -23.5 from z -14 to 9.2 (2.7 high), a big tree at (-14.5,
-4.5), a blossoming one at (12.4, -5.6). Grass grows ankle-high, so feet and small things sink in a little: a thing on
the lawn needs to be 0.5 studs or higher to be seen.

Camera: `see([-3.6, 5.2, 21], [1.2, 5.0, 0], { y: 900, f: 1250 })` the house and people on the lawn;
`see([5.2, 4.0, 15], [-2.6, 4.6, 2], { y: 900, f: 1250 })` across the lawn in `gold`.

## The home (`home`)

The floor is y 0, the ceiling 9.8. **Living room**: x -13 to 9, z -10 to 12. The window is in the left wall, the front
door in the back wall at x 4 to 7.4 (`HOME.door` = 5.7), the teal sofa against the back wall at x -6.5 to 1.7, a rug
around `HOME.rug` (-2.2, -1.4), 0.08 thick. A dog crate fits at `HOME.crate`. **Kitchen**: through the opening on the
right, x 9.4 to 24, z -8 to 9. The table stands at `HOME.table` (15.7, 0.5), its top at `HOME.top` 3.12, the chairs'
seats at `HOME.seat` 2.05.

| Mode | Light |
|---|---|
| `day` | sun through the window |
| `open` | the front door open, light falling in. `door: t => 0..1` opens it |
| `cold` | a grey, empty day: bad news |
| `night` | moonlight; the floor lamp is on with `on: { lamp: 0.9 }` |
| `kitchen` | night, one lamp over the kitchen table |
| `kday` | the kitchen by day |
| `party` | warm, with balloons, flags, presents and your `banner` |

More shot options: `roofless: true` (for a camera from above), `nolamp: true` (no kitchen lamp in the way), `dawn: true`
(day outside a dark room).

Camera: living room `see([4.6, 5.8, 10.6], [-3.6, 4.4, -3], { y: 900, f: 1080 })`; the door
`see([0.2, 4.6, 4.8], [4.4, 4.2, -8], { y: 900, f: 1100 })`; somebody on the rug
`see([-3.4, 4.6, 9.4], [-2.2, 3.7, -4], { y: 900, f: 1080 })`; the kitchen table
`see([18.6, 5.6, 7.0], [14.9, 4.5, -2], { y: 900, f: 1000 })`.

## The vet (`vet`)

The steel table is at the origin, 6.2 wide, its top at `VET.top` 3.3 (a paw pad on it makes it 3.385). +z is where the
family stands, -z the vet's side, with the cupboards and posters behind. The room is x -11 to 11, z -8 to 11, 10 high:
keep the camera's z under 11. `grave` is the same room with one lamp over the table and the rest dimmed.

Vet behind the table: `stand(who, [-1.5, -2.4], 14)`. Dog on it: `ground: VET.top + 0.085`. Family: z 1.2 to 3.
A child beside the table's end: `[3.9, 0.4]`.

Camera: `see([-1.2, 5.6, 9.6], [0.4, 4.7, -1], { y: 900, f: 1150 })`; `see([3.0, 6.2, 8.8], [-0.6, 4.4, -0.6],
{ y: 900, f: 1200 })` for `grave`.

## The classroom (`classroom`)

The person the shot is about sits at the origin, facing +z, toward the whiteboard at z +10. The teacher stands at
`ROOM.teacher` (4.6, 8.2). The desk's top is 3.14, seats 2.05; other desks at `ROOM.seats`. The room is x -11.5 to
11.5, z -13 to 10.4, windows on the left. The board shows `title`, up to three `lines` and a `picture`: `'sums'`, `'arm'`,
`'heart'` or your own `(g, w, h) => { draw }`. `tender` is late light through the windows, for a quiet talk.

Camera: over the shoulder to the board `see([3.6, 6.8, -4.6], [-0.4, 5.4, 9], { y: 900, f: 900 })`; back at the face
`see([5.2, 5.8, 8.2], [-0.6, 4.4, -1.5], { y: 900, f: 1050 })`.

## The globe (`globe`)

A blocky Earth of radius 13, at the origin, in a night sky. People on it are 0.62 of their size. Places are latitude and
longitude, `heading` 0 = facing north, 90 = east.

```js
const w = c.cast.dad; act(c, 'dad', stand(w, [0, 0], 0), 'joy', t); onGlobe(w, 47, 10, 262);        // pose at the origin first
const F = flight([47, 10], [40, -84], u, 4.6, 1.2);     // F.p = where something is on its way at u 0..1, F.up, F.f = its direction
arcs: t => 0.9 * lin((t - s.t0) / s.dur)                // a shot option: hearts fly along glowing arcs (0 none has left, 1.7 all are there)
```
`decor.globe`: `home` = where the arcs end, `from` = who sends one (and from where), `crowd: false` = only those people,
not the rest of the world as well. `spot(lat, lon, h)` is a point `h` above the ground: use it for the camera too:
`see(spot(18, -52, 19).toArray(), spot(33, -52, 0).toArray(), { y: 900, f: 980 })`.

## The clinic waiting room (`clinic`)

x runs along the window wall (0 = the middle of the window), z runs from that wall into the room. The floor is y 0.

| Thing | Where |
|---|---|
| Room | x -36 to 10.85 (the right wall), z 0 (window wall) to 34, ceiling 16.8 |
| Window | x -5.37 to 5.37, up to y 9.62, in the wall at z 0. The street is behind it |
| Open storefront | x -27 to -11.41, up to y 9.4: the way out to the street |
| Long couch (blue) | x -8.52 to 8.54, z 0.55 to 4.58. Seat top y 2.04, arms 2.86, back 3.99. People sit facing +z |
| Second couch `sofa2` | against the right wall from z 13.91, facing -x. Can be hidden |
| Glass table | x -2.92 to 2.68, z 10.94 to 13.66, top y 2.22. A camera must not sit inside it |
| Door | in the right wall, z 8.43 to 13.73, 8.25 high |

- On the long couch: `sit(who, [x, G.couch.z1 - 0.9 * S], 0, G.couch.seat)`, so the knees reach the edge.
- The open floor: between the couch and the table (z 5 to 10) and left of the table (x under -3.5).
- Camera: a long lens from z 24 to 31 looking at the couch, the window bright behind:
  `see([-6.2, 6.4, 24], [-0.6, 5.2, 3], { y: 900, f: 1500 })`.
- Mirrors: `floor`, `table`, `shelf` (the table's lower shelf), `window`. Default `['floor', 'table']`. Use `window` only
  when the glass is in the shot.

## The street (`clinic`, `mode: 'street'`)

The same place seen from outside; z is negative out here.

| Thing | Where |
|---|---|
| Building front | blue stucco wall at z -0.86, 17 high; the window and the open storefront as above |
| Pavement and road | z -0.86 down to -40; parking lines near z -18 |
| Car `car1` | a grey SUV, 17.4 long, centred at x -3.3, z -12.2, pointing along x. A second one at x 2.3, z -28.5 |
| Sky light | strongest around x -22, z -6 (in front of the storefront): stage outdoor action there |

List everyone who stands outside in `outdoor: ['boy', 'man']` so they take the sky's light, not the room's. Looking out
from inside (room mode) at someone on the pavement works too: list them in `outdoor` and give them a `key` light.
Camera: `see([-13.0, 5.4, -15.5], [-20.0, 4.9, -5.0], { y: 900, f: 1300 })`.

## The hospital room (`hospital`)

The floor is y -1 (`H.floor`). The headwall is z 0; the room runs to z 40 and from x -21.6 to 22; ceiling 20. It is
built 1.4 times larger, so people are scaled by 1.4 here: give `ground: H.floor` to `stand`/`walk`, and read sizes from
`c.cast.name.S`.

| Thing | Where |
|---|---|
| Bed | centred on x -0.8, from z 0.65 to 13.5, turned 6 degrees (`H.bed.yaw`). Mattress top `H.bed.top` 4.62, half-width 3.7 |
| Night stand and lamp | x 5.05 to 9.35, z up to 3.15, top y 4.53; the lit lamp shade at (7.0, 8.0, 1.5) |
| Chair | at (10.6, 4.2), turned toward the bed, seat y 2.1 |
| Steel trolley | at (-8.4, 3.4), top about y 4.5 |

- In bed: `lie(who, [-0.42, 4.75], H.bed.yaw, H.bed.top, { raise: 12 })` puts the head on the pillow.
- A visitor or doctor stands beside the bed past the night stand: x 4.9 to 6.2, z 5 to 8, facing the patient.
- Camera: high over the foot of the bed `see([4.4, 12.4, 20], [0.2, 6.6, 3.4], { y: 900, f: 1150 })`; or above the pillow
  for a face; or across the bed at someone on the far side (above y 8, so the person in bed does not cover them).
- Mirror: `floor` (dark glossy tiles). `lamp: 0` turns the bedside lamp off.

## The studio (`studio`)

A roll of coloured paper under three soft lamps, floor y 0, wall behind at z -10. Its colour is `decor.studio.color`.
`dark` keeps one side in shadow. Camera: `see([0, 4.6, 16], [0, 4.0, 0], { y: 900, f: 1500 })`.

## What a shot may ask

```js
drops: { set: 'yard', mode: 'gold', cam, act,
  // every place
  key: { to: [x, y, z], from: [x, y, z], color: [420, 380, 320], size: 2, angle: 0.6 },   // an extra soft lamp (clinic, hospital: 1750, 1700, 1600)
  mirrors: ['floor'],                     // which glossy surfaces reflect
  grade: { expo, sat, con, ... },         // replaces the place's own grade, so give every number you need (lighting.md)
  shutter: 1 / 60,                        // motion blur: 1/80 default, 1/50 for fast action, 0 for none
  k: 0.0735,                              // lens curvature (0 = straight lines)
  sizes: { boy: 0.9 },                    // one person smaller or larger in this shot
  noEvents: true,                         // ignore the film's events (a flashback to before the window broke)
  post: t => ({ white: 0, flash: [r, g, b, amount], zoomBlur: 0 }),
  // yard, home, vet, classroom, globe, studio
  on: { lamp: 0.9, front: [0.26, 0.30, 0.44] },   // a lamp's strength, or its strength in red, green and blue; 0 = off
  main: 'win',                            // the lamp that gets most of the pictures: the one whose shadows matter
  rim: { to, from, color, size, angle },  // a second extra lamp, from behind
  sun: { d: [x, y, z], c: [r, g, b], at: [x, y, z], wide: 0.03 },   // or null for none
  sunAt: t => ({ ... }), keyAt: t => ({ ... }),   // a sun or key lamp that moves
  glow: t => ({ lamp: 1, all: 1, sun: 1, amb: 1 }),   // strengths that change during the shot (a lamp flickers on)
  amb: [r, g, b], bounce: 1,              // light everywhere; strength of the bounced light
  roofless: true,                         // home, vet, classroom: take the ceiling off
  // clinic and hospital
  outdoor: ['man'],                       // clinic: people in daylight
  hide: ['sofa2'], move: { car1: [4.4, 0, 0] },   // clinic parts: sofa2, car1, glass
  light: 1, sky: 1.2, dust: false,        // the main light; clinic: the sky through the glass; no dust specks
}
```

The lamps of each place, for `on`: yard `sky`; home `win ceil front porch moon lamp pend pendUp kday`; vet `ceil win
front exam`; classroom `ceil win front`; globe `key rim fill`; studio `key fill top`.

## Events: things that happen once and leave a mark

Listed once, in `build()`'s return value, with the time they happen. Because each is a pure function of time, every
later shot shows the result without being told.

```js
return { shots, events: [
  { set: 'clinic', kind: 'shatter', t: S('crash').word('smashed'), from: [3.2, 5.0] },   // the window breaks; glass stays on the couch and floor
  { set: 'yard', kind: 'burst', t: tHit, at: [5.4, 3.5, 1.6], n: 26, shape: 'lump', color: '#fbfaf8', size: 0.1, speed: 4, up: 3 },
  { set: 'home', kind: 'flash', t: tLand, at: [x, y, z], size: 1.5, color: [3.2, 2.8, 1.8], life: 0.14, lights: [x, y, z] },
] };
```

| Kind | What it does |
|---|---|
| `burst` | `n` bits fly from a fixed point, fall (gravity 30 studs/s²) and stay on `ground` (or vanish with `stay: false`). `shape`: `lump chip ball paper coin`. `dir: [x, y, z]` pushes them one way |
| `flash` | a bright star for `life` seconds (a glint, a spark, a camera flash). `at` may be a function `(t, c) => point`. `lights` = a point it lights up while it lasts |
| `shatter` | clinic only: the window bursts into the room from the point `from: [x, y]` |

Pair an impact with the camera: `hit(cam, t, tHit, 0.35)` and a `boom` or `drop` sound cue on the same word.

## Building a new place

Copy `src/studio.js` into the film's `src/` under a new name. It is the smallest set there is, and it is written as the
pattern, in four numbered steps:

1. **What stands there.** Use `box`, `mesh`, `M`, `quiltBox` and `tileTex` from `src/kit.js`; painted surfaces (wallpaper, boards,
   shingles, concrete, rugs, windows) from `src/patterns.js`; trees, grass, sky and flowers from `src/nature.js`.
2. **The same place as a few plain boxes** (`rough()`, then `add([x0, x1], [y0, y1], [z0, z1], colour)`): the bounced
   light is worked out from these. Floor, ceiling, walls and the big furniture are enough.
3. **What shiny things reflect** (`envOf`): glowing boxes for the lamps and windows, dim ones for the walls.
4. **The lamps and the kinds of light.** `panel(corner, sideU, sideV, facing, [r, g, b])` is a flat lamp: a ceiling panel, a
   window. `dome(colour, { low })` is an open sky, `beam(...)` sunlight that comes in and bounces on. Then
   `lightUp(set, gi, lamps, modes)`: each mode says which lamps shine (`on`), the `main` one, a `sun` or null, `amb` and
   the `grade`.

Then hand it over: `return { shots, sets: { kitchen: makeKitchen } }`. Give the set `stage: { at: [x, z], ground, room }`
(a clear spot, for `--cast kitchen`) and `outside: true` if it is outdoors. For a glossy floor see `mirrors` in
`src/vet.js`, for dust in the light `motes`, for something that opens or moves the `update(t, s)` function at the end of
`src/home.js`. `bake(group)` joins still parts into a few draw calls: do it, or a detailed room gets slow.

What makes a place look real here: rounded edges on everything (`rad: 0.03` or more), a painted pattern on every
large surface, light that comes from lamps and windows you can see, small things in the corners (skirting, frames,
plants, things on tables), and one strong colour theme per place. Use CC0 textures (Poly Haven, ambientCG) and list them
in the film's CREDITS.md.

Look at it early: `node SKILL/tools/stills.mjs <film> --cast kitchen --samples 16` takes a few seconds.
