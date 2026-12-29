# Drilling and Pipeline in the late-80s tycoon look: implementation plan

**Goal:** Replace the drilling and pipeline mini-games with the approved look and rules.

**Architecture:** `logic.js` holds the rules (no DOM, tested with `node --test`). `games.js` keeps `Base`,
gets the new painters and thin `DrillGame` / `PipeGame` classes on top of `logic.js`. `index.html` keeps
its shell and only gets a script tag and new texts.

**Reference:** `docs/superpowers/reference/2026-12-29-retro-look.html` draws both approved screens at
320x200. Its functions `drill()` and `pipes()` and their helpers are the painters to port.

### Global constraints

- Plain JS, no build step, no dependencies, no image files. Do not add a `package.json`.
- The canvas stays 320x200, CSS size 960x600. All colours and coordinates come from the reference file.
- The name of the original game must not appear anywhere. Texts: EN and DE; new German texts use real umlauts.
- Do not edit `CHANGELOG.md` or `version.js`, nor anything below `.github/`.
- `FireGame` keeps its rules. `window.OilGames` keeps the keys `DrillGame`, `PipeGame`, `FireGame`, `icons`, `banner`.

### Task 1: Rules module

**Files:**
- Create: `logic.js`
- Test: `tests/logic.test.cjs`

- [ ] **Step 1: Write the failing test** `tests/logic.test.cjs`, exactly:

```js
const test = require("node:test"), assert = require("node:assert/strict");
const L = require("../logic.js");
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const N = 60, DT = 1 / 60;

// steers back to the middle, but sees the crosshair 0.25 s late, like a person
function drill(diff, seed, steer) {
  const s = L.newDrill(diff, rng(seed)), seen = []; let t = 0;
  while (!s.result && t < 180) {
    seen.push([s.x + s.vx * 0.3, s.y + s.vy * 0.3]);
    const [x, y] = seen[Math.max(0, seen.length - 16)];
    const on = (v) => (Math.abs(v) < 0.08 ? 0 : -Math.sign(v));
    L.stepDrill(s, DT, steer ? on(x) : 0, steer ? on(y) : 0); t += DT;
  }
  return { res: s.result, t };
}
const rate = (f, want) => { let n = 0; for (let i = 1; i <= N; i++) if (f(i) === want) n++; return n / N; };

test("drilling: hands off breaks the drill, steering reaches the oil", () => {
  for (const d of ["easy", "normal", "hard"]) {
    assert.ok(rate((i) => drill(d, i, false).res, "snap") > 0.9, d + " idle");
    assert.ok(rate((i) => drill(d, i, true).res, "gusher") > 0.8, d + " steered");
  }
  const t = drill("normal", 3, true).t;
  assert.ok(t > 20 && t < 50, "a round lasts " + t);
});

// lays the shortest way, one piece every `every` seconds
function race(diff, seed, every) {
  const s = L.newPipe(diff, rng(seed)); let t = 0, next = 0.8;
  while (!s.result && t < 120) {
    L.stepPipe(s, DT); t += DT;
    if (every && t >= next) {
      next = t + every;
      const n = L.nextCell(s), r = L.route(n.x, n.y, s.me.goal, (x, y) => !L.open(s, s.me, x, y));
      if (r && r.length) L.layTowards(s, s.me.cells.length ? r[0] : 3); else L.undo(s);
    }
  }
  return s;
}
test("pipeline: doing nothing loses, a brisk player wins, a slow one mostly loses", () => {
  assert.equal(rate((i) => race("normal", i, 0).result, "beaten") + rate((i) => race("normal", i, 0).result, "blocked"), 1);
  assert.ok(rate((i) => race("normal", i, 0.6).result, "delivered") > 0.8);
  assert.ok(rate((i) => race("normal", i, 1.6).result, "delivered") < 0.4);
});

test("pipeline: only fitting pieces go down, undo takes the last one back", () => {
  const s = L.newPipe("normal", rng(5)); s.solid = {};
  assert.equal(L.lay(s, "SE"), false);
  assert.equal(L.lay(s, "H"), true);
  assert.deepEqual([s.me.cells[0].x, s.me.cells[0].y, s.me.cells[0].exit], [12, 11, 3]);
  assert.equal(L.lay(s, "H"), false, "the crew needs a moment");
  s.wait = 0;
  assert.equal(L.lay(s, "V"), false);
  assert.equal(L.lay(s, "NE"), true);
  assert.equal(s.me.cells[1].exit, 0);
  s.wait = 0; assert.equal(L.undo(s), true); assert.equal(s.me.cells.length, 1);
});

test("pipeline: lines never cross and every line is connected", () => {
  for (let i = 1; i <= N; i++) {
    const s = race("hard", i, 0.5), used = new Set();
    for (const l of [s.me, s.cpu]) l.cells.forEach((c, k) => {
      const id = c.x + "," + c.y;
      assert.ok(!used.has(id) && !s.solid[id], id); used.add(id);
      assert.deepEqual([...L.PIECES[c.type]].sort(), [c.from, c.exit].sort());
      if (k) { const p = l.cells[k - 1]; assert.deepEqual([p.x + L.DIRS[p.exit][0], p.y + L.DIRS[p.exit][1]], [c.x, c.y]); }
    });
  }
});
```

- [ ] **Step 2:** Run `node --test 'tests/*.test.cjs'` (the quoted pattern matters: a bare folder fails). Expected: cannot find `../logic.js`.
- [ ] **Step 3: Create `logic.js`**, exactly (the balance numbers are measured, do not retune them):

```js
// logic.js — rules of the drilling and pipeline games, no canvas, no DOM.
// Browser: window.OilLogic. Node (tests): module.exports.
(function (root) {
  "use strict";

  /* ---------- drilling: keep the crosshair in the middle of the scanner ---------- */
  const DRILL = {
    easy: { drift: 0.55, down: 5.2 },
    normal: { drift: 0.75, down: 4.4 },
    hard: { drift: 1.0, down: 3.8 },
  };
  const LAYERS = 5;

  function newDrill(diff, rand) {
    const c = DRILL[diff] || DRILL.normal, layers = [];
    for (let i = 0; i < LAYERS; i++) layers.push(Math.min(0.95, 0.2 + i * 0.14 + rand() * 0.2));
    return { c, rand, layers, x: 0, y: 0, vx: 0, vy: 0, a: rand() * 6.283, depth: 0, pressure: 0, result: null };
  }
  const drillLayer = (s) => Math.min(LAYERS - 1, Math.floor((s.depth / 100) * LAYERS));
  const deviation = (s) => Math.min(1, Math.hypot(s.x, s.y));
  function drillStatus(s) { const d = deviation(s); return d < 0.35 ? "ok" : d < 0.6 ? "warning" : "critical"; }

  // ix, iy: player input, each -1..1
  function stepDrill(s, dt, ix, iy) {
    if (s.result) return;
    const len = Math.hypot(ix, iy) || 1, k = len > 1 ? 1 / len : 1;
    const f = s.layers[drillLayer(s)];
    s.a += (s.rand() - 0.5) * 9 * dt;                       // the drift direction wanders
    const pull = s.c.drift * (0.45 + f);
    s.vx += (Math.cos(s.a) * pull + ix * k * 2.2) * dt;
    s.vy += (Math.sin(s.a) * pull + iy * k * 2.2) * dt;
    const damp = Math.exp(-1.6 * dt);
    s.vx *= damp; s.vy *= damp;
    s.x += s.vx * dt; s.y += s.vy * dt;
    const r = Math.hypot(s.x, s.y);
    if (r > 1) { s.x /= r; s.y /= r; s.vx = 0; s.vy = 0; }
    const d = deviation(s);
    s.pressure = Math.max(0, s.pressure + (d >= 0.6 ? 0.28 : -0.12) * dt);
    s.depth += s.c.down * (1 - 0.6 * d) * (1.15 - 0.4 * f) * dt;
    if (s.pressure >= 1) { s.pressure = 1; s.result = "snap"; }
    else if (s.depth >= 100) { s.depth = 100; s.result = "gusher"; }
  }

  /* ---------- pipeline: two lines race to opposite corners ---------- */
  const COLS = 14, ROWS = 12;
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];         // N E S W
  const PIECES = { V: [0, 2], H: [1, 3], NE: [0, 1], NW: [0, 3], SE: [1, 2], SW: [2, 3] };
  const CPU = { easy: 1.45, normal: 1.0, hard: 0.72 };     // seconds per piece
  const LAY = 0.35, UNDO = 0.6;                            // player: seconds until the next move
  const key = (x, y) => x + "," + y;

  function pieceFor(a, b) {
    for (const t in PIECES) if (PIECES[t].includes(a) && PIECES[t].includes(b) && a !== b) return t;
    return null;
  }
  const line = (start, goal, out) => ({ start, goal, out, cells: [], done: false });
  // Where the line goes on: the next cell and the side it is entered from (null = still free to choose).
  function head(l) {
    if (!l.cells.length) return { x: l.start[0], y: l.start[1], from: null };
    const c = l.cells[l.cells.length - 1], d = DIRS[c.exit];
    return { x: c.x + d[0], y: c.y + d[1], from: (c.exit + 2) % 4 };
  }
  const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

  // Shortest way as a list of directions from cell (x, y) to the goal, or null.
  function route(x, y, goal, blocked) {
    const prev = { [key(x, y)]: null }, q = [[x, y]];
    while (q.length) {
      const [cx, cy] = q.shift();
      if (cx === goal[0] && cy === goal[1]) {
        const out = []; let k = key(cx, cy);
        while (prev[k]) { out.unshift(prev[k].d); k = prev[k].k; }
        return out;
      }
      for (let d = 0; d < 4; d++) {
        const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1], k = key(nx, ny);
        if (!inside(nx, ny) || k in prev || blocked(nx, ny)) continue;
        prev[k] = { d, k: key(cx, cy) }; q.push([nx, ny]);
      }
    }
    return null;
  }

  function newPipe(diff, rand) {
    const s = {
      rand, every: CPU[diff] || CPU.normal, t: 0, wait: 0, cpuStuck: false, result: null, obstacles: [], solid: {},
      me: line([COLS - 1, ROWS - 1], [0, 0], [0, 3]),
      cpu: line([0, ROWS - 1], [COLS - 1, 0], [0, 1]),
    };
    // kind, width, height in cells
    for (const [kind, w, h] of [["lake", 2, 2], ["lake", 1, 2], ["derrick", 1, 1], ["derrick", 1, 1], ["pyramid", 1, 1], ["pyramid", 1, 1]]) {
      for (let n = 0; n < 60; n++) {
        const x = 2 + Math.floor(rand() * (COLS - 3 - w)), y = 2 + Math.floor(rand() * (ROWS - 3 - h)), cells = [];
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.push(key(x + i, y + j));
        if (cells.some((k) => s.solid[k])) continue;
        cells.forEach((k) => (s.solid[k] = kind));
        s.obstacles.push({ kind, x, y, w, h });
        break;
      }
    }
    return s;
  }
  const isEnd = (x, y) => (x === 0 || x === COLS - 1) && (y === 0 || y === ROWS - 1);
  const has = (l, x, y) => l.cells.some((c) => c.x === x && c.y === y);
  // Free for line l: no obstacle, no pipe, no foreign start or goal.
  function open(s, l, x, y) {
    if (!inside(x, y) || s.solid[key(x, y)] || has(s.me, x, y) || has(s.cpu, x, y)) return false;
    return !isEnd(x, y) || (x === l.goal[0] && y === l.goal[1]);
  }

  // Next free cell of a line. From the start cell the first piece decides the side.
  function target(l, exitDir) {
    const h = head(l);
    if (h.from !== null) return h;
    return { x: h.x + DIRS[exitDir][0], y: h.y + DIRS[exitDir][1], from: (exitDir + 2) % 4 };
  }
  function append(s, l, x, y, from, exit) {
    l.cells.push({ x, y, from, exit, type: pieceFor(from, exit) });
    const nx = x + DIRS[exit][0], ny = y + DIRS[exit][1];
    if (nx === l.goal[0] && ny === l.goal[1]) { l.done = true; s.result = l === s.me ? "delivered" : "beaten"; }
  }
  const canExit = (s, l, x, y, exit) => open(s, l, x + DIRS[exit][0], y + DIRS[exit][1]);

  // The cell the player builds next, with the side it is entered from.
  // Before the first piece the line leaves the start towards s.first (0 = up, 3 = left).
  function nextCell(s) { return target(s.me, s.first === undefined ? 3 : s.first); }

  // Lay piece type t at the end of the player's line. Returns true when it fits.
  function lay(s, t) {
    if (s.result || s.wait > 0) return false;
    const p = PIECES[t]; if (!p) return false;
    const starts = s.me.cells.length ? [null] : [3, 0];
    for (const d of starts) {
      const n = d === null ? head(s.me) : target(s.me, d);
      if (!p.includes(n.from) || !open(s, s.me, n.x, n.y)) continue;
      const exit = p[0] === n.from ? p[1] : p[0];
      if (!canExit(s, s.me, n.x, n.y, exit)) continue;
      append(s, s.me, n.x, n.y, n.from, exit); s.wait = LAY;
      return true;
    }
    return false;
  }
  // Same by direction: pick the piece that leaves the next cell towards d (0 N, 1 E, 2 S, 3 W).
  function layTowards(s, d) {
    if (s.me.cells.length) { const t = pieceFor(head(s.me).from, d); return t ? lay(s, t) : false; }
    const t = d === 0 ? "V" : d === 3 ? "H" : null;
    return t ? lay(s, t) : false;
  }
  function undo(s) {
    if (s.result || s.wait > 0 || !s.me.cells.length) return false;
    s.me.cells.pop(); s.wait = UNDO; return true;
  }

  function cpuMove(s) {
    const l = s.cpu; let best = null;
    const tries = l.cells.length ? [null] : [1, 0];
    for (const d of tries) {
      const n = d === null ? head(l) : target(l, d);
      if (!open(s, l, n.x, n.y)) continue;
      const r = route(n.x, n.y, l.goal, (x, y) => !open(s, l, x, y));
      if (r && r.length && (!best || r.length < best.r.length)) best = { n, r };
    }
    if (!best) { s.cpuStuck = true; return; }
    let exit = best.r[0];
    // Now and then a detour, so no two races look the same.
    if (s.rand() < 0.22) {
      const alt = [0, 1, 2, 3].filter((d) => d !== best.n.from && d !== exit && canExit(s, l, best.n.x, best.n.y, d) &&
        route(best.n.x + DIRS[d][0], best.n.y + DIRS[d][1], l.goal, (x, y) => (x === best.n.x && y === best.n.y) || !open(s, l, x, y)));
      if (alt.length) exit = alt[Math.floor(s.rand() * alt.length)];
    }
    append(s, l, best.n.x, best.n.y, best.n.from, exit);
  }

  function stepPipe(s, dt) {
    if (s.result) return;
    s.wait = Math.max(0, s.wait - dt);
    if (s.cpuStuck) return;
    s.t += dt;
    if (s.t < s.every) return;
    s.t -= s.every; cpuMove(s);
    if (s.result) return;
    // Cut off: even with every own piece taken back there is no way to the goal.
    const m = s.me;
    if (!route(m.start[0], m.start[1], m.goal, (x, y) => !!s.solid[key(x, y)] || has(s.cpu, x, y) || (isEnd(x, y) && !(x === m.goal[0] && y === m.goal[1])))) s.result = "blocked";
  }

  const api = { DIRS, PIECES, COLS, ROWS, LAYERS, LAY, newDrill, stepDrill, deviation, drillStatus, drillLayer, newPipe, stepPipe, lay, layTowards, undo, nextCell, head, open, route, pieceFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.OilLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
```

- [ ] **Step 4:** Run the test again. Expected: 4 pass. Commit and push.

### Task 2: Pointer input in Base

**Files:**
- Modify: `games.js`
- Modify: `index.html`

- [ ] **Step 1:** In `Base`, replace the mouse listeners by `pointermove`, `pointerdown`, `pointerup`, `pointercancel`, `pointerleave` (same handlers, same clean-up in `destroy()`), so touch works. On `pointerdown` also store `this.mouse.x0 / y0` (where the press began) and call `cv.setPointerCapture(e.pointerId)` in a try block. Add `touch-action:none` to `#gameCanvas` in `index.html`.
- [ ] **Step 2:** Load the rules in `index.html`: `<script src="./logic.js"></script>` before `./games.js`.
- [ ] **Step 3:** Play firefighting once in a browser: keys and holding the mouse still walk, TNT still works. Commit and push.

### Task 3: Drilling

**Files:**
- Modify: `games.js`

- [ ] **Step 1:** Port the helpers `rr`, `frame`, `lerp` and the scene from the reference's `drill()`. Static parts (landscape, forest, frames, scanner rings) are drawn once into `this.bg`; only instruments, crosshair, drill string and bit view are drawn per frame. The forest loop is slow, never run it per frame.
- [ ] **Step 2:** Replace `DrillGame` (delete the old one):

```js
class DrillGame extends Base{
 constructor(cv,o){super(cv,o);this.s=OilLogic.newDrill(o.diff||'normal',rng((Date.now()&0xffff)^0x9e37));this.buildBg();}
 onBegin(){this.au&&this.au.drillStart();}
 quiet(){this.au&&this.au.drillStop();}
 step(dt){const k=this.keys,m=this.mouse,s=this.s;
  let ix=this.dir(),iy=((k.ArrowUp||k.KeyW)?-1:0)+((k.ArrowDown||k.KeyS)?1:0);
  if(m.down){const c=v=>Math.max(-1,Math.min(1,v/24));ix+=c(m.x-m.x0);iy+=c(m.y-m.y0);}
  const was=OilLogic.drillStatus(s),layer=OilLogic.drillLayer(s);
  OilLogic.stepDrill(s,dt,ix,iy);
  this.au&&this.au.drillSet(s.layers[OilLogic.drillLayer(s)]);
  if(OilLogic.drillLayer(s)!==layer)this.au&&this.au.clank();
  if(was!=='critical'&&OilLogic.drillStatus(s)==='critical')this.au&&this.au.tick();
  if(s.result==='snap'){this.au&&this.au.snap();this.end('fail','snap');}
  else if(s.result==='gusher'){this.au&&this.au.gush();this.end('win','gusher');}}
}
```

- [ ] **Step 3: draw().** Crosshair at `273 + x*34, 40 + y*32`. Bars: deviation, pressure, firmness of the current layer. Status text from `drillStatus`, blinking red-white while critical. Drill string below the derrick grows from 0 to 76 px with depth, drawn over the strata and behind the instrument plates. Bit view (right, below the scanner): the earth scrolls up with depth, coloured by layer with the next layer's boundary scrolling into view, the bit alternates between two tooth frames, and shakes 1 px while critical.
- [ ] **Step 4: ends.** `snap`: the bit view shows the string broken in two. `gusher`: port the particle fountain of the old class (`gushP`, drawn in `idle`) to the derrick top at `(110, 33)`.
- [ ] **Step 5:** Render the scene in a browser and compare it with the reference file. Commit and push.

### Task 4: Pipeline

**Files:**
- Modify: `games.js`

- [ ] **Step 1:** Port the reference's `pv ph fv fh bend piece`, the lake, derrick and pyramid painters and the console from `pipes()`. Cell `(i, j)` is at `4 + i*16, 2 + j*16`. Obstacles come from `s.obstacles` (`kind, x, y, w, h` in cells): each painter must fill its own cells and stay inside them, palms may overlap by 3 px. Desert, obstacles, start and goal boxes and console go into `this.bg`. Delete the old `PipeGame` and the helpers nothing uses any more (`CONN`, `pipeDraw`, `oilIn`, `oilOut`, ...; check the menu icons and the banner first).
- [ ] **Step 2:** New class:

```js
const PAL=[['V',243,108,26,26],['H',270,108,26,26],['SE',243,136,26,27],['SW',270,136,26,27],['NE',243,164,26,27],['NW',270,164,26,27]];
class PipeGame extends Base{
 constructor(cv,o){super(cv,o);this.s=OilLogic.newPipe(o.diff||'normal',rng(Date.now()&0xfffff));this.oil=0;this.no=0;this.buildBg();}
 did(ok){if(ok)this.au&&this.au.clank();else if(this.s.wait<=0){this.no=0.3;this.au&&this.au.blip();}}
 key(k){const d={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}[k];
  if(d!==undefined)this.did(OilLogic.layTowards(this.s,d));
  else if(k==='Backspace')this.did(OilLogic.undo(this.s));
  else if(/^(Digit|Numpad)[1-6]$/.test(k))this.did(OilLogic.lay(this.s,PAL[+k.slice(-1)-1][0]));}
 click(mx,my){const p=PAL.find(p=>mx>=p[1]&&my>=p[2]&&mx<p[1]+p[3]&&my<p[2]+p[4]);
  if(p){this.did(OilLogic.lay(this.s,p[0]));return;}
  const c=this.s.me.cells.at(-1);
  if(c&&Math.floor((mx-4)/16)===c.x&&Math.floor((my-2)/16)===c.y)this.did(OilLogic.undo(this.s));}
 step(dt){this.no=Math.max(0,this.no-dt);
  if(this.s.result){this.oil+=dt;if(this.oil>=1.6)this.end(this.s.result==='delivered'?'win':'fail',this.s.result);return;}
  const n=this.s.cpu.cells.length;OilLogic.stepPipe(this.s,dt);
  if(this.s.cpu.cells.length>n)this.au&&this.au.tick();
  if(this.s.result)this.au&&(this.s.result==='blocked'?this.au.spill():this.au.gush());}
}
```

- [ ] **Step 3: draw().** Player pipes orange, rival pink. `OilLogic.nextCell(s)` gets the white frame; on a palette cell under the pointer show the piece half transparent in that frame. Palette pieces that do not fit the next cell are dimmed (compare with `nextCell(s).from`). The three red lamps show the crew's pause: all lit when `s.wait` is 0, going out while it runs; they flash when `this.no > 0`. Console text: `T.build` normally, `T.cutoff` once `s.cpuStuck`.
- [ ] **Step 4: end.** After `delivered` or `beaten` show for 1.6 s the framed close-up of an open pipe with black oil running out (reference: the console picture), sliding in from the right at about `(190, 6)`, 100 x 78 px.
- [ ] **Step 5:** Compare with the reference in a browser, play one win and one loss. Commit and push.

### Task 5: Texts, firefighting plate, README

**Files:**
- Modify: `index.html`
- Modify: `games.js`
- Modify: `README.md`

- [ ] **Step 1:** In `STR` replace the drill and pipe texts. Remove the `cv` keys nothing uses any more and the messages `dry` and `spill`.

| Key | EN | DE |
|---|---|---|
| g1d | Keep the drill on course down to the oil | Halte den Bohrer auf Kurs bis zum Öl |
| g2d | Race a rival crew to the far corner | Bau schneller als die Konkurrenz ans Ziel |
| hints.drill | STEER: ARROWS / WASD - OR PRESS AND DRAG | STEUERN: PFEILE / WASD - ODER DRÜCKEN UND ZIEHEN |
| hints.pipe | TAP A PIECE OR ARROWS - BACKSPACE: UNDO | STÜCK ANTIPPEN ODER PFEILE - BACKSPACE: ZURÜCK |
| instr.drill 1 | Keep the crosshair in the middle of the scanner until the drill reaches the oil. | Halte das Fadenkreuz in der Mitte des Scanners, bis der Bohrer beim Öl ist. |
| instr.drill 2 | Steer with the arrow keys or WASD. Or press anywhere and drag, like a joystick. | Steuere mit Pfeiltasten oder WASD. Oder drücke irgendwo und ziehe, wie bei einem Joystick. |
| instr.drill 3 | The firmer the rock, the stronger the drift. If PRESSURE is full, the drill breaks! | Je fester das Gestein, desto stärker die Abweichung. Ist der DRUCK voll, bricht der Bohrer! |
| instr.pipe 1 | Build your orange line from the bottom right to the top left. The pink crew builds too! | Bau Deine orange Leitung von unten rechts nach oben links. Die rosa Konkurrenz baut auch! |
| instr.pipe 2 | Tap a piece in the palette, press 1-6, or use the arrows. Backspace takes the last piece back. | Tippe ein Stück in der Palette an, drücke 1-6 oder nimm die Pfeiltasten. Backspace nimmt das letzte Stück zurück. |
| instr.pipe 3 | Lines cannot cross. Cut the rivals off before they cut you off! | Leitungen dürfen sich nicht kreuzen. Schneide der Konkurrenz den Weg ab, bevor sie es tut! |
| msgs.delivered | OIL DELIVERED - YOU WERE FIRST! | ÖL GELIEFERT - DU WARST SCHNELLER! |
| msgs.beaten | THE RIVALS WERE FASTER. | DIE KONKURRENZ WAR SCHNELLER. |
| msgs.blocked | CUT OFF! NO WAY TO THE GOAL. | ABGESCHNITTEN! KEIN WEG ZUM ZIEL. |
| cv.deviation / pressure / firmness / status | DEVIATION / PRESSURE / FIRMNESS / STATUS | ABWEICHUNG / DRUCK / HÄRTE / STATUS |
| cv.ok / warning / critical | OK / WARNING / CRITICAL | OK / ACHTUNG / KRITISCH |
| cv.scanner / build / cutoff | SCANNER / BUILD! / RIVALS CUT OFF! | SCANNER / BAUEN! / GEGNER BLOCKIERT! |

Every text must fit its plate in both languages (`measureText`), otherwise use a smaller font for it. `RIVALS CUT OFF!` may break into two lines.

- [ ] **Step 2:** The console bar of `FireGame` (`plate(g,0,0,320,20)`) uses the light lavender metal of the drilling instruments, with dark label text. Nothing else changes there.
- [ ] **Step 3:** README: new descriptions of the two games, the controls table, `logic.js` in "Tech", and how to run the tests.
- [ ] **Step 4:** Check in a headless browser: every game starts, no console errors in EN and DE, no visible text runs out of its plate. Attach screenshots of both games to the PR if possible, otherwise say so in the PR text. Run `node --test 'tests/*.test.cjs'`. Commit and push.
