# Common mistakes

## In the picture

| You see | Cause | Fix |
|---|---|---|
| A huge blurred shape or stripes across the frame | the camera is inside furniture or right against someone | move it (`sets.md` has where everything stands); keep 3 studs from a walking person |
| A dark, plain or half-cut frame | the camera is outside the room or in a wall | stay inside: home x -13..24, z -10..12; vet x -11..11, z -8..11; classroom x -11.5..11.5, z -13..10.4; clinic x up to 10.85, z 0..34; hospital x -21.6..22, z 0..40. Or `roofless: true` from above |
| Arms crossed over the chest or face | hand targets closer together than the shoulders, or a wrong `pole` | spread the targets, or point `pole` down and out; from a low camera, lower the hands |
| A hand stops short of the thing | it is further than 1.7 S from the shoulder | move the person closer or lean them (`bow`, `lean`) |
| The hand is beside the thing, not on it | the hand was given its own point | place the thing first and compute the hand from it (`acting.md`, holding things) |
| A thing shows its back or its edge | `n` in `setAt` points away from the camera | `n` = from the thing toward the lens |
| A thing sinks into the grass or a table | its origin is its middle, not its base | the list in `props.md` says which; add half its height |
| A raised arm hides the face | the near arm is the one raised | raise the far arm, or move the camera to the other shoulder |
| Someone floats or sinks | the torso height does not match their size | use `stand`/`sit`/`lie` with the person (they read `S`); in the hospital pass `ground: H.floor` |
| A sitter's legs go through the seat | the seat is deeper than their thighs | sit them at the front edge (`edge` defaults to knee length) or let the helper lay the legs flat |
| Feet point the wrong way | no `foot` on an IK leg | `foot: [0, yaw, 0]` for a planted foot |
| A person is a tiny figure | lens too wide for the distance | frame height = distance x 1920 / f; move in or use a longer lens |
| A person is cut in half by the frame edge | aim point at their feet or over their head | look at the chest (y about 3.4 x S) or the head (`eyeLine`) |
| Eyes are blank white discs | `wide`, `shock` or `scream` in a fast move: the small pupils blur away | a calmer face until the move settles |
| Hair or a toy looks like plastic | a smooth, shiny shape | `roughness` 0.8 or more, flat colour, drawn lines (`src/hair.js`, `src/art.js`) |
| The dog is gone, or half inside something | `ground` not given on a table or lap | `ground:` the height he stands on |
| The subject is under the captions | composed for the middle of the frame | aim lower or higher so they sit above y 1270 |
| Somebody outside the clinic is black | not listed in `outdoor`, or no light reaches them | `outdoor: ['name']`, and a `key` when looking out from inside |
| A flat grey face | lit only from above | turn them toward the camera side or add a `key` |
| The camera lurches past its target | keys too far apart in too little time | `path` already refuses to overshoot; if it still feels wrong, add a key halfway |
| Nothing moves in a still shot | one look, or a fixed `aim` | two looks in `go`, with a roll that creeps |
| A thing is missing | not placed in this picture | `place`, `setAt` or `hold` it every time it should be seen; everything is hidden at the start |
| A thing is the wrong size in the hospital or on the globe | sizes follow the place (1.4 and 0.62) | pass `s` in `place` or `setAt` to adjust |
| Hair pokes through, or the scalp shows | a custom head shape | change `head` back toward the build's, or pick another style |

## In the timing

| You see | Cause | Fix |
|---|---|---|
| "word X does not match the script" | the cues and the script differ | make `cues` contain exactly the script's words, in order |
| "audio/words.json has N words but the script has M" | the script changed after the voice | run `tools/voice.mjs` again, then `tools/sound.mjs` |
| An action happens off its word | a fixed number of seconds | use `s.word('...')`, `s.t0`, `s.at(0.5)` |
| A sound is late or early | the mix is older than the voice | run `tools/sound.mjs` again |
| Captions drift on a recording | estimated word times | install whisper, or use an engine that gives times |
| The chorus starts before or after the photo | the film got longer or shorter after the mix | run `tools/sound.mjs` again |
| "the word X is not in this shot" | `s.word` looks only inside that shot's captions | use `T.word('x')` for any word of the film, or move the shot marker |
| The film is on "draft timing" | no `audio/words.json` | fine for building pictures; make the voice before judging pace |

## In the code

| Symptom | Cause | Fix |
|---|---|---|
| The page shows "This film has a problem" | an error in a film file; the message names it | fix that line; the preview reloads |
| `check-film` says a moment is not always the same | something is kept between pictures, or `Math.random()`/`Date.now()` in `cam`/`act`, or a thing's `userData` function (a door, a jar) called in only some of the shots that show it | compute everything from `t`; for randomness a seeded `rng`; set what moves on a thing in every shot that shows it |
| A flicker every 2 seconds in the MP4 | the same: a picture that depends on the one drawn before it | as above |
| A comment cut off the rest of a line | `//` in the middle of a long line | put it on a line of its own |
| "no shot named", "no part", "no face named" | a typo; the message lists the valid names | use one from the list |
| A fixed time like `t > 3.2` | timings change with every voice | times come from the shot: `t > s.word('kept')` |

## On the computer

| Symptom | Cause | Fix |
|---|---|---|
| Stills take many seconds each; the tools warn about software drawing | the browser is not using the graphics card | update the graphics driver; on a laptop give the browser the fast graphics card; on Linux try `BLOCKY_GPU_FLAGS="--use-angle=vulkan"` |
| "No browser would start" | the first browser found cannot run headless here | install Google Chrome, or set `BLOCKY_BROWSER` to another browser's program |
| "The browser driver is not installed" | `npm install` not run | run it in the skill folder |
| "Not started: only 1.8 GB of memory is free", or a tool stops by itself | the computer is short of memory; going on would bring it to a stop | close a game, an editor or a browser with many tabs, and run it again |
| A tool waits and names another program | another tool or render of this skill is drawing | let it finish; they take turns on purpose |
| "ffmpeg was not found" | not installed or not on the PATH | install it and open a new terminal, or set `FFMPEG` |
| A render with two browsers fails or crawls | the graphics card is out of memory | `node render.js` (one browser) |
| The render stops halfway | anything | run `node render.js` again: finished chunks are kept |
| The MP4 is silent | no `audio/mix.wav` | make the voice and the sound, run `node render.js` again (the picture is kept) |

## In the process

- Rendering to check a pose. A still shows the same pixels in a quarter second.
- Writing all the shots before looking at one. Take stills after the first shot; the same mistakes repeat otherwise.
- Tuning a film on draft timing and then voicing it. Voice early, once the script is settled.
- Copying a reference's script, captions or shot list. Study it, then write and stage your own.
- Starting two tools or renders at the same time to save time. They wait for each other, and the computer gets slow.
- Fixing a shot by looking at the one still that was wrong. Take three stills of the shot, or it breaks elsewhere.
- Saying it is done without having looked at the stills.
