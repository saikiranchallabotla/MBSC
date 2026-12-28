// The construction drawing at work: every person and machine moves, only while the drawing is on the screen.
// Each part is a pure function of the time t in seconds, so nothing can drift apart. With "reduce motion" on, it is a still picture.
(() => {
const NS = "http://www.w3.org/2000/svg", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// The service pictures show parts of the same drawing. Each gets its own copy, so all of them work.
for (const use of document.querySelectorAll('.pic use[href="#scene"]')) {
  const copy = document.getElementById("scene").cloneNode(true);
  for (const e of [copy, ...copy.querySelectorAll("[id]")]) e.removeAttribute("id");
  use.replaceWith(copy);
}
for (const svg of document.querySelectorAll("svg")) if (svg.querySelector("[data-a]")) bringToLife(svg);

function bringToLife(svg) {
const parts = {}, men = {};
let clock = 0; // nobody stands frozen: a person at rest sways a little
const make = (name, attrs, into) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (into) into.append(e); return e; };
const move = (name, value) => parts[name].setAttribute("transform", value);
const { sin, cos, PI, abs, min, max, hypot } = Math;
for (const e of svg.querySelectorAll("[data-a]")) parts[e.dataset.a] = e;

// A person with legs and arms that bend, in place of the still one
for (const use of svg.querySelectorAll("[data-man]")) {
  const g = make("g"), s = +use.dataset.s || 1, limb = { fill: "none", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" };
  const back = make("path", { ...limb, stroke: "#c9540a" }, g);
  const legs = ["#27324a", "#33405a"].map(fill => make("path", { fill, d: "M-4-1h8l.5 23h-8z" }, g));
  make("use", { href: "#body" }, g);
  const front = make("path", { ...limb, stroke: "#dd5f0c" }, g), hand = make("circle", { r: 3, fill: "#8a4f32" }, g);
  men[use.dataset.man] = { n: Object.keys(men).length * 2, g, s, legs, back, front, hand };
  use.replaceWith(g);
}
const ARM = 14; // upper arm and forearm
function reach(x, y) { // elbow and hand for a hand that wants to be at x, y; the shoulder is at 0, -42
  let dx = x, dy = y + 42, d = hypot(dx, dy) || 1;
  if (d > ARM * 2 - .1) { dx *= (ARM * 2 - .1) / d; dy *= (ARM * 2 - .1) / d; d = ARM * 2 - .1; }
  const h = Math.sqrt(ARM * ARM - d * d / 4);
  return [`M0-42L${dx / 2 - dy / d * h} ${-42 + dy / 2 + dx / d * h}L${dx} ${dy - 42}`, dx, dy - 42];
}
// x, y: the feet. face: 1 right, -1 left. step: phase of the walk, or null when standing. hands: places in the drawing
function pose(name, x, y, face, step, hand, other, shake = 0) {
  const m = men[name], w = step == null ? 0 : sin(step), bob = step == null ? 0 : abs(cos(step)) * 1.5;
  m.g.setAttribute("transform", `translate(${x} ${y - bob + shake}) scale(${m.s * face} ${m.s}) rotate(${step == null ? sin(clock * 1.7 + m.s + m.n) * 1.3 : 0})`);
  m.legs[0].setAttribute("transform", `translate(-2.5 -22) rotate(${step == null ? 4 : w * 26})`);
  m.legs[1].setAttribute("transform", `translate(2.5 -22) rotate(${step == null ? -4 : -w * 26})`);
  const local = p => p ? [(p[0] - x) / m.s * face, (p[1] - y) / m.s] : null;
  const a = reach(...(local(hand) || [4 + w * 9, -19])), b = reach(...(local(other) || [2 - w * 9, -19]));
  m.front.setAttribute("d", a[0]); m.back.setAttribute("d", b[0]);
  m.hand.setAttribute("cx", a[1]); m.hand.setAttribute("cy", a[2]);
}
// A value that eases from one key to the next and repeats: keys are [second, value, value, ...]
function keys(t, list) {
  t %= list[list.length - 1][0];
  const i = list.findIndex(k => k[0] > t), a = list[i - 1], b = list[i], p = (t - a[0]) / (b[0] - a[0]), e = p * p * (3 - 2 * p);
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * e);
}
// Walks between two places and back, with a short rest at each end: place, direction, step
function stroll(t, a, b, speed, rest) {
  const go = (b - a) / speed, u = t % (2 * (go + rest)), back = u >= go + rest, v = back ? u - go - rest : u, p = min(1, v / go);
  return [back ? b - (b - a) * p : a + (b - a) * p, back ? -1 : 1, v < go ? v * speed / 7 : null];
}
// Dust, chips and soil
const bits = (into, n, fill, shape) => Array.from({ length: n }, () => make(shape, shape === "circle" ? { fill } : { fill, d: "M-3-2l5-1 2 4-5 2z" }, parts[into]));
function cloud(list, t, x, y, size, wide, rise, strength) {
  list.forEach((c, i) => {
    const p = (t * .7 + i / list.length) % 1, side = sin(i * 2.4 + 1);
    c.setAttribute("cx", x + side * wide * p); c.setAttribute("cy", y - rise * p);
    c.setAttribute("r", size * (.35 + p)); c.setAttribute("opacity", strength * .75 * (1 - p) * min(1, p * 6));
  });
}
function fall(list, t, x, y, side, up, down, strength) {
  list.forEach((c, i) => {
    const p = (t * 1.3 + i / list.length) % 1, dir = sin(i * 3.7 + 2);
    c.setAttribute("transform", `translate(${x + dir * side * p} ${y - up * p + down * p * p}) rotate(${p * 300 * dir})`);
    c.setAttribute("opacity", strength * (p < .9 ? 1 : (1 - p) * 10));
  });
}
// Plays one picture while it is on the screen
function run(site) {
  site(2.2);
  if (calm) return;
  let frame = 0, time = 2.2, last = 0;
  const tick = now => { time += min(.05, (now - last) / 1000); last = now; clock = time; site(time); frame = requestAnimationFrame(tick); };
  new IntersectionObserver(list => { cancelAnimationFrame(frame); if (list[list.length - 1].isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); } }).observe(svg);
}

// The service pictures with a drawing of their own
const plays = {
  cutting() {
    const puff = bits("puff", 6, "#fff", "circle"), dust = bits("dust", 6, "#fff", "circle"), chips = bits("chips", 8, "#e8e7e3", "path");
    return t => {
      // the man walks behind the floor saw, pulls it back and starts again
      const go = keys(t, [[0, 0], [.6, 0], [7.4, 100], [8.2, 100], [10.8, 0], [11, 0]])[0], u = t % 11, on = u > .4 && u < 7.8 ? 1 : 0, still = go < .5 || go > 99.5, jolt = sin(t * 55) * .7 * on;
      move("floorsaw", `translate(${go} ${jolt})`); move("disc", `rotate(${t * 500 * on} 226 384)`);
      parts.cut.setAttribute("d", `M224 384h${u < 8 ? go + 2 : 102}`); parts.cut.setAttribute("opacity", u < 9.6 ? 1 : max(0, 1 - (u - 9.6)));
      pose("sawman", 72 + go, 382, 1, still ? null : go / 13, [94 + go, 290 + jolt], [104 + go, 293 + jolt]);
      cloud(puff, t, 254, 386, 13, 26, 26, on);
      // the wall saw goes down along the red line
      const [down, cutting] = keys(t + 3, [[0, -34, 1], [7, 72, 1], [7.6, 72, 0], [9.4, -34, 0], [10, -34, 1]]);
      move("wallsaw", `translate(0 ${down})`); parts.sparks.setAttribute("stroke-dashoffset", -t * 90); parts.sparks.setAttribute("opacity", cutting);
      // the chipping machine hammers, is lifted, and hammers again
      const work = keys(t, [[0, 1], [4.6, 1], [5, 0], [6.1, 0], [6.5, 1]])[0], hit = sin(t * 50) * 3 * work - (1 - work) * 20;
      move("chisel", `translate(0 ${hit})`);
      pose("chipper", 478, 396, -1, null, [440, 296 + hit], [420, 296 + hit], hit * .25);
      cloud(dust, t, 430, 390, 17, 46, 34, work); fall(chips, t, 215, 194, 26, 26, 28, work);
    };
  },
  repair() {
    const dust = bits("dust", 5, "#fff", "circle");
    return t => {
      // coating the roof from one end to the other
      const go = keys(t, [[0, 0], [.4, 0], [12, 220], [12.8, 220], [16, 0], [16.4, 0]])[0], u = t % 16.4, on = u < 12.4 ? 1 : 0, x = 214 + go, pull = sin(t * 3.4) * 12 * on, lift = on ? 0 : -5;
      const top = [x + 12, 60], foot = [x + 53 + pull, 109 + lift];
      pose("roofer", x, 118, on || go < 1 ? 1 : -1, go < 1 || go > 219 ? null : go / 10, top, [top[0] + (foot[0] - top[0]) * .3, top[1] + (foot[1] - top[1]) * .3]);
      parts.broom.setAttribute("d", `M${top}L${foot}`); move("pad", `translate(${go + pull} ${lift})`);
      const long = (u < 12.6 ? go : 220) + 14;
      parts.coat.children[0].setAttribute("d", `M250 118h${long}v9H250z`); parts.coat.children[1].setAttribute("d", `M250 118h${long}v3H250z`); parts.coat.setAttribute("opacity", u < 14.6 ? 1 : max(0, 1 - (u - 14.6)));
      // screwing the steel plates to the pillar, one bolt after the other
      const [back, up, turn] = keys(t, [[0, 14, 6, 0], [.5, 0, 6, 1], [2, 0, 6, 1], [2.5, 14, 6, 0], [3.2, 14, -38, 0], [3.7, 0, -38, 1], [5.2, 0, -38, 1], [5.7, 14, -38, 0], [6.4, 14, -82, 0], [6.9, 0, -82, 1], [8.4, 0, -82, 1], [8.9, 14, -82, 0], [9.8, 14, 6, 0]]);
      const j = sin(t * 60) * .8 * turn;
      move("drill", `translate(${back + j} ${up})`); parts.bit.setAttribute("opacity", turn > .5 && sin(t * 40) > 0 ? 1 : .2);
      pose("fixer", 384, 384, -1, null, [354 + back + j, 302 + up], [346 + back + j, 293 + up]);
      cloud(dust, t, 314, 286 + up, 7, 16, 14, turn);
    };
  },
  house: () => t => {
    // the electrician screws the wires in, the light comes on, and he points at it
    const u = t % 9, on = u > 5 ? 1 : 0, point = keys(u, [[0, 0], [5.1, 0], [5.6, 1], [8, 1], [8.6, 0], [9.001, 0]])[0], twist = on ? 0 : sin(t * 9) * 2.5;
    const hand = [124 + 12 * point, 280 + twist - 48 * point];
    pose("electrician2", 154, 372, -1, null, hand, [118 + 14 * point, 291 + 12 * point]);
    move("screw", `translate(${12 * point} ${twist - 48 * point})`); parts.screw.setAttribute("opacity", point > .3 ? 0 : 1);
    parts.spark.setAttribute("opacity", !on && sin(t * 17) + sin(t * 5.3) > .9 ? 1 : 0);
    parts.live.setAttribute("stroke-dashoffset", -t * 60); parts.live.setAttribute("opacity", on);
    parts.bulb.setAttribute("fill", on ? "#ffc21a" : "#cfc7ba");
    move("camera", `rotate(${sin(t * .9) * 11} 484 178)`); parts.led.setAttribute("opacity", t % 1.2 < .6 ? 1 : .15);
    move("fan", `rotate(${t * 300} 57 340)`);
    move("air", `translate(${sin(t * 3) * 3} ${(t * 12) % 14})`); parts.air.setAttribute("opacity", 1 - (t * 12) % 14 / 16);
    parts.flow.setAttribute("stroke-dashoffset", -t * 60); parts.beam.setAttribute("opacity", on ? .62 + sin(t * 3) * .06 : 0);
  },
  outdoor() {
    const fumes = bits("dust", 5, "#fff", "circle"), soil = bits("soil", 9, "#7d2814", "path");
    return t => {
      // the drill goes down, comes up; the man works the lever
      const [deep, on] = keys(t, [[0, 0, 1], [5, 26, 1], [5.4, 26, 0], [7.4, 0, 0], [8, 0, 1]]), jolt = sin(t * 50) * .6 * on;
      move("string", `translate(${jolt} ${deep - 14})`); parts.turn.setAttribute("stroke-dashoffset", -t * 70 * (on > .5 ? 1 : .3));
      fall(soil, t, 470, 230, 30, 22, 30, on);
      const a = -.9 + sin(t * 2.4) * .42, hand = [488 + cos(a) * 24, 212 + sin(a) * 24];
      parts.lever.setAttribute("d", `M488 212L${hand}`);
      pose("borer", 526 + sin(t * 2.4) * 2, 232, -1, null, hand, [513, 176 + sin(t * 1.2) * 14]);
      // the mixer truck comes, waits and leaves
      const [x] = keys(t + 4, [[0, -210], [3, 0], [11, 0], [14, -210], [15, -210]]), moving = x < -.5 && x > -209 ? 1 : 0;
      move("truck", `translate(${x} ${sin(t * 34) * .7})`);
      parts.spokes.setAttribute("d", [50, 88, 150].map(c => { const w = x / 17, p = cos(w) * 7, q = sin(w) * 7; return `M${c - p} ${202 - q}L${c + p} ${202 + q}`; }).join(""));
      cloud(fumes, t, 24 + x, 186, 8, 10, 26, .5 + moving * .4);
    };
  }
};
if (svg.dataset.play) return run(plays[svg.dataset.play]());

parts.dust.replaceChildren(); parts.dust.setAttribute("opacity", 1);
const smoke = bits("dust", 9, "#fff", "circle"), jackDust = bits("dust", 5, "#fff", "circle"), fumes = bits("dust", 4, "#a9a39a", "circle");
const water = bits("coredust", 6, "#fff", "circle");
const chips = bits("chips", 7, "#c4593a", "path"), soil = bits("soil", 9, "#a83c20", "path");
// Two walls that grow brick by brick, then start again
const brick = (into, x, y) => make("path", { fill: "#c4593a", stroke: "#e3a58c", "stroke-width": 1, d: "M0 0h12v8H0z", transform: `translate(${x} ${y})` }, into);
const masons = [
  { man: "mason1", floor: 318, pile: [698, 300], stand: x => max(677, x + 24), at: [[656, 292], [644, 292], [656, 284], [644, 284]], beat: 3.1, off: 1.2 },
  { man: "mason2", floor: 350, pile: [824, 326], stand: x => x + 24, at: [[770, 326], [782, 326], [770, 318], [782, 318], [770, 310], [782, 310]], beat: 2.7, off: 0 }
];
for (const w of masons) {
  for (let y = w.floor - 8; y >= w.pile[1]; y -= 8) brick(parts.wall, w.pile[0], y);
  w.bricks = w.at.map(a => brick(parts.wall, ...a));
  w.held = brick(parts.wall.parentNode, 0, 0);
  men[w.man].g.after(w.held);
}
function build(w, t) {
  const n = w.at.length, round = (n + 1) * w.beat, u = (t + w.off) % round, i = min(n - 1, Math.floor(u / w.beat)), done = u >= n * w.beat;
  const p = done ? 0 : u / w.beat - i, spot = w.at[i], home = w.pile[0] - 16, there = w.stand(spot[0]);
  // take a brick, step to the wall, lay it, tap it, step back
  const near = done ? 0 : keys(p, [[0, 0], [.22, 0], [.45, 1], [.8, 1], [1, 0], [1.001, 0]])[0], x = home + (there - home) * near;
  const has = !done && p > .16 && p < .66, over = [x + (near > .5 ? -13 : 13), w.floor - 38];
  const reachWall = done ? 0 : keys(p, [[0, 0], [.45, 0], [.64, 1], [.76, 1], [.84, 0], [1.001, 0]])[0], take = done ? 0 : keys(p, [[0, 0], [.13, 1], [.28, 0], [1.001, 0]])[0];
  const goal = reachWall ? [spot[0] + 8, spot[1] + (p > .66 ? abs(sin(p * 60)) * -3 : 0)] : [w.pile[0] + 4, w.pile[1] - 3], k = reachWall || take;
  const hand = [over[0] + (goal[0] - over[0]) * k, over[1] + (goal[1] - over[1]) * k], walking = near > .02 && near < .98;
  // the wall is finished: he wipes his forehead
  if (done) { const wipe = keys((u - n * w.beat) / w.beat, [[0, 0], [.25, 1], [.7, 1], [.95, 0], [1.001, 0]])[0]; hand[0] = x + 9 + sin(t * 7) * 4 * wipe; hand[1] = w.floor - 26 - 28 * wipe; }
  pose(w.man, x, w.floor, p > .3 && p < .84 && !done ? -1 : 1, walking ? near * 5 : null, hand, done ? null : hand);
  w.held.setAttribute("opacity", has ? 1 : 0);
  w.held.setAttribute("transform", `translate(${hand[0] - 7} ${hand[1] - 1})`);
  w.bricks.forEach((b, m) => b.setAttribute("opacity", done ? max(0, 1 - max(0, (u - n * w.beat) / w.beat - .5) * 2.2) : m < i || (m === i && p >= .66) ? 1 : 0));
}

// Only what this picture shows has to move
const box = svg.viewBox.baseVal, sees = (from, to) => box.x < to && box.x + box.width > from;
const left = sees(0, 500), right = sees(1060, 1440), rooms = sees(560, 1000), walls = rooms && box.y < 350, ground = box.y + box.height > 560;
function site(t) {
  if (left) oldHouse(t);
  if (right) digger(t);
  if (ground) people(t);
  if (rooms) building(t);
}
function oldHouse(t) {
  // jackhammer on the old wall
  const rest = keys(t, [[0, 1], [5, 1], [5.4, 0], [6.4, 0], [6.8, 1]])[0], buzz = sin(t * 52) * 1.8 * rest;
  move("jack", `translate(0 ${buzz - (1 - rest) * 5})`);
  pose("driller", 78, 412, 1, null, [88, 372 + buzz - (1 - rest) * 5], [99, 372 + buzz - (1 - rest) * 5], buzz * .3);
  cloud(jackDust, t, 95, 410, 9, 24, 20, rest);
  // excavator breaking the house: reach down, hammer, lift
  const [boom, stick, hit] = keys(t, [[0, 0, 5, 0], [1.3, -6, -8, 0], [1.5, -6, -8, 1], [4.2, -8, -10, 1], [4.4, -8, -10, 0], [5.6, -2, 7, 0], [6.8, 0, 5, 0]]);
  move("boom", `rotate(${boom + sin(t * 48) * .12 * hit} 400 552)`); move("stick", `rotate(${stick} 352 406)`);
  move("hammer", `rotate(${-(boom + stick) * .75} 237 420)`); move("bit", `translate(0 ${abs(sin(t * 24)) * 8 * hit})`);
  cloud(smoke, t, 224, 516, 21, 48, 46, hit); fall(chips, t, 228, 512, 42, 34, 124, hit);
}
function digger(t) {
  // backhoe: dig, lift, swing out, empty on the heap
  const [b, d, c, full] = keys(t + 2, [[0, 0, 0, 0, 0], [1.1, 7, -6, -20, 0], [2.5, 6, 6, 26, 1], [3.8, -10, -6, 40, 1], [4.5, -12, -28, 42, 1], [5.2, -5, -40, 44, 1], [6, -5, -42, -22, 0], [6.7, -5, -42, -22, 0], [7.4, -12, -22, -14, 0], [8.2, 0, 0, 0, 0]]);
  move("arm", `rotate(${b} 1236 578)`); move("dipper", `rotate(${d} 1295 463)`); move("bucket", `rotate(${c} 1338 600)`);
  parts.load.setAttribute("opacity", min(1, full * 1.5));
  fall(soil, t, 1412, 560, 16, 0, 40, max(0, min(1, keys(t + 2, [[0, 0], [5.3, 0], [5.6, 1], [6.3, 1], [6.8, 0], [8.2, 0]])[0])));
  cloud(fumes, t, 1119, 520, 9, 8, 40, .7);
  move("hook", `translate(${sin(t * .35) * 45 - 40} 0)`);
}
function people(t) {
  let [x, face, step] = stroll(t, 512, 1036, 38, 1.6);
  pose("engineer", x, 620, face, step, [x + 15, 592], [x - 15, 592]); move("sheet", `translate(${x - 524} ${step == null ? 0 : -abs(cos(step)) * 1.5})`);
  [x, face, step] = stroll(t + 13, 520, 1040, 44, 1.2);
  const up = step == null ? 0 : -abs(cos(step)) * 1.5;
  pose("carrier", x, 620, face, step, [x + face * 13, 562], null); move("pan", `translate(${x - 1010} ${up - 1})`);
}
function roof(t) {
  const [x, face, step] = stroll(t + 3, 602, 826, 32, 2);
  pose("walker", x, 250, face, step);
  // spreading concrete on the roof
  const pull = sin(t * 2.1) * 8;
  pose("raker", 898, 250, 1, null, [911 + pull * .6, 215], [905 + pull * .6, 209]);
  parts.rake.setAttribute("d", `M${902 + pull * .6} 205L${930 + pull} 247`);
}
function core(t) {
  // drill into the wall, pull back with the round piece of concrete, let it drop
  const [deep, on] = keys(t, [[0, 0, 0], [.5, 0, 1], [5, 17, 1], [5.3, 17, .3], [6.5, 0, 0], [9, 0, 0]]), u = t % 9;
  const drop = max(0, min(1, (u - 6.8) / .5)), gone = max(0, min(1, (u - 8.2) / .6)), jolt = sin(t * 60) * .35 * on;
  move("corerig", `translate(${-deep} ${jolt})`);
  move("corewheel", `translate(${-deep} 0) rotate(${-deep * 40} 655 397)`);
  parts.corespin.setAttribute("d", [0, 1, 2].map(i => { const x = 609 + (t * 40 * on + i * 7.5) % 22; return `M${x} 389v16`; }).join(""));
  parts.corehole.setAttribute("opacity", u > .5 ? 1 - gone : 0);
  const cut = u < 5 ? deep : 17; parts.corehole.setAttribute("d", `M${604 - cut} 389h${cut}v16h${-cut}z`);
  parts.coreplug.setAttribute("opacity", u > 5 ? 1 - gone : 0);
  move("coreplug", `translate(${-1 - drop * 2} ${drop * drop * 31}) rotate(${drop * -8} 605 397)`);
  const a = -deep * .7, hand = [655 - deep + cos(a) * 6, 397 + sin(a) * 6];
  pose("corer", 676 - deep * .5, 435, -1, null, hand, [660 - deep, 393]);
  cloud(water, t, 604, 398, 5, 10, 14, on);
}
function building(t) {
  // wiring, painting, brickwork
  pose("electrician", 769, 420, 1, null, [793 + cos(t * 5) * 2.5, 384 + sin(t * 5) * 2.5], [782, 366]);
  const roll = 482 - cos(t * 1.9) * 28, grip = [916, 494 + (roll - 482) * .32];
  pose("painter", 930, 530, -1, null, grip, [921, grip[1] + 7]);
  parts.pole.setAttribute("d", `M923 ${grip[1] + 8}L894 ${roll}`); move("roller", `translate(0 ${roll - 464})`);
  if (walls) { roof(t); for (const w of masons) build(w, t); }
  core(t);
  document.getElementById("blades").setAttribute("transform", `scale(${cos(t * 7)} 1)`);
}

run(site);
}
})();
