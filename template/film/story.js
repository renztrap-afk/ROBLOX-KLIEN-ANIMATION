// The story: what the narrator says, how it is cut into captions, and where the picture cuts.
// Pure data. The film page and every tool read this file, so keep it free of imports.
//
// A made-up demo story (the people and events are fictional). Replace all of it with yours.
export const story = {
  title: 'The puppy on the lawn',

  // Exactly what the voice says. tools/voice.mjs speaks this and writes the time of every word to audio/words.json.
  script: 'This girl found a puppy shivering on her lawn. No collar, no name. She put up forty posters, but nobody came. Then a vet scanned his chip, and read out the owner\'s name. It was hers. Her dad had sent him home, one week before he came home too.',

  // The script again, cut into captions of 1-4 words, in order, with a { shot } marker wherever the picture cuts.
  //   'was waiting'        two white lines (split in the middle; force the split with |)
  //   'this GIRL'          white lead-in over a coloured keyword: the capitals are the keyword (numbers count as capitals)
  //   ['HERS', 'pink']     pick the colour yourself: cyan green orange pink yellow red amber (default: they take turns)
  // Every word of the script must appear once, in order. Punctuation and capitals do not matter.
  // { shot: 'x', offset: 0.4 } cuts that many seconds after the caption starts; two { shot } markers in a row are fine.
  cues: [
    { shot: 'found' }, 'this GIRL', 'found a PUPPY',
    { shot: 'shiver' }, ['SHIVERING', 'cyan'], 'on her|lawn',
    { shot: 'nocollar' }, ['NO COLLAR', 'red'], ['NO NAME', 'red'],
    { shot: 'posters' }, 'she put up', ['FORTY POSTERS', 'yellow'],
    { shot: 'nobody' }, 'but NOBODY', 'came',
    { shot: 'vet' }, 'then a VET', 'scanned his CHIP',
    { shot: 'reads' }, 'and read|out', "the owner's NAME",
    { shot: 'hers' }, 'it was', ['HERS', 'pink'],
    { shot: 'sent' }, 'her DAD', 'had sent him HOME',
    { shot: 'home' }, 'one WEEK', 'before he|came', ['HOME TOO', 'green'],
  ],

  // The closing card. kind 'photo': one wide picture between two white lines, opened by a coloured flash. The picture is `photo` in
  // film/shots.js, or a real photo you may use: { kind: 'photo', image: 'assets/photo/them.jpg', focus: [0.5, 0.4], hold: 3 }.
  // kind 'moments': two moments of the film side by side. kind 'none': the film ends on its last shot.
  ending: { kind: 'photo', icon: 'heart', hold: 1.5 },

  // Sound cues for tools/sound.mjs: a sound on a word, or at a time. See references/captions-and-sound.md.
  sound: {
    music: { mood: 'warm', level: 0.5 },
    cues: [
      { on: 'this', play: 'whoosh', level: 0.8 },
      { on: 'puppy', play: 'pop' },
      { shot: 'nocollar', play: 'boom', level: 0.45 },
      { shot: 'posters', play: 'pop' }, { on: 'forty', play: 'pop' }, { on: 'posters', play: 'thud', level: 0.8 },
      { on: 'nobody', play: 'boom', level: 0.6 },
      { on: 'chip', play: 'tick' }, { on: 'chip', play: 'ding', after: 0.22, level: 0.6 },
      { on: "owner's", play: 'riser', before: 0.45, level: 0.8 },
      { on: 'hers', play: 'chime', level: 1.1 },
      { on: 'sent', play: 'whoosh' },
      { on: 'week', play: 'thud', level: 0.7 },
      { on: 'too', play: 'chime' },
      { at: 'ending', play: 'sparkle' },
    ],
  },
};
