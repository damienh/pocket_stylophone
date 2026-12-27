// To add a song: add a level with an id, title, tip and phrases ("key:beats").
import { parsePhrases } from './notation.js';

const HOOK = '8:0.5 8:1 8:1 6:0.5 8:1 10:2 3:2';
const PIPE = ['6:1.5 3:1.5 1:1.5', '4:1 5:1 4.5:0.5 4:1'];
const JUMP = ['3:0.7 8:0.7 10:0.7 11:1', '8.5:0.5 10:1 8:1 6:0.5 7:0.5 5:1.5'];
const TIPTOE = ['10:0.5 9:0.5 8.5:0.5 7.5:1 8:1', '3.5:0.5 4:0.5 6:1 4:0.5 6:0.5 7:1'];
const LANDING = '7.5:1.5 7:1.5 6:2';

const RAW_WORLDS = [
  {
    id: 'sparks', name: 'First Sparks', blurb: 'Get to know the bottom row',
    levels: [
      { id: 'hello', title: 'Hello, Stylophone', tempo: 100,
        tip: 'Hold the stylus like a pencil and rest the tip on the metal. No need to press hard. Lift it off between notes.',
        phrases: ['3 3 3:2', '5 5 5:2', '8 8 8:2'] },
      { id: 'hunt', title: 'Number hunt', tempo: 90,
        tip: 'Find the number printed under the plate, then touch the metal just above it.',
        phrases: ['3 5 7 10:2', '12 8 6 1:2', '2 9 4 11:2'] },
      { id: 'slide', title: 'The slow slide', tempo: 130,
        tip: 'Keep the stylus on the metal and glide along the bottom row. Go slowly so every note gets a turn.',
        phrases: ['1 2 3 4 5 6 7 8', '9 10 11 12:2', '12 11 10 9 8 7 6 5', '4 3 2 1:2'] },
      { id: 'buns', title: 'Hot Cross Buns', tempo: 110,
        tip: 'Your first tune! It only uses three keys: 5, 4 and 3.',
        phrases: ['5 4 3:2', '5 4 3:2', '3:0.5 3:0.5 3:0.5 3:0.5 4:0.5 4:0.5 4:0.5 4:0.5', '5 4 3:2'] },
      { id: 'mario-1', title: 'Mario: the famous bit', tempo: 180, mario: true,
        tip: 'Seven notes everybody knows. Watch the last one: it is a big jump down to 3.',
        phrases: [HOOK] },
    ],
  },
  {
    id: 'tunes', name: 'Tune Town', blurb: 'Whole songs, one line at a time',
    levels: [
      { id: 'mary', title: 'Mary Had a Little Lamb', tempo: 120,
        tip: 'The keys sit close together here, so let your hand stay still and move just the stylus.',
        phrases: ['5 4 3 4 5 5 5:2', '4 4 4:2 5 7 7:2', '5 4 3 4 5 5 5 5', '4 4 5 4 3:3'] },
      { id: 'twinkle', title: 'Twinkle Twinkle', tempo: 110,
        tip: 'Most notes come in pairs. Give the stylus a tiny lift between the two.',
        phrases: ['3 3 7 7 8 8 7:2', '6 6 5 5 4 4 3:2', '7 7 6 6 5 5 4:2',
          '7 7 6 6 5 5 4:2', '3 3 7 7 8 8 7:2', '6 6 5 5 4 4 3:2'] },
      { id: 'jingle', title: 'Jingle Bells', tempo: 170,
        tip: 'Wide boxes are long notes. Hold them a bit longer.',
        phrases: ['5 5 5:2 5 5 5:2', '5 7 3 4 5:3', '6 6 6 6 6 5 5 5', '5 4 4 5 4:2 7:2',
          '5 5 5:2 5 5 5:2', '5 7 3 4 5:3', '6 6 6 6 6 5 5 5', '7 7 6 4 3:3'] },
      { id: 'joy', title: 'Ode to Joy', tempo: 130,
        tip: 'Nearly every note is next door to the last one. Try sliding between them.',
        phrases: ['5 5 6 7 7 6 5 4', '3 3 4 5 5:1.5 4:0.5 4:2',
          '5 5 6 7 7 6 5 4', '3 3 4 5 4:1.5 3:0.5 3:2'] },
      { id: 'mario-2', title: 'Mario: down the pipe', tempo: 180, mario: true,
        tip: 'Meet your first top row key! 4.5 is the notch between 4 and 5, near the top of the plate.',
        phrases: PIPE },
    ],
  },
  {
    id: 'top', name: 'Top Row', blurb: 'The in-between notes with a .5',
    levels: [
      { id: 'steps', title: 'Tiny steps', tempo: 120,
        tip: 'Zigzag between the two rows. Between 2 and 3, and between 5 and 6, there is no top key.',
        phrases: ['3 3.5 4 4.5 5:2', '5 4.5 4 3.5 3:2', '6 6.5 7 7.5 8 8.5 9:2'] },
      { id: 'birthday', title: 'Happy Birthday', tempo: 110,
        tip: 'Learn this one and you can play it at every party. The last line starts on 8.5.',
        phrases: ['3:0.75 3:0.25 4 3 6 5:2', '3:0.75 3:0.25 4 3 7 6:2',
          '3:0.75 3:0.25 10 8 6 5 4:2', '8.5:0.75 8.5:0.25 8 6 7 6:2'] },
      { id: 'elise', title: 'Für Elise', tempo: 200,
        tip: 'Wiggle between 12 and 11.5 at the far right. Beethoven wrote this over 200 years ago.',
        phrases: ['12 11.5 12 11.5 12 9 11 10 8:2', '3 5 8 9:2', '5 7.5 9 10:2',
          '12 11.5 12 11.5 12 9 11 10 8:2', '3 5 8 9:2', '5 10 9 8:3'] },
      { id: 'king', title: 'Hall of the Mountain King', tempo: 150,
        tip: 'Sneaky troll music. Start slowly, then play it again faster and faster.',
        phrases: ['1 2 3 4 5 3 5:2', '4.5 2 4.5:2 4 1.5 4:2',
          '1 2 3 4 5 3 5 8', '7 5 3 5 7:3'] },
      { id: 'mario-3', title: 'Mario: jump up high', tempo: 180, mario: true,
        tip: 'Start low on 3, then leap up to 8. Look at the next number before you jump.',
        phrases: JUMP },
    ],
  },
  {
    id: 'show', name: 'The Big Show', blurb: 'Put the whole Mario theme together',
    levels: [
      { id: 'mario-4', title: 'Mario: tiptoe', tempo: 170, mario: true,
        tip: 'Creep down from 10 one small step at a time.',
        phrases: [...TIPTOE, LANDING] },
      { id: 'mario-5', title: 'Mario: secret tunnel', tempo: 180, mario: true,
        tip: 'The underground music. Low, high, low, high!',
        phrases: ['3 10 1 8 1.5 8.5:3', '3 10 1 8 1.5 8.5:3'] },
      { id: 'mario-boss', title: 'Mario: the whole show', tempo: 180, mario: true,
        tip: 'You already know every part of this. Take a breath and enjoy it.',
        phrases: [HOOK, ...PIPE, ...JUMP, ...PIPE, ...JUMP, ...TIPTOE, LANDING, HOOK] },
    ],
  },
];

export const WORLDS = RAW_WORLDS.map((world) => ({
  ...world,
  levels: world.levels.map((level) => ({
    mario: false, ...level, worldId: world.id, phrases: parsePhrases(level.phrases),
  })),
}));

export const LEVELS = WORLDS.flatMap((world) => world.levels);

export const levelById = (id) => LEVELS.find((level) => level.id === id) ?? null;

export function nextLevel(id) {
  return LEVELS[LEVELS.findIndex((level) => level.id === id) + 1] ?? null;
}
