import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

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

// The same reply starting a little later, for the part that answers the leader.
const late = (click: number, delay: number) => pop(clamp((click - delay) / (1 - delay)));

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const pt = (px: number, py: number) => `${r3(px)} ${r3(py)}`;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
const rad = (deg: number) => deg * Math.PI / 180;
const S = Math.SQRT1_2;

function spin(px: number, py: number, cx: number, cy: number, deg: number): [number, number] {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c];
}

type Seg = { c: string; v: number[]; from: [number, number] };

// Parse a Lucide path into absolute M, L, C, A and Z segments so its points can be moved.
function absolute(d: string) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const segs: Seg[] = [];
  let i = 0, cmd = "", px = 0, py = 0, sx = 0, sy = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? px : 0, oy = rel ? py : 0, from: [number, number] = [px, py];
    if (C === "Z") { segs.push({ c: "Z", v: [], from }); px = sx; py = sy; continue; }
    if (C === "M") { px = ox + num(); py = oy + num(); sx = px; sy = py; segs.push({ c: "M", v: [px, py], from }); cmd = rel ? "l" : "L"; continue; }
    if (C === "L") { px = ox + num(); py = oy + num(); segs.push({ c: "L", v: [px, py], from }); continue; }
    if (C === "H") { px = (rel ? px : 0) + num(); segs.push({ c: "L", v: [px, py], from }); continue; }
    if (C === "V") { py = (rel ? py : 0) + num(); segs.push({ c: "L", v: [px, py], from }); continue; }
    if (C === "C") {
      const v = [ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num()];
      px = v[4]; py = v[5]; segs.push({ c: "C", v, from }); continue;
    }
    if (C === "A") {
      const v = [num(), num(), num(), num(), num(), ox + num(), oy + num()];
      px = v[5]; py = v[6]; segs.push({ c: "A", v, from }); continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return segs;
}

// Move every point. Arc radii follow their chord so a bend never balloons a corner.
function warp(segs: Seg[], move: (px: number, py: number) => [number, number], radius = (r: number, _k: number) => r) {
  let d = "", k = 0;
  for (const { c, v, from } of segs) {
    if (c === "Z") d += "Z";
    else if (c === "A") {
      const a = move(...from), b = move(v[5], v[6]);
      const was = Math.hypot(v[5] - from[0], v[6] - from[1]) || 1, now = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const f = now / was;
      d += `A${r3(radius(v[0], k) * f)} ${r3(radius(v[1], k) * f)} ${v[2]} ${v[3]} ${v[4]} ${pt(...b)}`;
      k++;
    } else {
      const out: string[] = [];
      for (let j = 0; j < v.length; j += 2) out.push(pt(...move(v[j], v[j + 1])));
      d += c + out.join(" ");
    }
  }
  return d;
}

const CROWN = "M13.248 9.998A4.5 4.5 0 0 0 11.75 8.6V8a1 1 0 0 0-7.5 0 4.9 4.9 0 0 0 2.25 9H8";

export const Park: Drawing = root => {
  const bench = part(root, "g");
  path(bench, "M12 18h10");
  path(bench, "m15 14-2 6");
  path(bench, "m19 14 2 6");
  path(bench, "M21 14h-8");
  const tree = part(root, "g");
  const crown = part(tree, "g");
  path(crown, CROWN);
  path(tree, "M8 20v-5.922a2 2 0 0 0-.586-1.414L6.5 11.75");
  path(tree, "M9.205 12.795 8 14");
  const sun = part(root, "circle", { cx: 19, cy: 6, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const spring = free * pop(click);
    const shake = free * ring(click, 2.5);
    const hop = free * late(click, .12);
    // The tree leans over the bench to shade it, then the crown sways in the breeze a beat behind.
    const sway = h * wave(t, 2.4, -.1);
    pose(tree, { x: .35 * x, turn: 3 * near + 3 * x + 1.5 * h * wave(t, 2.4) + 2 * hold, cx: 8, cy: 20 });
    pose(crown, {
      y: .15 * y - .5 * near + 1.3 * hold - 1.5 * spring,
      turn: 8 * sway + 3 * h * wave(t, .8, .2) + 7 * shake,
      sx: 1 + .05 * spring, sy: 1 - .1 * hold + .1 * spring,
      cx: 8, cy: 16
    });
    // The bench rocks from leg to leg with a little lift, and squats or hops on contact.
    const rock = h * wave(t, 1.2, -.3);
    pose(bench, {
      x: .6 * x, y: .5 * y - .35 * h * (.5 - .5 * wave(t, 1.2, .2)) - 1.6 * hop + .3 * hold,
      turn: 6 * rock + 2 * x + 3 * shake, sy: 1 - .18 * hold, cx: 14, cy: 20
    });
    // The sun drifts slowly along its arc and peeks toward the pointer.
    const drift = h * wave(t, 2.4, .25);
    set(sun, { cx: r3(19 + .7 * x + .6 * drift), cy: r3(6 + .7 * y - .9 * h * (wave(t, 2.4, .5) + 1) / 2 - .4 * near - .8 * spring) });
  };
};

const PENTAGON = absolute("M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z");

export const Pentagon: Drawing = root => {
  const shape = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const lift = free * pop(click);
    const waddle = free * ring(click, 3);
    // The roof point reaches up for a visitor, then the walls spread to make room and draw back in.
    const reach = h * (.5 - .5 * wave(t, 2, .25));
    const spread = h * wave(t, 2, -.05);
    const lean = 1.4 * x + 1.1 * h * wave(t, 1, .1);
    const apex = .9 * near + 1.6 * reach - .5 * y - 2.4 * hold + 2.3 * lift;
    set(shape, {
      d: warp(PENTAGON, (px, py) => {
        const up = clamp((14 - py) / 12), low = clamp((py - 8) / 13);
        const side = (px - 12) / 10;
        const dx = lean * up * up + side * low * (1.6 * spread + .8 * hold - .5 * lift) - .8 * waddle * low;
        const dy = -apex * up * up - .9 * reach * up + .3 * y * low + 1.2 * waddle * side * low + .4 * hold * up;
        return [px + dx + .3 * x, py + dy];
      })
    });
  };
};

export const Person: Drawing = root => {
  const torso = path(root, "");
  const legs = path(root, "");
  const arms = path(root, "");
  const head = part(root, "circle", { r: 1, fill: "currentColor" });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jump = free * pop(click);
    const fling = free * pulse(click, 0, .16, .7);
    const land = free * late(click, .08);
    // Marching home to a song. Feet lift in turn, arms swing against them and the head bobs on each step.
    const step = wave(t, 1.6);
    const right = 1.4 * h * ((1 + step) / 2) ** 2, left = 1.4 * h * ((1 - step) / 2) ** 2;
    const bob = .35 * h * (.5 - .5 * wave(t, .8, .25));
    const by = 1.7 * hold - 2 * jump + bob + .3 * y;
    const gx = .45 * x;
    const hip: [number, number] = [12 + gx, 14 + by + .2 * hold];
    const feet = -1.2 * land;
    const rf: [number, number] = [15 + gx * .4 + .3 * right, 21 - right + feet], lf: [number, number] = [9 + gx * .4 - .3 * left, 21 - left + feet];
    const rk: [number, number] = [rf[0] - .578, rf[1] - 1.734], lk: [number, number] = [lf[0] + .422, lf[1] - 1.734];
    // Knees bow outward as the body sinks.
    const bend = 26.6 / (1 + 3.5 * hold + 2 * clamp(jump));
    set(legs, { d: `M${pt(...rf)}L${pt(...rk)}A${r3(bend)} ${r3(bend)} 0 0 0 ${pt(...hip)}A${r3(bend)} ${r3(bend)} 0 0 0 ${pt(...lk)}L${pt(...lf)}` });
    const sh: [number, number] = [12 + gx, 8 + by];
    set(torso, { d: `M${pt(...sh)}V${r3(hip[1])}` });
    // Arms swing opposite the legs and fling overhead on release.
    const swing = 27 * h * step + 8 * x;
    // An arm swinging in toward the torso eases off before it closes the notch beside the raised leg.
    const toward = (a: number) => a <= 10 ? a : 10 + 6 * Math.tanh((a - 10) / 6);
    const la = -toward(-(swing + 62 * fling - 10 * hold)), ra = toward(swing - 62 * fling + 10 * hold);
    const lh = spin(sh[0] - 5, sh[1] + 5, sh[0], sh[1], la);
    const rh = spin(sh[0] + 5, sh[1] + 5, sh[0], sh[1], ra);
    const lc = spin(sh[0] - 2.585, sh[1], sh[0], sh[1], .5 * (la + 10 * hold));
    const rc = spin(sh[0] + 2.585, sh[1], sh[0], sh[1], .5 * (ra - 10 * hold));
    set(arms, { d: `M${pt(...lh)}C${pt(...lh)} ${pt(...lc)} ${pt(...sh)}C${pt(...rc)} ${pt(...rh)} ${pt(...rh)}` });
    set(head, { cx: r3(12 + gx + .8 * x + .3 * h * wave(t, 1.6, .1)), cy: r3(4 + by - .4 * bob + .5 * y - .3 * near) });
  };
};

export const Pill: Drawing = root => {
  const upper = path(root, "");
  const lower = path(root, "");
  const seam = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const part2 = free * pop(click);
    const twist = free * pulse(click, 0, .14, .62);
    const wob = free * ring(click, 2);
    // The capsule rolls along its length while the two halves take turns puffing up to win the argument.
    const roll = h * wave(t, 2.2);
    const argue = h * wave(t, 2.2, .25);
    const along = (x - y) * S, across = (x + y) * S;
    const L = 7.071 - 1.6 * hold + .4 * part2;
    const r1 = 4.95 + .6 * argue + .45 * hold - .2 * near, r2 = 4.95 - .6 * argue + .45 * hold - .2 * near;
    const s = 1.1 * along + 1.3 * h * wave(t, 2.2, .1) + .4 * near;
    const tilt = -45 + 7 * roll + 5 * across + 6 * wob;
    const cx = 12 + .6 * x + 1.3 * roll * S, cy = 12 + .6 * y - 1.3 * roll * S;
    const rs = r1 + (r2 - r1) * (s + L) / (2 * L);
    // Release splits the halves apart along the axis and twists them opposite ways about the seam.
    const gap = 1.4 * part2, turn = 16 * twist;
    const frame = (a: number, b: number, side: number): [number, number] => {
      const ang = rad(tilt + side * turn);
      const ux = Math.cos(ang), uy = Math.sin(ang);
      const ox = cx + Math.cos(rad(tilt)) * (s + side * gap / 2), oy = cy + Math.sin(rad(tilt)) * (s + side * gap / 2);
      return [ox + (a - s) * ux - b * uy, oy + (a - s) * uy + b * ux];
    };
    const up = (a: number, b: number) => pt(...frame(a, b, 1)), dn = (a: number, b: number) => pt(...frame(a, b, -1));
    set(upper, { d: `M${up(s, rs)}L${up(L, r2)}A${r3(r2)} ${r3(r2)} 0 1 0 ${up(L, -r2)}L${up(s, -rs)}` });
    set(lower, { d: `M${dn(s, -rs)}L${dn(-L, -r1)}A${r3(r1)} ${r3(r1)} 0 1 0 ${dn(-L, r1)}L${dn(s, rs)}` });
    set(seam, { d: `M${up(s, -rs)}L${up(s, rs)}` });
  };
};

const TUBE = absolute("m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12");
const BULB = absolute("m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z");

export const Pipette: Drawing = root => {
  const body = part(root, "g");
  const barrel = part(body, "g");
  const tube = path(barrel, "");
  const drop = path(barrel, "");
  const bulb = path(body, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const puff = free * pop(click);
    const flick = free * ring(click, 2.5);
    // Squeezing the bulb ever so slowly, then a drop gathers at the tip. Twice per loop, counted.
    const p = phase(t, 2.4);
    const squeeze = h * (pulse(p, 0, .3, .5) + pulse(p, .5, .8, 1));
    const drip = h * (pulse(p, .2, .4, .5) + pulse(p, .7, .9, 1));
    const swell = Math.max(-.5, .3 * near - .6 * squeeze - .7 * hold + .6 * puff + .3 * h * wave(t, 1.2, .5) * (1 - squeeze));
    const bend = 1.4 * (x + y) * S;
    set(bulb, {
      d: warp(BULB, (px, py) => {
        const a = ((px - 16.5) - (py - 7.5)) * S, b = ((px - 16.5) + (py - 7.5)) * S;
        if (a <= 0) return [px, py];
        const k = a / 4.81;
        const b2 = b * (1 + swell * k) + bend * k, a2 = a * (1 + .1 * swell);
        return [16.5 + (a2 + b2) * S, 7.5 + (b2 - a2) * S];
      })
    });
    // The barrel telescopes as the bulb squeezes, and its tip trembles.
    const slide = .9 * squeeze + .5 * drip + .5 * hold - .3 * puff;
    const tremble = h * (.38 * wave(t, 2.4 / 9) + .18 * wave(t, 2.4 / 13, .3));
    const dx = -slide * S + tremble, dy = slide * S + tremble;
    // Distance down the barrel axis. The collar end stays seated, the nozzle telescopes.
    set(tube, { d: warp(TUBE, (px, py) => { const w = clamp((py - px + 3) / 4); return [px + w * dx, py + w * dy]; }) });
    const fall = .7 * drip + .3 * hold;
    set(drop, { d: `M${pt(2 + dx - fall * S, 22 + dy + fall * S)}l${pt(.414 + .3 * drip, -.414 - .3 * drip)}` });
    pose(barrel, { turn: 9 * flick, cx: 13.5, cy: 10.5 });
    pose(body, { x: .5 * x, y: .5 * y, turn: -3 * hold, cx: 13.5, cy: 10.5 });
  };
};

const SLICE = absolute("M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z");
const CRUST = absolute("M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12");
const PEPPERONI = absolute("M18.8 9.3a1 1 0 0 0 2.1 7.7");

export const Pizza: Drawing = root => {
  const slice = path(root, "");
  const crust = path(root, "");
  const pepperoni = path(root, "");
  const dot1 = path(root, "");
  const dot2 = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const flip = free * ring(click, 1.6);
    const jump = free * late(click, .1);
    const p = phase(t, 2.2);
    // Auditioning. The tip curls up, wiggles, then droops in disappointment near the end of the loop.
    const droop = h * pulse(p, .55, .75, 1);
    const curl = 1.1 * near + .9 * h * wave(t, 1.1) * (1 - droop) - 2.2 * droop + 3.2 * flip - .6 * hold;
    const ripple = h * wave(t, 2.2 / 3);
    const flat = hold;
    const against = .75 * Math.min(0, (x - y) * S) * S, gx = x - against, gy = y + against;
    const bendAt = (px: number, py: number): [number, number] => {
      const s = clamp(((px + py) / 2 - 9) / 12.35);
      const k = s * s;
      // Up-right is the curl, the gaze steers the tip and pressure pulls it toward the crust.
      return [px + k * (curl * S + 1.4 * gx) - 1.2 * flat * k * S, py + k * (-curl * S + 1.4 * gy) - 1.2 * flat * k * S];
    };
    set(slice, { d: warp(SLICE, bendAt, (r, i) => i === 2 ? r * (1 + .3 * ripple + .7 * flat) : r) });
    set(crust, { d: warp(CRUST, bendAt, r => r * (1 - .28 * ripple + .8 * flat)) });
    // Toppings shuffle in little circles and leap on release.
    const hop = (1.3 * jump) * S;
    const dot = (node: SVGElement, ax: number, ay: number, dx: number, dy: number, ph: number) => {
      // Pressed flat, the toppings slide a touch toward the tip, away from the straightening crust.
      const mx = .5 * h * wave(t, 2.2 / 2, ph) + .2 * flat, my = .5 * h * wave(t, 2.2 / 2, ph + .25) + .2 * flat;
      const [bx, by] = bendAt(ax, ay);
      set(node, { d: `M${pt(bx + mx + hop, by + my - hop - .4 * jump)}l${pt(dx, dy)}` });
    };
    dot(dot1, 12, 14, -1, 1, 0);
    dot(dot2, 13.75, 18.25, -1.25, 1.42, .5);
    set(pepperoni, { d: warp(PEPPERONI, (px, py) => { const [bx, by] = bendAt(px, py); return [bx + .4 * h * wave(t, 2.2 / 2, .7), by - .6 * jump]; }) });
  };
};

export const Podium: Drawing = root => {
  const sides = path(root, "");
  const centre = path(root, "");
  const one = path(root, "M12 6V2h-1");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const shoot = free * pop(click);
    const hop = free * late(click, .12);
    const twang = free * ring(click, 2);
    // Applause. The middle step rises first and the side steps answer in turn, left then right.
    const rise = (lag: number) => h * (.5 - .5 * wave(t, 1, -lag));
    // A downward gaze only damps the approach lift of the winner, never cancels it.
    const dc = -1.8 * rise(0) + .35 * y - .15 * Math.abs(y) + 1.6 * hold - 2.2 * shoot - .6 * near;
    const dl = -1.5 * rise(.15) + .4 * x + .5 * y + 1.1 * hold + .7 * shoot;
    // Third place always stays visibly below second, whatever the gaze or timing.
    const dr = Math.max(-1.3 * rise(.3) - .35 * x + .5 * y + 1.1 * hold + .5 * shoot, dl - 1.25);
    set(centre, { d: `M9 21V${r3(11 + dc)}a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V21` });
    set(sides, { d: `M9 ${r3(15 + dl)}a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V${r3(17 + dr)}a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1` });
    // The numeral rides the middle block, bouncing three times a loop and tipping toward the pointer.
    const bounce = -1.3 * h * (.5 - .5 * wave(t, 2 / 3, .3));
    // It leads on its own: a lift on approach that no gaze cancels, then a tilt toward the pointer.
    pose(one, { y: dc + bounce - 1.3 * hop - .7 * clamp(near + y), turn: 11 * x + 3 * near + 10 * h * wave(t, 2, .1) + 14 * twang - 8 * hold, cx: 12, cy: 6 });
  };
};

const PALM = absolute("M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15");

export const Pointer: Drawing = root => {
  const hand = part(root, "g");
  path(hand, "M22 14a8 8 0 0 1-8 8");
  const ringF = path(hand, "");
  const middle = path(hand, "");
  const index = path(hand, "");
  const palm = path(hand, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jab = free * pop(click);
    const p = phase(t, 1.8);
    // The index taps the air twice per loop while the curled fingers drum behind it.
    const tap = h * (pulse(p, 0, .08, .24) + pulse(p, .5, .58, .74));
    const drum = (lag: number) => h * pulse(phase(t - lag * 1.8, 1.8), .2, .3, .45) + h * pulse(phase(t - lag * 1.8, 1.8), .7, .8, .95);
    const ripple = (lag: number) => free * pulse(click, .1 + lag, .25 + lag, .5 + lag);
    const reach = 1.1 * near - .4 * y + 1.2 * tap - 2.3 * hold + 1.8 * jab;
    const lean = 1.1 * x - .9 * tap + .6 * h * wave(t, 1.8, .2);
    set(index, { d: `M10 9.5L${pt(10 + lean, 4 - reach)}A2 2 0 0 0 ${pt(6 + lean, 4 - reach)}L6 14` });
    const dm = Math.min(.6, -1.3 * drum(0) + .5 * hold - 1 * ripple(0)), dr = Math.min(.6, -1.3 * drum(.08) + .5 * hold - 1 * ripple(.08));
    set(middle, { d: `M14 10V${r3(9 + dm)}A2 2 0 0 0 10 ${r3(9 + dm)}v1` });
    set(ringF, { d: `M18 11V${r3(10 + dr)}A2 2 0 0 0 14 ${r3(Math.min(10, 10 + dr))}` });
    // The thumb wags under the palm.
    const wag = 14 * h * wave(t, .9) - 8 * hold + 10 * free * ring(click, 2);
    set(palm, { d: warp(PALM, (px, py) => px < 7.5 && py < 19.5 ? spin(px, py, 6.2, 19, wag) : [px, py]) });
    pose(hand, { x: .5 * x - .4 * jab, y: .5 * y - .4 * jab + .4 * hold, cx: 12, cy: 12 });
  };
};

const KERNELS: [number, number][] = [[18, 8], [18, 4], [14, 4], [10, 4], [6, 4], [6, 8]];
// Outward direction of each kernel, used to pick the one nearest the pointer.
const FACE: [number, number][] = [[1, 0], [.7, -.7], [0, -1], [-.7, -.7], [-1, 0]];
const TUB = absolute("M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z");

export const Popcorn: Drawing = root => {
  const tub = part(root, "g");
  const kernels = path(root, "");
  const left = path(tub, "");
  const right = path(tub, "");
  const cup = path(tub, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const jiggle = free * ring(click, 3);
    // Kernels pop one after another round the crown, right to left, applauding.
    const tilt = 7 * x + 7 * h * wave(t, 2, .1) + 2 * near * x;
    const ready = (1 - over) * free * (1 - pulse(click, 0, .2, .7));
    const dip = (.85 * clamp(y) - .4 * clamp(-y)) * ready;
    const rim = (px: number, py: number, w = 1) => spin(px, py + dip * w, 12, 8 + dip, tilt * w);
    const center = .5 * near * (1 - h) * free + .35 * clamp(y) * ready;
    const bulge = KERNELS.slice(0, 5).map((_, i) => {
      const look = clamp(FACE[i][0] * x + FACE[i][1] * y);
      const popIn = h * pulse(phase(t - i * .4, 2), 0, .09, .3);
      const burst = free * late(click, .05 * i);
      return 1 + (i === 2 ? center : 0) + .55 * look + 1.5 * popIn - .5 * hold + .9 * burst;
    });
    // The tub already carries a northward gaze, so the crown's own lean-in fades there.
    const lift = -.3 * clamp(near + y) - .3 * h * wave(t, 1, .2);
    // The crown sits on the tub's rim, so it follows the tub's squash, shift and jiggle.
    const sx = 1 + .05 * hold, sy = 1 - .06 * hold, ox = .3 * x, oy = .3 * y + .4 * hold, jt = 4 * jiggle;
    const onTub = (px: number, py: number) => spin(12 + (px - 12) * sx + ox, 22 + (py - 22) * sy + oy, 12 + ox, 22 + oy, jt);
    let d = `M${pt(...onTub(...rim(18, 8 + lift)))}`;
    for (let i = 0; i < 5; i++) {
      const [ax, ay] = KERNELS[i], [bx, by] = KERNELS[i + 1];
      const end = onTub(...rim(bx, by + lift));
      const ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI + tilt;
      d += `A${r3(2 * sx)} ${r3(2 * bulge[i])} ${r3(ang + jt)} 0 0 ${pt(...end)}`;
    }
    set(kernels, { d });
    // The rim follows the crown's tilt and the stripes sway beneath it.
    const sway = .9 * h * wave(t, 1, .35);
    set(cup, { d: warp(TUB, (px, py) => rim(px, py, clamp((12 - py) / 4))) });
    const [lx, ly] = rim(9 + sway, 8), [rx, ry] = rim(15 + sway, 8);
    set(left, { d: `M10 22L${pt(lx, ly)}` });
    set(right, { d: `M14 22L${pt(rx, ry)}` });
    pose(tub, { x: ox, y: oy, turn: jt, sx, sy, cx: 12, cy: 22 });
  };
};

const ICE = absolute("M18.6 14.4c.8-.8.8-2 0-2.8l-8.1-8.1a4.95 4.95 0 1 0-7.1 7.1l8.1 8.1c.9.7 2.1.7 2.9-.1Z");

export const Popsicle: Drawing = root => {
  const body = path(root, "");
  const stick = path(root, "m22 22-5.5-5.5");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const spring = free * pop(click);
    const flick = free * ring(click, 2.5);
    // Melting toward the radiator. The body sags, one corner drips lower, then it pulls itself together.
    const sag = h * (.5 - .5 * wave(t, 2.4));
    const corner = h * (.5 - .5 * wave(t, 2.4, -.12));
    const lean = -5 * x + 5 * y - 3 * near * x + 4 * sag + 3 * h * wave(t, 1.2, .3) - 3 * flick;
    const squash = hold - .9 * spring;
    set(body, {
      d: warp(ICE, (px, py) => {
        const s = clamp((31 - px - py) / 26);
        const side = clamp((py - px) / 7);
        // Squash pulls the far end toward the stick and widens the body across it.
        const along = 3.2 * squash * s, wide = .12 * squash * ((px - py) * S);
        let qx = px + along * S + wide * S, qy = py + along * S - wide * S;
        qy += 2.4 * sag * s * s + 2.2 * corner * side * s;
        qx -= .4 * corner * side * s;
        [qx, qy] = spin(qx, qy, 16.5, 16.5, lean);
        return [qx - .5 * x, qy - .5 * y];
      })
    });
    pose(stick, { turn: 16 * h * wave(t, .8, .2) + 16 * flick + 3 * x, cx: 16.5, cy: 16.5 });
  };
};
