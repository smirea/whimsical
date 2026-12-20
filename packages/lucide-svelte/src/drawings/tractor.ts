import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing the loop back in.
function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Early payoff with a smaller settling beat, zero at both ends of the release.
function pop(click: number) {
  return pulse(click, 0, .13, .34) - .35 * pulse(click, .34, .48, .7);
}

// The same reply starting a little later, for the part that answers the leader.
const late = (click: number, delay: number) => pop(clamp((click - delay) / (1 - delay)));

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

// A smooth periodic bump that peaks at `at` and is seamless across the loop seam.
function bump(ph: number, at: number, sharp = 2) {
  return ((1 + Math.cos(2 * Math.PI * (ph - at))) / 2) ** sharp;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const S = Math.SQRT1_2;

export const Tractor: Drawing = root => {
  const all = part(root, "g");
  path(all, "m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20");
  path(all, "M16 18h-5");
  const pipe = path(all, "M18 5a1 1 0 0 0-1 1v5.573");
  const cab = path(all, "M3 4h8.129a1 1 0 0 1 .99.863L13 11.246");
  const back = path(all, "M4 11V4");
  const hub = path(all, "M7 15h.01");
  const post = path(all, "M8 10.1V4");
  part(all, "circle", { cx: 18, cy: 18, r: 2 });
  part(all, "circle", { cx: 7, cy: 15, r: 5 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // The exhaust coughs four times, the last one loudest, then the wheel churns on.
    const at = (lag: number) => pulse(ph, .04 + lag, .07 + lag, .13 + lag) + .8 * pulse(ph, .17 + lag, .2 + lag, .26 + lag)
      + .9 * pulse(ph, .3 + lag, .33 + lag, .39 + lag) + 1.3 * pulse(ph, .43 + lag, .46 + lag, .54 + lag);
    const cough = h * at(0), jolt = h * at(.03);
    const p = 1.6 * cough + .5 * near + .3 * h - .9 * hold + 2.6 * free * pop(click);
    set(pipe, { d: `M${pt(18 + .3 * x, 5 - p)}a1 1 0 0 0-1 1V11.573` });
    // The cab roof jolts after each cough and sinks onto the wheel under pressure.
    const dx = -.5 * jolt + .35 * h * wave(t, P / 2, .2) - .5 * free * late(click, .1) + .3 * x;
    const dy = -.8 * jolt + 1.7 * hold - 1.3 * free * late(click, .08) + .3 * y;
    set(cab, { d: `M${pt(3 + dx, 4 + dy)}H${r3(11.129 + dx)}a1 1 0 0 1 .99.863L13 11.246` });
    set(back, { d: `M4 11L${pt(4 + dx, 4 + dy)}` });
    set(post, { d: `M8 10.1L${pt(8 + dx, 4 + dy)}` });
    // A lug on the big wheel churns round. The angle keeps the clock, only its reach fades.
    const a = 2 * Math.PI * t / 1.2, reach = 1.7 * h;
    pose(hub, { x: reach * Math.cos(a), y: reach * Math.sin(a) });
    // The whole tractor pitches on the big wheel, nosing toward the visitor.
    const pitch = 3 * x + 4 * y - 2.5 * h * wave(t, P, .1) + 2 * cough - 6 * free * pop(click) + 2 * free * ring(click, 2);
    pose(all, { turn: pitch, cx: 7, cy: 20, x: .7 * x + 1.1 * free * pop(click), y: .6 * y + .3 * hold });
  };
};

export const Trailer: Drawing = root => {
  const all = part(root, "g");
  const rig = part(all, "g");
  const w1 = path(rig, "M10 11.341V10");
  const w2 = path(rig, "M14 13v-3");
  const body = path(rig, "");
  const bar = path(rig, "");
  const w0 = path(rig, "M6 11.341V10");
  part(all, "circle", { cx: 8, cy: 17, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2;
    // She rolls on her single wheel. Rocking about its centre keeps both ends on the rim.
    const rock = 5 * h * wave(t, P) + 3 * x - 2 * y - 2 * hold + 9 * free * ring(click, 2.5) - 4 * free * late(click, .12);
    pose(rig, { turn: rock, cx: 8, cy: 17 });
    // The roof sags under pressure and breathes a little as she rocks.
    const s = 1.8 * hold + .4 * h * (.5 + .5 * wave(t, P / 2, .25)) - .6 * free * late(click, .1);
    set(body, { d: `M18 17V${r3(8 + s)}a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v${r3(7 - s)}a2 2 0 0 0 2 2h2` });
    // Curtains slide one after another, the rear one last.
    [w0, w1, w2].forEach((w, i) => pose(w, { x: .8 * h * wave(t, P, -.1 * i) + .3 * x, y: .7 * s }));
    // The tow bar reaches for a car that isn't there and bobs at the hitch.
    const e = .9 * near + .6 * x + .6 * h * (.5 + .5 * wave(t, P, .15)) - .8 * hold + 2.2 * free * pop(click);
    const b = .5 * h * wave(t, P / 2, -.05) + .3 * y - .5 * free * pop(click);
    set(bar, { d: `M${pt(22 + e, 15 + b)}V16a1 1 0 0 1-1 1H10` });
    pose(all, { x: .5 * x - .4 * free * late(click, .05), y: .5 * y + .3 * hold });
  };
};

// An arm of the vane: unit direction, rest tip and its own pieces.
type Arm = { u: [number, number]; tip: [number, number]; group: SVGGElement; line: SVGPathElement; ride: SVGPathElement[]; bar?: [SVGPathElement, number, number] };

export const Transgender: Drawing = root => {
  const all = part(root, "g");
  const gB = part(all, "g"), gR = part(all, "g"), gL = part(all, "g");
  const stem = path(gB, "");
  const barB = path(gB, "M14 20h-4");
  const headR = path(gR, "M18 2h4v4");
  const lineL = path(gL, "");
  const headL = path(gL, "M2 5.355V2h3.357");
  const lineR = path(gR, "");
  const barL = path(gL, "M8 5 5 8");
  const ringC = part(all, "circle", { cx: 12, cy: 12, r: 4 });
  const arms: Arm[] = [
    { u: [S, -S], tip: [22, 2], group: gR, line: lineR, ride: [headR] },
    { u: [-S, -S], tip: [2, 2], group: gL, line: lineL, ride: [headL], bar: [barL, 6.5, 6.5] },
    { u: [0, 1], tip: [12, 22], group: gB, line: stem, ride: [], bar: [barB, 12, 20] },
  ];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // The ring hums once for each arm that reaches out.
    const r = 4 + .45 * h * (.5 - .5 * Math.cos(6 * Math.PI * ph)) - .5 * hold + .7 * free * pop(click);
    set(ringC, { r: r3(r) });
    arms.forEach(({ u, tip, group, line, ride, bar }, i) => {
      const face = x * u[0] + y * u[1], side = y * u[0] - x * u[1];
      // Arms reach one after another, the nearest leans toward the visitor.
      const e = 1.5 * h * bump(ph, .2 + i / 3, 3) + .3 * near + .7 * Math.max(0, face) - 1.5 * hold + .9 * free * late(click, .06 * i);
      const turn = 15 * side + 6 * h * wave(t, P, i / 3) + 7 * free * ring(click, 2);
      pose(group, { turn, cx: 12, cy: 12 });
      set(line, { d: `M${pt(12 + r * u[0], 12 + r * u[1])}L${pt(tip[0] + e * u[0], tip[1] + e * u[1])}` });
      for (const node of ride) pose(node, { x: e * u[0], y: e * u[1] });
      if (bar) {
        const [node, cx, cy] = bar;
        const waggle = 20 * h * wave(t, P / 3, i * .5) + 25 * free * ring(click, 3);
        pose(node, { turn: waggle, cx, cy, x: .55 * e * u[0], y: .55 * e * u[1] });
      }
    });
    pose(all, { x: .35 * x, y: .35 * y });
  };
};

// Fir outline points, bowed sideways by b in proportion to height and squashed toward the base by c.
const FIR: [number, number][] = [[12, 19], [20.3, 19], [21, 17.3], [18, 14], [18.3, 14], [19, 12.3], [16, 9], [16.2, 9], [17, 7.3], [13, 3], [11.6, 4.5]];
function fir(b: number, c: number) {
  const q = FIR.map(([px, py]) => pt(px + b * ((19 - py) / 16) ** 1.6, 19 - (19 - py) * (1 - c)));
  return `M${q[0]}L${q[1]}A1 1 0 0 0 ${q[2]}L${q[3]}L${q[4]}A1 1 0 0 0 ${q[5]}L${q[6]}L${q[7]}A1 1 0 0 0 ${q[8]}L${q[9]}L${q[10]}`;
}

export const Trees: Drawing = root => {
  const all = part(root, "g");
  const crown = path(all, "M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0");
  const trunk = path(all, "M7 16v6");
  path(all, "M13 19v3");
  const tiers = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.3;
    // The oak rustles wide with a quick shiver in its leaves.
    const sway = 12 * h * wave(t, P) + 2.5 * h * wave(t, .22) + 11 * x - 5 * hold + 12 * free * ring(click, 4);
    const duck = .8 * y - .5 * near + 1.4 * hold - 1.2 * free * pop(click);
    const lean = .3 * x - .7 * hold;
    pose(crown, { turn: sway, cx: 7, cy: 16, y: duck, x: lean });
    set(trunk, { d: `M${pt(7 + lean, 16 + duck)}L7 22` });
    // The fir bows a beat after the oak and springs back last on release.
    const b = 2.2 * h * wave(t, P, -.16) + 1.6 * x + .5 * near + .5 * hold + 3 * free * ring(click, 2.5);
    const c = .18 * hold + .08 * y - .04 * near - .1 * free * late(click, .1) + .04 * h * wave(t, P / 2, .1);
    set(tiers, { d: fir(b, c) });
    pose(all, { x: .3 * x, y: .4 * y });
  };
};

export const Trowel: Drawing = root => {
  const all = part(root, "g");
  const blade = path(all, "M11.612 6.64A1.414 1.414 0 0 0 11 9l6 6a1.414 1.414 0 0 0 2.36-.612l2.602-9.113a1 1 0 0 0-1.237-1.237z");
  path(all, "M5.627 19.373a1 1 0 0 1-3-3l2.746-2.746a1 1 0 0 1 3 3z");
  path(all, "M8.379 13.621 9 13a1.414 1.414 0 0 1 2 0 1.414 1.414 0 0 0 2 0l3-3");
  return ({ x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.3, ph = phase(t, P);
    // Scoop, flick over the shoulder, then two pats the way his mother taught him.
    const scoop = h * ramp(ph, 0, .24) * (1 - ramp(ph, .26, .38));
    const flick = h * pulse(ph, .28, .36, .54);
    const pats = h * (pulse(ph, .58, .63, .69) + pulse(ph, .72, .77, .86));
    const fling = free * pop(click);
    // Positive turns dip the blade and lever the handle up about the neck.
    const turn = 16 * scoop - 20 * flick + 4 * pats + 3 * h * wave(t, P, .05)
      + 7 * S * (x + y) + 13 * hold - 20 * fling + 6 * free * ring(click, 2);
    pose(all, { turn, cx: 10, cy: 13, x: .7 * x + .6 * scoop - .6 * flick + .5 * hold, y: .7 * y + .8 * scoop - 1.1 * flick + .9 * hold - 1.4 * fling });
    // The blade flaps on its neck for each pat and trails the fling.
    const wrist = 12 * pats - 6 * flick + 6 * hold - 14 * free * late(click, .1) + 4 * x - 4 * y;
    pose(blade, { turn: wrist, cx: 16, cy: 10, y: .5 * pats });
  };
};

// The cab outline. The nose droops by n while the roof end stays on the box wall, which leans by v.
function cab(n: number, v: number) {
  const P = (px: number, py: number) => {
    const w = (px - 14) / 8, k = n * w * (18 - py) / 10;
    return pt(px + .35 * k, py + k);
  };
  return `M19 18H21A1 1 0 0 0 ${P(22, 17)}L${P(22, 13.35)}A1 1 0 0 0 ${P(21.78, 12.726)}L${P(18.3, 8.376)}A1 1 0 0 0 ${P(17.52, 8)}L${pt(14 + v * 10 / 12, 8)}`;
}

export const Truck: Drawing = root => {
  const all = part(root, "g");
  const body = part(all, "g");
  const box = path(body, "");
  path(body, "M15 18H9");
  const nose = path(body, "");
  const front = part(all, "circle", { cx: 17, cy: 18, r: 2 });
  const rear = part(all, "circle", { cx: 7, cy: 18, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // The box rumbles on its own engine, a quick shiver at the roof.
    const u = .55 * h * wave(t, .19) + .3 * h * wave(t, .31, .2) + 1.5 * hold - 1 * free * late(click, .12) + .5 * y;
    const v = .5 * h * wave(t, .38) - .6 * x + .8 * free * ring(click, 3);
    set(box, { d: `M14 18L${pt(14 + v, 6 + u)}a2 2 0 0 0-2-2H${r3(4 + v)}a2 2 0 0 0-2 2L2 17a1 1 0 0 0 1 1h2` });
    // The cab dozes forward slowly, then jerks awake.
    const doze = h * ramp(ph, .04, .62) * (1 - ramp(ph, .68, .78));
    const n = 2.2 * doze + .6 * near + .6 * y + .6 * x - 2.6 * free * pop(click) + .4 * hold;
    set(nose, { d: cab(n, v) });
    // Wheels squash under the load. The body rides down with their tops.
    const sq = .15 * hold;
    pose(front, { sx: 1 + .5 * sq, sy: 1 - sq, cx: 17, cy: 20 });
    pose(rear, { sx: 1 + .5 * sq, sy: 1 - sq, cx: 7, cy: 20 });
    pose(body, { y: 2 * sq });
    // He rolls back and forth on the spot as if idling at a light.
    const roll = .5 * h * wave(t, P, .1) + 1.2 * free * pop(click);
    pose(all, { x: .7 * x + roll, y: .5 * y - .5 * free * late(click, .05) });
  };
};

function shell(q: number, pR: number, qR: number, pL: number, qL: number) {
  const leg = (x0: number, p: number, d: number) => `L${pt(x0 + p, 17 + q + d)}A1 1 0 0 0 ${pt(x0 + 1 + p, 18 + q + d)}H${r3(x0 + 3 + p)}A1 1 0 0 0 ${pt(x0 + 4 + p, 17 + q + d)}L${x0 + 4} 14`;
  return `M12 10L14 14${leg(14, pR, qR)}A8 8 0 1 0 2 14${leg(2, pL, qL)}L8 10Z`;
}

export const Turtle: Drawing = root => {
  const all = part(root, "g");
  const body = path(all, "");
  path(all, "M4.82 7.9 8 10");
  path(all, "M15.18 7.9 12 10");
  const head = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.5, ph = phase(t, P);
    // The head comes out an inch at a time, three inches, then thinks better of it.
    const u = 3 * ramp(ph, .02, .6), k = Math.min(2, Math.floor(u));
    const inches = (k + ramp(u - k, .35, 1)) / 3 * (1 - ramp(ph, .7, .9));
    const pop1 = free * pop(click);
    const e = Math.max(-1.5, 1.7 * h * inches + .9 * near + .6 * x - 2.4 * hold) + 2.4 * pop1;
    set(head, { d: `M16.93 10H${r3(20 + e)}a2 2 0 0 1 0 4H2` });
    // Legs paddle the air alternately in small ovals, and tuck under pressure.
    const a = 2 * Math.PI * t / (P / 2);
    const q = -1.1 * hold;
    const pR = .9 * h * Math.sin(a) + .3 * x - .4 * hold + .8 * pop1, pL = .9 * h * Math.sin(a + Math.PI) + .3 * x + .4 * hold - .8 * pop1;
    const qR = -.5 * h * (.5 + .5 * Math.cos(a)), qL = -.5 * h * (.5 - .5 * Math.cos(a));
    set(body, { d: shell(q, pR, qR, pL, qL) });
    // The shell rocks with the paddling and jolts when the head shoots out.
    const rock = 3 * h * wave(t, P / 2, .1) + 4 * x - 2 * y + 5 * free * ring(click, 2);
    pose(all, { turn: rock, cx: 10, cy: 18, x: .5 * x - .25 * e, y: .5 * y + .6 * hold - .8 * pop1 });
  };
};

export const Umbrella: Drawing = root => {
  const all = part(root, "g");
  const shaft = path(all, "");
  const top = part(all, "g");
  const tip = path(top, "M12 2v2");
  const canopy = path(top, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2, ph = phase(t, P);
    // He shakes off the rain in a burst like a wet dog, the hook swinging after.
    const burst = (p: number) => ramp(p, .04, .14) * (1 - ramp(p, .42, .58)) * Math.sin(2 * Math.PI * 5 * p);
    const shake = h * burst(ph);
    const lag = h * burst(phase(ph - .07, 1));
    const sway = 5 * h * wave(t, P, .3);
    const tilt = 11 * shake + sway + 9 * x + 8 * free * ring(click, 3);
    const lift = -.8 * y + .3 * near - .7 * hold + .6 * free * pop(click);
    pose(top, { turn: tilt, cx: 12, cy: 13, x: .5 * x + .6 * shake, y: -lift });
    // The canopy folds narrow under pressure and snaps wide on release.
    const w = 1 - .3 * hold + .14 * free * pop(click) + .04 * h * wave(t, P / 2);
    const d = .6 * hold;
    set(canopy, { d: `M${pt(12 + 8.992 * w, 13 + d)}A1 1 0 0 0 ${pt(12 + 9.962 * w, 11.726 + d)}A${r3(10.284 * w)} 10.284 0 0 0 ${pt(12 - 9.961 * w, 11.726 + d)}A1 1 0 0 0 ${pt(12 - 9 * w, 13 + d)}z` });
    pose(tip, { y: d - .8 * free * pop(click) });
    // The shaft twists so the hook narrows, then swings late as a pendulum.
    const k = 1 - .5 * h * bump(ph, .45, 2) + .15 * free * late(click, .1) - .25 * hold;
    const after = h * ramp(ph, .5, .6) * (1 - ramp(ph, .8, 1)) * Math.sin(2 * Math.PI * 2.5 * (ph - .5));
    const swing = -14 * lag + 10 * after - 6 * x - 10 * free * late(click, .12) + 4 * h * wave(t, P, .05);
    set(shaft, { d: `M${pt(12, 13 - lift)}V20A${r3(2 * k)} 2 0 0 0 ${pt(12 + 4 * k, 20)}` });
    pose(shaft, { turn: swing, cx: 12, cy: 13 - lift });
    pose(all, { x: .4 * x, y: .4 * y + .3 * hold });
  };
};

export const University: Drawing = root => {
  const all = part(root, "g");
  const door = path(all, "");
  const dots = [[6, 12], [18, 12], [18, 16], [6, 16]].map(([cx, cy]) => ({ cx, cy, node: path(all, `M${cx} ${cy}h.01`) }));
  const hall = path(all, "");
  const rose = part(all, "circle", { cx: 12, cy: 10, r: 2 });
  // Lucide's order is door, two right windows, building, two left windows, round window.
  all.append(dots[1].node, dots[2].node, hall, dots[0].node, dots[3].node, rose);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    const swell = h * (.5 - .5 * Math.cos(2 * Math.PI * (ph - .05)));
    const c = .16 * hold - .03 * free * pop(click) - .07 * swell;
    const Y = (py: number) => 21 - (21 - py) * (1 - c);
    // Her roof lifts with pride and leans toward whoever came in.
    const L = 1.2 * swell + .5 * h * bump(ph, .95, 3) + .9 * near - .7 * y - .6 * hold + 2.2 * free * pop(click);
    const k = 1.1 * x + 1 * h * wave(t, P, .1);
    set(hall, { d: `M22 ${r3(Y(7))}A1 1 0 0 0 21 ${r3(Y(6))}H19A2 2 0 0 1 17.857 ${r3(Y(5.641))}L${pt(13.143 + k, Y(2.36) - L)}A2 2 0 0 0 ${pt(10.857 + k, Y(2.359) - L)}L6.143 ${r3(Y(5.64))}A2 2 0 0 1 5 ${r3(Y(6))}H3A1 1 0 0 0 2 ${r3(Y(7))}V19A2 2 0 0 0 4 21H20A2 2 0 0 0 22 19Z` });
    // The door stretches open to swallow an essay.
    const s = 1.2 * h * bump(ph, .86, 3) + .3 * near - .5 * free * late(click, .1);
    set(door, { d: `M14 21V${r3(Y(18) - s)}A2 2 0 0 0 10 ${r3(Y(18) - s)}V21` });
    // Windows light up one after another, then all flash together on release.
    const flash = free * pulse(click, .04, .14, .42);
    dots.forEach(({ cx, cy, node }, i) => {
      const g = 1 + .85 * h * bump(ph, i * .17, 4) + .7 * flash + .3 * hold;
      pose(node, { sx: g, cx, cy, y: Y(cy) - cy });
    });
    set(rose, { cy: r3(Y(10) - .35 * L), r: r3(2 + .5 * h * bump(ph, .68, 4) + .3 * flash) });
    pose(all, { x: .4 * x, y: .4 * y });
  };
};

export const Utensils: Drawing = root => {
  const fork = part(root, "g");
  path(fork, "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2");
  path(fork, "M7 2v20");
  const knife = path(root, "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7");
  return ({ x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // He taps three times, impatient, then leans back to watch her carve.
    const taps = h * (pulse(ph, .04, .08, .14) + pulse(ph, .16, .2, .26) + 1.2 * pulse(ph, .28, .32, .4));
    const sulk = h * bump(ph, .7, 2);
    const fTurn = 4 * x + 3 * Math.min(0, y) - 3 * taps - 5 * sulk + 4.5 * hold - 7 * free * pulse(click, 0, .13, .45) + 3 * free * ring(click, 3);
    pose(fork, { turn: fTurn, cx: 7, cy: 22, x: .4 * x, y: .9 * y + 1.1 * taps - .5 * free * pop(click) });
    // She rocks a slow carve, sawing along her own length.
    const carve = h * wave(t, P, .1);
    const kTurn = 4 * x - 3 * Math.min(0, y) - 5 * carve - 2 * h - 4.5 * hold + 7 * free * pulse(click, .03, .16, .48) - 3 * free * ring(click, 3);
    pose(knife, { turn: kTurn, cx: 21, cy: 22, x: .4 * x, y: .9 * y + .8 * h * wave(t, P / 2, .35) });
  };
};
