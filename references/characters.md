# Characters

Contents: the body · describing a person · hair · hats · clothes · your own shirt or trousers · faces · the look ·
checking the cast

`docs/people.jpg` shows every hair style, hat and outfit, `docs/faces.jpg` every face. How people move and act is in
`acting.md`; the dog is in `props.md`.

## The body

Sizes are in studs (a stud is about 28 cm). A person faces +z; their left is +x. Before scaling:

| Part | Size |
|---|---|
| Torso | 2 wide, 2 tall, 1 deep; its centre is the person's position `p` |
| Head | about 1.3 wide and 1.2 tall: a big head on a small body |
| Arms | 1.40 long to the wrist, shoulders 1.29 out and 0.62 up from the torso centre; the middle of the fist is 0.335 further on. They bend in a smooth arc, no hard elbow |
| Legs | 1.7 long, hips 0.94 below the torso centre and 0.43 out |
| Standing | torso centre 2.98 above the floor; ankles (the leg's target) 0.34 above it |

Everything is multiplied by the person's size `S` = their own scale x the set's scale (the hospital is built larger and
the globe smaller, so people there are scaled by 1.4 and 0.62). Read it at run time as `c.cast.boy.S`. A standing adult
is 6.8 studs tall, a kid 4.8. `eyeLine(people.boy)` from `src/stage.js` gives the height of somebody's eyes.

## Describing a person (`film/people.js`)

```js
mia: { build: 'kid', skin: '#b9774a', hair: { style: 'pigtails', color: '#2a1a10' }, look: { lashes: true },
       top: { kind: 'starhood', color: '#ffb02e' }, pants: 'jeans', shoes: { kind: 'kicks', stripe: '#9a6fe0' } },
vet: { build: 'adult', scale: 1.26, skin: '#e9c7a0', hair: { style: 'bun', color: '#8a4b22' }, look: { glasses: true },
       top: 'vetcoat', pants: { kind: 'plain', color: '#1fa79c' }, shoes: 'white' },
```

| Field | Values |
|---|---|
| `build` | `adult` (scale 1.30), `big` (1.34, larger head), `teen` (1.10), `kid` (0.92), `small` (0.84). `scale` overrides the size |
| `skin` | any colour. The demos use `#b9774a`, `#b4613f` and `#e9c7a0` |
| `hair`, `hat` | see below |
| `top`, `pants`, `shoes` | see below |
| `look` | small things about the face, see "The look" |
| `head` | `{ w, d, h, n, r }` to reshape the head (n = how square: 2.5 round, 3.4 boxy); `headY` raises it |
| `body` | `{ chest: [1.0, 0.52], waist, step, arm: [0.35, 0.36], taper, armLen, shoulder: [1.29, 0.62], leg: [0.42, 0.45], hip, hand, shoe: [0.80, 0.76, 0.86] }`, half sizes in studs; give only what you change (a slim teen: `body: { chest: [0.87, 0.5] }`) |
| `expression` | the face they wear when a shot gives none |
| `seed` | changes the folds of the clothes and the rhythm of their breathing |
| `res: 0.5` | half-size paintings, for somebody who is only ever far away |

Tell people apart at a glance: different heights, different top colours, different hair. Blocky faces are alike, so
silhouette and colour do the work. Give each person one thing nobody else has (a star, glasses, a tie).

## Hair

Built in code strand by strand, shaped to the head, matte and inked:

`bald buzz short messy spiky swoop curtain mop curly afro bob long tresses ponytail pigtails bun sides`

`hair: 'messy'` or `{ style: 'messy', color: '#3b2314', seed: 4 }` (the seed changes how the locks fall). `tresses` is
very long hair, `sides` is bald on top.

Do not make hair shine and do not model it as one smooth shape: that is what makes it look like plastic.

Your own hair model (one you made or may use):

```js
hair: { file: 'assets/hair/mine.glb', fit: 1.15, y: 0.05, color: '#402010', under: { color: '#1d120b' } }
```
`fit` = its width as a multiple of the head's, `y` raises it, `color` repaints it (leave out to keep its picture),
`under` paints the scalp below it so no skin shows between the strands. The model is centred on the head, so build it
around a head-sized box. Hair from a game's catalog belongs to whoever made it: do not put it in a film you publish
unless they allow it, and never pass the file on.

## Hats

`hat: 'cap'`, or with options `hat: { kind: 'cap', color: '#2f5fa8' }`.

`beanie cap hard party band`. Every hat fits every hair style: the hair inside it lies down by itself.

## Clothes

Painted on canvases when the film loads: folds, seams, collars, pockets, a cloth weave. There are no outfit files.

| Top | Options beside `color` |
|---|---|
| `tee` | `stripe: '#f4f1ea'` (a band across the chest) |
| `shirt` | `sleeves: 'short'` |
| `hoodie`, `starhood` (star on the chest, striped sleeves), `jacket` | |
| `stripes` | `colors: ['#ffc93d', '#2f7fd0']` instead of `color` |
| `cardi` | `inner` (the shirt under it) |
| `coat` | a white coat or suit jacket: `shirt`, `tie`, `pens` (false = none) |
| `vetcoat` | a white coat over scrubs with a stethoscope: `scrubs` |
| `tank`, `gown`, `floral` | |
| `vest` | `trim`, `panel` |
| `hivis` | a road worker's vest; it keeps its own colours |
| `plaid`, `denim` | denim: `inner` |

`pants`: `'jeans'` (`color`), or `{ kind: 'plain', color, crease, denim, rips, cuff }`.

`shoes`: `white black brown orange teal jet boots`, or a trainer `{ kind: 'sneak' | 'runner' | 'kicks', color, stripe }`,
or `{ color, sole }`.

To add an outfit, paint `TOPS.name = (skin, o) => ({ torso, arm })` the way `src/wardrobe.js` does. The torso canvas is
2048 x 700 (x = 0 and 2048 are the back centre, 1024 the front), the limb canvas 1280 x 640 (y = 0 is the shoulder or
hip).

## Your own shirt or trousers

If you make Roblox clothing, the flat 585 x 559 picture you upload there works here:

```js
top: { kind: 'template', file: 'assets/clothes/shirt.png' }, pants: { kind: 'template', file: 'assets/clothes/pants.png' }
```
Use pictures you drew yourself. Other people's clothing is their work, and there is no tool here that fetches it.
Already unwrapped pictures: `{ kind: 'own', torso: 'x.png', arm: 'y.png' }` for a top, `{ kind: 'own', leg: 'z.png' }`
for trousers, drawn on the canvases above.

## Faces

36 of them (`docs/faces.jpg`), each a set of numbers, so any face can turn into any other, look around, blink and cry.

| Mood | Faces |
|---|---|
| Calm | `neutral` `smile` `warm` `kind` `proud` `deadpan` `smirk` `sideeye` `focus` `set` |
| Happy | `grin` `joy` `beam` `laugh` `tiny` (a delighted child) `joytears` |
| Surprise, fear | `wow` `gasp` `shock` `wide` `sweat` `scream` |
| Worry, sadness | `worry` `worried` `sad` `plead` `brave` (smiling through it) `gentle` `grave` `spent` `cry` |
| Pain, anger, effort | `pain` `grit` `effort` `angry` |
| | `asleep` |

Change one a little with numbers: `face('smile', { px: 0.6, open: 0.8 })`. The numbers: `open` (lids, 0 to 1.2),
`squint`, `px` `py` (where the eyes look, -1 to 1), `arc` (the shape of a shut eye), `iris` `pupil`, `wet` (tears standing
in the eye), `tl` `tr` (one tear running down, 0 to 1), `stream`, `by` `ba` `bb` (brows: height, slant, bend), `mw` `mo`
`ms` `mx` `my` (mouth: width, opening, smile, place), `teeth`, `tongue`, `wob` (a trembling lip), `ew` `eh`, `asym`.

A face of your own that a set of numbers cannot make: `addFaces({ robot: g => { ... } })` from `src/faces.js` (units are
head studs, origin at the face centre, y down). Such a drawing cannot blend with the others.

## The look

`look: { ... }` changes how one person's face is drawn, in every expression:

| | |
|---|---|
| `eye: 1.1`, `apart: 0.24`, `eyeY` | size of the eyes, how far from the middle (0.222), how high |
| `dots: true` | the classic plain black oval eyes |
| `lashes: true` | |
| `brow: '#6b3c1a'`, `browW`, `browLen`, `noBrow: true` | |
| `mouthY` | how high the mouth sits |
| `glasses: true` | or a colour, or `{ color, square: true }` |
| `moustache: '#d8d8d8'` | |

## Checking the cast

```
node SKILL/tools/stills.mjs <film> --cast studio
```
Look at everybody from the front and the back, then all together. Ask: could I tell them apart as thumbnails? Does
anything look smooth, shiny or airbrushed? Is each one the age and size the story says? Fix it now.
