// The sets a shot can name. Only the ones a film uses are built.
//   yard        a front yard with a house, trees and a road                 light: day, gold
//   home        a living room and, through an opening, the kitchen          light: day, open (front door), cold, night, kitchen, kday, party
//   vet         a vet's room with a steel table                             light: room, grave
//   classroom   desks, a whiteboard with your words on it                   light: room, tender
//   globe       a little blocky Earth in the night sky to stand on          light: space
//   clinic      a private doctor's room with a glass wall on a street
//   hospital    a room with a bed, a ward behind glass
//   studio      a plain coloured backdrop, and the pattern for a set of your own     light: soft, dark
// What each of them offers is in references/sets.md. A film can change the personal things in them from film/shots.js:
//   return { shots, decor: { home: { dog: 'black', note: ['I LOVE', 'REX'] } } }
// To add your own, write a maker like these and either list it here or return it from film/shots.js:
//   return { shots, events, sets: { kitchen: makeKitchen } }
import { makeYard } from './yard.js';
import { makeHome } from './home.js';
import { makeVet } from './vet.js';
import { makeClassroom } from './classroom.js';
import { makeGlobe } from './globe.js';
import { makeClinic } from './clinic.js';
import { makeHospital } from './hospital.js';
import { makeStudio } from './studio.js';

export const SETS = { yard: makeYard, home: makeHome, vet: makeVet, classroom: makeClassroom, globe: makeGlobe, clinic: makeClinic, hospital: makeHospital, studio: makeStudio };
