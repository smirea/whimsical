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

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const S = Math.SQRT1_2;

export const Stone: Drawing = root => {
  const squat = part(root, "g");
  const body = part(squat, "g");
  path(body, "M11.264 2.205A4 4 0 0 0 6.42 4.211l-4 8a4 4 0 0 0 1.359 5.117l6 4a4 4 0 0 0 4.438 0l6-4a4 4 0 0 0 1.576-4.592l-2-6a4 4 0 0 0-2.53-2.53z");
  const keel = path(body, "");
  const ridge = path(body, "");
  return ({ x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 1.9;
    // She rocks from one bottom facet onto the other. The pivot only changes
    // sides when the tilt passes through zero, so the switch never jumps.
    const hops = free * (2.5 * pulse(click, 0, .1, .22) + 1.2 * pulse(click, .22, .31, .42) + .5 * pulse(click, .42, .49, .58));
    const flick = free * (9 * pulse(click, .02, .1, .2) - 6 * pulse(click, .22, .3, .4) + 3 * pulse(click, .42, .48, .56));
    const rock = 11 * h * wave(t, P) + 7 * x - 2 * y + flick;
    pose(body, { turn: rock, cx: rock > 0 ? 16.5 : 7.5, cy: 20.5, x: .35 * x, y: .45 * y - hops });
    // The ridges settle late, sliding their meeting point after each rock.
    const jx = 14 + 1.5 * h * wave(t, P, -.14) + 1.1 * x + 1.4 * free * ring(click, 3) - .4 * hold;
    const jy = 12 + .7 * h * wave(t, P / 2, -.1) + 1.1 * y - .9 * free * pulse(click, .05, .16, .3) + .9 * hold;
    set(keel, { d: `M11.99 22L${pt(jx, jy)}l${pt(21.822 - jx, 15.184 - jy)}` });
    set(ridge, { d: `M${pt(jx, jy)}L8.47 2.302` });
    // She squats heavy on the desk, wide and low.
    pose(squat, { sx: 1 + .07 * hold, sy: 1 - .13 * hold, cx: 12, cy: 22 });
  };
};

// Blade outline with its tip pushed along the blade by e. The base stays in the guard.
function blade(e: number) {
  const T = (px: number, py: number) => pt(px + e * S, py - e * S);
  return `M9.5 17.5L${T(20.414, 6.586)}A2 2 0 0 0 ${T(21, 5.172)}L${T(21, 3)}L${T(18.828, 3)}A2 2 0 0 0 ${T(17.414, 3.586)}L6.5 14.5`;
}

export const Sword: Drawing = root => {
  const all = part(root, "g");
  const guard = path(all, "m11 19-6-6");
  const pommel = path(all, "m5 21-2-2");
  path(all, "m8 16-4 4");
  const steel = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.3, ph = phase(t, P);
    // He draws himself slowly, then clears his throat with two pommel taps.
    const draw = .5 - .5 * wave(t, P, .25);
    const taps = pulse(ph, .62, .66, .72) + pulse(ph, .76, .8, .88);
    // Approach the grip first and he offers the hilt, drawing the blade back.
    const hilt = Math.max(0, (y - x) * S);
    const e = 2.4 * h * draw + .5 * near + .5 * (x - y) * S - 1.45 * hilt - .9 * hold + free * (1.2 * pop(click));
    set(steel, { d: blade(e) });
    // The crossguard rocks on the grip a beat behind the blade.
    const rock = 9 * h * wave(t, P, -.08) + 5 * h * taps + 16 * free * ring(click, 3) + 4 * x - 3 * y - 7 * hilt;
    pose(guard, { turn: rock, cx: 8, cy: 16 });
    const knock = -1.3 * h * taps - .5 * hold + .6 * free * late(click, .1);
    pose(pommel, { x: knock * S, y: -knock * S });
    // The tip angles toward the pointer, chops down under pressure and flourishes on release.
    const aim = 10 * S * (x + y) - 6 * h * wave(t, P, .1) + 4 * h * taps;
    const flourish = free * (-22 * pulse(click, 0, .13, .34) + 9 * pulse(click, .34, .5, .72));
    pose(all, { turn: aim + 14 * hold + flourish, cx: 8, cy: 16, x: .5 * x - .5 * hold, y: .5 * y + .9 * hold + 1.6 * free * pulse(click, 0, .13, .34) });
  };
};

export const Swords: Drawing = root => {
  const a = part(root, "g"), b = part(root, "g");
  const guardA = path(a, "m13 19 6-6");
  path(a, "M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5");
  path(a, "m16 16 4 4");
  const pommelA = path(a, "m19 21 2-2");
  const tipB = path(b, "");
  const guardB = path(b, "m5 14 4 4");
  path(b, "M7.5 16.5 4 20");
  const pommelB = path(b, "m5 21-2-2");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.1, ph = phase(t, P);
    // Three quick clashes, then the hilts slide together and the duel starts over.
    const bout = ramp(ph, 0, .05) * (1 - ramp(ph, .46, .52));
    const s = Math.sin(2 * Math.PI * 3 * ph / .5);
    const clash = h * bout * s * Math.abs(s);
    const slide = h * pulse(ph, .5, .7, .98);
    const rattle = h * bout * Math.sin(2 * Math.PI * 12 * ph) * Math.abs(s);
    const spring = free * pop(click), bow = free * late(click, .25);
    // Positive closes the cross. Each sword turns about its own guard.
    const close = 8 * clash + 4 * slide - 4 * near + 7 * hold - 7 * spring - 5 * bow;
    const apart = 1.1 * slide + .6 * hold;
    // The more the blades open, the flatter the crossing. The hilts then spread apart and
    // the front sword also draws back along its axis, so its blade clears the left guard and
    // its guard clears the rear tip. The rear tip's cut edges trim back to the moving crossing.
    const open = Math.max(0, -close);
    const back = .1 * S * open, spread = .12 * open;
    pose(a, { turn: close + 3 * x - 2 * y, cx: 16, cy: 16, x: .4 * x - apart + back + spread, y: .45 * y + 1.2 * bow + back });
    pose(b, { turn: -close + 3 * x + 2 * y, cx: 7, cy: 16, x: .4 * x + apart - spread, y: .45 * y + 1.2 * bow });
    const trim = 2.586 * Math.min(.55, .045 * open);
    set(tipB, { d: `M${pt(14.828 + trim, 6.172 - trim)}L17.414 3.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414L${pt(17.828 + trim, 9.172 - trim)}` });
    // Guards rattle with every hit while the pommels swing against the blades.
    const jolt = 14 * free * ring(click, 3);
    // The front guard rings mostly away from the rear tip; its swing toward it stays short.
    pose(guardA, { turn: 10 * rattle + (jolt > 0 ? jolt : .35 * jolt), cx: 16, cy: 16 });
    pose(guardB, { turn: -10 * rattle - jolt, cx: 7, cy: 16 });
    const counter = -14 * clash - 6 * slide + 8 * spring;
    pose(pommelA, { turn: counter, cx: 18, cy: 18 });
    pose(pommelB, { turn: -counter, cx: 5.75, cy: 18.25 });
  };
};

export const Syringe: Drawing = root => {
  const all = part(root, "g");
  const thumb = path(all, "m18 2 4 4");
  const rod = path(all, "");
  path(all, "M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5");
  const mark = path(all, "m9 11 4 4");
  const needle = path(all, "");
  path(all, "m14 4 6 6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4, ph = phase(t, P);
    // She draws up slowly, counting three marks, then squirts with eyes shut.
    const fill = ramp(ph, 0, .5) * (1 - ramp(ph, .6, .72)) + .35 * pulse(ph, .76, .88, 1);
    const u = 3 * ramp(ph, .02, .5), k = Math.min(2, Math.floor(u));
    const count = (k + ramp(u - k, .5, 1)) * (1 - ramp(ph, .6, .78));
    const s = 2.5 * h * fill - 1.7 * hold + 2.2 * free * pop(click) + .3 * near;
    pose(thumb, { x: s * S, y: -s * S });
    set(rod, { d: `M17 7L${pt(20 + s * S, 4 - s * S)}` });
    const m = .7 * h * count + .4 * hold;
    pose(mark, { x: m * S, y: -m * S });
    // The needle shies away from the pointer and quivers while she works.
    const squirt = h * pulse(ph, .58, .66, .84) + free * pulse(click, .02, .1, .3);
    const shy = .9 * near - .4 * hold - .6 * squirt;
    const quiver = h * (4 + 7 * squirt) * wave(t, .2) + 3 * x - 3 * y;
    set(needle, { d: `M5 19L${pt(2 + shy * S, 22 - shy * S)}` });
    pose(needle, { turn: quiver, cx: 5, cy: 19 });
    pose(all, { x: -.5 * x - .4 * squirt * S + .3 * hold * -S, y: -.5 * y + .4 * squirt * S + .3 * hold * S, turn: -4 * x + 3 * y + 5 * h * wave(t, P, .3) });
  };
};

export const Tablets: Drawing = root => {
  const all = part(root, "g");
  const ga = part(all, "g"), gb = part(all, "g");
  part(ga, "circle", { cx: 7, cy: 7, r: 5 });
  const la = path(ga, "");
  part(gb, "circle", { cx: 17, cy: 17, r: 5 });
  const lb = path(gb, "");
  const line = (node: SVGElement, cx: number, cy: number, deg: number, r: number) => {
    const c = Math.cos(deg * Math.PI / 180) * r, s = Math.sin(deg * Math.PI / 180) * r;
    set(node, { d: `M${pt(cx - c, cy - s)}L${pt(cx + c, cy + s)}` });
  };
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2;
    // The pair waltzes around the middle without ever quite touching.
    const orbit = 30 * h * wave(t, P) + 6 * x - 6 * y;
    pose(all, { turn: orbit, x: .4 * x, y: .4 * y });
    const squeeze = .6 * hold - 1.4 * free * pop(click) - .5 * h * (.5 - .5 * wave(t, P / 2, .25));
    const roll = .9 * near + .4 * x + .4 * y + squeeze;
    const bump = squeeze + .4 * free * ring(click, 2);
    pose(ga, { x: roll * S, y: roll * S });
    pose(gb, { x: -bump * S, y: -bump * S });
    // Score lines twist in opposite directions. They follow over rather than the
    // loop weight, so a tap never snaps them back mid-turn.
    const spin = 80 * over * wave(t, P / 2, .1);
    const r = 5 - .7 * hold;
    line(la, 7, 7, -45 + spin + roll * 11.5, r);
    line(lb, 17, 17, -spin - bump * 11.5, r);
  };
};

export const Tags: Drawing = root => {
  const back = path(root, "M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193");
  const front = part(root, "g");
  path(front, "M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z");
  part(front, "circle", { cx: 10.5, cy: 6.5, r: .5, fill: "currentColor" });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2;
    // The front label swings from its hole. The back one leans out late to read it.
    const swing = 9 * h * wave(t, P) + 5 * x + 4 * y - 3 * hold - 10 * free * pop(click);
    pose(front, { turn: swing, cx: 10.5, cy: 6.5, x: .25 * x + .35 * hold, y: .25 * y - .35 * hold });
    const peek = 7 * near + 8 * h * (.5 + .5 * wave(t, P, -.16)) - 7 * hold + 14 * free * late(click, .08);
    const lean = .5 * near + .5 * h * (.5 + .5 * wave(t, P, -.22)) - .9 * hold;
    pose(back, { turn: peek - 3 * x + 2 * y, cx: 5, cy: 4, x: -lean * S + .5 * x, y: lean * S + .5 * y });
  };
};

export const Tangent: Drawing = root => {
  const curve = path(root, "");
  const plank = path(root, "");
  const top = part(root, "circle", { cx: 17, cy: 4, r: 2 });
  const end = part(root, "circle", { cx: 4, cy: 17, r: 2 });
  // The plank stays tangent by turning about the barrel's centre of curvature.
  const C = 13.3;
  const turnAbout = (px: number, py: number, deg: number): [number, number] => {
    const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    return [C + (px - C) * c - (py - C) * s, C + (px - C) * s + (py - C) * c];
  };
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.3;
    // Gaze along the plank's own normal (southeast) cancels the crosswise roll and the lift,
    // so that direction gets its own small roll with proximity.
    const se = -8 * near * clamp((x + y) * S / Math.max(near, .01)) ** 6;
    const roll = 15 * h * wave(t, P) + 10 * S * (x - y) + se + 22 * free * ring(click, 2);
    // It lifts a hair toward the pointer and never digs in. Pressure flattens it down.
    const lift = .25 * near + .3 * S * Math.max(0, -(x + y)) - .55 * hold;
    const dig = .6 * hold;
    set(curve, { d: `M12 22C12 22 ${pt(8 + dig * .4, 13 + dig * .4)} ${pt(10.5 + dig * S, 10.5 + dig * S)}S22 12 22 12` });
    const ox = .4 * x - lift * S, oy = .4 * y - lift * S;
    const mx = ox + dig * S, my = oy + dig * S;
    const [p1x, p1y] = turnAbout(15.59, 5.41, roll), [p2x, p2y] = turnAbout(5.41, 15.59, roll);
    // The end circles trail the plank and hop on release.
    const lag = 15 * h * wave(t, P, -.1) + 10 * S * (x - y) + se + 22 * free * ring(clamp((click - .06) / .94), 2);
    const hopA = free * (1.3 * pop(click)), hopB = free * 1.3 * late(click, .1);
    const [ax, ay] = turnAbout(17, 4, lag), [bx, by] = turnAbout(4, 17, lag);
    const t1x = ax + mx + hopA * S, t1y = ay + my - hopA * S;
    const t2x = bx + mx - hopB * S, t2y = by + my + hopB * S;
    set(top, { cx: t1x, cy: t1y });
    set(end, { cx: t2x, cy: t2y });
    // The plank stretches to keep touching each circle as it trails or hops away.
    const reach = (cx: number, cy: number, px: number, py: number) => {
      const dx = px - cx, dy = py - cy, k = Math.min(1, 2 / (Math.hypot(dx, dy) || 2));
      return pt(cx + dx * k, cy + dy * k);
    };
    set(plank, { d: `M${reach(t1x, t1y, p1x + mx, p1y + my)}L${pt(p1x + mx, p1y + my)}L${pt(p2x + mx, p2y + my)}L${reach(t2x, t2y, p2x + mx, p2y + my)}` });
  };
};

export const Telescope: Drawing = root => {
  const tube = part(root, "g");
  const barrel = path(tube, "");
  const edge = path(tube, "");
  const lens = path(tube, "M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z");
  path(tube, "m6.158 8.633 1.114 4.456");
  const legR = path(root, ""), legL = path(root, "");
  const mount = part(root, "circle", { cx: 12, cy: 13, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.6, ph = phase(t, P);
    // He extends section by section, gasps at a moth and steadies his tripod.
    const gasp = h * pulse(ph, .56, .6, .74);
    const tremble = h * pulse(ph, .6, .66, .98) * Math.sin(2 * Math.PI * 9 * ph);
    // Once the tremble fades he retracts the eyepiece a notch and resets his tripod: the
    // right leg steps out before the loop seam and the left follows as the next scan starts.
    // Early in the scan the eyepiece racks out one notch while the aim turns over.
    const step = h * pulse(ph, .76, .87, .98), stepL = h * pulse(ph, .04, .16, .3);
    const e = 1.4 * h * (.5 - .5 * wave(t, P, .25)) + .4 * near - .5 * hold - 1.1 * h * pulse(ph, .8, .9, 1) + .8 * h * pulse(ph, .2, .28, .4);
    const o = 1.1 * h * (.5 - .5 * wave(t, P, .05)) + .5 * gasp + 1.2 * free * late(click, .06);
    const E = (px: number, py: number) => pt(px - .97 * e, py + .25 * e);
    const O = (px: number, py: number) => pt(px + .97 * o, py - .25 * o);
    set(barrel, { d: `M10.065 12.493L${E(3.885, 13.811)}A.934 .934 0 0 1 ${E(2.777, 13.109)}L${E(2.24, 10.959)}A1.07 1.07 0 0 1 ${E(2.931, 9.694)}L${O(16.435, 5.254)}` });
    set(edge, { d: `M13.56 11.747L${O(17.892, 10.823)}` });
    pose(lens, { x: .97 * o, y: -.25 * o });
    const drop = .9 * hold - .5 * free * pop(click);
    const aim = 9 * (.94 * y + .34 * x) + 10 * h * wave(t, P) - 11 * gasp + 6 * h * pulse(ph, .7, .84, 1) + 10 * hold - 18 * free * pop(click);
    pose(tube, { turn: aim, cx: 12, cy: 13, x: .5 * x, y: .3 * y + drop });
    set(mount, { cx: 12 + .5 * x, cy: 13 + .3 * y + drop });
    // Legs shuffle in turn and splay under the weight.
    const splay = 1.5 * hold + .6 * free * ring(click, 2);
    const fr = .8 * h * wave(t, P, .1) + .5 * tremble + 1.4 * step + splay + .3 * x;
    const fl = .8 * h * wave(t, P, .4) - .5 * tremble + 1.4 * stepL + splay - .3 * x;
    set(legR, { d: `M${pt(16 + fr, 21 - 1.3 * step)}L${pt(12.895 + .5 * x, 14.79 + .3 * y + drop)}` });
    set(legL, { d: `M${pt(8 - fl, 21 - 1.3 * stepL)}L${pt(11.105 + .5 * x, 14.79 + .3 * y + drop)}` });
  };
};

export const Tent: Drawing = root => {
  const left = path(root, ""), right = path(root, "");
  const door = path(root, "");
  path(root, "M2 21h20");
  // One door flap from the peak to a foot, bowed outward by b.
  const flap = (fx: number, ax: number, ay: number, b: number, side: number) => {
    const dx = fx - ax, dy = 21 - ay, len = Math.hypot(dx, dy);
    return pt((fx + ax) / 2 + side * b * dy / len, (21 + ay) / 2 - side * b * Math.abs(dx) / len);
  };
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.2, ph = phase(t, P);
    // The flaps billow open with each breeze and get sucked shut when an owl calls.
    const breeze = h * (.5 - .5 * wave(t, P, .25)) - .7 * h * pulse(ph, .76, .84, .98);
    const fling = free * pop(click);
    const open = 2.1 * breeze - 1.1 * hold + 2.4 * fling + .5 * near;
    const oR = open + .5 * x, oL = open - .5 * x;
    const b = 1.1 * breeze + .9 * fling + .6 * near;
    // Loose canvas catches the returning breeze before the poles change direction.
    const ax = 12 + .4 * x + .95 * h * wave(t, P / 2, -.1);
    const ay = 15 + .8 * hold - .95 * near + .35 * y - .6 * fling;
    const fr = 15.5 + oR, fl = 8.5 - oL;
    set(door, { d: `M${pt(fr, 21)}Q${flap(fr, ax, ay, b, 1)} ${pt(ax, ay)}Q${flap(fl, ax, ay, b, -1)} ${pt(fl, 21)}` });
    // The crossed poles sway, and the peak ducks under pressure.
    const tx = 1.7 * h * wave(t, P, .1) + .8 * x + 1.1 * free * ring(click, 2);
    const ty = 2.4 * hold + .6 * y - .6 * h * pulse(ph, .76, .84, .98) - 1.4 * fling;
    set(left, { d: `M3.5 21L${pt(14 + tx, 3 + ty)}` });
    set(right, { d: `M20.5 21L${pt(10 + tx, 3 + ty)}` });
  };
};

export const Theater: Drawing = root => {
  const outerL = path(root, ""), outerR = path(root, "");
  const swagL = path(root, ""), swagR = path(root, "");
  const tieL = path(root, "M2 10s2 2 2 5"), tieR = path(root, "M22 10s-2 2-2 5");
  path(root, "M8 15h8");
  const seatL = path(root, "M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1");
  const seatR = path(root, "M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const P = 2.4;
    // Each curtain swishes open in turn. Positive closes toward the middle.
    const whisk = free * pop(click);
    const dl = h * (-.8 + 1.4 * wave(t, P)) - .6 * near + 1.1 * x + 1.5 * hold - 2.6 * whisk;
    const dr = h * (-.8 + 1.4 * wave(t, P, .5)) - .6 * near - 1.1 * x + 1.5 * hold - 2.6 * free * late(click, .06);
    const lx = 10 + dl, rx = 14 - dr;
    set(swagL, { d: `M${pt(lx, 2 - .4 * y)}C${pt(lx, 6.4)} ${pt(2 + (lx - 2) * .55, 10)} 2 10` });
    set(swagR, { d: `M${pt(rx, 2 - .4 * y)}C${pt(rx, 6.4)} ${pt(22 - (22 - rx) * .55, 10)} 22 10` });
    set(outerL, { d: `M2 10C2 10 ${pt(5 + .3 * dl, 7)} ${pt(5 + .25 * dl, 2)}` });
    set(outerR, { d: `M22 10C22 10 ${pt(19 - .3 * dr, 7)} ${pt(19 - .25 * dr, 2)}` });
    // Tiebacks swing after the curtains, and the seats lean in to watch.
    const swing = 14 * h * wave(t, P, -.12);
    const fling = 18 * free * late(click, .1);
    pose(tieL, { turn: -swing - 8 * y - fling + 6 * hold, cx: 2, cy: 10 });
    pose(tieR, { turn: -swing + 8 * y + fling - 6 * hold, cx: 22, cy: 10 });
    const lean = 7 * h * wave(t, P, -.25) + 5 * x;
    const bounce = -.9 * free * late(click, .2) + .3 * hold;
    pose(seatL, { turn: lean + 3 * hold, cx: 6, cy: 22, y: bounce + .3 * y });
    pose(seatR, { turn: lean - 3 * hold, cx: 18, cy: 22, y: bounce + .3 * y });
  };
};
