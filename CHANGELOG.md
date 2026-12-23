# Changelog

## 1.3.0 (2026-12-23)

The first version under the name ROBLOX-KLIEN-ANIMATION. It grew out of a second film, a true story told with a boy, his
family and his dog, and everything that film needed is now in the skill.

### New

- **A dog.** Six coats (or your own colours), five poses that blend into each other (stand, sit, lie, on his side, run), seven
  moods in his face, wet eyes, ears that listen and a tail that wags. A collar with a tag, or a bow tie.
- **Five new places**: a front yard (day and golden evening), a family home (living room and kitchen, seven kinds of
  light, a front door that opens, a party), a vet, a classroom, and a toy globe with people standing on it. Plus an
  empty studio, which is also the pattern for building a place of your own.
- **26 new things** to hold and use, 36 in all: posters, a drawing, a jar that fills, bills, a laptop with a donation
  page, a phone message, a chip scanner, a parcel with a flap, a birthday cake, made-up trading cards and a binder,
  a dog crate, a letter, a notebook.
- **36 faces that change over time**, one flowing into the next, with blinking, tears and eyes that look where you tell
  them. Version 1.0 had 18 fixed drawings.
- **Hair painted strand by strand**: 17 styles (1.0: 10), matte, with ink lines. The smooth plastic locks of 1.0 are gone.
- **16 kinds of tops** (1.0: 10), more trousers and shoes, five hats that fit every hairstyle (1.0: one), your own classic shirt
  and trouser pictures.
- **`src/stage.js`**: put a point of the scene at a place in the picture (`see`, `go`, `snap`), put a hand on a thing
  (`fist`), lay a thing in a hand (`setAt`), turn a head to somebody (`eyeLine`).
- **An ending on a photo**: a staged one, or a real one for a true story, between two white lines with a coloured flash
  and a beating heart.
- **A song's chorus on that photo**: `tools/song.mjs` finds the tempo and the choruses, lines the instrumental up with
  the song, and `tools/sound.mjs` brings the singing in on the first picture of the photo.
- **`tools/check-film.mjs`** finds jumps, flicker and wrong pictures before anything is rendered.
  **`tools/check-video.mjs`** checks a finished MP4: missing, doubled or black pictures, the wrong sound.
- **`tools/quick.mjs`** gives the preview the light of the finished film.
- **`references/true-stories.md`**: how to tell a real story without hurting the people in it. Also new: `acting.md` and
  `props.md`.
- A new demo, "The puppy on the lawn". The old one is still here: `new-film.mjs <folder> --demo wallet`.

### Changed

- The lens is much straighter (curvature 0.0735, was 0.2224), with a hair of colour fringe in the corners and light
  sharpening. A shot can ask for the old lens with `k: 0.2224`.
- The new places share one lighting rig: every lamp has a name, a place has several kinds of light, and a shot can turn
  each lamp up, down or another colour.
- Captions wait for their own word more exactly. Numbers count as keywords, and several shot markers can wait for one caption.
- Every tool that draws takes its turn, refuses to start when the computer is short of memory and stops before it
  freezes. (Version 1.0 could bring a 16 GB computer to a stop when two of them ran at once.)
- A film with a mistake in it says so in two seconds, with the file and the line, instead of hanging.
- When the graphics driver drops the page during a render, the page starts again and the render goes on.

### Films made with 1.0

They keep working: a film carries its own engine, and nothing here touches it. To move one to the new engine, make a new
film and copy the old `film/` folder into it. The 1.0 demo was tested that way and drew every shot; people get the new hair and
faces, and the straighter lens shows things a little smaller toward the middle, so look at the stills. Then run
`tools/quick.mjs` once.

## 1.0.0 (2026-12-18)

Published as [klien-blocky-shorts](https://github.com/renztrap-afk/klien-blocky-shorts): a clinic with its street, a
hospital room, ten things, captions, sound made in code, and the demo "The wallet".
