// Who is in the film, and the things they handle. Pure data; src/cast.js, src/dog.js, src/props.js and src/things.js build them from it.
//
//   build   'kid' | 'small' | 'teen' | 'adult' | 'big'          scale: overrides the build's size (adult is 1.30, kid 0.92)
//   skin    any colour
//   hair    'bald' 'buzz' 'short' 'messy' 'spiky' 'swoop' 'curtain' 'mop' 'curly' 'afro' 'bob' 'long' 'tresses' 'ponytail' 'pigtails'
//           'bun' 'sides', or { style, color, seed }, or your own model: { file: 'assets/hair/mine.glb', fit: 1.15, y: 0 }
//   hat     'beanie' 'cap' 'hard' 'party' 'band', or { kind, color }
//   top     'tee' 'shirt' 'hoodie' 'starhood' 'stripes' 'cardi' 'coat' 'vetcoat' 'tank' 'vest' 'hivis' 'plaid' 'denim' 'jacket' 'gown' 'floral',
//           or { kind, color, ... }
//   pants   'jeans' or { kind: 'plain', color, crease, cuff, rips }
//           top and pants can also be a Roblox clothing picture you made (585 x 559): { kind: 'template', file: 'assets/clothes/shirt.png' }
//   shoes   'white' 'black' 'brown' 'orange' 'teal' 'jet' 'boots', { kind: 'sneak' | 'runner' | 'kicks', color, stripe } or { color, sole }
//   look    small things about the face: { glasses: true, lashes: true, moustache: '#d8d8d8', brow: '#...', eye: 1.1, apart: 0.02 }
// Expressions are chosen per pose in film/shots.js ('smile'); the list is in references/characters.md.
const SKIN = '#b9774a';

export const people = {
  mia: { build: 'kid', skin: SKIN, hair: { style: 'pigtails', color: '#2a1a10' }, look: { lashes: true }, top: { kind: 'starhood', color: '#ffb02e' }, pants: 'jeans', shoes: { kind: 'kicks', stripe: '#9a6fe0' } },
  dad: { build: 'adult', skin: SKIN, hair: { style: 'short', color: '#1c120b' }, top: { kind: 'plaid', color: '#a01222' }, pants: { kind: 'plain', color: '#39415a', denim: true }, shoes: 'boots' },
  vet: { build: 'adult', scale: 1.26, skin: '#e9c7a0', hair: { style: 'bun', color: '#8a4b22' }, look: { glasses: true, lashes: true }, top: 'vetcoat', pants: { kind: 'plain', color: '#1fa79c' }, shoes: 'white' },
};

// A dog is a prop too: { kind: 'dog', coat: 'gold' | 'black' | 'brown' | 'white' | 'grey' | 'spotted', collar: 'tag' | 'bow' | 'none', scale }.
// The other kinds, with their options, are in references/props.md. Your own model: { file: 'assets/models/x.glb', size: 1 }
const poster = (color, ear) => ({ kind: 'poster', title: 'FOUND', note: 'NO COLLAR', words: 'CALL MIA', color, ear, tape: true });
export const props = {
  pup: { kind: 'dog', coat: 'gold', collar: 'none', scale: 0.8 },
  poster1: poster(), poster2: poster(), poster3: poster(), poster4: poster(), poster5: poster(), poster6: poster(), poster7: poster(),
  scanner: { kind: 'scanner', top: 'OWNER', name: '. . .' },
  parcel: { kind: 'parcel', to: 'MIA', place: 'OAK STREET 4' },
};
