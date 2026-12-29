# Drilling and Pipeline in the late-80s tycoon look: design

Date: 2026-12-29. Approved by the maintainer (look from a rendered draft, rules in writing).

## Intent

Drilling and Pipeline should look and play like the action sequences of the late-80s oil-tycoon
classics the game is a homage to. Today they are a flat cross-section and a pipe-queue puzzle.

## Goals

- **Drilling:** cut-open landscape block with forest and derrick, green scanner, close-up of the
  drill bit, four instruments (deviation, status, pressure, firmness).
- **Pipeline:** desert seen from above with lakes and palms, thick orange pipes, metal console with a
  piece palette, and a pink rival line that builds at the same time.
- **Firefighting:** same rules, only its console plate gets the new light metal style.

## Non-goals

- No scoring, no tycoon layer, no new menu entries, no phone layout (the cabinet stays 960 px wide).
- No image files and no third-party art. Everything is drawn in code, in our own pixels. The name of
  the original game appears nowhere.

## Rules

**Drilling.** The crosshair drifts in a wandering direction; the harder the layer (firmness), the
stronger. Arrow keys or WASD push it back in all four directions; with mouse or finger you press
anywhere and drag, like a joystick. Distance from the middle is the deviation: below 0.35 the status is
`ok`, below 0.6 `warning`, above `critical`. While critical the pressure rises, otherwise it falls. Full
pressure breaks the drill (`snap`). A big deviation also slows the drill. Depth 100 is the oil (`gusher`).

**Pipeline.** 14 x 12 cells. You build from bottom right to top left, the rival from bottom left to top
right, both one piece at a time from the end of their line. You choose any piece from the palette (tap,
or keys 1-6); a piece that does not fit is refused. An arrow key lays the piece that leads that way.
Backspace or a tap on your last piece takes it back. Lakes, derricks and pyramids are obstacles, and
lines cannot cross. The first line to arrive wins (`delivered` / `beaten`). Because the two diagonals
must cross, whoever cuts the other off gets a free run: a cut-off rival stops, a cut-off player loses
(`blocked`).

## Approaches

1. **New rules in a DOM-free `logic.js`, painters in `games.js` (picked).** Rules can be tested with
   plain `node --test`; drawing stays where it is.
2. Everything inside `games.js`: fewer files, but the rules could only be tested through a browser.
3. New art over the old rules: cheaper, but scanner and palette would be decoration.

## Reference

`docs/superpowers/reference/2026-12-29-retro-look.html` renders both approved screens at 320x200
(open it in a browser). It is the source for the painters, not shipped code.
