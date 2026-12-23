# Acting

Contents: how `act` works · poses · hands · holding things · where they look · faces over time · the dog · recipes ·
what makes it feel alive

Everything here comes from `src/stage.js`, `src/poses.js` and `src/dog.js`. Positions are studs in the room, angles are
degrees, yaw 0 faces +z and yaw 90 faces +x.

## How `act` works

`act(t, c)` is called for every picture, several times with slightly different `t` (that is the motion blur). At its
start everybody and everything is hidden: show what the shot needs, every time, computed from `t` alone. Never keep a
value from one call to the next.

```js
act(t, c) {
  const w = c.cast.mia, P = stand(w, [-1.6, 2.2], 62, { lean: 10 });      // 1. a pose
  fist(P, w, 'L', [0.35, 3.05, 1.75]);                                    // 2. hands at points in the room
  P.look = [1.5, 1.4, 3.1];                                               // 3. where she looks
  act(c, 'mia', P, [[s.t0, 'smile'], [stop, 'wow', 0.12]], t);            // 4. show her, with her faces
  showDog(c.props.pup, dogPose.sit(c.props.pup, [1.5, 3.1], -34), DOG_MOOD.sad, { look: [-1.2, 3.6, 3.4] });
  setAt(c.props.poster, [0, 3, 2], [0, 0, 1]);                            // 5. things
}
```
`act(c, name, pose, face, t, { blink, eyes, life, sharp })`: `blink` a moment or a list of moments, `eyes: { px, py }`
turns only the eyes, `life` = breathing and small shifts of weight (0.8; 0 for a photo, 0.4 for a runner), `sharp: 2`
paints the face finer for an extreme close-up.

## Poses

| Helper | Gives |
|---|---|
| `stand(who, [x, z], yaw, { ground, stance, lean })` | standing, arms relaxed |
| `walk(who, [x, z], yaw, phase)`, `run(...)` | a step cycle: `phase` in radians, one turn = two steps. Move `[x, z]` yourself: about 1.1 S per radian walking, 1.6 S running |
| `sit(who, [x, z], yaw, seatY, { edge, swing, lean, knees })` | sitting: feet on the floor if they reach, hanging if not (`swing` kicks them). `edge: 9` with a low `seatY` = sitting on the floor with the legs out |
| `kneel(who, [x, z], yaw, { ground, lean, sink })` | on both knees, upright |
| `crouch(who, [x, z], yaw)` | down on hands and feet |
| `bow(who, [x, z], yaw, degrees, { back })` | standing, bent from the hips over a table |
| `lie(who, [x, z], yaw, surfaceY, { raise, knees })` | on the back; yaw = from head to feet; `raise` props the chest up |
| `blend(A, B, k)` | between two poses |
| `keys(t, [[time, pose], [time, pose, ease.back]])` | through several poses over time |
| `tremble(pose, t, 0.3)` | a shiver: fear, cold, effort |
| `ahead(x, z, yaw, forward, left)`, `facing(from, to)` | a point relative to somebody; the yaw that turns one toward another |

A pose is a plain object you may change: `p` (torso centre), `r: [yaw, pitch, roll]`, `head: [yaw, pitch, roll]` or
`look: [x, y, z]`, `aL` `aR` (arms), `lL` `lR` (legs). An arm or leg is `{ to: [x, y, z], pole: [x, y, z] }`: where the
wrist or ankle goes and the direction the elbow or knee points; or plain angles `{ fk: [x, y, z], bend: 20 }` (x minus =
forward). `foot: [pitch, yaw, roll]` in the room; give it for every planted foot.

## Hands

| Helper | Does |
|---|---|
| `fist(P, who, 'L', at, pole, hand)` | the middle of the fist goes to the point `at`. Pole: where the elbow points, default down and out |
| `grip(P, who, 'R', at, pole, open, face)` | the same, and the hand is turned: its opening points along `open`, its flat side looks toward `face` |
| `holdBy(P, who, at, w, n, up, { dn, pole })` | both hands hold a flat thing `w` wide by its left and right edge (a poster, a picture, a letter). `n` = the way its picture looks |
| `carry(P, who, 'L', k, Q => fist(Q, who, 'L', at))` | from where the hand is in this pose (k = 0) to where the inner line puts it (k = 1) |

A hand reaches 1.7 S from the shoulder. A point further away stretches the arm straight and falls short; move the
person closer instead. From most angles the hands look best a little below the shoulders and in front of the body.

## Holding things

Put the thing first, then the hand to it. That way the thing sits exactly where the camera needs it:

```js
setAt(poster, at, n); holdBy(P, w, at, 1.5, n, [0, 1, 0], { dn: 0.35 });                       // a poster, two hands
setAt(scanner, at, [0, 0.12, 1], up); fist(P, v, 'R', at.map((x, i) => x - 0.27 * up[i]));    // a handle, one hand
c.cast.boy.hold('R', c.props.wallet, { p: [0, -0.5, 0.2], r: [80, 0, 0], s: 1.1 });           // or fixed to the hand
```

`setAt(thing, at, n, up, s)`: `n` = the way its front looks, `up` = where its top points. `setFlat(...)` for a thing that
lies open (a binder, a book). `place(thing, [x, y, z], [rx, ry, rz], s)` for something standing on the floor or a table.
`moveTo(c.cast.mia.root, at, n, up)` moves a person or dog, posed at the origin, somewhere else and turns them (into a
box, onto a globe, upside down). `toss(t, t0, t1, a, b, h)` is the path of a thing thrown from a to b.

## Where they look

`P.look = [x, y, z]` turns the head to a point. Looking into the camera's eyes = the camera's position. Let the eyes go
first and the head follow: `{ eyes: { px: 0.7 } }` a tenth of a second before the head turns.

## Faces over time

A face is a name, or a run of them: `[[time, face], [time, face, seconds it takes to change], ...]`.

```js
[[s.t0, 'focus'], [beep, 'wow', 0.12], [nm + 0.1, 'kind', 0.2]]
```
- Change it on the word that changes the feeling, or just before it: people understand before the voice says so.
- Quick to surprise (0.08 to 0.12 s), slow to sadness (0.3 to 0.6 s).
- Two faces in a shot are enough. Three only if the shot is over 2 seconds.
- Tears: `sad` then `cry`, or `plead` (they stand in the eyes) then `joytears`. One slow tear:
  `face('sad', { tl: clamp((t - t0) / 1.2) })`.
- A blink on a thought: `{ blink: s.word('name') }`.

## The dog

```js
showDog(c.props.pup, dogPose.sit(c.props.pup, [x, z], yaw), DOG_MOOD.happy, { look: [x, y, z], tail: { wag: 30 * wob(t, 22) } });
```

Poses: `stand` `sit` `lie` (`chin: 1` = chin on the ground) `side` (on his side) `run` (`phase` in radians, one turn =
one leap). Options for all: `{ ground, size: 2, more: { head: [0, 4, 5] } }`; `ground` is the table top or the lap he is on.

Moods: `happy joy alert sad sick asleep ill`, and `dogMood(DOG_MOOD.sad, DOG_MOOD.joy, k)` between two.

Extras on top: `look`, `lookK`, `head` `neck` `bend` `tilt` `nod`, `tail: { up, wag, curl }`, `ear` (a number or
`[left, right]`), `earBack` `earOut` `earSwing`, `jaw` `tongue` `lick`, `eyes: { open squint px py brow sad wet big }`,
`breath`, `squash`, `collar: false` (takes the collar off), `tag` (how far its tag swings), `fur` (above 1 lifts a black dog
out of the dark).
`dog.mouth()` is the point where he carries something; `dog.head` is his head.

A dog acts with his ears, tail and head: ears up and head tilted = curious, ears back and low head = sorry, a wag that
starts slow and gets faster = he understands.

## Recipes

Each is in the demo film (`template/film/shots.js`), finished and timed.

| Moment | How |
|---|---|
| Runs in and stops dead | `blend(run(...), stand(...), io((t - stop + 0.05) / 0.18))`, then the arms fly up with `carry` 0.04 s later (shot `found`) |
| Kneels to a dog | `kneel(w, at, yaw, { lean: 10 })`, one `fist` on each side of his neck, `P.look` at him (shot `nocollar`) |
| Holds a sign up to us | thing and hands ride one `k`: `setAt(poster, at, n)` + `holdBy`, `at` rises 0.85 on the word (shot `posters`) |
| Sits on the floor beside someone | `sit(w, at, yaw, 0.08, { edge: 9, lean: 5 })` (shot `nobody`) |
| Leans over a table to work | `bow(v, at, yaw, 9)` with both fists on what they do (shot `vet`) |
| Turns a thing to the camera on a word | turn `n` from away to the lens in 0.24 s; the hand follows because it is placed from the thing (shot `reads`) |
| Understands | face `wide` before the word, `joytears` 0.14 s on it, both hands rise 0.45 toward the chest (shot `hers`) |
| A hug | one stands or kneels with open arms, the other runs in; at contact both pairs of arms close with `kf` and `carry` in 0.2 s (shot `home`) |
| Gives a thing | the thing's `at` moves from hand A to hand B with one `k`; A's fist lets go at k 0.6, B's is there from 0.4 |

## What makes it feel alive

- One clear action per shot, timed to its word, and finished before the cut.
- Anticipate and settle: the eyes turn before the head, the head before the body; a hand arrives, overshoots a little
  (`ease.back`), rests.
- Nobody is a statue. Background people swing a foot, turn a head after the action, breathe.
- Reactions sell the story. Keep in frame, or cut to, the face that feels what just happened.
- Check that a raised arm does not cover the face from the camera's side; use the far arm or lower the hand.
- Two bodies that touch must touch: look at the still of the contact from close up.
