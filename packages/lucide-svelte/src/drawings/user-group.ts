import { part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

// Hover beats wrap across the loop seam. A tap borrows the motion from the
// loop and hands it back as the smaller echoes die away.
function beats({ t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const live = free * over * (1 - pulse(click, 0, .18, .91));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => live * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, live, time, beat, tap };
}

type Place = { x?: number; y?: number; turn?: number; sx?: number; sy?: number; cx?: number; cy?: number };

// Where a point lands under the same transform pose() applies, so a part can
// make room for where its neighbour actually is.
function at(px: number, py: number, { x = 0, y = 0, turn = 0, sx = 1, sy = sx, cx = 12, cy = 12 }: Place) {
  const r = turn * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const dx = (px - cx) * sx, dy = (py - cy) * sy;
  return [cx + x + c * dx - s * dy, cy + y + s * dx + c * dy];
}

// Distance from a point to a segment.
function reach(p: number[], a: number[], b: number[]) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const u = Math.min(1, Math.max(0, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(p[0] - a[0] - u * vx, p[1] - a[1] - u * vy);
}

// The smallest amount in [lo, hi] that satisfies a test which stays satisfied
// once met. Bisection keeps the answer continuous as the parts move.
function least(ok: (n: number) => boolean, lo: number, hi: number) {
  if (ok(lo)) return lo;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

// An arc of the circle centred under the signal, between two angles in degrees.
function arc(r: number, from: number, to: number) {
  const point = (deg: number) => {
    const a = deg * Math.PI / 180;
    return `${12 + r * Math.cos(a)} ${20 + r * Math.sin(a)}`;
  };
  return `M${point(from)}A${r} ${r} 0 0 1 ${point(to)}`;
}

// The back two take turns, left then right, while the tall one sways
// through the line. Shoulders rise one after another like breath.
export const UserGroup: Drawing = root => {
  const body = path(root, "");
  const head = part(root, "circle", { r: 3 });
  const left = part(root, "g");
  const leftHead = part(left, "circle", { cx: 6, cy: 4, r: 2 });
  const leftArm = path(left, "M5 10H4a2 2 0 0 0-2 2v1");
  const right = part(root, "g");
  const rightHead = part(right, "circle", { cx: 18, cy: 4, r: 2 });
  const rightArm = path(right, "M19 10h1a2 2 0 0 1 2 2v1");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.4);
    const bobL = beat(2.36, 2.62, 2.96) - .42 * beat(.46, .66, .92);
    const bobR = beat(.4, .66, .98) - .45 * beat(.86, 1.06, 1.32);
    const liftL = beat(.12, .38, .74);
    const liftR = beat(.52, .8, 1.14);
    const sway = beat(.84, 1.24, 1.68) - beat(1.48, 1.9, 2.34);
    const chest = beat(.98, 1.3, 1.7) + .5 * beat(1.62, 1.86, 2.12);
    // The trade that never quite happens. Both rear heads drift toward the middle.
    const swap = beat(1.84, 2.18, 2.6);
    const count = beat(2.08, 2.3, 2.56) - .6 * beat(2.44, 2.62, 2.84);
    const spring = tap(0, .16, .46) - .38 * tap(.38, .56, .82) + .14 * tap(.7, .84, 1);
    const nod = tap(.14, .34, .62) - .4 * tap(.52, .7, .94);
    const inward = free * .95 * near + 1.55 * hold - 1.55 * spring + 1.1 * swap;
    const gx = free * x, gy = free * y;
    set(head, { cx: 12 + .95 * gx + 1.15 * sway, cy: 11 + .85 * gy + .75 * hold + .98 * nod - .4 * chest + .9 * count });
    pose(head, { cx: 12, cy: 14, turn: 9 * sway - 8 * count });
    set(body, { d: `M${17 - .5 * hold} 21v${-1 - .55 * chest}a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v${1 + .55 * chest}` });
    pose(body, { cx: 12, cy: 21, turn: 3.2 * sway, sx: 1 - .1 * hold });
    set(leftHead, { cx: 6 + inward + .7 * gx, cy: 4 + .7 * gy - 1.35 * bobL - .05 * free * near - .42 * chest - .45 * swap + 1.1 * hold - .5 * spring });
    set(rightHead, { cx: 18 - inward + .7 * gx, cy: 4 + .7 * gy - 1.35 * bobR - .05 * free * near - .42 * chest - .45 * swap + 1.1 * hold - .5 * spring });
    pose(leftArm, { x: .55 * inward + .7 * gx + 1.1 * sway - .55 * count, y: -1.1 * liftL + .4 * gy + .4 * hold, cx: 4, cy: 11.5 });
    pose(rightArm, { x: -.55 * inward + .7 * gx + 1.1 * sway - .55 * count, y: -1.1 * liftR + .4 * gy + .4 * hold, cx: 20, cy: 11.5 });
    pose(left, { cx: 4, cy: 13, turn: 7 * bobL - 4 * spring });
    pose(right, { cx: 20, cy: 13, turn: -7 * bobR + 4 * spring });
  };
};

// The key hangs from its ribbon and never stops swinging. The tooth rattles
// twice per swing and the apprentice keeps checking it is still there.
export const UserKey: Drawing = root => {
  const body = path(root, "");
  const head = part(root, "circle", { r: 4 });
  const key = part(root, "g");
  path(key, "M20 11v6");
  const tooth = path(key, "");
  part(key, "circle", { cx: 20, cy: 19, r: 2 });
  return state => {
    const { near, x, y, hold, click } = state;
    const { free, live, time, tap } = beats(state, 1.9);
    const swing = live * wave(time, 1.9);
    // The head glances a quarter swing ahead, quickest while the key hangs at the top.
    const lag = live * wave(time, 1.9, .25);
    const check = live * (pulse(time, 1.12, 1.42, 1.78));
    // The tooth rattles fastest exactly when the swing turns around.
    const jiggle = live * wave(time, .95);
    const twirl = Math.cos(2 * Math.PI * ramp(click, .02, .66));
    const lift = tap(.1, .3, .62) - .35 * tap(.5, .7, .95);
    const gx = free * x, gy = free * y;
    set(head, { cx: 10 + .8 * gx + 1.1 * lag - .5 * hold + .9 * check, cy: 7 + .8 * gy + .7 * hold - 1.5 * lift - .25 * live * Math.abs(lag) + .8 * check });
    // The twirl flips the tooth across the shaft. The ring stays round, so its
    // hole remains open at 16px while the tooth passes edge-on.
    const face = (1 - free) + free * twirl;
    set(tooth, { d: `M20 ${13 + .8 * jiggle}h${face * (2 + .35 * jiggle + .4 * free * near)}` });
    const place = {
      cx: 20, cy: 11, turn: -13 * gx + 17 * swing + 6 * hold + 8 * check, x: -1.25 * hold - .5 * free * near - .9 * check,
      y: .9 * gy - 1.1 * hold - .3 * free * near - .8 * lift,
    };
    pose(key, place);
    // The shoulder tucks from its tip whenever the swinging ring or shaft comes
    // close, first around the curve and then along the line.
    const hole = at(20, 19, place), top = at(20, 11, place), bottom = at(20, 17, place);
    const curve = 4 * Math.asin(2.072 / 4);
    const tip = (m: number) => {
      const turn = Math.max(0, curve - m) / 4;
      return { line: 6 - Math.max(0, m - curve), dx: 4 * Math.sin(turn), dy: 4 - 4 * Math.cos(turn) };
    };
    const clear = (m: number) => {
      const { line, dx, dy } = tip(m), end = [7 + line + dx, 15 + dy];
      return Math.hypot(end[0] - hole[0], end[1] - hole[1]) >= 5.4 && reach(end, top, bottom) >= 3.1;
    };
    const { line, dx, dy } = tip(least(clear, .8 * hold, 6));
    set(body, { d: `M3 21v-2a4 4 0 0 1 4-4h${line}a4 4 0 0 1 ${dx} ${dy}` });
  };
};

// Low and forward like a tray, the buckler sweeps across her charge and
// back, then balances on the move while she peers over the rim.
export const UserShield: Drawing = root => {
  const body = path(root, "");
  const head = part(root, "circle", { r: 4 });
  const shield = path(root, "M22 17.5c0 2.499-1.75 3.749-3.83 4.474a.5.5 0 0 1-.335-.005c-2.085-.72-3.835-1.97-3.835-4.47V14a.5.5 0 0 1 .5-.499c1 0 2.25-.6 3.12-1.36a.6.6 0 0 1 .76-.001c.875.765 2.12 1.36 3.12 1.36a.5.5 0 0 1 .5.5z");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.2);
    const cue = beat(1.98, 2.22, 2.46);
    const sweep = beat(.16, .56, 1.04);
    const hide = beat(.26, .66, 1.16);
    const tray = beat(.98, 1.26, 1.56) - beat(1.42, 1.72, 2.02);
    const peek = beat(1.5, 1.8, 2.14);
    const drop = tap(.02, .18, .42) - .4 * tap(.36, .54, .78) + .14 * tap(.68, .84, 1);
    const look = tap(.12, .38, .74);
    const gx = free * x, gy = free * y;
    set(head, { cx: 9 + .8 * gx - 1.25 * hide + .9 * peek - .7 * tray + 1.3 * look - .55 * hold, cy: 7 + .8 * gy + .35 * hide - .45 * peek - .7 * look + .6 * hold });
    const place = {
      cx: 18, cy: 17, x: .9 * gx - .35 * free * near - 2.7 * sweep + .7 * cue + .35 * hold,
      y: .9 * gy + .3 * free * near - 2.6 * hold + 1.1 * drop - .4 * peek - .7 * Math.abs(tray),
      turn: -11 * sweep + 4 * cue + 12 * tray - 3 * drop, sx: 1 + .07 * free * near + .04 * hold,
    };
    pose(shield, place);
    // The arm tucks ahead of the tilted rim: it ends a clear gap short of the
    // nearest point of the shield's left edge at shoulder height.
    let end = 10 - 1.7 * hide - .6 * hold + .3 * cue;
    for (const [px, py] of [[14, 14], [14, 15.5], [14, 17], [14.6, 13.5]]) {
      const [sx, sy] = at(px, py, place), dy = Math.abs(sy - 15);
      if (dy < 3.1) end = Math.min(end, sx - Math.sqrt(3.1 * 3.1 - dy * dy));
    }
    set(body, { d: `M${Math.max(6.2, end)} 15H6a4 4 0 0 0-4 4v2` });
  };
};

// The twin slides out from behind and the clerk tilts to meet it. They rock
// shoulder to shoulder, then share one long identical yawn.
export const UsersRound: Drawing = root => {
  const front = part(root, "g");
  path(front, "M18 21a8 8 0 0 0-16 0");
  const head = part(root, "circle", { cx: 10, cy: 8, r: 5 });
  const twin = path(root, "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2);
    const out = beat(.02, .38, .86) + .4 * beat(1.82, 2.06, 2.3);
    const tilt = beat(.14, .5, .98);
    const rockF = beat(.7, .92, 1.16) - .8 * beat(1.1, 1.32, 1.56);
    const rockB = beat(.86, 1.08, 1.32) - .8 * beat(1.26, 1.48, 1.72);
    const yawn = beat(1.44, 1.72, 2.06);
    const yawnB = beat(1.52, 1.82, 2.14);
    const wide = tap(0, .2, .52) - .42 * tap(.42, .62, .9);
    const nod = tap(.1, .3, .58) - .45 * tap(.48, .66, .9);
    const gx = free * x, gy = free * y;
    pose(front, { cx: 10, cy: 21, turn: 8 * rockF + 2 * gx, sx: 1 - .05 * hold });
    const hx = 10 + .9 * gx + .8 * tilt + .45 * hold + 1.1 * rockF, hy = 8 + .85 * gy + .3 * tilt + 1.4 * nod + .3 * hold - .35 * yawn;
    set(head, { cx: hx, cy: hy });
    pose(head, { cx: 10, cy: 8, sy: 1 + .13 * yawn, sx: 1 - .05 * yawn });
    const place = {
      cx: 20, cy: 20, x: .8 * gx - .3 * free * near + 1.5 * out - 1.35 * hold + 1.55 * wide,
      y: .6 * gy - .6 * out + .2 * hold, turn: -1 * free * near - 9 * rockB + 7 * wide, sy: 1 + .08 * yawnB,
    };
    // The twin rocks in only as far as the clerk's head allows. Its profile
    // stays a clear gap outside the circle, even in the huddle.
    const gap = 8.1;
    let room = 0;
    for (const [px, py] of [[17.55, 3.7], [18, 12]]) {
      const [tx, ty] = at(px, py, place), dy = ty - hy;
      if (Math.abs(dy) < gap) room = Math.max(room, Math.sqrt(gap * gap - dy * dy) - (tx - hx));
    }
    // Its back also stays clear of the clerk's shoulders.
    const [fx, fy] = at(22, 20, place), low = Math.abs(fy - 21);
    if (low < 3.2) room = Math.max(room, 10 + 8 * (1 - .05 * hold) + Math.sqrt(3.2 * 3.2 - low * low) - fx);
    const [bx, by] = at(20.9, 15.6, place), rise = 21 - by, reachX = 8 * (1 - .05 * hold) + 3.2;
    if (rise > 0 && rise < reachX) room = Math.max(room, 10 + Math.sqrt(reachX * reachX - rise * rise) - bx);
    pose(twin, { ...place, x: place.x + room });
  };
};

// The top slip rises to show itself off and the pocket gulps as it drops
// back. Under pressure the clasp holds everything in.
export const WalletCards: Drawing = root => {
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const card = path(root, "");
  const pocket = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.2);
    const rise = beat(.04, .36, .72) + .5 * beat(1.82, 2.02, 2.28);
    const wag = beat(.36, .56, .8) - beat(.62, .84, 1.06);
    const dip = beat(.8, 1.02, 1.3);
    const gulp = beat(.9, 1.16, 1.5) + .5 * beat(1.4, 1.62, 1.88);
    const flex = beat(1.02, 1.28, 1.6) - .6 * beat(1.5, 1.72, 1.98);
    // The release pops the slip through the rim quickly and well clear above it.
    const pop = tap(0, .14, .5) - .3 * tap(.44, .62, .86);
    const smile = tap(.14, .38, .78);
    const gx = free * x, gy = free * y;
    // The lift is steep around the rim, so the slip passes it in a frame or two.
    const pass = .15 * pop + .85 * ramp(pop, .3, .45);
    const peek = .75 * free * near + 1.75 * rise - 1.1 * dip + 6.9 * pass - .7 * hold;
    const inset = .55 * peek + .5 * pass;
    const tip = .7 * gx + .8 * wag;
    // The wallet stretches up with the rise so the slip can show itself off.
    const place = { sx: 1 + .06 * flex + .02 * pop - .025 * hold, sy: 1 - .05 * flex - .03 * hold + .02 * smile + .05 * rise, cy: 21, turn: 2.5 * flex, x: .35 * gx, y: .3 * gy };
    // Until the pop carries it over, each end of the slip keeps a slot below the rim.
    const under = 1 - ramp(pop, .3, .45);
    const end = (ex: number, ey: number) => ey + under * Math.max(0, at(ex, 3, place)[1] + 3.2 - ey);
    const left = 3 + inset + .7 * gx, right = 21 - inset + .7 * gx, y0 = 7 - peek + .35 * gy;
    set(card, { d: `M${left} ${end(left, y0 + tip)}L${right} ${end(right, y0 - tip)}` });
    // The dip keeps its centre while its width and radius change.
    const width = 6.4 - 1.5 * hold + .9 * smile + .5 * gulp;
    const radius = Math.max(width / 2 + .01, 4 - 1.1 * gulp + 2.8 * hold - .85 * smile + 2.4 * rise);
    const top = 11 + .45 * gy - .2 * gulp - .6 * rise;
    const shift = (6.4 - width) / 2 + .4 * gx;
    set(pocket, { d: `M3 ${top}h${3.75 + shift}a2 2 0 0 1 1.6.8l.45.6a${radius} ${radius} 0 0 0 ${width} 0l.45-.6a2 2 0 0 1 1.6-.8H21` });
    pose(frame, place);
  };
};

// The painter goes ring by ring from the smallest, each one re-laid behind
// the nib a moment late, then dabs twice before starting over.
export const WifiPen: Drawing = root => {
  const outer = path(root, "");
  const middle = path(root, "");
  const inner = path(root, "");
  const pen = path(root, "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2);
    const one = beat(.02, .24, .62);
    const two = beat(.42, .66, 1.06);
    const three = beat(.86, 1.12, 1.56);
    const reachI = beat(0, .22, .52), reachM = beat(.4, .64, .96), reachO = beat(.84, 1.1, 1.46);
    const dab = beat(1.4, 1.52, 1.66) + beat(1.64, 1.76, 1.9);
    const cock = beat(1.86, 2.04, 2.24);
    const lift = tap(0, .18, .48) - .3 * tap(.42, .6, .86);
    const bloomI = tap(.06, .24, .54), bloomM = tap(.14, .34, .66), bloomO = tap(.24, .46, .8);
    const gx = free * x, gy = free * y;
    // The pen turns about its nib, so each reach places the nib exactly: just
    // past the end of the inner ring, then the middle, then inside the outer.
    const place = {
      cx: 13.25, cy: 21.75,
      turn: 6 * free * near - 5 * gx + 4 * gy - 3 * reachI - 20 * reachM - 26 * reachO - 9 * cock - 10 * lift + 4 * hold,
      x: -.8 * free * near + .9 * gx + .46 * reachI + 4.41 * reachM + 5.95 * reachO - 1.74 * hold + 1.65 * lift,
      y: -1.2 * free * near + 1.1 * gy - 6.45 * reachI - 9.99 * reachM - 10.4 * reachO + .75 * dab - 3.6 * hold - .95 * lift,
    };
    pose(pen, place);
    // Points along the pen from nib to cap with the clearance each needs: the
    // nib is a point, the barrel is wide. Every ring stops short of the pen,
    // except that a held nib rests on the inner ring.
    const nib = at(13.25, 21.75, place), cap = at(19.88, 15.12, place);
    const along = Array.from({ length: 11 }, (_, i) => {
      const u = i / 10;
      return { p: [nib[0] + u * (cap[0] - nib[0]), nib[1] + u * (cap[1] - nib[1])], room: 3.3 - 2.8 * hold * Math.max(0, 1 - u / .3) + Math.min(2.12, .44 + 4.92 * u) };
    });
    const ring = (node: SVGPathElement, r: number, from: number, to: number, dx: number, dy: number) => {
      let end = to;
      for (const { p, room } of along) {
        const ox = p[0] - 12 - dx, oy = p[1] - 20 - dy, far = Math.hypot(ox, oy), off = Math.abs(far - r);
        const angle = Math.atan2(oy, ox) * 180 / Math.PI;
        // Within reach the ring ends where it is exactly room away from the pen.
        // Farther out the limit slides away quickly, so it never jumps when contact ends.
        const cos = Math.min(1, Math.max(-1, (far * far + r * r - room * room) / (2 * far * r)));
        const spare = off < room ? -Math.acos(cos) * 180 / Math.PI : 25 * (off - room);
        end = Math.min(end, angle + spare);
      }
      set(node, { d: arc(r, from, Math.max(from + 3, end)) });
      pose(node, { cx: 12, cy: 20, x: dx, y: dy });
    };
    // A short scripted retreat lingers after the nib leaves, so each ring is
    // re-laid a moment late.
    ring(inner, 5 + .35 * bloomI - .25 * hold, -134.4, -95.7 - 14 * one, .45 * gx, .45 * hold + .35 * gy);
    ring(middle, 10 + .55 * bloomM, -134.4, -69.5 - 16 * two, .35 * gx, .25 * gy);
    ring(outer, 15 + .65 * bloomO, -131.8, -48.2 - 18 * three, .25 * gx, .15 * gy);
  };
};

// One luxury struck per payday. The rule is drawn short, then ruled long,
// the stripe sinks at the loss and the chip quietly gives itself up.
export const CreditCardMinus: Drawing = root => {
  const card = part(root, "g");
  const border = path(card, "");
  const stripe = path(card, "");
  const chip = path(card, "");
  const minus = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.5);
    const short = beat(2.1, 2.62, 3.32);
    const taps = beat(2.12, 2.24, 2.38) + beat(2.38, 2.5, 2.66) + .6 * beat(2.64, 2.76, 2.92);
    const rule = beat(.66, 1.08, 1.56);
    const slump = beat(.36, .92, 1.6);
    const give = beat(1.16, 1.7, 2.5);
    const bow = beat(1.42, 1.84, 2.36);
    const snap = tap(0, .14, .36) - .45 * tap(.3, .46, .7) + .15 * tap(.6, .76, .96);
    const light = tap(.08, .32, .74);
    const gx = free * x, gy = free * y;
    set(stripe, { d: `M22 10Q12 ${10 + 3.1 * slump + .9 * gy + .8 * hold} 2 10` });
    set(chip, { d: `M${6 - .6 * give} ${14 + .7 * slump}h${2 - 1.8 * give}` });
    const place = { cx: 2, cy: 12, turn: 3.2 * hold - 1.2 * light + 1.6 * gy + 2.2 * bow - 3.4 * short + 1.4 * rule + 1.6 * taps, x: .45 * gx,
      y: -.7 * light + .4 * bow + .7 * slump, sy: 1 + .025 * light };
    pose(card, place);
    const left = 16 + 2.4 * short - 2.7 * rule - .9 * free * near + .9 * gx + .4 * hold;
    const turn = 6 * hold - 8 * snap - 6 * bow;
    set(minus, { d: `M${left} ${17 + .7 * gy + .9 * bow - .9 * short + 1.1 * taps + hold}H${22 - .4 * short + .9 * gx - .2 * hold}` });
    pose(minus, { cx: 19, cy: 17, turn });
    // The bottom edge stops a clear gap short of the rule's left end, so the
    // dash never reads as more border when it extends or the card floats up.
    const [dx, dy] = at(left, 17 + .7 * gy + .9 * bow - .9 * short + 1.1 * taps + hold, { cx: 19, cy: 17, turn });
    const [ex, ey] = at(12.536, 19, place), lean = Math.abs(dy - ey);
    const back = lean < 3.2 ? Math.max(0, ex - dx + Math.sqrt(3.2 * 3.2 - lean * lean)) : 0;
    set(border, { d: `M22 13V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h${Math.max(1, 8.536 - back)}` });
  };
};

// The plus jumps and lands on its own crossbar, proud each time, and a glint
// runs along the stripe as the chip stretches to show off.
export const CreditCardPlus: Drawing = root => {
  const card = part(root, "g");
  const border = path(card, "");
  const stripe = path(card, "");
  const chip = path(card, "");
  const plus = part(root, "g");
  path(plus, "M16 17h6");
  const bar = path(plus, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 1.8);
    const up = beat(0, .22, .44) + .55 * beat(.92, 1.08, 1.26);
    const land = beat(.38, .48, .68) + .55 * beat(1.2, 1.3, 1.48);
    const proud = beat(.5, .74, 1.02) + .5 * beat(1.32, 1.5, 1.7);
    const squat = beat(1.54, 1.74, 1.96);
    const glint = beat(.5, .8, 1.2);
    const run = ramp(stateTime(state, 1.8), .5, 1.2);
    const stretch = beat(.84, 1.12, 1.5);
    const burst = tap(0, .16, .44) - .3 * tap(.36, .54, .8);
    const lift = tap(.06, .28, .66);
    const gx = free * x, gy = free * y;
    const spot = 20.3 - 16.6 * run;
    const g = 1.3 * glint;
    set(stripe, { d: `M22 10H${spot + 1.4}Q${spot} ${10 - g} ${spot - 1.4} 10H2` });
    set(chip, { d: `M6 14h${2 + 1.7 * stretch}` });
    const sheet = { cx: 12, cy: 12, y: .4 * gy - .9 * lift - .7 * proud + .55 * land, turn: -1.4 * gx, sy: 1 + .02 * lift - .03 * land - .04 * squat };
    pose(card, sheet);
    const place = {
      cx: 19, cy: 17, turn: 7 * free * near + 4 * gx - 9 * squat,
      x: .9 * gx, y: 1.2 * gy - .35 * free * near + .8 * squat - 1.2 * up,
      sx: 1 - .28 * hold + .3 * burst + .1 * proud - .06 * squat, sy: 1 - .28 * hold + .3 * burst + .08 * proud - .2 * squat,
    };
    pose(plus, place);
    // The hop stretches the upright from its foot, but its top keeps a clear
    // gap under the stripe wherever the group and card have moved.
    const roof = at(19 + .9 * gx, 10, sheet)[1] + 3.2;
    const high = Math.min(16, Math.max(14 - 1.9 * up + .55 * land, 17 + (roof - 17 - place.y) / place.sy));
    // It also ducks under the end of the card's right edge when it leans in.
    const wall = at(22, 11.354, sheet);
    const top = high + least(d => Math.hypot(...[0, 1].map(i => at(19, high + d, place)[i] - wall[i])) >= 3.2, 0, 16 - high);
    set(bar, { d: `M19 ${top}V${20 - 1.5 * up - .4 * land}` });
    // The bottom edge gives way to the crossbar's left end during the burst.
    const [bx, by] = at(16, 17, place), [ex, ey] = at(12.536, 19, sheet), lean = Math.abs(by - ey);
    const back = lean < 3.2 ? Math.max(0, ex - bx + Math.sqrt(3.2 * 3.2 - lean * lean)) : 0;
    set(border, { d: `M22 11.354V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h${Math.max(1, 8.536 - back)}` });
  };
};

function stateTime({ t }: Pose, period: number) {
  return t % period;
}

// Refused once and never over it. Each arm re-cuts the air in turn, the
// stripe shudders behind and the chip slips out of sight.
export const CreditCardX: Drawing = root => {
  const card = part(root, "g");
  path(card, "M12.5 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3.5");
  const stripe = path(card, "");
  const chip = path(card, "");
  const cross = part(root, "g");
  const down = path(cross, "");
  const up = path(cross, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, time, beat, tap } = beats(state, 2);
    // A cut retracts slowly and slashes back fast with a short overshoot.
    const cutA = beat(.02, .26, .38), overA = beat(.34, .42, .56);
    const cutB = beat(.26, .5, .62), overB = beat(.58, .66, .8);
    const shudder = (beat(.5, .62, 1.1) + .8 * beat(1.66, 1.82, 2.22)) * Math.sin(2 * Math.PI * 10 * time);
    const flinch = beat(.5, .6, .86);
    const hide = beat(.86, 1.24, 1.92);
    const brace = beat(1.4, 1.72, 2.12);
    const spring = tap(0, .14, .4) - .38 * tap(.34, .52, .78) + .12 * tap(.66, .82, 1);
    const sag = tap(.1, .36, .76);
    const gx = free * x, gy = free * y;
    const a = 1 - .55 * cutA + .16 * overA, b = 1 - .55 * cutB + .16 * overB;
    // Each arm shrinks about the crossing so the pair never reads as a tick.
    set(down, { d: `M${19 - 2.5 * a} ${17 - 2.5 * a}l${5 * a} ${5 * a}` });
    set(up, { d: `M${19 + 2.5 * b} ${17 - 2.5 * b}l${-5 * b} ${5 * b}` });
    set(stripe, { d: `M2 10Q12 ${10 + 2.2 * shudder + .8 * sag} 22 10` });
    set(chip, { d: `M${6 - .9 * hide} 14h${2 - 1.85 * hide}` });
    pose(card, { cx: 2, cy: 12, x: -.45 * gx - .9 * flinch - .5 * hide - .5 * cutA, y: .7 * sag + .5 * hide - .4 * gy, turn: 2.4 * sag - .8 * gy - 3 * flinch + 2.6 * hide - 1.5 * brace - 2.8 * cutA + 1.6 * overA + 1.4 * brace * Math.sin(2 * Math.PI * 6 * time),
      sy: 1 - .04 * brace });
    const tight = .12 * free * near + .12 * brace;
    pose(cross, {
      cx: 19, cy: 17, x: -.55 * gx + .4 * flinch, y: -.9 * gy,
      sx: 1 - tight - .43 * hold + .26 * spring, sy: 1 - tight - .2 * hold + .14 * spring, turn: -4 * flinch + 7 * cutA - 7 * cutB + 7 * brace * Math.sin(2 * Math.PI * 6 * time),
    });
  };
};

// Pins recite in order. Three inside tick left to right, the five below
// answer from the far end, and the side nubs twitch at the rap.
export const MemoryStick: Drawing = root => {
  const stick = part(root, "g");
  const body = part(stick, "rect", { x: 2, y: 6, width: 20, height: 10, rx: 2 });
  const tops = [8, 12, 16].map(() => path(stick, ""));
  const bottoms = [4, 8, 12, 16, 20].map(() => path(stick, ""));
  const leftNub = path(stick, "");
  const rightNub = path(stick, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, live, time, beat, tap } = beats(state, 2.2);
    const gx = free * x, gy = free * y;
    const rap = beat(1.58, 1.7, 1.9) - .5 * beat(1.84, 1.96, 2.14);
    // Each recited line advances the body like a carriage. The rap sends it home.
    const carriage = live * (ramp(time, .06, .24) + ramp(time, .3, .48) + ramp(time, .54, .72) - 3 * ramp(time, 1.3, 1.6));
    tops.forEach((pin, i) => {
      const tick = beat(.02 + .24 * i, .16 + .24 * i, .42 + .24 * i);
      const pop = tap(.04 * i, .14 + .04 * i, .4 + .04 * i);
      const first = i ? 0 : .9 * free * near;
      const px = 8 + 4 * i + .35 * gx;
      set(pin, { d: `M${px} ${12 + .3 * gy - .6 * hold + .7 * tick}V${Math.max(8.85, 10 + .3 * gy - 1.35 * tick - first + .6 * hold - .9 * pop)}` });
    });
    bottoms.forEach((pin, i) => {
      const k = 4 - i;
      const answer = beat(.6 + .14 * k, .72 + .14 * k, .96 + .14 * k);
      const pop = tap(.08 + .07 * i, .2 + .07 * i, .44 + .07 * i);
      const px = 4 + 4 * i;
      set(pin, { d: `M${px} 16V${18 + 1.7 * answer - 1.05 * hold + 1.2 * pop + .25 * free * near}` });
      pose(pin, { cx: px, cy: 16, turn: -9 * gx, sy: 1 + .15 * gy });
    });
    const twitchL = beat(1.28, 1.42, 1.6) + rap, twitchR = beat(1.44, 1.58, 1.78) + rap;
    set(leftNub, { d: `M2 ${11 + .4 * gy}h${1.5 + 1.12 * twitchL - 1.1 * hold + .6 * tap(.3, .44, .66)}` });
    set(rightNub, { d: `M22 ${11 + .4 * gy}h${-1.5 - 1.12 * twitchR + 1.1 * hold - .6 * tap(.36, .5, .72)}` });
    pose(body, { cx: 12, cy: 16, sy: 1 - .06 * hold - .07 * rap });
    // The reply runs right to left, so the stick reads along with it.
    const read = beat(.62, .92, 1.24) - beat(1.06, 1.38, 1.74);
    pose(stick, { cx: 12, cy: 11, x: .3 * gx - .45 * carriage, y: .3 * gy + .5 * rap, turn: 4.5 * read });
  };
};
