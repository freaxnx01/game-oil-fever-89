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
  // Before the first piece both ways are open; the left one is shown.
  function nextCell(s) { return target(s.me, 3); }

  // Where piece type t would go at the end of the player's line: {x, y, from, exit}, or null.
  function fits(s, t) {
    const p = PIECES[t]; if (!p) return null;
    const starts = s.me.cells.length ? [null] : [3, 0];
    for (const d of starts) {
      const n = d === null ? head(s.me) : target(s.me, d);
      if (!p.includes(n.from) || !open(s, s.me, n.x, n.y)) continue;
      const exit = p[0] === n.from ? p[1] : p[0];
      if (canExit(s, s.me, n.x, n.y, exit)) return { x: n.x, y: n.y, from: n.from, exit };
    }
    return null;
  }
  // Lay it there. Returns true when it fits.
  function lay(s, t) {
    const f = s.result || s.wait > 0 ? null : fits(s, t);
    if (!f) return false;
    append(s, s.me, f.x, f.y, f.from, f.exit); s.wait = LAY;
    return true;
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

  const api = { DIRS, PIECES, COLS, ROWS, LAYERS, LAY, newDrill, stepDrill, deviation, drillStatus, drillLayer, newPipe, stepPipe, fits, lay, layTowards, undo, nextCell, head, open, route, pieceFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.OilLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
