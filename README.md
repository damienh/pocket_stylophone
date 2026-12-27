# Stylophone Quest

A local web app that teaches the pocket Stylophone (S-1) through 18 short levels,
ending with the full Mario theme. It listens to the real instrument through the
computer's microphone. Nothing is recorded or sent anywhere.

This came about as an idea for my kids who recently got a Stylophone for Christmas.

![The map: numbered levels joined by a cable, with the stars earned under each one](docs/screenshots/map.png)

Each level shows which key to touch next and moves on when it hears the right note.

![A level in progress: the next notes in a row, with key 4 lit up on the keyboard](docs/screenshots/level.png)

Finishing a level earns up to three stars.

![A finished level with three stars and a button for the next one](docs/screenshots/finished.png)

## Start it

Double-click `start.command`, or run `npm start` and open <http://localhost:8123>.
It needs Python 3 (to serve the files) and a current browser. There is nothing to install.

Progress is saved in the browser, so keep using the same browser and address.

## First time

1. Turn the Stylophone on, switch vibrato off, and put it near the computer.
2. Press **Start**, then **Start listening**, and allow the microphone.
3. Hold the stylus on 1, then on 12, when asked.

![The tuning screen asking for the stylus on key 1](docs/screenshots/tuning.png)

If you hold the wrong key first, hold 1 again and it carries on from there.
Tune in again if the octave switch or tuning control moves.
**Tap the screen instead** plays without the Stylophone.

## If it mishears

- Move the Stylophone closer, turn it up, and check vibrato is off.
- If a level says it is not listening, click **Turn on listening**. After reloading the page
  the microphone is always off until you do.
- If quiet notes are ignored, lower `MIN_RMS` in `src/core/noteTracker.js`.
- If room noise counts as notes, raise it.

## Add a song

Songs are lists of key numbers in `src/core/levels.js`. Follow the pattern of the
levels already there; the order in the file is the order on the map.

## Code

- `src/core`: pitch detection, lesson rules, levels and progress. No browser code; tested by `npm test`.
- `src/audio`: microphone and on-screen sound.
- `src/views`: the screens.

Key numbering comes from the official Stylophone user guide. The Mario key numbers were
checked against Zach's Stylophone Website (trashworldnews.com/stylophone).

## About

This is an unofficial, home-made project. It is not made, endorsed by or connected with
the makers of the Stylophone, and it claims no copyright, trademark or other rights in the
Stylophone, its name or its design. Those belong to their owners.

The same goes for the Mario name and music, which belong to Nintendo.

## License

The code is under the [MIT License](LICENSE). The license does not cover the
Stylophone or Mario names, designs or music.
