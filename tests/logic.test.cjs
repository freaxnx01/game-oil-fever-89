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

test('fits says where a piece would go, without laying it', () => {
  const s = L.newPipe('normal', rng(3)), [x, y] = s.me.start;
  assert.deepEqual(L.fits(s, 'H'), { x: x - 1, y, from: 1, exit: 3 });
  assert.deepEqual(L.fits(s, 'V'), { x, y: y - 1, from: 2, exit: 0 });
  assert.equal(L.fits(s, 'NW'), null);
  assert.equal(s.me.cells.length, 0);
  assert.equal(L.lay(s, 'NW'), false);
  assert.equal(L.lay(s, 'H'), true);
  assert.equal(L.fits(s, 'V'), null);
});
