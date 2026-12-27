// The construction drawing at work: every person and machine moves, only while the drawing is on the screen.
// Each part is a pure function of the time t in seconds, so nothing can drift apart. With "reduce motion" on, it is a still picture.
(() => {
const NS = "http://www.w3.org/2000/svg", svg = document.querySelector(".scene>svg"), parts = {}, men = {};
const make = (name, attrs, into) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); into?.append(e); return e; };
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
  men[use.dataset.man] = { g, s, legs, back, front, hand };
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
  m.g.setAttribute("transform", `translate(${x} ${y - bob + shake}) scale(${m.s * face} ${m.s})`);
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
parts.dust.replaceChildren(); parts.dust.setAttribute("opacity", 1);
const smoke = bits("dust", 9, "#d6cabb", "circle"), jackDust = bits("dust", 5, "#d6cabb", "circle"), fumes = bits("dust", 4, "#a9a39a", "circle");
const chips = bits("chips", 7, "#b0644b", "path"), soil = bits("soil", 9, "#a83c20", "path"), grit = bits("grit", 6, "#b9b3a8", "circle");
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
// Two walls that grow brick by brick, then start again
const brick = (into, x, y) => make("path", { fill: "#b0644b", stroke: "#dcb8a6", "stroke-width": 1, d: "M0 0h12v8H0z", transform: `translate(${x} ${y})` }, into);
const walls = [
  { man: "mason1", floor: 318, pile: [698, 300], stand: x => max(677, x + 24), at: [[656, 292], [644, 292], [656, 284], [644, 284]], beat: 3.1, off: 1.2 },
  { man: "mason2", floor: 350, pile: [824, 326], stand: x => x + 24, at: [[770, 326], [782, 326], [770, 318], [782, 318], [770, 310], [782, 310]], beat: 2.7, off: 0 }
];
for (const w of walls) {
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
  pose(w.man, x, w.floor, p > .3 && p < .84 && !done ? -1 : 1, walking ? near * 5 : null, hand, hand);
  w.held.setAttribute("opacity", has ? 1 : 0);
  w.held.setAttribute("transform", `translate(${hand[0] - 7} ${hand[1] - 1})`);
  w.bricks.forEach((b, m) => b.setAttribute("opacity", done ? max(0, 1 - max(0, (u - n * w.beat) / w.beat - .5) * 2.2) : m < i || (m === i && p >= .66) ? 1 : 0));
}

function site(t) {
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
  // backhoe: dig, lift, swing out, empty on the heap
  const [b, d, c, full] = keys(t + 2, [[0, 0, 0, 0, 0], [1.1, 7, -6, -20, 0], [2.5, 6, 6, 26, 1], [3.8, -10, -6, 40, 1], [4.5, -12, -28, 42, 1], [5.2, -5, -40, 44, 1], [6, -5, -42, -22, 0], [6.7, -5, -42, -22, 0], [7.4, -12, -22, -14, 0], [8.2, 0, 0, 0, 0]]);
  move("arm", `rotate(${b} 1236 578)`); move("dipper", `rotate(${d} 1295 463)`); move("bucket", `rotate(${c} 1338 600)`);
  parts.load.setAttribute("opacity", min(1, full * 1.5));
  fall(soil, t, 1412, 560, 16, 0, 40, max(0, min(1, keys(t + 2, [[0, 0], [5.3, 0], [5.6, 1], [6.3, 1], [6.8, 0], [8.2, 0]])[0])));
  cloud(fumes, t, 1119, 520, 9, 8, 40, .7);
  move("hook", `translate(${sin(t * .35) * 45 - 40} 0)`);
  // people on foot
  let [x, face, step] = stroll(t, 512, 1036, 38, 1.6);
  pose("engineer", x, 620, face, step, [x + 15, 592], [x - 15, 592]); move("sheet", `translate(${x - 524} ${step == null ? 0 : -abs(cos(step)) * 1.5})`);
  [x, face, step] = stroll(t + 13, 520, 1040, 44, 1.2);
  const up = step == null ? 0 : -abs(cos(step)) * 1.5;
  pose("carrier", x, 620, face, step, [x + face * 13, 562], null); move("pan", `translate(${x - 1010} ${up - 1})`);
  [x, face, step] = stroll(t + 3, 602, 826, 32, 2);
  pose("walker", x, 250, face, step);
  // spreading concrete on the roof
  const pull = sin(t * 2.1) * 8;
  pose("raker", 898, 250, 1, null, [911 + pull * .6, 215], [905 + pull * .6, 209]);
  parts.rake.setAttribute("d", `M${902 + pull * .6} 205L${930 + pull} 247`);
  // wiring, painting, brickwork
  pose("electrician", 769, 420, 1, null, [793 + cos(t * 5) * 2.5, 384 + sin(t * 5) * 2.5], [782, 366]);
  const roll = 482 - cos(t * 1.9) * 28, grip = [916, 494 + (roll - 482) * .32];
  pose("painter", 930, 530, -1, null, grip, [921, grip[1] + 7]);
  parts.pole.setAttribute("d", `M923 ${grip[1] + 8}L894 ${roll}`); move("roller", `translate(0 ${roll - 464})`);
  for (const w of walls) build(w, t);
  document.getElementById("blades").setAttribute("transform", `scale(${cos(t * 7)} 1)`);
}
function board(t) {
  const point = sin(t * .9) * 10;
  pose("planner", -1230, 620, 1, null, [-1188, 520 + point], null);
  const [x, face, step] = stroll(t, -676, -606, 30, 3);
  pose("visitor", x, 620, face, step);
}
function house(t) {
  move("air", `translate(0 ${(t * 9) % 12})`); parts.air.setAttribute("opacity", sin((t * 9 % 12) / 12 * PI));
  parts.water.setAttribute("stroke-dashoffset", -t * 60);
}
function repair(t) {
  const shift = sin(t * 1.5) * 26 - 26, on = keys(t, [[0, 1], [3.4, 1], [3.7, 0], [4.5, 0], [4.8, 1]])[0], buzz = sin(t * 55) * 1.3 * on;
  pose("coater", 214 + shift * .7, 118, 1, t * 1.5 * 2, [236 + shift * .8, 78], [230 + shift * .8, 71]);
  parts.mop.setAttribute("d", `M${226 + shift * .8} 66L${264 + shift} 110`); move("mophead", `translate(${shift} 0)`);
  move("drill", `translate(${buzz + (1 - on) * 5} 0)`); cloud(grit, t, 312, 288, 7, 22, -26, on);
}
// Which part of the drawing is seen decides what has to move
const places = [[site, 0, 1500], [board, -1300, -560], [house, 1950, 2600], [repair, 2950, 3700]];
function draw(t) { const [x, , w] = camera || [0, 0, 1440]; for (const [f, a, b] of places) if (x < b && x + w > a) f(t); }

for (const [f] of places) f(2.2);
if (calm) return;
let frame = 0, time = 2.2, last = 0;
const tick = now => { time += min(.05, (now - last) / 1000); last = now; draw(time); frame = requestAnimationFrame(tick); };
new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); } }).observe(svg);
})();
