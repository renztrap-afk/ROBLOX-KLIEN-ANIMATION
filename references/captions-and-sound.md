# Captions, sound and the closing card

Contents: captions · voice · music and sound effects · a real song, the chorus on the photo · the closing card

## Captions

They are written once, in `film/story.js`, as `cues`: the script again, cut into pieces, with shot markers.

```js
cues: [
  { shot: 'found' }, 'this GIRL', 'found a PUPPY',
  { shot: 'shiver' }, ['SHIVERING', 'cyan'], 'on her|lawn',
  { shot: 'nocollar' }, ['NO COLLAR', 'red'], ['NO NAME', 'red'],
]
```

| You write | You get |
|---|---|
| `'this GIRL'` | white "this" over a coloured "GIRL" |
| `'was waiting'` | two white lines, split near the middle |
| `'on her\|lawn'` | two white lines, split where the bar is |
| `'NO COLLAR'` | one coloured line, centred |
| `'for $40'`, `'40 posters'` | numbers count as capitals: they are the keyword |
| `['got SICK', 'red']` | the keyword in the colour you name |
| `{ shot: 'drops' }` | the picture cuts to that shot when the next caption starts |
| `{ shot: 'drops', offset: 0.4 }` | the cut lands 0.4 s after that caption starts (minus = before it). Two markers in a row are fine: both wait for the same caption, each with its own offset |

Rules the tools enforce: every word of the script appears once, in order (capitals and punctuation do not matter). A
mismatch is reported with the word and its position.

Colours: `cyan green orange pink yellow red amber`. Leave the colour out and keywords take turns through
cyan, green, orange, pink, yellow, red. Name one when the colour means something (red for danger, green for money
or relief).

The look, in numbers (`src/captions.js`; override any of them with `story.captions = { size: 84 }`):

| Setting | Value |
|---|---|
| Font | Montserrat Bold, 78 px, squeezed to 96.5% width |
| Lines | baselines at y 1341 and 1447 of 1920; a single line at 1393 |
| Outline | 13-15 px black, with a soft drop shadow 4 px right, 6 px down |
| Colours | cyan `#02fdf7`, green `#23fd00`, orange `#fda901`, pink `#fd3fb4`, yellow `#fdf901`, red `#fd0d05`, amber `#fd8a05` |
| Entrance | pops from 90% to 100% size in 0.10 s |
| Timing | appears 0.04 s before its first word; stays until the next caption; gone during a pause over 0.6 s |
| Width | a line wider than 980 px shrinks to fit |

Because captions cover y 1270 to 1470 (66% to 77% of the height), compose faces and key things above or below that
band.

Pacing: a caption about every 0.7 s (1 to 4 words). A keyword on every second or third caption. A cut on a caption
change, every 1 to 2.5 s; the tools warn about a shot over 3.2 s.

## Voice

`tools/voice.mjs` makes `audio/voice.wav` (48 kHz mono, peaks at -3 dB, silence trimmed) and `audio/words.json`.

| Engine | Command | Word times | Notes |
|---|---|---|---|
| This computer's voice | (default) | exact on Windows; estimated on Mac and Linux | offline; robotic but clear. Windows: `--rate 3` is the default (3.5 to 4.6 words/s: short sentences bring pauses) |
| edge-tts | `--engine edge` | exact | natural voices; the script is sent to Microsoft's online service. `--voice en-US-ChristopherNeural --rate +22%` is the default |
| A recording | `--file voice.wav` | exact with whisper installed, else estimated | the user's own voice, or the output of any other voice tool |

`--list` shows the voices. `--tempo 1.15` speeds a finished voice up without changing its pitch. The tool prints the
speed in words a second, and the `--tempo` that would bring it into the style's 4.2 to 4.8.

Estimated times place each sentence between the recording's longest pauses and spread its words by length. They are
usually within 0.2 s. Check them in the preview; for exact times install whisper (`pip install openai-whisper`).

After a new voice, every cut moves. Run `tools/sound.mjs` again and re-check stills at word-timed moments.

## Music and sound effects

`tools/sound.mjs` makes everything from sine waves and noise, so nothing in the mix needs a licence.

```js
sound: {
  music: { mood: 'warm', level: 0.5 },      // warm (92 bpm), bright (116), tense (100), sad (72), or 'none'
  cuts: 'whoosh',                           // a soft sound 0.14 s before every cut; false for none
  cues: [
    { on: 'puppy', play: 'pop' },           // on a spoken word; nth: 2 for its second use
    { on: "owner's", play: 'riser', before: 0.45 },
    { on: 'chip', play: 'ding', after: 0.22, level: 0.6 },
    { at: 'ending', play: 'sparkle' },      // or at: 3.2 (seconds), or shot: 'doctor'
    { on: 'door', play: 'file:audio/door.wav', level: 0.8 },   // your own file
  ],
}
```

Effects: `whoosh boom drop thud chime ding sparkle riser swell pop tick heartbeat glass`.
Use them the way the picture moves: a whoosh on a fast camera move or cut, a boom on the turn, a drop or thud on an
impact, a riser into a time jump or a reveal, a chime or sparkle on the payoff. Six to ten cues in 12 seconds is plenty.

Your own track: `music: { file: 'audio/track.mp3', level: 0.4 }` (one you have the right to use).

The mix: the music sits under the voice and dips while it speaks; the result is brought to -16 LUFS with peaks under
-2 dB (`--loudness -14` for louder). It is exactly as long as the film. The parts are in `audio/stems/`: voice, music and
effects apart, for finishing the sound in an editor. `--no-voice` makes music and effects only; `music: { mood: 'none' }`
voice and effects only.

You cannot hear. Tell the user so and ask them to listen in the preview before a render.

## A real song, the chorus on the photo

What the big story Shorts do: one song under the whole film. While the story is told only its **instrumental** plays;
on the first picture of the closing photo the **chorus comes in with its singing**. It is one song all the way, so
nothing jumps.

```js
sound: { music: { song: 'audio/song.mp3', instrumental: 'audio/instrumental.mp3', chorus: '1:12.4', level: 0.85 } },
ending: { kind: 'photo', image: 'assets/photo/them.jpg', hold: 6.2 },
```

1. The user brings the song and its instrumental: from the artist's release, a music library (they call the parts "stems"),
   or made from the song with a separation program such as Demucs on their own computer. Do not fetch a song from
   YouTube for them.
2. `node SKILL/tools/song.mjs audio/song.mp3` prints the tempo, where its choruses could start, and lengths for the photo
   that end on a full bar. Let the user pick: they can hear it.
3. `node SKILL/tools/song.mjs <film>` prints the same, fitted to the film. Put `chorus` and `hold` in `film/story.js`.
4. `node SKILL/tools/sound.mjs <film>`. It lines the instrumental up with the song by itself, even if it starts a little
   earlier or is quieter, and starts it so far into the song that the chorus lands on the photo.

Say this before the user falls in love with a song: a known song can be claimed or blocked by YouTube and TikTok, even
when only its chorus is heard. A licensed library, or adding the song from the app's own music list when posting, avoids
it. If the user wants to add the music later, make the film with `music: { mood: 'none' }` and tell them at which second
the photo comes.

## The closing card

**A photo** (the way the demo ends):

```js
ending: { kind: 'photo', icon: 'heart', hold: 1.5 }                                                    // a picture you stage
ending: { kind: 'photo', image: 'assets/photo/them.jpg', focus: [0.5, 0.4], icon: 'heart', hold: 3 }   // a real one
```
The last shot whites out, a colour flashes, and one wide picture stands between two thin white lines over a dark, blurred
copy of itself, with white specks and a beating icon on its lower edge. Without `image`, the picture is staged like a
shot: return `photo: { set, mode, cam, act }` from `film/shots.js`, everybody close together, faces near y 955,
`life: 0`. For a real photo and the rules around it see `true-stories.md`.

| | |
|---|---|
| `focus: [x, y]` | the point of the photo (0 to 1) that stays in the middle |
| `height`, `y` | the picture's height (885) and middle (945) |
| `icon`, `iconSize`, `iconY`, `beat` | `heart`, `mended` (a heart with a bandage round it), `star` or `none`; 1.3; 1372; 2.3 beats a second |
| `flash: [18, 153, 20]`, `fade` | the colour of the flash and its length in pictures (30) |
| `dim` | brightness of the picture |
| `hold` | how long it stays. 0.85 is the quick style; 1.5 to 3 gives people time to look; with a song 4 to 8 |

**Two moments of the film side by side**, one with a ring drawn round it:

```js
ending: { kind: 'moments', moments: [{ shot: 'gives', at: 0.72, crop: [150, 520, 780] }, { shot: 'doctor', at: 0.8 }],
          icon: 'heart', ring: 1, flash: [0.16, 0.62, 0.22], hold: 0.85 }
```
`moments`: the shot and how far into it (0 to 1): pick the action and the payoff. `crop: [left, top, width]` of the
1080 x 1920 picture shown in the 540 x 740 cell (height = width x 1.37); check it with a still at the ending. `ring`: 0 or
1 (which cell), or `null`.

**None**: `ending: { kind: 'none' }` ends on the last shot, 0.4 s after the last word (`tail` in `story.js` changes that).
