import { carryHover, clamp, mix, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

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
const phase = (t: number, period: number) => ((t / period) % 1 + 1) % 1;
// A release turn that swings out early and winds home by the end, so pressure can
// never scale a finished spin. A press mid-swing brakes it back over a few frames.
function whirl(click: number, hold: number, amp: number, peak: number) {
  const a = amp * (ramp(click, 0, peak) - ramp(click, peak + .06, .9));
  return a * (1 - hold) ** .68;
}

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

const VAN_CAB = absolute("M13 6v5a1 1 0 0 0 1 1h6.102a1 1 0 0 1 .712.298l.898.91a1 1 0 0 1 .288.702V17a1 1 0 0 1-1 1h-3");
const VAN_BODY = absolute("M5 18H3a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2h12c1.1 0 2.1.8 2.4 1.8l1.176 4.2");

export const Van: Drawing = root => {
  const cab = path(root, "");
  const body = path(root, "");
  const sill = path(root, "");
  const front = part(root, "circle", { cx: 16, cy: 18, r: 2 });
  const rear = part(root, "circle", { cx: 7, cy: 18, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 1.9, s = phase(t, P);
    // Two bumps in the road. The front wheel takes each one, the rear arrives a moment after.
    const bumps = (u: number) => 1.1 * bump(u, .18, 9) + .8 * bump(u, .6, 9);
    const spring = free * pop(click);
    const frontDy = -h * bumps(s) - 1.1 * spring + .25 * hold;
    const rearDy = -h * bumps(s - .08) - .7 * free * late(click, .16) + .25 * hold;
    // He takes the corners too fast. The whole body rolls out and back.
    const roll = h * wave(t, P, .1);
    const lean = 1.3 * x + .5 * near + 1.4 * roll + 2.2 * spring - .5 * hold;
    const screen = 1.1 * near + .6 * x + 1.1 * h * wave(t - .12, P, .1) + .8 * spring;
    const drop = 1.7 * hold - .7 * spring + .5 * y;
    const dx = .25 * x + .9 * spring;
    const B = (px: number, py: number): [number, number] => {
      const k = (18 - py) / 12;
      const pitch = py > 17.9 ? (px < 11.5 ? rearDy : frontDy) : mix(rearDy, frontDy, clamp((px - 7) / 9));
      const wind = px > 15.5 && py < 12.1 ? screen * (12 - py) / 6 : 0;
      return [px + lean * k + wind + dx, py + pitch + drop * k];
    };
    set(cab, { d: warp(VAN_CAB, B) });
    set(body, { d: warp(VAN_BODY, B) });
    set(sill, { d: `M${pt(...B(9, 18))}L${pt(...B(14, 18))}` });
    set(front, { cx: r3(16 + dx), cy: r3(18 + frontDy) });
    set(rear, { cx: r3(7 + dx), cy: r3(18 + rearDy) });
  };
};

// Spokes as [angle, inner radius, outer radius] around the hub.
const SPOKES = [-135, -45, 45, 135];

export const Vault: Drawing = root => {
  const door = part(root, "g");
  const frame = part(door, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const bolts = [[7.5, 7.5], [16.5, 7.5], [7.5, 16.5], [16.5, 16.5]].map(([cx, cy]) => part(door, "circle", { cx, cy, r: .5, fill: "currentColor" }));
  const spokes = SPOKES.map(() => path(door, ""));
  const hub = part(door, "circle", { cx: 12, cy: 12, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.3, s = phase(t, P);
    // Three clicks, a pause to listen, then she spins it back past zero with a clunk.
    const clicks = 30 * (ramp(s, .06, .1) + ramp(s, .18, .22) + ramp(s, .3, .34));
    const unwind = -98 * ramp(s, .58, .7) + 8 * ramp(s, .7, .84);
    // After the clunk she rattles the wheel to test the bolt, then sets her fingers for the first click.
    const regrip = 6 * Math.sin(2 * Math.PI * 7 * s) * bump(s, .93, 8) - 6 * bump(s, .99, 10);
    const listen = h * bump(s, .45, 5);
    // She keeps dialling while you lean on the door. Only leaving lets the dial go.
    const turning = over;
    // The release whirls back a third of a turn, winds home and clunks a little past.
    const spin_ = whirl(click, hold, -125, .26) + 9 * free * pulse(click, .78, .86, .98);
    const a = 16 * near + 8 * x - 6 * y + turning * (clicks + unwind + regrip) - 14 * hold + spin_;
    const R = 2 + .55 * listen + .2 * hold + .3 * free * pulse(click, .4, .5, .7);
    // Held, the hub keeps its opening and the spokes brace out toward the squeezed frame.
    const reach = 5.8 + .2 * hold - .3 * listen;
    SPOKES.forEach((base, i) => {
      const c = Math.cos(rad(base + a)), sn = Math.sin(rad(base + a));
      set(spokes[i], { d: `M${pt(12 + reach * c, 12 + reach * sn)}L${pt(12 + R * c, 12 + R * sn)}` });
    });
    set(hub, { r: r3(R) });
    // The door shivers after the clunk and leans in to listen during the pause.
    const shiver = h * .45 * Math.sin(2 * Math.PI * 9 * s) * pulse(s, .7, .74, .94) + .5 * free * ring(click, 3);
    const inset = .5 * hold;
    set(frame, { x: r3(3 + inset), y: r3(3 + inset), width: r3(18 - 2 * inset), height: r3(18 - 2 * inset) });
    bolts.forEach((bolt, i) => set(bolt, { cx: r3((i % 2 ? 16.5 - inset : 7.5 + inset)), cy: r3(i < 2 ? 7.5 + inset : 16.5 - inset) }));
    pose(door, { x: .35 * x + shiver, y: .35 * y, turn: 6 * listen - 1.5 * x - 2 * h * bump(s, .93, 6), cx: 12, cy: 21 });
  };
};

export const Venus: Drawing = root => {
  const stem = path(root, "");
  const bar = path(root, "");
  const mirror = part(root, "ellipse", { cx: 12, cy: 9, rx: 6, ry: 6 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.3, s = phase(t, P);
    // She sways to catch the lamp, then dips in a curtsy with her crossbar.
    const sway = h * wave(t, P, .05);
    const curtsy = h * bump(s, .62, 5);
    const catchLight = h * bump(s, .3, 4);
    const lift = free * pop(click);
    const lean = 10 * x + 9 * sway + 6 * free * ring(click, 2);
    const L = 7 - .7 * y - 1.1 * curtsy - 2.3 * hold + 1.5 * lift;
    const th = rad(lean);
    const top: [number, number] = [12 + L * Math.sin(th), 22 - L * Math.cos(th)];
    const ctrl: [number, number] = [12, 22 - L / 2];
    set(stem, { d: `M12 22Q${pt(...ctrl)} ${pt(...top)}` });
    // The ring turns its face toward the light, narrowing as it tilts.
    const rx = 6 * (1 - .14 * near - .2 * catchLight + .05 * hold - .08 * lift);
    const ry = 6 - .35 * hold + .2 * lift;
    const cx = top[0] + ry * Math.sin(th), cy = top[1] - ry * Math.cos(th);
    set(mirror, { cx: r3(cx), cy: r3(cy), rx: r3(rx), ry: r3(ry), transform: `rotate(${r3(lean)} ${pt(cx, cy)})` });
    // The crossbar rides the stem a little lower in a curtsy and seesaws wide on release.
    const u = 3 / 7 - .1 * curtsy;
    const bp = (k: number) => (1 - k) * (1 - k);
    const bx = bp(u) * 12 + 2 * u * (1 - u) * ctrl[0] + u * u * top[0];
    const by = bp(u) * 22 + 2 * u * (1 - u) * ctrl[1] + u * u * top[1];
    const tx = 2 * (1 - u) * (ctrl[0] - 12) + 2 * u * (top[0] - ctrl[0]);
    const ty = 2 * (1 - u) * (ctrl[1] - 22) + 2 * u * (top[1] - ctrl[1]);
    const tilt = Math.atan2(tx, -ty) * 180 / Math.PI + 12 * curtsy - 26 * free * ring(click, 2.5) + 6 * x;
    const half = 3 + .5 * hold;
    const c = Math.cos(rad(tilt)), sn = Math.sin(rad(tilt));
    set(bar, { d: `M${pt(bx - half * c, by - half * sn)}L${pt(bx + half * c, by + half * sn)}` });
  };
};

// A reel drawn as a ring minus its notches. A full ring at rest. Each notch is
// [centre, width] in degrees and overlapping notches merge into one opening.
function reelD(cx: number, cy: number, r: number, notches: [number, number][]) {
  const p = (deg: number) => pt(cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg)));
  const open = notches.filter(([, w]) => w > .01).map(([c, w]) => {
    const from = ((c - w / 2) % 360 + 360) % 360;
    return [from, from + Math.min(w, 359)];
  }).sort((m, n) => m[0] - n[0]);
  const merged: number[][] = [];
  for (const gap of open) {
    const last = merged[merged.length - 1];
    if (last && gap[0] <= last[1]) last[1] = Math.max(last[1], gap[1]);
    else merged.push([...gap]);
  }
  if (merged.length > 1 && merged[merged.length - 1][1] >= merged[0][0] + 360) {
    const tail = merged.pop()!;
    merged[0] = [tail[0] - 360, Math.max(merged[0][1], tail[1] - 360)];
  }
  if (!merged.length) return `M${p(0)}A${r3(r)} ${r3(r)} 0 0 1 ${p(180)}A${r3(r)} ${r3(r)} 0 0 1 ${p(360)}`;
  let d = "";
  merged.forEach((gap, i) => {
    const next = merged[(i + 1) % merged.length][0] + (i + 1 === merged.length ? 360 : 0);
    const from = gap[1], span = next - from;
    if (span <= .01) return;
    const mid = from + span / 2;
    d += `M${p(from)}A${r3(r)} ${r3(r)} 0 0 1 ${p(mid)}A${r3(r)} ${r3(r)} 0 0 1 ${p(next)}`;
  });
  return d;
}

export const Videotape: Drawing = root => {
  part(root, "rect", { width: 20, height: 16, x: 2, y: 4, rx: 2 });
  const flap = path(root, "M2 8h20");
  const inner = part(root, "g");
  const left = path(inner, "");
  const tape = path(inner, "");
  const right = path(inner, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2;
    // The left reel hogs the tape at a steady clip. The right one stalls and lurches.
    const aL = 1080 * t / P + 30 * Math.sin(2 * Math.PI * t / P);
    const aR = 720 * t / P - 720 / (4 * Math.PI) * .9 * Math.sin(4 * Math.PI * t / P);
    const whirrL = whirl(click, hold, -240, .3), whirrR = whirl(click, hold, -190, .36);
    // The protective flap clears the tape as the first notch opens.
    const lift = free * (.95 * near + .2 * y);
    set(flap, { d: `M2 ${r3(8 - lift + .25 * x)}L22 ${r3(8 - lift - .25 * x)}` });
    const rel = free * pulse(click, 0, .1, .75);
    // Close by, a still notch opens on the left reel where it starts to take up tape.
    const notch = 120 * (1 - (1 - near) ** 2) * (1 - over) * free;
    const gapL = 100 * h * free + 100 * rel;
    const gapR = 85 * h * free + 90 * rel;
    // As the left reel hogs the tape it fattens and the right one thins.
    const wind = h * (.5 + .5 * wave(t, P, -.25));
    const rL = 2 + .5 * wind, rR = 2 - .35 * wind;
    const lurch = h * Math.max(0, Math.cos(4 * Math.PI * t / P)) ** 2;
    set(left, { d: reelD(8, 14, rL, [[150 + 70 * near + 30 * x + whirrL, notch], [150 + aL + whirrL, gapL]]) });
    set(right, { d: reelD(16, 14, rR, [[150 + aR + whirrR, gapR]]) });
    // The tape slackens while the right reel stalls and snaps taut as it lurches.
    const slack = h * (.5 + .5 * Math.sin(4 * Math.PI * t / P - .6));
    const sag = 1.9 * slack - .7 * lurch + 1.7 * hold + .6 * free * ring(click, 2.5) + .4 * near * y - .5 * near * (1 - h);
    set(tape, { d: `M${pt(8, 14 - rL)}Q12 ${r3(14 - (rL + rR) / 2 + 2 * sag)} 16 ${r3(14 - rR)}` });
    // Each snap tugs the cassette's insides toward the hungry reel.
    pose(inner, { x: .55 * x - .6 * lurch + .3 * slack, y: .45 * y + .25 * lurch, turn: -5 * lurch + 3 * slack, cx: 12, cy: 14 });
  };
};

const BROW = "M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2";
const CHIN = "M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2";

// The eye's lids scale about the centre line. Each circular arc becomes an exact elliptical one.
function eyeD(k: number, dx: number) {
  const a = 12 + .33 * k, b = 12 - .33 * k, R = r3(k), L = r3(7.5 * k);
  const l = r3(5.056 + dx), r = r3(18.944 + dx);
  return `M${r} ${r3(a)}A1 ${R} 0 0 0 ${r} ${r3(b)}A7.5 ${L} 0 0 0 ${l} ${r3(b)}A1 ${R} 0 0 0 ${l} ${r3(a)}A7.5 ${L} 0 0 0 ${r} ${r3(a)}`;
}

export const View: Drawing = root => {
  const chin = path(root, CHIN);
  const brow = path(root, BROW);
  const pupil = part(root, "circle", { cx: 12, cy: 12, r: 1 });
  const eye = path(root, "");
  // Pupil roams the corners and pauses at each, as if reading a label.
  const roam = (u: number) => [Math.tanh(2 * Math.cos(2 * Math.PI * u)) / Math.tanh(2), Math.tanh(2 * Math.sin(2 * Math.PI * u)) / Math.tanh(2)];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.6, s = phase(t, P);
    const [rx, ry] = roam(s);
    const [lx, ly] = roam(phase(t - .2, P));
    // Poor spelling in one corner. Her lids narrow at it.
    const frown = h * bump(s, .64, 6);
    const open = free * pop(click);
    // Her lids widen a little toward whichever edge she reads.
    const look = .14 * (h * ry * ry + (1 - h) * y * y);
    // Held, the lids squint to a narrow almond that still leaves daylight beside the pupil.
    const k = mix(1 - .04 * near - .03 * h + look - .5 * frown, .58, hold) + .42 * open;
    const ox = 1.6 * x * (1 - .6 * h) + 2.1 * h * rx;
    // A squinting pupil stays centred between the lids.
    const oy = (.9 * y * (1 - .6 * h) + .5 * h * ry) * Math.min(1, k) * (1 - .8 * hold);
    const ex = .3 * x + .4 * h * lx;
    set(eye, { d: eyeD(k, ex) });
    set(pupil, { cx: r3(12 + ex + ox), cy: r3(12 + oy), r: r3(1 - .85 * hold - .3 * frown + .2 * open) });
    // The frame leans after her gaze and pinches in as she squints.
    const fx = .35 * x + .6 * h * lx;
    const fy = .3 * y + .35 * h * ly;
    pose(brow, { x: fx, y: fy + .7 * hold - .9 * open - .25 * near });
    pose(chin, { x: fx, y: fy - .7 * hold + .9 * open + .25 * near });
  };
};

// Twelve spikes every thirty degrees. Those on the axes are longer and carry a crossbar cap.
const SPIKES = Array.from({ length: 12 }, (_, i) => i * 30);
const CORE = [[12, 14.991], [13.99, 10], [9, 12]];

export const Virus: Drawing = root => {
  const body = part(root, "circle", { cx: 12, cy: 12, r: 7 });
  const stems = SPIKES.map(() => path(root, ""));
  const caps = [0, 3, 6, 9].map(() => path(root, ""));
  const dots = CORE.map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2, s = phase(t, P);
    // A breath in, then a sneeze that throws him sideways and back.
    const inhale = h * bump(s, .62, 10);
    const sneeze = h * (ramp(s, .69, .73) - ramp(s, .75, .97));
    const burst = free * pop(click);
    const wobble = h * wave(t, P, .2) * (1 - inhale);
    const cx = 12 - .4 * inhale + 1.1 * sneeze + .35 * x + .35 * wobble, cy = 12 + .3 * y - .2 * inhale - .3 * h * wave(t, P / 2);
    const R = 7 + .35 * inhale - .2 * sneeze - .55 * hold - .25 * burst;
    set(body, { cx: r3(cx), cy: r3(cy), r: r3(R) });
    let ci = 0;
    SPIKES.forEach((deg, i) => {
      const ux = Math.cos(rad(deg)), uy = Math.sin(rad(deg));
      // Near spikes prickle toward you and a ripple runs round him twice per breath.
      const prickle = 1.1 * Math.max(0, ux * x + uy * y) + .15 * near;
      const ripple = .95 * h * bump(2 * s - i / 12, 0, 6);
      const trail = .6 * sneeze * Math.max(0, -ux);
      const shoot = 1.3 * free * late(click, (i % 4) * .05);
      const out = R + (deg % 90 ? 2 : 3) + prickle + ripple + trail - .9 * hold + shoot - .4 * inhale;
      set(stems[i], { d: `M${pt(cx + out * ux, cy + out * uy)}L${pt(cx + R * ux, cy + R * uy)}` });
      if (deg % 90 === 0) {
        const ex = cx + out * ux, ey = cy + out * uy;
        set(caps[ci++], { d: `M${pt(ex - uy, ey + ux)}L${pt(ex + uy, ey - ux)}` });
      }
    });
    // The three core dots circle round and swap places, then come back.
    const swap = rad(h * (120 * ramp(s, .12, .3) - 120 * ramp(s, .38, .56)));
    const pull = (R / 7) * (1 - .1 * hold);
    CORE.forEach(([dx, dy], i) => {
      const [qx, qy] = spin(dx, dy, 12, 12, swap * 180 / Math.PI);
      set(dots[i], { d: `M${pt(cx + (qx - 12) * pull, cy + (qy - 12) * pull)}h.01` });
    });
  };
};

const MOUNT = absolute("M2 22c1.817-2.18 3.378-4.49 4.551-7a24.6 24.6 0 0 0 1.794-5.316.856.856 0 0 1 1.26-.566l.88.472a3 3 0 0 0 3.03 0l.878-.47a.856.856 0 0 1 1.261.565A25 25 0 0 0 17.942 16c1.104 2.127 2.485 4.112 4.058 6");
const LAVA = absolute("M6.551 15H9a2 2 0 0 1 2 2v1a2 2 0 0 0 4 0v-1a1 1 0 0 1 1-1h1.942");

export const Volcano: Drawing = root => {
  const mount = path(root, "");
  const lava = path(root, "");
  const left = path(root, "M5 3a3 3 0 0 1 2.83 2");
  const mid = path(root, "M12 5V2");
  const right = path(root, "M19 3a3 3 0 0 0-2.83 2");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2, s = phase(t, P);
    // A slow heave of the slopes and a grumbling rim that rocks side to side.
    const heave = h * (bump(s, .12, 3) - .5 * bump(s, .62, 4));
    const rock = h * (wave(t, P / 2) + .3 * wave(t, P / 7)) * (.4 + .6 * bump(s, .2, 2));
    const blow = free * pop(click);
    const sy = 1 + .11 * heave - .17 * hold + .08 * blow - .04 * y;
    const M = (px: number, py: number): [number, number] => {
      const v = clamp((22 - py) / 13);
      const widen = 1 + (.18 * heave + .2 * hold) * 4 * v * (1 - v);
      const tip = (rock + .4 * x) * (px - 12) * .35 * ramp(v, .6, 1);
      return [12 + (px - 12) * widen + .5 * x * v, 22 - (22 - py) * sy + tip];
    };
    set(mount, { d: warp(MOUNT, M) });
    set(lava, { d: warp(LAVA, M) });
    // Sparks perk up close by, then leap one after another and hide on a press.
    const crater = 22 - 13 * sy - 9;
    [left, mid, right].forEach((spark, i) => {
      const side = i - 1;
      const leap = 1.9 * h * bump(s, .3 + .14 * i, 9) + .2 * h * bump(s, .3 + .14 * i - .08, 9);
      const shoot = 2.1 * free * late(click, .05 * i);
      const rise = .8 * near - .4 * y + leap + shoot - 1.4 * hold;
      pose(spark, { x: .5 * x + side * (.7 * shoot - .7 * hold + .3 * leap), y: -rise + .5 * crater, turn: 8 * x * (1 - .5 * Math.abs(side)) + side * 10 * shoot, cx: 12 + 5 * side, cy: 5 });
    });
  };
};

const SEAMS = [
  "M11 7a16 16 20 0 1 10.98 4.362",
  "M12 12a13 13 0 0 1-8.66 5",
  "M16.83 13.634a16 16 0 0 1-9.267 7.328",
  "M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10",
  "M8.17 15.366a16 16 0 0 1-1.713-11.69"
].map(absolute);

export const Volleyball: Drawing = root => {
  const seams = SEAMS.map(() => path(root, ""));
  const ball = part(root, "ellipse", { cx: 12, cy: 12, rx: 10, ry: 10 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.4, s = phase(t, P);
    // Floats up as if set, hangs at the top, drops and lands with a squash.
    const float = h * (ramp(s, 0, .3) * (1 - ramp(s, .55, .7)) + .3 * bump(s, .42, 5));
    const land = h * pulse(s, .66, .72, .86);
    const swirl = over * free * (34 * wave(t, P, -.1) + 12 * wave(t, P / 3, .2));
    // The release whips the whole pattern round as one, then winds home. A second press
    // brakes it evenly instead of snapping the seams back.
    const whip = -150 * (ramp(click, 0, .26) - ramp(click, .32, .9)) * remainingTurn(hold);
    const hop = free * pop(click);
    const sx = 1 + .07 * land + .08 * hold - .03 * hop;
    const sy = 1 - .1 * land - .14 * hold + .05 * hop;
    const dy = -1.6 * float - 1.3 * hop + .3 * y - .3 * near;
    const dx = .4 * x;
    const gx = 1.6 * x, gy = 1.6 * y;
    const S = (px: number, py: number): [number, number] => {
      // Joined seams turn together. The middle only leads by a slight curl, so no end crosses its partner.
      const twist = whip * (1 + .08 * (1 - ((px - 12) ** 2 + (py - 12) ** 2) / 100));
      const [qx, qy] = spin(px, py, 12, 12, swirl + twist - 10 * x);
      // Seams bulge toward you. The ends stay on the outline.
      const b = Math.max(0, 1 - ((qx - 12) ** 2 + (qy - 12) ** 2) / 100);
      const bx = qx + gx * b, by = qy + gy * b;
      return [12 + (bx - 12) * sx + dx, 22 - (22 - by) * sy + dy];
    };
    SEAMS.forEach((seam, i) => set(seams[i], { d: warp(seam, S) }));
    set(ball, { cx: r3(12 + dx), cy: r3(22 - 10 * sy + dy), rx: r3(10 * sx), ry: r3(10 * sy) });
  };
};

export const Vote: Drawing = root => {
  const tick = path(root, "");
  const box = path(root, "");
  const base = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.1, s = phase(t, P);
    // The tick hops up, wriggles down through the slot, the box gulps and the floor bounces.
    const hop = h * bump(s, .1, 8);
    const drop = h * bump(s, .34, 5);
    const wriggle = h * Math.sin(2 * Math.PI * 4 * s) * pulse(s, .2, .3, .45);
    const gulp = h * bump(s, .44, 7);
    const bounce = h * (bump(s, .52, 9) - .45 * bump(s, .64, 9)) + .95 * hold + .5 * free * ring(click, 2) * ramp(click, .1, .2);
    const approve = h * bump(s, .8, 8);
    const leap = free * pop(click);
    const nod = 1.2 * free * ring(click, 2) * ramp(click, .05, .15) + .5 * x;
    const ready = near * free * (1 - over);
    // The base sags as a quadratic. The box bottom rides the same curve.
    const b = bounce * .9;
    const ride = 4 * b * .85 * .15;
    const Q = (u: number) => 19 + 4 * b * u * (1 - u);
    const ua = .15, ub = .85;
    const ctrl = 19 + 2 * b;
    const cY = (1 - ua) * (1 - ub) * 19 + ((1 - ua) * ub + ua * (1 - ub)) * ctrl + ua * ub * 19;
    set(base, { d: `M22 19Q12 ${r3(ctrl)} 2 19` });
    const B = (px: number, py: number): [number, number] => {
      const k = (19 - py) / 14;
      const wide = 1 + (.07 * gulp - .05 * approve - .03 * hold + .07 * ready) * k;
      return [12 + (px - 12) * wide + nod * k, 19 - (19 - py) * (1 - .07 * gulp + .09 * approve - .07 * hold + .03 * leap - .02 * y + .065 * ready) + ride];
    };
    const corner = (px: number, py: number) => pt(...B(px, py));
    set(box, {
      d: `M${corner(5, 7)}C${corner(5, 5.9)} ${corner(5.9, 5)} ${corner(7, 5)}L${corner(17, 5)}C${corner(18.105, 5)} ${corner(19, 5.895)} ${corner(19, 7)}L19 ${r3(Q(ua))}Q12 ${r3(cY)} 5 ${r3(Q(ub))}Z`
    });
    // Pressing squashes the tick a little. The sagging floor takes most of the weight so the short leg keeps its height.
    const ty = -.8 * near + .35 * y - 1.4 * hop + 2.3 * drop - 2.4 * leap + 1 * hold + ride - 1.3 * approve;
    const flat = 1 - .2 * hold;
    const turn = 7 * x + 10 * wriggle - 8 * h * bump(s, .95, 8) + 12 * free * ring(click, 2.5);
    const T = (px: number, py: number) => {
      const [qx, qy] = spin(12 + (px - 12) * (1 + .08 * hold - .12 * drop), 12 + (py - 12) * flat, 12, 12, turn);
      return pt(qx + .5 * x + nod * .5, qy + ty);
    };
    set(tick, { d: `M${T(9, 12)}L${T(11, 14)}L${T(15, 10)}` });
  };
};

export const Wardrobe: Drawing = root => {
  const frame = path(root, "");
  path(root, "M20 16H4");
  const floor = path(root, "");
  const leftDoor = path(root, "");
  const rightDoor = path(root, "");
  const knobs = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const free = 1 - hold;
    const P = 2.2, s = phase(t, P);
    const puff = free * (pop(click) + .25 * ring(click, 2));
    // Each door breathes open a sliver in turn, the moth safe behind.
    const peekL = h * bump(s, .16, 6), peekR = h * bump(s, .5, 6);
    // Then both doors breathe together, a smaller check that the coast is clear.
    const both = h * bump(s, .84, 7);
    const ajar = near * (.95 - .5 * over);
    const crackL = Math.max(0, ajar - .8 * x + 2.2 * peekL + 1.3 * both + 2.1 * puff) * (1 - hold);
    const crackR = Math.max(0, ajar + .8 * x + 2.2 * peekR + 1.3 * both + 2.1 * free * late(click, .06)) * (1 - hold);
    // Each door's reach eases near the frame so its knob always keeps daylight on both sides.
    const ease = (c: number) => c < 1.8 ? c : 1.8 + Math.tanh(c - 1.8);
    const openL = ease(crackL), openR = ease(crackR);
    const tight = .6 * hold;
    // He ducks to shield the moth, before daring to peek.
    const roof = 2 + tight - .2 * y + .95 * near * free * (1 - over);
    set(frame, {
      d: `M${pt(20 + .5 * h * wave(t, P / 2, .5), 22)}L20 16L20 ${r3(roof + 2)}A2 2 0 0 0 18 ${r3(roof)}H6A2 2 0 0 0 4 ${r3(roof + 2)}L4 16L${pt(4 + .5 * h * wave(t, P / 2), 22)}`
    });
    const fl = .5 * h * wave(t, P / 2) * 4 / 6, fr = .5 * h * wave(t, P / 2, .5) * 4 / 6;
    set(floor, { d: `M${pt(4 + fl, 20)}H${r3(20 + fr)}` });
    // A swinging door edge pulls toward its hinge and stands a little proud of the frame.
    set(leftDoor, { d: `M${pt(12 - openL, roof - .2 * openL)}V16` });
    // Closed doors share one seam. A second edge only appears once they part.
    set(rightDoor, { d: crackL + crackR > .001 ? `M${pt(12 + openR, roof - .2 * openR)}V16` : "" });
    const ky = 9 + .4 * y + tight * .5;
    set(knobs[0], { d: `M${pt(8 - openL / 2 + .7 * hold, ky - .6 * peekL - .4 * both)}h.01` });
    set(knobs[1], { d: `M${pt(16 + openR / 2 - .7 * hold, ky - .6 * peekR - .4 * both)}h.01` });
  };
};
