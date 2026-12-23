# Things and the dog

Contents: how to use a thing · the list with sizes · what moves on them · the dog · your own things

`docs/things.jpg` shows all of them. They are listed in `film/people.js` under `props`, and each shot places the ones it
needs. The words, colours and numbers on them are yours.

```js
export const props = {
  pup: { kind: 'dog', coat: 'gold', collar: 'none', scale: 0.8 },
  poster: { kind: 'poster', title: 'FOUND', note: 'NO COLLAR', words: 'CALL MIA', tape: true },
  mug: 'mug',                                                   // no options: just the kind
};
```

## How to use a thing

```js
place(c.props.mug, [16.4, HOME.top, 0.5], [0, 30, 0], 1.2);      // stands on something: position, turn in degrees, size
setAt(c.props.poster, [0, 3, 2], [0, 0, 1], [0, 1, 0]);          // hangs or is held up: position, the way it faces, its top
c.cast.boy.hold('R', c.props.wallet, { p: [0, -0.5, 0.2], r: [80, 0, 0] });   // fixed to a hand
c.props.jar.userData.fill(0.6);                                  // what moves on it
```
`place` comes from `src/props.js`, `setAt` and `setFlat` from `src/stage.js`. A thing that a picture does not place is
hidden in it. What moves on a thing keeps its last value, so set it in every shot that shows the thing. Sizes grow and
shrink with the place (1.4 in the hospital, 0.62 on the globe). Things are chunky on purpose: hands are big and a
phone's screen is small.

## The list

Sizes in studs: wide x high x deep. "Lies" = flat on its back, front up (use `place`, or `setFlat`). "Faces +z" = upright,
its origin in the middle (use `setAt`). "Stands" = its origin is under it (use `place`).

| Kind | Size | How | Options | Moves |
|---|---|---|---|---|
| `wallet` | 0.92 x 0.20 x 0.64 | lies | `color` | |
| `phone` | 0.48 x 0.06 x 0.96 | lies | `color`, `screen` (its colour), `glow` (0 = off) | |
| `mug` | 0.76 x 0.50 x 0.54 | stands | `color`, `drink` (its colour) | |
| `book` | 0.84 x 0.16 x 1.12 | lies | `color` | |
| `box` | 1.20 x 0.80 x 1.00 | stands | `color`, `size` | |
| `ball` | 0.90 | stands | `color`, `size` (half its width) | |
| `note` | 0.80 x 0.40 | lies | `color` | |
| `envelope` | 0.90 x 0.60 | lies | `color` | |
| `clipboard` | 0.84 x 1.16 | lies | `color` | |
| `coin` | 0.40 | lies | `color` | |
| `card` | 1.10 x 1.54 (`w: 1.1`) | faces +z | `name`, `w`, `foil`, `full` | `shine(k)` a gleam runs over it |
| `binder` | 4.28 x 0.26 x 3.00 open | lies | `cards` | `open(k)`, `pocket(i, k, up, tilt)` card i (0 to 17) comes out, `all(k)`. Use `placeBinder` from `src/cards.js` |
| `cards` | many cards in the air | | `n` | `move(i => [x, y, z, rx, ry, rz, size])` |
| `spread` | 5.00 x 0.46 x 0.56 | stands on `table` | | `deal(k, gone)` cards laid out one by one, and sold |
| `table` | 5.50 x 2.30 x 2.56 | stands | | `legs(k)` folds out |
| `sign` | 4.67 x 5.45 x 0.40 | stands (its stakes go 0.5 into the ground) | `lines: ['LEMONADE', '50 CENTS']`, `icon`, `colors` | |
| `poster` | 1.50 x 2.00 | faces +z | `title`, `note`, `words`, `color`, `ear`, `line`, `tape`, `w`, `bend` | |
| `drawing` | 1.75 x 1.28 | faces +z | `words`, `color`, `ear`, `line`, `bow`, `heart` | |
| `bill` | 1.24 x 0.56 | faces +z | `w` | |
| `cash` | many bills in the air | | `n` | `move(i => [x, y, z, rx, ry, rz, size])` |
| `jar` | 1.24 x 1.55 | stands | `words` | `fill(k)` |
| `crate` | 3.90 x 3.40 x 3.17 | stands, door at +z | `name` | `door(k)`, `name(k)` |
| `bowl` | 1.20 x 0.49 | stands | `color` | |
| `cake` | 2.72 x 2.60 | stands | `number` (1 to 999), `color` | `flame` (the flame itself) |
| `partyhat` | 0.72 x 1.02 | stands | | |
| `emptywallet` | 1.96 x 0.12 x 0.88 open | lies | | `open(k)` |
| `invoice` | 1.70 x 2.32 | faces +z | `title`, `name`, `note`, `rows`, `total`, `color`, `icon` | `ring(k)` a red ring round the total, `dim(k)` |
| `message` | 0.72 x 1.40 | faces +z | `from`, `text`, `when`, `image` or `picture` | `on(k)` the message slides in |
| `laptop` | 3.30 x 2.29 x 2.83 | stands, screen to +z | `title`, `line`, `more`, `goal`, `start` | `money(v)` the amount, up to 99,999 |
| `readout` | 3.10 x 1.24 | faces +z | `unit`, `value` | `show(v)` |
| `scanner` | 1.25 x 2.87 | faces +z, handle down | `top`, `name`, `color`, `accent` | `show(top, name)`, `on(k)` |
| `parcel` | 3.00 x 1.82 x 2.31 | stands | `to`, `place`, `cards` | `open(k)` 1 = flaps up, 2 = folded back, `glow(k)`, `cards(k, up)`, `base(k)` |
| `letter` | 1.64 x 2.16 | faces +z | `head: ['CITY ANIMAL', 'SHELTER']` | |
| `notebook` | 2.26 x 0.14 x 1.54 open | lies | `left`, `right`, `draw` | |
| `pencil` | 0.14 x 1.62 | stands on its tip | | |
| `blanket` | 3.00 x 1.07 x 3.00 | stands (over something) | | |

`k` runs from 0 to 1. Time it like anything else: `c.props.invoice.userData.ring(io((t - s.word('hundred')) / 0.4))`.

The trading cards show made-up creatures. Real card art, game logos and money designs belong to others: leave them out,
the story reads just as well.

Rules of thumb for a phone's screen: a thing that matters fills a third of the picture's width; words on it are three
short words at most; hold it still for 0.6 s so it can be read.

## The dog

```js
rex: { kind: 'dog', coat: 'gold', collar: 'tag', collarColor: '#1f6fd6', scale: 0.92 }
```

| | |
|---|---|
| `coat` | `gold` `black` `brown` `white` `grey` `spotted`, or your own: `{ like: 'gold', base: '#c98a4a', dark: '#5a3015', light: '#fff4e2' }` (body, ears and patches, belly and paws) |
| `collar` | `tag` (a band with a bone tag), `bow` (checked, with a dotted bow tie), `none` |
| `scale` | 1 = 2.6 studs high, a good half of a kid's height, and 2.7 long; 0.8 = a puppy |

How he moves and feels is in `acting.md`. On a dark coat his eyes, brows and lids get pale lines, so every mood can
still be read; in a dark room add `fur: 1.5`.

## Your own things

```js
toy: { file: 'assets/models/toy.glb', size: 1.2 }               // a model you may use; size = its largest side in studs
robot: THREE => { const g = new THREE.Group(); /* build it */ return g; }   // or build it in code
```
Build it the way the others are: rounded edges, one or two flat colours, a drawn detail (a label, a seam, a line), no
photographs. `src/things.js` is a good place to copy from: `mesh`, `box`, `M` (a material) and `pic` (a picture painted on
a canvas) do most of the work. A function in `userData` is how a shot moves a part of it.
