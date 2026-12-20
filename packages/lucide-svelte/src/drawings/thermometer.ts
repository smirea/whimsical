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
const rad = (deg: number) => deg * Math.PI / 180;
const S = Math.SQRT1_2;
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
// A smooth periodic hump centred on c, narrower for a larger k. Never a hard stop at the seam.
const bump = (s: number, c: number, k: number) => ((1 + Math.cos(2 * Math.PI * (s - c))) / 2) ** k;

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
      // Arc flags may be packed together, as in "0 1 1-4 0".
      const v = [num(), num(), num()];
      for (let f = 0; f < 2; f++) {
        const tok = tokens[i];
        if (tok.length > 1 && /^[01]/.test(tok) && !tok.includes(".")) { v.push(Number(tok[0])); tokens[i] = tok.slice(1); }
        else v.push(num());
      }
      v.push(ox + num(), oy + num());
      px = v[5]; py = v[6]; segs.push({ c: "A", v, from }); continue;
    }
    throw new Error(`Unsupported path command ${cmd}`);
  }
  return segs;
}

// Move every point. Arc radii follow their chord so a bend never balloons a corner.
function warp(segs: Seg[], move: (px: number, py: number) => [number, number]) {
  let d = "";
  for (const { c, v, from } of segs) {
    if (c === "Z") d += "Z";
    else if (c === "A") {
      const a = move(...from), b = move(v[5], v[6]);
      const was = Math.hypot(v[5] - from[0], v[6] - from[1]) || 1, now = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const r = Math.abs(was - 2 * v[0]) < .004 ? now / 2 - .01 : v[0] * now / was;
      d += `A${r3(r)} ${r3(r)} ${v[2]} ${v[3]} ${v[4]} ${pt(...b)}`;
    } else {
      const out: string[] = [];
      for (let j = 0; j < v.length; j += 2) out.push(pt(...move(v[j], v[j + 1])));
      d += c + out.join(" ");
    }
  }
  return d;
}

export const Thermometer: Drawing = root => {
  const body = part(root, "g");
  const glass = path(body, "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2, s = phase(t, P);
    // The bulb fills with gossip first, the column shoots up to tell it, then slumps.
    const gossip = h * bump(s, .12, 5);
    const tell = h * bump(s, .36, 6);
    const slump = h * bump(s, .72, 4);
    const squeeze = free * pop(click);
    const R = 4 * (1 + .17 * gossip - .05 * tell + .06 * hold - .07 * squeeze);
    const stretch = 1 + .16 * tell - .14 * slump - .34 * hold + .17 * squeeze - .06 * near * y + .05 * h * wave(t, P / 6);
    // The bulb keeps its 4-unit neck. Its centre rises a little as it swells so the base stays put.
    const cy = 18 - .45 * (R - 4);
    const jy = cy - Math.sqrt(R * R - 4);
    const top = jy - 10.54 * stretch;
    set(glass, { d: `M14 ${r3(top)}V${r3(jy)}A${r3(R)} ${r3(R)} 0 1 1 10 ${r3(jy)}V${r3(top)}A2 2 0 0 1 14 ${r3(top)}` });
    // He hangs from the top and the bulb swings toward whoever is listening.
    const lean = -9 * x - 4 * h * wave(t, P, .3) + 3 * free * ring(click, 2);
    pose(body, { x: .3 * x, y: .5 * y + .35 * hold, turn: lean, cx: 12, cy: 3 });
  };
};

export const Tickets: Drawing = root => {
  const back = path(root, "");
  const front = part(root, "g");
  part(front, "rect", { x: 2, y: 8, width: 20, height: 13, rx: 2 });
  const dots = [path(front, ""), path(front, ""), path(front, "")];
  const BACK = absolute("m3.173 8.18 11-5a2 2 0 0 1 2.647.993L18.56 8");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.9, s = phase(t, P);
    // The front stub fans from its bottom-left corner. The back one follows late and sulky.
    const fan = (time: number) => h * (6 * wave(time, P) + 3 * wave(time, P / 2, .1));
    const flip = free * pulse(click, 0, .14, .42);
    const a = -2.5 * near - 2.2 * x + fan(t) - 9 * free * pop(click) + 1.5 * hold;
    // While the fan rests the back stub shuffles along in two steps and perks up, keeping the beat going.
    const shuffle = h * (bump(s, .36, 12) + bump(s, .47, 12));
    // The back one may lag behind the front but never sinks into its top edge, so a wedge of daylight stays.
    const lag = -5 * shuffle - 1.5 * near - 1.5 * x + fan(t - .22) - 4 * free * late(click, .15) + 1.5 * hold - a;
    const lagA = a + (lag > 0 ? 2.5 * Math.tanh(lag / 2.5) : lag);
    const fx = .4 * x, fy = -.7 * near + .45 * y + .6 * hold - 1.2 * free * pop(click);
    const sx = 1 - .3 * flip;
    const F = (px: number, py: number, angle: number): [number, number] => {
      const [qx, qy] = spin(12 + (px - 12) * sx, py, 2, 21, angle);
      return [qx + fx, qy + fy];
    };
    set(front, { transform: `translate(${r3(fx)} ${r3(fy)}) rotate(${r3(a)} 2 21) translate(12 0) scale(${r3(sx)} 1) translate(-12 0)` });
    // The back stub's feet ride the front's top edge, its peak lags and sinks flat when clamped.
    const slide = .7 * h * wave(t - .3, P) + 1.1 * shuffle - .3 * x;
    const sulk = 1 - .25 * hold + .25 * free * late(click, .2) + .4 * shuffle;
    set(back, {
      d: warp(BACK, (px, py) => {
        if (py > 7.9) {
          const ex = px + slide;
          const ey = ex < 4 ? 10 - Math.sqrt(Math.max(0, 4 - (ex - 4) ** 2)) : 8;
          return F(ex, ey, a);
        }
        return F(px + slide, 8 + (py - 8) * sulk, lagA);
      })
    });
    // Perforations flicker down the stub one after another, still touching both edges.
    const fl = (i: number) => h * Math.max(0, wave(t, P / 2, -i * .16)) ** 2;
    set(dots[0], { d: `M6 8V${r3(10 - 1.1 * fl(0) - .4 * hold)}` });
    const mid = 1 + .7 * fl(1) - .5 * hold, c = 14.5 + .3 * free * ring(click, 2);
    set(dots[1], { d: `M6 ${r3(c - mid / 2)}V${r3(c + mid / 2)}` });
    set(dots[2], { d: `M6 21V${r3(19 + 1.1 * fl(2) + .4 * hold)}` });
  };
};

const BARS = [
  "M9.414 5.414A2 2 0 0 0 10.828 6H19a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 4z",
  "M9.414 13.414a2 2 0 0 0 1.414.586H19a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 12z",
  "M9.414 21.414a2 2 0 0 0 1.414.586H19a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-8.172a2 2 0 0 0-1.414.586L8 20z"
].map(absolute);

export const Timeline: Drawing = root => {
  const dots = [4, 8, 12, 16, 20].map(cy => path(root, `M4 ${cy}h.01`));
  const bars = BARS.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.1, s = phase(t, P);
    // Top volunteers, bottom follows, the middle edges out, thinks better of it, then goes.
    const vol = [
      2.3 * h * bump(s, .12, 7),
      h * (.9 * bump(s, .52, 14) + 1.9 * bump(s, .78, 9) - .3 * bump(s, .64, 20)),
      2.3 * h * bump(s, .3, 7)
    ];
    const gaze = [.8 * near + x, .3 * x, .3 * x];
    BARS.forEach((bar, i) => {
      const shoot = free * late(click, i * .09);
      // From the west the top tag's free end recoils past the cord. The east side is unchanged.
      const recoil = i ? 0 : .45 * x * (1 - x);
      const reach = -4 * hold + 2.2 * shoot - .6 * vol[i] + recoil;
      const slide = vol[i] + gaze[i] - .3 * hold;
      const lift = .3 * y + .15 * free * ring(click, 2) * (i - 1);
      set(bars[i], { d: warp(bar, (px, py) => [px + slide + (px > 18.9 ? reach : 0), py + lift]) });
    });
    // A pulse runs down the dotted cord, dot by dot.
    dots.forEach((dot, i) => {
      const beat = h * bump(s, .1 + i * .17, 8) + .5 * free * pulse(click, i * .06, i * .06 + .1, i * .06 + .3);
      pose(dot, { x: .5 * x, y: .25 * y, sx: 1 + .9 * beat - .2 * hold, cx: 4, cy: 4 + 4 * i });
    });
  };
};

const TANK = absolute("M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8");
const BOWL = absolute("M21 13a5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18");

export const Toilet: Drawing = root => {
  const all = part(root, "g");
  const tank = path(all, "");
  const lid = path(all, "");
  const bowl = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2;
    // Two quick flaps of greeting, then a longer lift. The tank rocks back after each.
    const flap = h * (.6 * bump(t / P, .08, 7) + .6 * bump(t / P, .26, 7) + bump(t / P, .56, 3) + .25 * bump(t / P, .86, 8));
    const flutter = free * (pulse(click, .08, .2, .5) + .5 * ring(click, 3.5) * ramp(click, .1, .2));
    const lidAng = Math.min(1.5, -(13 * near + 4 * Math.max(0, -y)) * (1 - hold) - 30 * flap - 26 * flutter + 1.5 * hold);
    const rock = -4 * h * bump(t / P, .2, 4) - 3 * h * bump(t / P, .74, 4) + 7 * free * ring(click, 2.5) - 1.5 * x;
    const T = (px: number, py: number) => spin(px, py, 8, 18, rock);
    set(tank, { d: warp(TANK, T) });
    // The seat line rides the tank, the flap swings from the tank's corner.
    const [hx, hy] = T(15, 12);
    const flapPt = (px: number, py: number) => {
      const [qx, qy] = spin(px, py, 15, 12, rock + lidAng);
      return pt(qx + hx - 15, qy + hy - 12);
    };
    set(lid, { d: `M${pt(...T(7, 12))}L${pt(hx, hy)}L${flapPt(20, 12)}A1 1 0 0 1 ${flapPt(21, 13)}` });
    // The bowl swirls in a small circle, the pedestal stays planted.
    const sw = 2 * Math.PI * t / (P / 2);
    const dx = .7 * h * Math.cos(sw) + .3 * x, dy = .5 * h * Math.sin(sw);
    set(bowl, { d: warp(BOWL, (px, py) => py <= 18.01 && px > 14 ? [px + dx, py + dy] : [px, py]) });
    // Pressure squats the whole fixture onto its base.
    const squat = .1 * hold - .05 * free * late(click, .05);
    pose(all, { x: .3 * x, y: .3 * y, sx: 1 + .4 * squat, sy: 1 - squat, cx: 12, cy: 22 });
  };
};

const STONE = absolute("M19 21V10a7 7 0 0 0-14 0v11");

export const Tombstone: Drawing = root => {
  const stone = path(root, "");
  const ground = path(root, "");
  const dash = path(root, "");
  const line = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.4, s = phase(t, P);
    // A slow heave rolls under the turf, left to right.
    const c1 = 21 - 1.8 * h * bump(s, .4, 3) + .4 * hold;
    const c2 = 21 - 1.8 * h * bump(s, .85, 3) + .4 * hold;
    const groundY = (gx: number) => {
      const u = clamp((gx - 2) / 20);
      return 21 + 3 * u * (1 - u) * ((1 - u) * (c1 - 21) + u * (c2 - 21));
    };
    set(ground, { d: `M2 21C${pt(8.667, c1)} ${pt(15.333, c2)} 22 21` });
    // She tilts her top to one side to listen, then the other.
    const tilt = 8 * x + h * (10 * bump(s, .15, 4) - 9 * bump(s, .6, 4)) + 6 * free * ring(click, 2);
    const sink = 2.6 * hold - 2 * free * pop(click) + .9 * y - .3 * near;
    const move = (px: number, py: number): [number, number] => {
      const [qx, qy] = spin(px, py, 12, 21, tilt);
      return [qx, qy + sink];
    };
    set(stone, { d: warp(STONE, (px, py) => py > 20.9 ? [px, groundY(px)] : move(px, py)) });
    // The inscription shrugs inside the stone, the little dash a beat after.
    const shrug = h * (1.2 * bump(s, .35, 6) - 1.2 * bump(s, .85, 6));
    const d0 = move(11 + shrug, 10), d1 = move(13 + shrug, 10);
    set(dash, { d: `M${pt(...d0)}L${pt(...d1)}` });
    const l0 = move(9 + .4 * shrug, 14), l1 = move(15 + .4 * shrug, 14);
    set(line, { d: `M${pt(...l0)}L${pt(...l1)}` });
  };
};

const HANDLE = absolute("M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2");
const BOX = absolute("M17 6a2 2 0 0 1 1.414.586l3 3A2 2 0 0 1 22 11v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 .586-1.414l3-3A2 2 0 0 1 7 6z");

export const Toolbox: Drawing = root => {
  const all = part(root, "g");
  const handle = path(all, "");
  const box = path(all, "");
  const lidLine = path(all, "");
  const latches = [path(all, ""), path(all, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2;
    // The grip hoists first, the heavy box follows a beat later and swings.
    const grip = .8 * near - .4 * y + 1.3 * h * (.5 + .5 * wave(t, P, -.25)) - .9 * hold + .5 * free * late(click, .2);
    const hang = h * (.5 + .5 * wave(t - .22, P, -.25)) + .55 * near - .6 * hold - .18 * y;
    const swing = -4 * x + 6 * h * wave(t - .3, P, 0);
    const lidPop = 1.7 * free * pop(click);
    const squash = .08 * hold;
    // The box squashes onto its floor, then hangs from the grip.
    const B = (px: number, py: number): [number, number] => [px, 21 - (21 - py) * (1 - squash) - hang + .5 * hold];
    const lidUp = (py: number) => (py <= 14.01 ? lidPop : 0);
    set(box, { d: warp(BOX, (px, py) => { const [qx, qy] = B(px, py); return [qx, qy - lidUp(py)]; }) });
    const flop = 3 * free * ring(click, 2) * ramp(click, .1, .2);
    set(handle, {
      d: warp(HANDLE, (px, py) => {
        const [bx, by] = B(px, 6);
        const base = by - lidPop;
        if (py > 5) return [bx, base];
        // The grip rides most of the box's drop and pop, so the legs stretch a little but its opening never closes.
        return [px + flop * (6 - py) / 4, py - grip + .75 * (base - 6)];
      })
    });
    const [, ly] = B(2, 14);
    set(lidLine, { d: `M2 ${r3(ly - lidPop)}H22` });
    // The latch tabs clack open and shut in turn like chattering teeth.
    [8, 16].forEach((lx, i) => {
      const side = i ? 1 : -1;
      const clack = h * Math.max(0, Math.sin(2 * Math.PI * 4 * t / P + i * Math.PI)) ** 2 + free * late(click, .05) * .8;
      const [, by] = B(lx, 16), [, ty] = B(lx, 12);
      const [ex, ey] = spin(lx, ty - lidPop, lx, by, side * 24 * clack);
      set(latches[i], { d: `M${pt(lx, by)}L${pt(ex, ey)}` });
    });
    pose(all, { x: .35 * x, turn: swing, cx: 12, cy: 2 });
  };
};

const HEAD = absolute("m22 4-7.414 7.414-2-2A2 2 0 0 1 14 6c0-.512.196-1.024.586-1.414A2 2 0 0 1 16 4a2 2 0 0 1 3.262-1.552l2.152 2.138");
const STEM = absolute("M15 11c-2 2-4 2-6 4l-7 7");

export const Toothbrush: Drawing = root => {
  const stem = path(root, "");
  const head = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.3, s = phase(t, P);
    // Scrub, stop to inspect, then scrub again twice as hard.
    const env = (1 - ramp(s, .3, .36)) * ramp(s, 0, .03) + 1.8 * ramp(s, .6, .64) * (1 - ramp(s, .96, 1));
    const stroke = h * env * Math.sin(2 * Math.PI * 9 * t / P);
    const inspect = h * bump(s, .48, 6);
    const along = .75 * stroke + .9 * (x - y) * S + .35 * near;
    const tilt = 7 * (x + y) * S - 16 * inspect - 26 * free * ring(click, 2) + 5 * hold;
    const splay = .12 * h * Math.abs(env * Math.sin(2 * Math.PI * 9 * t / P)) + .12 * inspect - .38 * hold + .4 * free * ring(click, 3.5) * ramp(click, .05, .12);
    const [nx, ny] = [14.6 + S * along, 11.4 - S * along];
    const H = (px: number, py: number): [number, number] => {
      // Bristles spread away from the head's spine in proportion to their height above it.
      const d = ((22 - px) + (4 - py)) * S;
      const [qx, qy] = spin(px - S * splay * d + S * along, py - S * splay * d - S * along, nx, ny, tilt);
      return [qx, qy + .3 * hold];
    };
    set(head, { d: warp(HEAD, H) });
    // The handle answers each stroke with a counter-wag at its far end.
    const wag = -1.1 * stroke - .5 * x;
    const [jx, jy] = H(15, 11);
    set(stem, {
      d: warp(STEM, (px, py) => {
        const w = clamp((px - 2) / 13);
        return [px + w * (jx - 15) + (1 - w) * S * wag, py + w * (jy - 11) + (1 - w) * S * wag];
      })
    });
  };
};

const FUNNEL = [[4, 3, 21], [8, 6, 18], [12, 9, 19], [16, 10, 16], [20, 9, 11]];

export const Tornado: Drawing = root => {
  const lines = FUNNEL.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.8;
    FUNNEL.forEach(([ly, a, b], i) => {
      // A snake runs down the funnel, each hoop out of step with the last, the tip widest.
      const amp = [.9, 1.3, 1.7, 2.1, 2.5][i];
      const snake = h * amp * wave(t, P, -i * .23) + (i === 4 ? .6 * h * wave(t, P / 3, .2) : 0);
      const sway = x * (.2 + .45 * i) + .4 * near * (i === 4 ? 1 : 0);
      const centre = (a + b) / 2;
      const stack = hold * (12 - centre);
      const whip = free * late(click, i * .06);
      const half = (b - a) / 2 * (1 + [.1, .16, .24, .36, .6][i] * whip) * (1 - .06 * hold);
      const kick = 1.1 * free * ring(click, 2.5) * (i % 2 ? 1 : -1) * ramp(click, .05, .15);
      const cx = centre + snake * (1 - hold) + sway + stack + kick;
      // The smallest hoop tiptoes, lifting on each step.
      const tip = i === 4 ? -.6 * h * Math.max(0, wave(t, P / 2, .1)) : 0;
      const cy = 12 + (ly - 12) * (1 - .12 * hold) + .12 * i * y + tip;
      set(lines[i], { d: `M${pt(cx + half, cy)}H${r3(cx - half)}` });
    });
  };
};

export const Torus: Drawing = root => {
  const ring_ = part(root, "ellipse", { cx: 12, cy: 12.5, rx: 10, ry: 8.5 });
  const hole = part(root, "ellipse", { cx: 12, cy: 11, rx: 3, ry: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2;
    const a = 2 * Math.PI * t / P;
    const burst = free * pop(click);
    // The outer ring flattens onto the table, its base stays put. Watched, it tips its face toward you.
    const ry = 8.5 - 2.6 * hold - .5 * y * free + .35 * h * wave(t, P / 2, .25) + .7 * free * late(click, .1);
    const rx = 10 + .6 * hold - .25 * h * wave(t, P / 2, .25);
    const cy = 21 - ry;
    set(ring_, { cx: 12, cy: r3(cy), rx: r3(rx), ry: r3(ry) });
    // The tilt trails the hole's orbit a little.
    pose(ring_, { turn: 3 * x + 5 * h * Math.cos(a - 1.1), cx: 12, cy: 21 });
    // The hole looks around inside like an eye. Held, the outer oval takes the squeeze and the hole keeps its height.
    const hx = 12 + 1.9 * x * (1 - .3 * h) + 1.7 * h * Math.cos(a) * (1 - hold);
    const hy = cy - 1.5 * ry / 8.5 + 1.3 * y * (1 - .6 * hold) * (1 - .3 * h) + .9 * h * Math.sin(a) * (1 - hold);
    set(hole, { cx: r3(hx), cy: r3(hy), rx: r3(3 + .3 * hold + 1.3 * burst + .45 * near * free), ry: r3(2 - .35 * hold + 1 * burst + .4 * near * free) });
  };
};

const FRAME = absolute("M4 4h16a2 2 0 0 1 2 2v8v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4v-8a2 2 0 0 1 2-2z");

export const Touchpad: Drawing = root => {
  const all = part(root, "g");
  const frame = path(all, "");
  const divider = path(all, "");
  const split = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.9, s = phase(t, P);
    // Left button, then right, the double tap he still braces for.
    const left = 14 + .7 * near * (1 - .7 * x) + .35 * y + 2 * h * bump(s, .1, 5) + .9 * h * bump(s, .58, 5) + 1.7 * hold - 1.5 * free * pop(click) + .9 * free * late(click, .32);
    const right = 14 + .7 * near * (1 + .7 * x) + .35 * y + 2 * h * bump(s, .3, 5) + .9 * h * bump(s, .8, 5) + 1.7 * hold - 1.5 * free * late(click, .16) + .9 * free * late(click, .45);
    set(divider, { d: `M2 ${r3(left)}H12V${r3(right)}H22` });
    set(split, { d: `M12 20V${r3(Math.max(left, right))}` });
    // The panel above slides under an imagined fingertip.
    const slide = 1.1 * x + 1.3 * h * wave(t, P, .1);
    set(frame, { d: warp(FRAME, (px, py) => py < 14 ? [px + slide * (14 - py) / 10, py + .8 * y * (14 - py) / 10] : [px, py]) });
    pose(all, { turn: 2 * h * wave(t, P, .35) + 3 * free * ring(click, 2), cx: 12, cy: 20 });
  };
};
