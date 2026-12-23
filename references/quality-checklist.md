# Quality checklist

Take stills (`tools/stills.mjs <film> --per 3`) and open them. Go through every shot with this list. A film is ready
to show when every line passes or you have told the user which do not.

## Each shot

- [ ] **Subject readable in one glance**: you can say who it is and what they are doing from the small contact sheet.
- [ ] **Face visible and lit**, with an expression that fits the words. Nothing between the lens and the face.
- [ ] **Nothing important under the captions** (y 1270 to 1470 of 1920).
- [ ] **The camera moves**: the first and last still of the shot are framed differently.
- [ ] **Depth**: something soft in front or behind, the subject sharp. The focus is on the subject (or pulls to it).
- [ ] **Feet on the ground, seats under sitters**: no floating, no sinking into a cushion, no legs through a table.
- [ ] **Limbs bend the right way**: elbows down or back, knees forward. No arm through the chest.
- [ ] **The camera is not inside anything**: no dark or striped frame, no giant blurred shape across the lens.
- [ ] **The action lands on its word**: take a still at `s.word(...)` plus 0.1 s and check the thing has happened.
- [ ] **Background people are alive** and looking somewhere sensible.
- [ ] **Things are held, not floating**: fingers round the edge, the picture on a poster toward the camera, words readable.
- [ ] **White things keep their shape**: a white coat, white fur or a screen still shows its folds and lines.

## The whole film

- [ ] Cuts every 1 to 2.5 s; no shot over 3.2 s (the tools list them).
- [ ] The first second shows the person the story is about.
- [ ] Each shot differs from the one before it in size or angle (wide, close, low, high), not just in content.
- [ ] About half the shots snap in, the quiet ones drift.
- [ ] People keep their clothes, hair and size from shot to shot; left and right stay consistent across a cut.
- [ ] Captions: every word matches the script; a keyword every second or third caption; colours vary.
- [ ] The closing card: faces in the middle of the picture and nobody cut; or two moments, with the ring on the payoff.
- [ ] A real photo is there with somebody's OK, unchanged, and shows no address, name tag or number plate.
- [ ] A true story: every fact has its source, nothing invented (`true-stories.md`).
- [ ] Voice at 4.2 to 4.8 words a second; word times exact, or estimated and checked by eye.
- [ ] Sound made after the final voice; a cue on the turn and on the payoff.

## Against the style

| The style | Check |
|---|---|
| Flat, inked, blocky people | black lines, matte colour, small black pupils; nothing smooth, shiny or airbrushed |
| Hair in drawn strands | dark lines along every lock, no highlights like on plastic |
| Detailed places | a pattern on walls and floor, rounded edges, small things in the corners |
| Soft bounced light | soft shadow edges, colour bleeding near bright clothes, no black corners |
| Depth of field and motion blur | soft background in close-ups; fast moves smear |
| The camera never stops | every shot has at least two looks |
| Two-line captions, coloured keyword | white lead-in above, capitals in colour below |

## Before a render

- [ ] `node tools/stills.mjs <film> --per 3` ran with no "problem:" lines and no failed stills.
- [ ] `node tools/check-film.mjs <film>`: `order` passes, and you looked at every jump and flicker it names.
- [ ] The user has watched the preview with sound, or you have told them they should.
- [ ] `tools/check-setup.mjs` reported a real graphics card, not software drawing.
- [ ] You know the film's length and the time a render takes here (frames x seconds per frame from the setup check).

## After a render

- [ ] `node tools/check-video.mjs <film>`: right size and length, no lost, doubled or black pictures, the film's own sound.
- [ ] Look at the first picture: it is the cover people see before they press play.

## What to tell the user when you hand it over

Say plainly what you checked and what you could not: you looked at stills and the movement check, not the film in motion;
you cannot hear the mix; word times were exact or estimated; anything on the list above that still fails.
