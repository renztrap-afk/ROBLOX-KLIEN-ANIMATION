# ROBLOX-KLIEN-ANIMATION v1.3

**Tell Claude a story. Get back a vertical Short in which blocky people act it out.**

A Claude skill. It writes the script, the captions, the cast and every shot as code, checks its own pictures, plays the
film in your browser, and renders the MP4 on your own computer. No image generator, no Blender, no stock clips.

![Twelve pictures from the demo film](docs/demo-stills.jpg)

*All twelve pictures are from the demo that comes with it, "The puppy on the lawn": a made-up story of 49 words and 11
shots.*

> **Not affiliated with, endorsed by or sponsored by Roblox Corporation.** The people, the dog, the hair, the clothes and
> the places are an original blocky design made in code. There are no Roblox assets or logos in this repository.

- **1080 x 1920, 60 pictures a second**, with narration, captions, music and sound effects.
- **Blocky people who act**: 36 faces that flow into each other, eyes that look where you tell them, tears, bendy arms and
  hands that hold things.
- **A dog**: six coats, five poses, seven moods.
- **Eight places** in 19 kinds of light: a front yard, a family home, a vet, a classroom, a toy globe, a clinic with its
  street, a hospital room and an empty studio.
- **36 things** to hold, give, lose and find.
- **A camera that never stops**, soft bounced light, real depth of field and motion blur.
- **Captions on the word**: a white lead-in over an ALL-CAPS coloured keyword, timed to the voice.
- **An ending on a photo**, and, if you bring a song, its chorus coming in on that photo.

## New in 1.3

![Three shots made with version 1.0 and with version 1.3](docs/then-and-now.jpg)

- Hair and faces were redrawn: matte, inked, painted strand by strand. The smooth plastic hair of 1.0 is gone.
- A dog, five new places, a studio, 26 new things, seven more hairstyles, six more tops, four more hats, twice as many faces.
- `check-film` finds jumps, flicker and wrong pictures before you render. `check-video` looks over the finished MP4.
- `song` puts an instrumental under the story and brings in the chorus, with its singing, on the closing photo.
- A guide for true stories: sources, wording, children, and whose photo it is.
- The tools take turns and watch the memory, so that a render does not bring a 16 GB computer to a stop.

Everything that changed: [CHANGELOG.md](CHANGELOG.md). Version 1.0 was published as
[klien-blocky-shorts](https://github.com/renztrap-afk/klien-blocky-shorts); both can be installed side by side, and films made
with it keep working.

## What you can choose from

Say it in plain words ("her dad has a moustache and a plaid shirt", "the dog is black with a bow") or by name.

**People**

![Hair, hats and clothes](docs/people.jpg)

**Faces**

![36 faces](docs/faces.jpg)

**The dog and the things**

![The dog's coats and poses, and the things](docs/things.jpg)

**Places**

![The places in their kinds of light](docs/places.jpg)

Something missing? Claude can build a new place, a new thing or a new shirt in code; the guides in `references/` show how.
You can also bring your own 3D model (`.glb`) for hair or a thing, and your own classic shirt or trouser picture.

## What you need

| You need | Why | Get it |
|---|---|---|
| **Node.js 20 or newer** | runs the tools | https://nodejs.org |
| **ffmpeg** | makes the MP4 and the sound mix | Windows: `winget install Gyan.FFmpeg` · Mac: `brew install ffmpeg` · Linux: `sudo apt install ffmpeg` |
| **Google Chrome or Microsoft Edge** | draws the pictures | you probably have one |
| **A graphics card** | every picture is the average of 56 | any dedicated card from the last few years. Integrated graphics are slow |
| **2.5 GB of free memory** | one film page needs that much | 16 GB in the computer is comfortable |
| **Claude** with skills (Claude Code, or the Claude desktop app) | writes the film | |

Optional, for a better voice: `pip install edge-tts` (natural online voices; your script is sent to Microsoft's
speech service), `pip install openai-whisper` (exact word times for your own recordings).

About 85 MB of disk for the skill, and 25 MB for each film.

## Install

```
git clone https://github.com/renztrap-afk/ROBLOX-KLIEN-ANIMATION "$HOME/.claude/skills/roblox-klien-animation"
cd "$HOME/.claude/skills/roblox-klien-animation"
npm install
node tools/check-setup.mjs
```

These lines work as written in PowerShell, bash and zsh.

`npm install` adds one thing, the browser driver (puppeteer-core). It does not download a browser.
`check-setup` tells you what is missing, draws one test picture, and says how long a render takes on your computer.

To use the skill in one project only, clone it into that project's `.claude/skills/` folder instead.

## Quick start

**With Claude:** open Claude Code and say what you want:

> Make a blocky short about a girl who finds a lost puppy, puts up posters, and learns whose it is.

Or paste the brief from [PROMPT.md](PROMPT.md) with the blanks filled in. Claude shows you the script, then the cast, then
stills of every shot, then the film in your browser. It renders when you say so.

**By hand,** to see the demo work first (run these in the skill folder, one at a time):

```
node tools/new-film.mjs "$HOME/blocky-films/my-first"
node tools/voice.mjs "$HOME/blocky-films/my-first"
node tools/sound.mjs "$HOME/blocky-films/my-first"
node tools/preview.mjs "$HOME/blocky-films/my-first"
```

That makes a copy of the demo, speaks it, mixes the music and opens it in your browser: Space plays it, Ctrl+C in the
terminal stops the tool. Then the finished video:

```
cd "$HOME/blocky-films/my-first"
node render.js
```

The MP4 is `render/my-first.mp4`. With the Windows voice the demo is 15 seconds long, 912 pictures. At 0.2 seconds a
picture (measured on an RTX 4060) that is about 3 minutes of rendering.

## What is in a film

`new-film` copies the demo into a folder of your own. These files are the film; change them to make yours:

| File | Holds |
|---|---|
| `film/story.js` | what the narrator says, how it is cut into captions, where the picture cuts, the sounds, the ending |
| `film/people.js` | the people (build, skin, hair, clothes), the dog and the things |
| `film/shots.js` | for every shot: the place, the light, the camera, the acting |
| `film/quick.js` | written by a tool: makes the preview as bright as the finished film |

The rest of the folder is the engine (`src/`), the textures, font and car (`assets/`), three.js (`vendor/`) and
`render.js`. A film keeps its own copy, so it still works if the skill changes later.

**The voice is the clock.** `tools/voice.mjs` writes down when every word is spoken; captions, cuts, sound and the film's
length all follow. Change the script, run voice and sound again, and everything is back in time.

A shot is short to write. This is the third one of the demo, a little simplified:

```js
// s = T.shot('nocollar'): its times come from the voice (s.t0, s.t1, s.word('name'))
nocollar: {
  set: 'yard', mode: 'day',
  // p = where the camera stands, at = what it looks at, y = how low in the picture that is
  cam: go(s, [
    [0, { p: [2.6, 2.5, 9.2], at: [0.5, 2.35, 3.1], y: 830, roll: -4 }],
    [1, { p: [1.0, 2.3, 7.3], at: [0.45, 2.4, 3.1], y: 830, roll: 2 }],
  ]),
  act(t, c) {
    const mia = c.cast.mia, pup = c.props.pup, name = s.word('name');
    const P = kneel(mia, [-0.55, 2.7], 34, { lean: 10 });
    P.look = [0.6, 1.3, 4];                                    // she looks down at him
    fist(P, mia, 'L', [1.35, 1.35, 3.75], [0.8, 0.2, -0.4]);   // and feels for a collar
    // on the word "name" her face falls
    act(c, 'mia', P, [[s.t0, 'worry'], [name, 'sad', 0.15]], t);
    showDog(pup, dogPose.sit(pup, [0.75, 3.7], 6), DOG_MOOD.sad, { look: [1.2, 2.2, 8] });
  },
},
```

![What that code draws: start, middle and end of the shot](docs/one-shot.jpg)

## The tools

All are run as `node tools/<name>.mjs <film folder>`.

| Tool | Does |
|---|---|
| `check-setup` | checks Node, ffmpeg, the browser, the graphics card and the voices; times a picture |
| `new-film <folder> --title "..."` | starts a film from the demo. `--demo wallet` starts from the demo of version 1.0 |
| `voice` | the narration and its word times: your computer's voice, `--engine edge`, or `--file your-recording.wav` |
| `stills` | a still of every shot and a contact sheet. `--per 3`, `--shot name`, `--t 1.5,4`, `--cast` |
| `check-film` | finds jumps, flicker and pictures that come out differently the second time, before you render |
| `quick` | gives the preview the light of the finished film |
| `preview` | plays the film in your browser with sound; reloads when you change a file |
| `sound` | music and sound effects made in code, or your own track, mixed with the voice to -16 LUFS |
| `song` | the tempo and the choruses of your song, and how long the closing photo should stay |
| `check-video` | looks over the finished MP4: length, missing, doubled or black pictures, the right sound |
| `compare --ref video.mp4` | a reference video and your film side by side at the same moments |
| `solve-camera problem.json` | finds where a real camera stood from points in its picture |

In the film folder, `node render.js` makes the MP4. A render that was stopped carries on where it was. Settings go in front:

| | bash, zsh | PowerShell |
|---|---|---|
| A fast half-size look | `PREVIEW=1 node render.js` | `$env:PREVIEW=1; node render.js; $env:PREVIEW=$null` |
| Draw only two-second pieces 2 and 3 again | `ONLY=2,3 node render.js` | `$env:ONLY='2,3'; node render.js; $env:ONLY=$null` |

## How it looks this good in a browser

Each picture is the average of 56 complete ones. Every one uses a different point on the lens, a different instant
inside the shutter, a different sub-pixel offset and a different small group of shadowed lamps, including bounce
lights found by following light through the room. Averaged, that gives soft shadows, light that bounces, real depth of
field and motion blur, with no noise and no flicker. The floors and the glass are real mirrors. Clothes, faces, hair and
fur are painted on canvases when the film loads.

More in `references/`: story, true stories, captions and sound, characters, acting, things, places, camera, lighting, a
quality checklist and common mistakes.

## Slow or software rendering

If a tool warns that the browser is drawing without the graphics card:

- Update the graphics driver.
- Laptop with two graphics chips: in the system's graphics settings give Chrome (or Edge) the high-performance one.
- Windows: the tools ask the browser for Direct3D 11. Mac and Linux use the browser's default.
- Linux: try `BLOCKY_GPU_FLAGS="--use-angle=vulkan"` or `"--use-gl=egl"` before the command.
- Another browser: `BLOCKY_BROWSER="/path/to/browser"`.

If a tool says there is too little memory, close a game, an editor or a browser with many tabs. If it says it is waiting
for another tool, let that one finish: they take turns on purpose.

## What has been tested

Made and tested on Windows 10 with an NVIDIA RTX 4060, Chrome, Node 24 and ffmpeg 9.

- From a fresh clone of this repository: the install, the setup check, both demos with a still of every shot, the Windows
  voice, the sound mix, the preview and the compare tool.
- With this version: a recording as the voice, the film checker (the demo passes), the preview light, the song tool, the
  photo ending, the MP4 checker, the camera solver, everything in the charts above, your own hair model, clothes picture
  and things, and the demo of version 1.0 moved to the new engine.
- `render.js` made an earlier 37-second film in full quality. The memory guard was added to it since then and was tried with
  stills only. **The new demo has not been rendered to a full MP4 yet.**

Not tested: macOS and Linux (browser flags, the `say` and `espeak-ng` voices), AMD and Intel graphics, whisper word
timing. The online voice was last tried with version 1.0; that tool has not changed. Expect to report a bug or two.

## Publishing your films

- Use a script, a voice and music you have the right to use. The music and effects from `tools/sound.mjs` are made in
  code and are yours. A known song can be claimed or blocked by YouTube and TikTok, even if only its chorus is heard.
- If the car is in your film (it is parked outside the clinic), credit it:
  `Car: "Generic passenger car pack" by comrade1280 (CC BY 4.0), repainted.`
- Do not call a film "Roblox" or use Roblox logos or catalog items. The people here are an original design.
- A story about real people needs facts you can source, your own words, and their OK for any photo:
  [references/true-stories.md](references/true-stories.md).

## Credits

- Skill, engine, places, people, dog, things, sound: klien, MIT licence.
- Car model: "Generic passenger car pack" by comrade1280 on Sketchfab, CC BY 4.0, repainted.
- `render.js` is adapted from VideoHub's film template, MIT, Copyright (c) 2026 VideoHub contributors.
- [three.js](https://threejs.org) (MIT), [Montserrat](https://github.com/JulietaUla/Montserrat) (SIL Open Font
  License), [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com) textures (CC0).

Full details and licence texts: [THIRD_PARTY.md](THIRD_PARTY.md) and `licenses/`.

## Licence

MIT. Copyright (c) 2026 klien. See [LICENSE](LICENSE).
