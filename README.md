# Oil Fever '89 🛢️🔥

An original homage to late-80s oil-tycoon arcade mini-games — pick a rig, drill for crude, race a rival crew with your pipeline, or fight a wellhead fire. Chunky 320×200 pixel art, an original 4-tune chiptune soundtrack, full English/German toggle.

**▶ Play it here: `https://github.freaxnx01.ch/game-oil-fever-89/`**

![16-color pixel art](https://img.shields.io/badge/style-320%C3%97200%20pixel%20art-f0c838) ![Single file](https://img.shields.io/badge/build-none%20needed-8fd8e8) ![License](https://img.shields.io/badge/license-MIT-bfe3b2)

## Features

- **3 self-contained mini-games**, arcade-cabinet menu to pick one: Drilling, Pipeline, Firefighting
- **Drilling** — a cut-away landscape with instruments: keep the drifting crosshair centred on the scanner. Firm rock drifts harder, deviation builds up pressure, and full pressure breaks the drill
- **Pipeline** — a race on a 14×12 grid: build your orange line from the bottom right to the top left while a rival crew builds the pink one. Lines cannot cross, so you can cut each other off
- **Firefighting** — plant timed dynamite near a burning derrick and get clear before it detonates, without overheating or running out of charges
- **No scoring** — a pure toy/arcade loop: play → win or fail → retry or back to menu
- **Original chiptune soundtrack** (4 tunes) and all sound effects synthesized live via Web Audio — no audio files
- **Procedural pixel art** — every visual, including the menu banner and game icons, is drawn to canvas at runtime — no image files
- **English/German UI toggle**, with music/SFX mute chips, all persisted to `localStorage`
- CRT-style scanline overlay and beveled "workbench" arcade-cabinet chrome

## Controls

| Input | Action |
|---|---|
| Arrow keys / WASD | Steer the drill / lay the next pipe in that direction / walk (A-D) |
| Press and drag | Steer the drill like a joystick / walk toward the pointer |
| Tap a piece, or 1-6 | Lay that pipe piece |
| Backspace, or tap the last piece | Take the last pipe piece back |
| Space | Start / plant dynamite / confirm overlay action |
| Esc | Back to menu from any game |

## Running locally

Open `index.html` in any modern browser — that's it. No build step, no dependencies, no internet connection required (fonts/audio/art are all generated in-code, aside from the Google Font `<link>`).

## Tech

Plain HTML/CSS/vanilla JS, framework-free. `logic.js` holds the rules of Drilling and Pipeline without any DOM; `games.js` holds the three games and all Canvas2D pixel-art painters; `audio.js` is a small Web Audio step-sequencer/tracker plus one-shot SFX; `index.html` is the arcade-cabinet shell (menu, HUD toolbar, instruction/result overlays) and the shell's own tiny state machine.

## Tests

```
node --test tests/*.test.cjs
```

## License

MIT — see [LICENSE](LICENSE).
