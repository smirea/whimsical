import { carryHover, clamp, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing the loop back in.
function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// A decaying shake that is zero at both ends of the release.
function ring(click: number, cycles: number) {
  return Math.sin(2 * Math.PI * cycles * click) * (1 - click) * ramp(click, 0, .08);
}

// Early payoff with a smaller settling beat, zero at both ends of the release.
function pop(click: number) {
  return pulse(click, 0, .13, .34) - .35 * pulse(click, .34, .48, .7);
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;

type Shape = { x: number; y: number; c: number[][]; z: boolean }[];

// Split an arc into cubic quarter-turns. Every arc in this group has no axis rotation.
function arc(x1: number, y1: number, rx: number, ry: number, fa: number, fs: number, x2: number, y2: number) {
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const lam = dx * dx / (rx * rx) + dy * dy / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const num = rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx;
  const co = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * dy * dy + ry * ry * dx * dx)));
  const cxp = co * rx * dy / ry, cyp = -co * ry * dx / rx;
  const cx = cxp + (x1 + x2) / 2, cy = cyp + (y1 + y2) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (dx - cxp) / rx, (dy - cyp) / ry);
  let dt = ang((dx - cxp) / rx, (dy - cyp) / ry, (-dx - cxp) / rx, (-dy - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI;
  if (fs && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), step = dt / n, k = 4 / 3 * Math.tan(step / 4);
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * step, b = a + step;
    const ax = cx + rx * Math.cos(a), ay = cy + ry * Math.sin(a), bx = cx + rx * Math.cos(b), by = cy + ry * Math.sin(b);
    out.push([ax - k * rx * Math.sin(a), ay + k * ry * Math.cos(a), bx + k * rx * Math.sin(b), by - k * ry * Math.cos(b), bx, by]);
  }
  return out;
}

// Parse a Lucide path into cubic segments so any point field can bend it smoothly.
function cubic(d: string): Shape {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const out: Shape = [];
  let i = 0, cmd = "", px = 0, py = 0, qx = 0, qy = 0;
  const num = () => Number(tokens[i++]);
  const sub = () => out[out.length - 1];
  const line = (x: number, y: number) => {
    sub().c.push([px + (x - px) / 3, py + (y - py) / 3, px + 2 * (x - px) / 3, py + 2 * (y - py) / 3, x, y]);
    px = qx = x; py = qy = y;
  };
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? px : 0, oy = rel ? py : 0;
    if (C === "Z") { sub().z = true; px = qx = sub().x; py = qy = sub().y; continue; }
    if (C === "M") { px = qx = ox + num(); py = qy = oy + num(); out.push({ x: px, y: py, c: [], z: false }); cmd = rel ? "l" : "L"; continue; }
    if (C === "L") { const lx = ox + num(); line(lx, oy + num()); continue; }
    if (C === "H") { line(ox + num(), py); continue; }
    if (C === "V") { line(px, oy + num()); continue; }
    if (C === "C" || C === "S") {
      const x1 = C === "C" ? ox + num() : 2 * px - qx, y1 = C === "C" ? oy + num() : 2 * py - qy;
      const x2 = ox + num(), y2 = oy + num(), ex = ox + num(), ey = oy + num();
      sub().c.push([x1, y1, x2, y2, ex, ey]);
      qx = x2; qy = y2; px = ex; py = ey;
      continue;
    }
    if (C === "A") {
      const rx = num(), ry = num();
      num();
      const fa = num(), fs = num(), ex = ox + num(), ey = oy + num();
      sub().c.push(...arc(px, py, rx, ry, fa, fs, ex, ey));
      px = qx = ex; py = qy = ey;
      continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return out;
}

function draw(shape: Shape, move: (px: number, py: number) => [number, number]) {
  let d = "";
  for (const s of shape) {
    d += `M${pt(...move(s.x, s.y))}`;
    for (const c of s.c) d += `C${pt(...move(c[0], c[1]))} ${pt(...move(c[2], c[3]))} ${pt(...move(c[4], c[5]))}`;
    if (s.z) d += "Z";
  }
  return d;
}

export const Moped: Drawing = root => {
  const bike = part(root, "g");
  const tip = part(bike, "g");
  const rear = part(tip, "ellipse", { cx: 5, cy: 17, rx: 3, ry: 3 });
  const front = part(tip, "ellipse", { cx: 19, cy: 17, rx: 3, ry: 3 });
  const frame = part(tip, "g");
  path(frame, "M19 10a7 7 0 0 0-6.928 6");
  const seat = path(frame, "M2 10h5.5a3 3 0 0 1 2.747 1.795l1.669 3.803A1 1 0 0 1 11.01 17H8");
  const fork = path(tip, "");
  const P = 1.6;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const wheelie = free * pop(click);
    const kick = free * pulse(click, .26, .4, .62);
    const rattle = free * ring(click, 3);
    // Four putts a loop, loud, soft, loud, softer. Each beat starts and ends at zero.
    const ph = phase(t, P), beat = Math.floor(ph * 4) % 4;
    const putt = h * [1, .55, .85, .45][beat] * Math.sin(Math.PI * (ph * 4 - beat)) ** 2;
    const soft = beat % 2 ? putt : 0, loud = beat % 2 ? 0 : putt;
    // The front wheel twitches on the loud putts, the back one squats on the soft ones.
    const fcx = 19 + .3 * x + .35 * h * wave(t, P / 2, .3), fry = 3 - .35 * hold + .25 * rattle;
    const fcy = 20 - fry - .55 * loud;
    set(front, { cx: r3(fcx), cy: r3(fcy), rx: r3(3 + .3 * hold - .2 * rattle), ry: r3(fry) });
    const rry = 3 - .3 * soft - .35 * hold - .25 * rattle;
    set(rear, { cx: r3(5 + .2 * x), cy: r3(20 - rry), rx: r3(3 + .25 * soft + .3 * hold + .2 * rattle), ry: r3(rry) });
    // The frame putters up and pitches a little ahead of the wheels.
    const fx = .6 * x, fy = .6 * y - .6 * putt + 1.1 * hold;
    const fr = -1.5 * near + 3.2 * y - .8 * x + 2.4 * h * wave(t, P, .1) + 1.5 * hold;
    pose(frame, { x: fx, y: fy, turn: fr, cx: 5, cy: 17 });
    pose(seat, { turn: 4 * h * wave(t, P / 4, -.2) - 3 * rattle, cx: 9, cy: 16 });
    const c = Math.cos(rad(fr)), s = Math.sin(rad(fr));
    const T = (px: number, py: number) => pt(5 + fx + (px - 5) * c - (py - 17) * s, 17 + fy + (px - 5) * s + (py - 17) * c);
    // The handlebar turns to look at you and fidgets while it waits.
    const turn = .9 * x - .6 * near + .6 * h * wave(t, P / 2, .15) + 1.1 * rattle - .4 * hold;
    const grip = T(13 + turn, 5 + 1.1 * y - .3 * near);
    set(fork, { d: `M${pt(fcx - .84 * (3 + .3 * hold) / 3, fcy - 2.88 * fry / 3)}L${T(15.233, 5.673)}A1 1 0 0 0 ${T(14.288, 5)}L${grip}` });
    // Release pops a wheelie off the back wheel, then the rear kicks up as the front lands.
    pose(bike, { x: .3 * x, turn: -11 * wheelie, cx: 3, cy: 20 });
    pose(tip, { turn: 6 * kick, cx: 21, cy: 20 });
  };
};

const RIDER = cubic("m3 9 6 2a2 2 0 0 1 2-2h2a2 2 0 0 1 1.99 1.81");
const CHASSIS = cubic("M8 17h3a1 1 0 0 0 1-1 6 6 0 0 1 6-6 1 1 0 0 0 1-1v-.75A5 5 0 0 0 17 5");
// Two remembered bends a loop, a long sweeper and then a tighter one.
// Two bends per loop: the long sweeper peaks near ph .25, the tighter one near .75 is shallower.
const bendAt = (ph: number) => (.5 - .5 * Math.cos(4 * Math.PI * ph)) * (.76 + .16 * Math.sin(2 * Math.PI * ph));

export const Motorbike: Drawing = root => {
  const rear = part(root, "ellipse", { cx: 5, cy: 17, rx: 3, ry: 3 });
  const front = part(root, "ellipse", { cx: 19, cy: 17, rx: 3, ry: 3 });
  const fork = path(root, "");
  const rider = path(root, "");
  const chassis = path(root, "");
  const P = 2.4;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const surge = free * pop(click);
    const rebound = free * ring(click, 2.5);
    const ph = phase(t, P);
    // Banking toward or away from us foreshortens the wheels and lowers everything.
    const bank = h * bendAt(ph);
    const exit = h * bendAt(ph - .09);
    const c = 1 - .22 * bank - .08 * near - .04 * hold;
    const shear = .5 * bank + .25 * near;
    const pitch = 4 * hold - 6 * surge + 1.5 * h * wave(t, P, .2);
    const dx = .7 * x + 1.3 * surge, dy = .45 * y + .35 * near + .6 * hold;
    const cs = Math.cos(rad(pitch)), sn = Math.sin(rad(pitch));
    const move = (px: number, py: number): [number, number] => {
      const rx = 5 + (px - 5) * cs - (py - 17) * sn, ry = 17 + (px - 5) * sn + (py - 17) * cs;
      return [rx + shear * (20 - ry) / 10 + dx, 20 - (20 - ry) * c + dy];
    };
    set(rider, { d: draw(RIDER, move) });
    set(chassis, { d: draw(CHASSIS, move) });
    // The rear digs in as the bend lets go and the fork stretches out for the straight.
    const wx = .5 * x + .6 * surge;
    const rrx = 3 + .35 * exit + .2 * hold + .25 * rebound, rry = 3 * c - .3 * rebound;
    set(rear, { cx: r3(5 + wx - .4 * exit), cy: r3(20 - rry), rx: r3(rrx), ry: r3(rry) });
    const frx = 3 - .25 * rebound, fry = 3 * c + .3 * rebound;
    const fcx = 19 + wx + .8 * exit - .7 * hold + .4 * surge, fcy = 20 - fry - .9 * surge;
    set(front, { cx: r3(fcx), cy: r3(fcy), rx: r3(frx), ry: r3(fry) });
    set(fork, { d: `M${pt(fcx - frx / 3, fcy - fry)}L${pt(...move(17, 11))}` });
  };
};

const MOUNT = cubic("M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z");

export const Mountain: Drawing = root => {
  const peak = path(root, "");
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jump = free * pop(click);
    const rattle = free * ring(click, 3.5);
    // A long reach for the cloud, the shoulder shrugging twice on the way.
    const crane = h * (.5 + .5 * wave(t, P, -.25));
    const shrug = h * (.5 + .5 * wave(t, P / 2, .36));
    const lean = 1.4 * h * wave(t, P, .05) + .4 * h * wave(t, P / 2, .3) + .45 * h * wave(t, P / 3, -.15) + 1.2 * x;
    const stretch = .3 * near - 1.3 * y + 1.3 * crane - 1.5 * hold + .9 * jump;
    set(peak, {
      d: draw(MOUNT, (px, py) => {
        const u = clamp((21 - py) / 19);
        const s = clamp(1 - Math.hypot(px - 9, py - 2.4) / 6);
        const n = clamp(1 - Math.hypot(px - 13.1, py - 7.3) / 2.6);
        const r = clamp(1 - Math.hypot(px - 16.1, py - 5.3) / 2.6);
        const broad = (px - 12) * (1 - u) * .14 * hold;
        const dx = u * u * lean + broad + n * .7 * rattle - r * .4 * h * wave(t, P, .2);
        const dy = -u * stretch - s * (.8 * crane + .4 * near + 1.5 * jump) - n * (1.6 * shrug - .5 * hold + .5 * rattle - .9 * y) - r * (.9 * shrug - .3 * x - .6 * y);
        return [px + dx, py + dy];
      })
    });
  };
};

export const Numbers: Drawing = root => {
  const two = part(root, "g");
  path(two, "M8 22H4.5a.5.5 0 0 1-.5-.5c0-2.68 4-2.932 4-5.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1");
  const three = part(root, "g");
  path(three, "M16 14.535A4 4 0 0 1 18 14a2 2 0 0 1 0 4 2 2 0 0 1 0 4 4 4 0 0 1-2-.535");
  const one = part(root, "g");
  path(one, "m10 4 2.6-1.95a.25.25 0 0 1 .4.2V10");
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const leap = free * pop(click);
    const spin = free * ring(click, 2);
    const scatter = free * (pulse(click, .02, .18, .5) - .3 * pulse(click, .5, .62, .8));
    // One teeters on the others' shoulders, catching itself each time it tips.
    const teeter = h * (10 * wave(t, P) + 3 * wave(t, P / 2, .15));
    pose(one, { x: .6 * x + .5 * h * wave(t, P, .25), y: (.5 * y - 1.1 * near) * (1 - leap) + 1.5 * hold - 3 * leap, turn: 7 * x + teeter + 16 * spin, cx: 12, cy: 10 });
    // Two leans away to the left and back, a beat after one tips.
    pose(two, { x: .4 * x + 1 * hold - 1.4 * scatter, y: .3 * y, turn: -h * (5 + 5 * wave(t, P, -.12)) + 3 * x - 10 * scatter, cx: 6, cy: 22 });
    // Three bobs late, always a little behind the argument.
    pose(three, { x: .4 * x - 1 * hold + 1.4 * scatter, y: .3 * y - .9 * h * (.5 + .5 * wave(t, P, -.6)), turn: 3 * x + 3 * h * wave(t, P, -.4) + 10 * scatter, cx: 18, cy: 22 });
  };
};

export const Nut: Drawing = root => {
  const nut = part(root, "g");
  const shell = path(nut, "M16.847 5.847 20 9a7.23 7.23 0 0 1 1.551 7.516C21.241 17.352 21 17.932 21 19v1a1 1 0 0 1-1 1h-1c-1.069 0-1.648.242-2.485.552A7.2 7.2 0 0 1 9.002 20l-3.155-3.153");
  const cap = part(nut, "g");
  const leaf = part(cap, "g");
  path(leaf, "M18.21 5.43c-1.71.69-5.07 1.07-6.71 1.07.46 1.38.91 2.74.61 4.88a.88.88 0 0 1-.73.74c-1.78.28-3.54-.17-4.88-.62 0 1.64-.38 5-1.07 6.71-.21.52-.82.55-1.17.12A10 10 0 0 1 18.33 4.26c.43.35.4.97-.12 1.17");
  const stem = path(leaf, "");
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flip = free * pop(click);
    const rattle = free * ring(click, 3.5);
    // The shell rocks like something heavy inside is rolling, the cap a beat behind.
    const rock = h * (7 * wave(t, P) + 2 * wave(t, P / 2, .2));
    pose(nut, { x: .6 * x, y: .6 * y, turn: rock + 4 * x - 3 * y, cx: 15, cy: 15 });
    pose(shell, { x: -.5 * hold, y: -.5 * hold, turn: 4 * rattle, cx: 15, cy: 15 });
    pose(cap, { x: .35 * hold, y: .35 * hold, turn: -9 * flip, cx: 5.6, cy: 18.2 });
    pose(leaf, { turn: 6 * h * wave(t, P / 2, -.15) + 3 * rattle, cx: 11.5, cy: 11.5 });
    // The stem tugs out along the diagonal and its hook curls toward you.
    const tug = h * (.45 + .45 * wave(t, P / 2, -.4)) + .3 * near + .6 * flip - .3 * hold;
    const mx = 3 - .707 * tug, my = 3 - .707 * tug;
    const a = rad(28 * near + 18 * x - 10 * y + 16 * h * wave(t, P / 2, -.55) - 20 * hold + 30 * rattle);
    set(stem, { d: `M4.93 4.93L${pt(mx, my)}A.7 .7 0 0 1 ${pt(mx + Math.sin(a), my - Math.cos(a))}` });
  };
};

const OCT = cubic("M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z");

export const Octagon: Drawing = root => {
  const edge = path(root, "");
  const P = 2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jolt = free * pop(click);
    const rock = free * ring(click, 2);
    // One side's worth of turn per click. An eighth turn looks the same, so the step
    // simply completes sooner as the hover fades and wraps to rest unseen.
    const ph = phase(t, P / 2);
    // Below a sliver of hover the step stops altogether, so a held or idle outline never
    // catches a one-millisecond half turn.
    const span = .38 * h;
    let step = span < .02 ? 0 : ramp(ph, 0, span);
    if (step >= 1) step = 0;
    const settle = h * pulse(ph, .26, .42, .72);
    const wind = h * pulse(ph, .6, .9, 1);
    const turn = 45 * step + 5 * settle - 5 * wind + 5 * x - 3 * y + 3 * near + 8 * rock;
    // Corners poke out after each click and settle late. Pressure pulls the flats in.
    const corner = .045 * settle + .03 * hold - .02 * jolt;
    const scale = 1 - .08 * hold + .1 * jolt;
    const c = Math.cos(rad(turn)), s = Math.sin(rad(turn));
    set(edge, {
      d: draw(OCT, (px, py) => {
        const ux = px - 12, uy = py - 12, len = Math.hypot(ux, uy) || 1;
        const rx = ux * c - uy * s, ry = ux * s + uy * c;
        const phi = Math.atan2(ry, rx) - rad(turn);
        const k = scale * (1 - corner * Math.cos(8 * phi) + .05 * (x * rx + y * ry) / len);
        return [12 + rx * k + .4 * x, 12 + ry * k + .4 * y];
      })
    });
  };
};

// Moons sit on a 10 unit ring at -45 and 135 degrees. Each arc touches the leading
// moon and stops short of the other, so the pair is symmetric under a half turn.
export const Orbit: Drawing = root => {
  const arcs = [path(root, ""), path(root, "")];
  const core = part(root, "circle", { cx: 12, cy: 12, r: 3 });
  const moons = [part(root, "circle", { r: 2 }), part(root, "circle", { r: 2 })];
  const P = 2.4;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const throb = free * pop(click);
    // Exchange places, hang there for a beat, then swing home. A second
    // squeeze can stop either swing without having to rush to the other end.
    const trade = 180 * (1 - (1 - clamp(click / .42)) ** 2 - ramp(click, .48, 1));
    const sling = 74 + remainingTurn(hold) * (trade - 74);
    const R = 10 - 1.5 * hold + .4 * throb;
    const rot = 9 * h * wave(t, P, -.2);
    const sw = 22 * h * wave(t, P), lag = 22 * h * wave(t, P, -.07);
    // Offsets depend on where a moon is, so swapped moons paint the same picture.
    const at = (k: number, swing: number) => {
      const base = -45 + 180 * k + sling + rot, b = rad(base);
      return base + swing * Math.cos(rad(base + 45)) + 14 * (-x * Math.sin(b) + y * Math.cos(b));
    };
    const ang = [at(0, sw), at(1, sw)], late = [at(0, lag), at(1, lag)];
    ang.forEach((deg, k) => {
      const b = rad(deg), out = .99 * R + .8 * (x * Math.cos(b) + y * Math.sin(b)) + .3 * near;
      set(moons[k], { cx: r3(12 + out * Math.cos(b)), cy: r3(12 + out * Math.sin(b)), r: r3(2 - .2 * hold + .2 * throb) });
      const a0 = deg + 11.52;
      let a1 = late[1 - k] - 35.02;
      while (a1 < a0) a1 += 360;
      while (a1 - a0 > 360) a1 -= 360;
      // Two halves, so a span near 180 degrees can never flip to the other side when rounded.
      const on = (deg: number) => pt(12 + R * Math.cos(rad(deg)), 12 + R * Math.sin(rad(deg)));
      const A = `A${r3(R)} ${r3(R)} 0 0 1 `;
      set(arcs[k], { d: `M${on(a0)}${A}${on((a0 + a1) / 2)}${A}${on(a1)}` });
    });
    // The centre pulses each time the moons pass their old places.
    set(core, { cx: r3(12 + .35 * x), cy: r3(12 + .35 * y), r: r3(3 + .4 * h * (.5 - .5 * Math.cos(4 * Math.PI * t / P)) - .4 * hold + 1 * throb) });
  };
};

const BEAK = cubic("M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025");
const WING = cubic("m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009");
const BODY = cubic("m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027");

export const Origami: Drawing = root => {
  const beak = path(root, "");
  const wing = path(root, "");
  const body = path(root, "");
  const P = 2.2;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const snap = free * pop(click);
    const flick = free * ring(click, 3);
    // The wing creases open to read the letter, the head fold tucks a beat later.
    const open = h * (.5 + .5 * wave(t, P, -.2));
    const tuck = h * (.5 + .5 * wave(t, P, -.42));
    // The wing swings open about its root on the base. Folding narrows it toward the crease.
    const lift = rad(-5 * open - 3 * near + 3 * x + 3 * y - 4.5 * snap + 2 * hold + 5 * flick);
    const f = 1 - .25 * hold + .12 * snap;
    const lc = Math.cos(lift), ls = Math.sin(lift);
    const neck = (px: number, py: number): [number, number] => {
      const w = clamp((12.5 - py) / 8.5);
      return [px + w * (.9 * x + .4 * h * wave(t, P, -.5)), py + w * (.8 * y - .4 * near + .5 * hold)];
    };
    // The fold narrows toward the inner crease while the root stays pinned on the base.
    const wingAt = (px: number, py: number): [number, number] => {
      const pin = clamp(Math.hypot(px - 12, py - 21) / 5);
      const perp = (py - px) / Math.SQRT2, fold = pin * (f - 1) * perp / Math.SQRT2;
      const qx = px - fold - 12, qy = py + fold - 21;
      return [12 + qx * lc - qy * ls + .4 * pin * x, 21 + qx * ls + qy * lc + .4 * pin * y];
    };
    set(wing, { d: draw(WING, wingAt) });
    // The head fold slides up the body crease, its far corner drawing in.
    const g = .45 * tuck + .4 * hold - .3 * snap;
    set(beak, {
      d: draw(BEAK, (px, py) => {
        const side = clamp(px - 12), tip = clamp((py - 4.5) / 4.3);
        return neck(px + side * ((1 - tip) * -(px - 12) * .3 * g - tip * .49 * 1.6 * g), py - side * tip * .87 * 1.6 * g);
      })
    });
    // The tail point flutters quickly, a tiny paper tremor.
    const flutter = .5 * h * (wave(t, P / 4, .1) - .7) + .25 * h * wave(t, P, .3) - .4 * hold + .8 * flick;
    set(body, {
      d: draw(BODY, (px, py) => {
        const w = clamp((8.5 - px) / 4) * clamp((py - 16.5) / 1.5);
        const [nx, ny] = neck(px, py);
        const own: [number, number] = [nx + w * (.5 * flutter + .6 * x), ny - w * (flutter - .7 * y)];
        // The tail crease runs to the wing edge and keeps meeting it as the wing folds.
        if (Math.abs(py - 17.03) > .05 || px < 3.88) return own;
        const u = clamp((px - 3.881) / 4.165), [ex, ey] = wingAt(8.046, 17.046);
        return [own[0] + u * (ex - own[0]), own[1] + u * (ey - own[1])];
      })
    });
  };
};

const HEAD = cubic("M2 14.5C2 19.47 6.48 22 12 22s10-2.53 10-7.5a10 10 0 0 0-1.3-4.83 4.5 4.5 0 1 0-7.05-5.5 8 8 0 0 0-3.3 0 4.5 4.5 0 1 0-7.04 5.5A10 10 0 0 0 2 14.5");
const INNER = [cubic("M6.099 6.599a8 8 0 0 1 .5-.5"), cubic("M17.902 6.599a8 8 0 0 0-.5-.5")];
// Ear circles and the direction they stand out from the head, left then right.
const EAR = [[6.83, 6.92, -.65, -.76], [17.18, 6.92, .65, -.76]];

export const Panda: Drawing = root => {
  const head = path(root, "");
  const inner = INNER.map(() => path(root, ""));
  const eyes = [path(root, ""), path(root, "")];
  const nose = path(root, "M11.25 17.25h1.5L12 18z");
  const P = 2.6;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const pop1 = free * pop(click);
    const flap = free * ring(click, 2.5);
    const ph = phase(t, P);
    // Slow chewing on nothing, four bites a loop.
    const chew = h * (.5 - .5 * Math.cos(2 * Math.PI * 4 * t / P));
    // Each ear twitches twice in its own half of the loop.
    const twitch = [h * (pulse(ph, .5, .55, .64) + .6 * pulse(ph, .64, .69, .8)), h * (pulse(ph, 0, .05, .14) + .6 * pulse(ph, .14, .19, .3))];
    // The right eye droops first, then the left, each snapping awake.
    const droop = [h * pulse(ph, .4, .75, .84) + hold, h * pulse(ph, .1, .45, .54) + hold];
    const ears = EAR.map(([, , ux], k) => ({
      turn: rad(ux > 0 ? 1 : -1) * (18 * twitch[k] + 7 * h * wave(t, P / 2, k ? .5 : 0) + 10 * x * (ux > 0 ? 1 : -1) - 4 * hold + 16 * flap * (k ? 1 : -1)),
      lift: .7 * near - 1 * y + .5 * twitch[k] - .5 * hold
    }));
    const move = (px: number, py: number): [number, number] => {
      let mx = px, my = py;
      EAR.forEach(([cx, cy, ux, uy], k) => {
        const w = clamp(((px - cx) * ux + (py - cy) * uy) / 4.5) ** 2;
        if (!w) return;
        const a = ears[k].turn * w, c = Math.cos(a), s = Math.sin(a);
        mx += (cx + (px - cx) * c - (py - cy) * s - px) + w * ears[k].lift * ux;
        my += (cy + (px - cx) * s + (py - cy) * c - py) + w * ears[k].lift * uy;
      });
      // Pressure squashes the cheeks wide and pushes the crown down.
      const cheek = clamp(1 - Math.abs(py - 15.5) / 7);
      mx += (px - 12) * .1 * hold * cheek + .3 * x;
      my += .25 * y + .08 * hold * (15 - py) * clamp((15 - py) / 4) + .7 * chew * clamp((py - 18) / 4);
      return [mx, my];
    };
    set(head, { d: draw(HEAD, move) });
    inner.forEach((node, k) => set(node, { d: draw(INNER[k], move) }));
    const gx = .7 * x, gy = .8 * y - .4 * hold;
    eyes.forEach((node, k) => {
      const side = k ? 1 : -1;
      const len = 2.828 * (1 - .25 * droop[k] + .3 * pop1);
      const a = rad(k ? 45 : 135) + side * rad(14 * droop[k] + 4 * pop1);
      const sx = (k ? 15 : 9) + gx + side * .3 * pop1, sy = 12 + gy + .25 * droop[k];
      set(node, { d: `M${pt(sx, sy)}L${pt(sx + len * Math.cos(a), sy + len * Math.sin(a))}` });
    });
    pose(nose, { x: gx + .25 * h * wave(t, P / 4, .25), y: .5 * gy + .7 * chew + .3 * hold, cx: 12, cy: 17.5 });
  };
};

const CANOPY = cubic("M20.425 5.299a10 10 0 0 0-16.941 9.78c.183.563.843.774 1.355.478L20.16 6.711c.512-.296.66-.973.264-1.413");

export const Parasol: Drawing = root => {
  const stand = part(root, "g");
  path(stand, "M12.5 11.134 18.196 21");
  const canopy = path(stand, "");
  const sand = path(root, "");
  const P = 2.4;
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const snap = free * pop(click);
    const flap = free * ring(click, 2.5);
    // The pole sways from the sand a moment behind the canopy's twirl.
    pose(stand, { turn: 4 * h * wave(t, P, -.12) + 4 * x - 1.5 * y - 3 * flap, cx: 18.196, cy: 21 });
    // Rim and axis directions of the canopy, which opens about the pole top.
    const ax = 12.5, ay = 11.134, ux = .866, uy = -.5, vx = -.5, vy = -.866;
    const f = 1 - .45 * hold + .18 * snap + .07 * flap, g = 1 + .2 * near + .14 * hold - .08 * snap;
    const tilt = rad(12 * x - 8 * y + 4 * near + 6 * h * wave(t, P, .1) + 2.5 * h * wave(t, P / 3, .3) - 6 * hold + 4 * flap);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    set(canopy, {
      d: draw(CANOPY, (px, py) => {
        let a = (px - ax) * ux + (py - ay) * uy, b = (px - ax) * vx + (py - ay) * vy;
        // A ripple runs round the dome as it twirls.
        if (b > 0) {
          const psi = Math.atan2(b, a), len = Math.hypot(a, b);
          const dr = .55 * h * Math.sin(psi) * Math.sin(3 * psi - 2 * Math.PI * t / P);
          a += dr * a / len; b += dr * b / len;
        }
        a *= f; b *= g;
        const wx = a * ux + b * vx, wy = a * uy + b * vy;
        return [ax + wx * c - wy * s, ay + wx * s + wy * c];
      })
    });
    // Sand ripples run away from the pole. Ends stay put.
    const amp = .6 * h * (1 - .2 * hold) + .7 * snap;
    let d = "M21 21";
    for (let i = 1; i <= 12; i++) {
      const px = 21 - 1.5 * i, env = Math.sin(Math.PI * i / 12);
      const py = 21 + amp * env * Math.sin(2 * Math.PI * (px / 6 + t / P + .25 * flap));
      d += `L${pt(px, py)}`;
    }
    set(sand, { d });
  };
};
