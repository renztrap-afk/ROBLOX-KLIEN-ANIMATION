# Lighting

Contents: how it works · lamps and modes · shaping a shot · grades · clinic and hospital · the preview's light ·
fixing a shot

## How it works

There is no baked light and no ray tracer. Each frame is the average of many ordinary pictures (56 for the final one).
Every one of those pictures uses:

- a few shadowed lamps, each time at a different spot: a random point on a ceiling panel, on the window, on the sky,
  the sun, plus small "bounce" lights;
- a different point on the lens (depth of field), instant in the shutter (motion blur) and sub-pixel offset.

Averaged, the points become areas: shadows are soft where the lamp is big and near, and stay crisp where something
touches the floor. The bounce lights come from tracing light through a rough copy of the place when it loads: where
light from the lamps and windows lands, a small coloured emitter is left, so a red shirt near a white wall tints it and
the corners are never black. Picture `i` always uses the same random numbers, so there is no noise and no flicker.

## Lamps and modes

The yard, home, vet, classroom, globe and studio share one rig (`src/light.js`). Each place lists its lamps once; a
**mode** says which of them shine, with what sun and what grade (`sets.md` has the modes and lamp names). A shot
changes the mix with `on`:

```js
nobody: { set: 'home', mode: 'night', on: { front: [0.26, 0.30, 0.44], lamp: 0.9 }, ... }
```
A number scales the lamp, three numbers scale its red, green and blue, 0 turns it off; lamps you do not name keep what
the mode gives them. `main` is the lamp that gets a place in every picture: name the one whose shadows matter.

`glow: t => ({ lamp: 0.2 + 0.8 * k })` changes strengths while the shot runs (a lamp comes on, light fades). `all`,
`sun` and `amb` work there too.

## Shaping a shot

| You want | Do |
|---|---|
| A face to stand out | `key: { to: [the head], from: [2 studs above the camera, to one side], color: [420, 380, 320] }`. Half of that is a gentle lift, double is strong |
| A bright edge against a dark room | `rim: { to: [the head], from: [behind, high, to the side], color: [500, 620, 900] }` |
| A sad room | a mode with little light (`cold`, `grave`, `tender`), `front` low, one lamp or window clearly brighter |
| Evening outside | `yard` in `gold`, faces turned toward the sun (it comes from the left and the road side) |
| Something glows (an open box, a screen) | `key` from the thing itself, small and close, in its colour; and `glow` on the thing if it has one |
| No light on somebody in the background | leave them: a dark figure in front of a bright window reads better |

In the clinic and hospital the default `key` is 1750, 1700, 1600, because the rooms are far bigger; 3000 and more is
strong there.

## Grades

`grade: { expo, sat, con, gam, tint, lift, vig, bloom, bloomTh, ca, sharp }` = exposure, saturation, contrast, gamma,
colour tint, lifted blacks, vignette, bloom amount and threshold, colour fringe at the corners, sharpening. A shot's
grade **replaces** the place's own, so start from these and change one number:

| Look | expo | sat | con | vig | bloom | Tint |
|---|---|---|---|---|---|---|
| Yard, day | 1.0 | 1.10 | 1.08 | 0.16 | 0.06 above 1.25 | 1.02, 1.0, 0.985 |
| Yard, gold | 1.0 | 1.12 | 1.06 | 0.20 | 0.10 above 1.15 | 1.05, 0.99, 0.92 |
| Home, day | 1.0 | 1.10 | 1.08 | 0.24 | 0.09 above 1.15 | 1.02, 1.0, 0.97 |
| Home, cold | 1.0 | 0.80 | 1.12 | 0.42 | 0.05 above 1.2 | 0.92, 0.99, 1.10 |
| Home, night | 1.25 | 1.0 | 1.10 | 0.42 | 0.10 above 0.9 | 0.94, 1.0, 1.10 |
| Vet, room | 1.0 | 1.05 | 1.10 | 0.24 | 0.07 above 1.2 | 0.98, 1.0, 1.01 |
| Classroom | 1.0 | 1.06 | 1.10 | 0.26 | 0.08 above 1.15 | 1.01, 1.0, 1.01 |
| Clinic room | 1.0 | 1.08 | 1.13 | 0.20 | 0.05 above 1.4 | blacks -0.02 |
| Street | 1.0 | 1.08 | 1.14 | 0.22 | 0.04 above 1.6 | |
| Hospital | 0.98 | 1.08 | 1.13 | 0.22 | 0.05 above 1.6 | 1.01, 1.0, 0.985 |

White clothes, white fur and screens burn out first. If a white coat loses its folds, lower the lamps (`on`) before you
touch `expo`: the rest of the picture keeps its light.

## Clinic and hospital

These two keep the rig of version 1.0 and their own switches: `light: 0.8` dims the main light, `sky: 1.2` brightens
the sky through the clinic's glass, `lamp: 0` turns the hospital's bedside lamp off, `outdoor: ['name']` lights
somebody by the sky. Their light, as a guide for a big room of your own (red, green, blue): clinic ceiling panels 3900,
3960, 4080; open storefront 1700, 1800, 1960; window 700, 760, 860; a soft front light 2150, 2110, 2040. Hospital: a warm
ceiling panel 2780, 2700, 2540; the bedside lamp 130, 82, 40, strong close up; daylight from the left 900, 960, 1050.

## The preview's light

While it plays, the preview averages only 6 pictures, so some shots would look darker or bluer than the finished film.
`node SKILL/tools/quick.mjs <film>` measures the difference in every shot and writes `film/quick.js`, which corrects the
preview. Run it when the light is the way you want it. It never changes the finished film.

Paused, the preview sharpens to 48 pictures in a second or two; judge light only then, or on stills.

## Fixing a shot

| Problem | Do |
|---|---|
| A face is dark | turn the person toward the lamps, or add a `key` aimed at the head from above the camera |
| Someone outside the clinic is a silhouette | add them to `outdoor`; seen from inside, also give a `key` aimed at them |
| The shot is flat | move the camera so a window or lamp is behind the subject, and add a `key` from the side; lower `front` |
| Too bright or washed out | lower the brightest lamp in `on`; in the clinic `light: 0.85` |
| A black dog is a black hole | `fur: 1.5` in `showDog`, and a `rim` |
| Reflections missing on the floor | add `'floor'` to `mirrors` |
| Grain or banding in a still | you are looking at preview quality; take the still at 48 samples or more |
| Shadows look hard | fewer than about 24 samples; the final render uses 56 |
| The light jumps inside a shot | something in `glow` or `on` is not smooth; `tools/check-film.mjs` names the moment |

Samples: 6 at half size while the preview plays, 48 when it pauses, 56 for the render (`SAMPLES=` changes it; 32 is a
fair fast render, above 64 you will not see a difference).
