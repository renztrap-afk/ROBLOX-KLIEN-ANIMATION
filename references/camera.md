# Camera

The rule of the style: **the camera never stops.** Every shot moves from its first frame to its last, and the move
means something: closer as tension rises, down to the thing that fell, round to the face that reacts.

Contents: looks · moving between looks · the snap · whips · the other way: aim and path · hand-held life, impacts,
focus · the moves the style uses · composing for a phone · learning a camera from footage

## A look

Say where the camera stands, what it looks at, and **where in the picture that thing should appear**:

```js
{ p: [0.9, 1.7, 9.0], at: [-0.1, 2.5, 2.6], x: 540, y: 850, roll: 1.5, f: 1371, ap: 0.05, fo: [x, y, z] }
```

| | |
|---|---|
| `p` | where the camera stands, in studs |
| `at` | the point it looks at: a face, two hands, the thing |
| `x`, `y` | where that point lands in the 1080 x 1920 picture. Default 540, 640. A face between y 600 and 900 leaves room above and keeps clear of the captions (y 1270 to 1470) |
| `roll` | tilt in degrees; a roll that creeps from -5 to +2 during a shot is half of this style |
| `f` | the lens: 1371 (default) = a picture 70 degrees high |
| `ap` | the opening: how soft the out-of-focus parts are |
| `fo` | what is sharp, if it is not `at` |

`see(p, at, { x, y, f, roll, ap, fo })` from `src/stage.js` makes one still camera out of this. It is exact: the lens's
curvature and the tilt are worked out, so the point lands where you said.

| Lens `f` | Picture height | Used for |
|---|---|---|
| 900-1100 | wide; rooms feel big, near things loom | a whole room, a crowd, looking down from above |
| 1250-1500 | normal | most shots |
| 1900-2100 | long; flat, calm, background pulled close | an opening view from far away |

How much fits: at distance d the picture is d x 1920 / f studs high and d x 1080 / f wide. A standing adult is 6.8 tall:
at f 1371 they fill the height from 5 studs away, and a head-and-shoulders close-up is 3 away.

| `ap` | Look |
|---|---|
| 0.01-0.03 | nearly everything sharp: wide shots, action |
| 0.04-0.06 | the subject sharp, the room soft: the default |
| 0.07-0.10 | very shallow: a small thing, a face that fills the picture |

## Moving between looks

```js
import { go, snap, io, out } from '../src/stage.js';
cam: go(s, [
  [0,    { p: [1.9, 5.7, 3.4], at: [-2.9, 5.3, 0.1], y: 760, roll: -5, ap: 0.05 }],
  [0.55, { p: [0.9, 5.6, 2.3], at: [-2.6, 5.35, 0.2], y: 740, roll: -2, ap: 0.06 }, io],
  [1,    { p: [0.25, 5.4, 1.36], at: [-1.95, 5.3, 0.48], y: 735, roll: 1, ap: 0.035 }, out],
])
```
The numbers in front are parts of the shot (0 = the cut in, 1 = the cut out), so the move keeps its shape when the voice
changes. The word at the end is how that look is reached: `lin` even, `io` slow at both ends, `out` fast then settling, or
`snap(s)`. Between two looks the camera swings round what it looks at and comes nearer in even steps of size, so the
subject never slides out of the picture.

## The snap

`snap(s, share, seconds)` is the move this style lives on: most of the way (82%) in the first half second, then a slow
drift to the cut. The eye gets the energy of a fast move and still has time to read the picture.

```js
cam: go(s, [[0, { p: [-3.6, 2.6, 14.6], at: [-0.6, 2.7, 2.4], y: 860, roll: -5 }],
            [1, { p: [0.9, 1.7, 9.0], at: [-0.1, 2.5, 2.6], y: 850, roll: 1.5 }, snap(s)]])
```
Use it on about half the shots: the first one, every new place, every surprise. Give the quiet shots an even drift
(`lin`), or the film gets tiring. `snap(s, 0.88, 0.62)` for a longer rush, `snap(s, 0.6, 0.9)` for a softer one.

## Whips

`pan: true` on a look makes the camera turn on the spot instead of swinging round its subject: a whip from one thing to
another inside a shot. Give it 0.15 to 0.25 of the shot and an `io`.

## The other way: aim and path

`src/camera.js` has the plain tools the first version was built on. They still work, and a path through many keys is
sometimes what you want:

```js
cam: t => hh(path(t, [
  [s.t0, aim([-6.6, 3.6, 14.2], [-2.2, 3.9, 7.4], 1300, 1.5)],
  [tDrop, aim([-5.6, 2.4, 13.0], [-5.6, 2.6, 6.6], 1300, 0.4)],
  [s.t1, aim([-4.4, 0.85, 11.0], [-9.0, 0.25, 0.3], 1380, -1.4)],
]), t, 1.2)
```

| Helper | Does |
|---|---|
| `aim(from, to, f, roll, { aperture })` | a camera at `from` with `to` in the middle of the picture, focused on it |
| `path(t, [[time, cam], ...])` | one smooth curve through the keys, without stopping or swinging past one |
| `orbit(centre, radius, angle, height, f)` | a camera on a circle round a point |
| `shift(cam, dx, dy, dz, extra)` | the same camera, moved |

## Life, impacts, focus

| Helper | Does |
|---|---|
| `hh(cam, t, amount)` | hand-held life: 0.6 calm, 1.2 normal, 1.6-1.8 tense or running |
| `hit(cam, t, t0, strength)` | a jolt at `t0` that settles in half a second: 0.35 a small landing, 0.55 a shove, 1 a crash |
| `pull(near, far, k)` | a focus distance moving from `near` to `far`: `c.focus = pull(a, b, io((t - t0) / 0.5))` |
| `ease.io / out / in / back / ioq / lin` | how a 0-to-1 move is paced (`back` overshoots and settles) |

With `go`, wrap it: `const move = go(s, [...]); return { cam: t => hit(move(t), t, tHit, 0.35), ... }`. The blurred rush
that opens a film and the white-out before the closing card are automatic (`open: 'none'` in `film/story.js` turns the
first one off).

Shutter: `shutter: 1 / 80` by default, `1 / 60` for a soft or fast-travelling shot, `1 / 50` for running. Blur comes from
real movement during the shutter, so a fast move blurs by itself.

The lens curves the picture very slightly and lets the colours part a hair at the corners, like a real one. `k: 0` in a
shot gives straight lines, `k: 0.2224` the stronger curve of version 1.0 (`see` places things for the default, so with
another `k` they land a little off).

## The moves the style uses

| Move | How | When |
|---|---|---|
| Snap in with a roll | `go` + `snap`, roll -5 to 2, ending 30 to 40% nearer | a new place, a surprise, the hook |
| Low and close | `p` y 1.2 to 1.7, `at` the small one's eyes | a child, a dog, whoever is weak |
| Race along something | two looks far apart on a line, `snap(s, 0.88, 0.62)` | posters, a queue, a row of faces |
| Through a thing | the last look right in front of a ring, a door, a gap | a detail becomes the picture |
| Follow in | the camera moves the way the person runs, at their speed, lands behind them | a hug, a chase |
| Drop to the floor | `path` or `go` from chest height to y 0.9, aimed past the thing | something falls |
| Rack focus | `fo` on the near thing in one look, on the far face in the next | from a letter to who reads it |
| Even drift | `lin`, 10% nearer, roll 3 to -2 | a sad moment, night, silence |
| Impact | `hit(...)` on the word | landings, slams |

Change the size of the picture from shot to shot: wide, close, low, high. Two shots of the same size in a row look like a
mistake.

## Composing for a phone

- Captions cover y 1270 to 1470. Faces go above them; hands and things above or below.
- One subject. If two people matter, put their faces on one diagonal, close together.
- Check the line from the camera to the face: a raised arm, another person or a table in between hides it. Move the
  camera to the other side or raise it.
- Keep the camera out of furniture and walls (`sets.md` has every wall). Something large and blurred at the edge of the
  picture is fine; something in the middle is not.
- Depth in every shot: something near and soft, the subject sharp, something bright behind (a window, a lamp).

## Learning a camera from footage

`tools/solve-camera.mjs` finds where a real camera stood from points you can name in its frame (the corners of a
window, a table, a door). Give it 6 or more points per frame and it returns `{ p, yaw, pitch, roll, f }` in this
film's own form, plus any size you did not know and the lens curvature. A good solve ends under about 8 pixels of
error. Run `--selftest` to see it work, and read the comment at the top of the tool for the file format.
`--grab video.mp4 1.35 3.75` saves frames to pick points on.

`tools/compare.mjs <film> --ref video.mp4` then puts a reference beside your film at the same moments. Use both to
learn how a shot was framed and how far the camera travelled, then stage your own shot.
