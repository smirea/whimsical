import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Point on the 24-unit circle around the centre, angle in degrees clockwise from east.
function at(r: number, deg: number) {
  const a = deg * Math.PI / 180;
  return `${12 + r * Math.cos(a)} ${12 + r * Math.sin(a)}`;
}

function arc(r: number, from: number, to: number) {
  return `M${at(r, from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(r, to)}`;
}

export const BriefcaseConveyorBelt: Drawing = root => {
  const rollers = [6, 10, 14, 18].map(() => path(root, ""));
  const belt = path(root, "M21 20H3");
  const bag = part(root, "g");
  const handle = path(bag, "");
  const box = part(bag, "rect", { x: 4, y: 6, width: 16, height: 10, rx: 2 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The rollers tick one after another and the case rides each bump.
    const ride = h * wave(t, 1.2);
    const rock = h * wave(t, .6, .1);
    const flop = h * wave(t, 1.2, .3);
    const jolt = free * pulse(click, 0, .16, .52);
    const bounce = free * pulse(click, .12, .4, 1) * wave(click, .42);
    const land = free * pulse(click, .5, .74, 1);
    // Pressure squashes the case toward the belt, release jolts it clear.
    const bottom = 16 + 1 * hold + .4 * land;
    const height = 10 - 1.2 * hold - .4 * land + .4 * near;
    set(box, { y: bottom - height, height });
    const sway = 1.6 * flop + 1.2 * x + 2.2 * bounce - .8 * hold;
    set(handle, { d: `M8 ${bottom}L${8 + .55 * sway} ${bottom - height - 2 - .6 * jolt}a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2L16 ${bottom}` });
    pose(bag, { x: .9 * x + .7 * ride, y: .5 * y * (1 - .7 * hold) - 2.2 * jolt, turn: (6 * x + 3 * near) * (1 - .6 * hold) + 4 * rock - 3 * bounce, cx: 12, cy: bottom });
    rollers.forEach((roller, i) => {
      // Each roller tips over as the case passes and springs back upright.
      const tick = h * pulse((t + .3 * (3 - i)) % 1.2, 0, .18, .7);
      const lean = 1.4 * tick + .5 * x * near + .9 * free * pulse(click, .05 * i, .2 + .05 * i, .7);
      const press = .5 * hold;
      set(roller, { d: `M${6 + 4 * i} ${20 + press}l${lean} ${2 - press - .3 * Math.abs(lean) / 1.4}` });
    });
    set(belt, { d: `M21 20Q12 ${20 + 2 * hold + .5 * land - .6 * jolt + .3 * h * pulse(beat, 0, .3, .6)} 3 20` });
  };
};

export const BugX: Drawing = root => {
  const bug = part(root, "g");
  path(bug, "M12 11v9a6 6 0 0 1-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1.537");
  path(bug, "M9 7.13V6a3 3 0 0 1 6 0v1.13");
  const feelers = [path(bug, "M14.12 3.88 16 2"), path(bug, "m8 2 1.88 1.88")];
  const upperRight = path(bug, "M21 5a4 4 0 0 1-3.55 3.97");
  const upperLeft = path(bug, "M3 5a4 4 0 0 0 3.55 3.97");
  const middle = path(bug, "");
  const lower = path(bug, "M3 21a4 4 0 0 1 3.81-4");
  const cross = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // He sees the cross coming, folds his legs and rolls over to play dead.
    const curl = h * (pulse(beat, 0, .5, 1.5) + .6 * pulse(beat, 1.3, 1.7, 2.2));
    const roll = h * wave(t, 2.2, .15);
    const twitch = h * wave(t, .275) + .4 * near * wave(t, .4) * over;
    const hoverX = h * wave(t, 1.1);
    const stamp = free * pulse(click, 0, .1, .34);
    const spring = free * pulse(click, .08, .3, .7);
    const shiver = free * pulse(click, .25, .5, 1) * wave(click, .25);
    const fold = 26 * curl + 34 * hold - 22 * spring + 6 * shiver;
    pose(bug, { x: .5 * x - .3 * spring, y: .4 * y - .3 * hold, turn: 7 * roll - 2 * x * near + 3 * stamp, cx: 11, cy: 14 });
    // Feelers lean toward the pointer from their roots on the head.
    pose(feelers[0], { turn: -18 * near * (1 + .4 * x) * (.6 - .4 * y) + 10 * twitch - 14 * hold + 20 * spring, cx: 14.12, cy: 3.88 });
    pose(feelers[1], { turn: 18 * near * (1 - .4 * x) * (.6 - .4 * y) - 10 * twitch + 14 * hold - 20 * spring, cx: 9.88, cy: 3.88 });
    pose(upperRight, { turn: -fold, cx: 17.45, cy: 8.97 });
    pose(upperLeft, { turn: fold, cx: 6.55, cy: 8.97 });
    pose(lower, { turn: -.8 * fold, cx: 6.81, cy: 17 });
    const span = 4 - 1.5 * curl - 1.8 * hold + 1.2 * spring;
    set(middle, { d: `M6 13l${-span} ${.35 * fold / 26}` });
    // The cross hovers over him, lifts on pressure and stamps on release.
    const s = 2.5 - .3 * hold + .7 * stamp - .15 * spring;
    const cx = 18.5 + .55 * x + .3 * hoverX;
    const cy = 18.5 + .5 * y - .5 * near - .45 * hoverX * hoverX - .9 * hold + .9 * stamp + .3 * shiver;
    set(cross, { d: `M${cx - s} ${cy + s}l${2 * s} ${-2 * s}M${cx + s} ${cy + s}l${-2 * s} ${-2 * s}` });
  };
};

export const CarTaxiFront: Drawing = root => {
  const sign = path(root, "");
  const car = part(root, "g");
  path(car, "m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8");
  const lamps = [path(car, "M7 14h.01"), path(car, "M17 14h.01")];
  const box = part(car, "rect", { width: 18, height: 8, x: 3, y: 10, rx: 2 });
  const wheels = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // Left lamp, right lamp, and the sign nods along with every flash.
    const blinks = [h * pulse(beat, .1, .22, .4), h * pulse(beat, .7, .82, 1)];
    const rock = h * wave(t, 1.8, .05);
    const nod = h * (pulse(beat, .15, .35, .7) + pulse(beat, .75, .95, 1.3));
    const pop = free * pulse(click, 0, .18, .55);
    const spring = h * wave(t, .9, .1);
    const rebound = free * pulse(click, .06, .26, .62);
    const settle = free * pulse(click, .5, .72, 1);
    const dip = 1.3 * hold - 1 * rebound + .4 * settle;
    const turn = 6.5 * rock + 2.5 * x * near, lift = dip + .3 * y + .45 * spring;
    pose(car, { x: .6 * x, y: lift, turn, cx: 12, cy: 18 });
    set(box, { height: 8 - .3 * hold });
    blinks.forEach((b, i) => pose(lamps[i], { sy: 1 - .9 * b, sx: 1 + .4 * b, cx: 7 + 10 * i, cy: 14 }));
    // Wheels stay on the ground and hang from the rocking body's corners.
    const tip = 7 * Math.sin(turn * Math.PI / 180);
    wheels.forEach((wheel, i) => set(wheel, { d: `M${5 + 14 * i + .6 * x} ${17.95 + lift - .3 * hold + (i ? tip : -tip)}V20` }));
    // The roof sign perks up toward the pointer and pops off its mount on release.
    const rise = 1.1 * near - .3 * y + 1.8 * pop - .6 * settle;
    const sx = 12 + .9 * x + .3 * rock, sy = 2 - rise + dip + .45 * spring + .6 * nod;
    const half = 2 + .4 * near + .5 * pop - .4 * hold;
    const tilt = 9 * nod * wave(t, .9) + 10 * x * near - 16 * pop * wave(click, .5);
    pose(sign, { turn: tilt, cx: sx, cy: sy });
    set(sign, { d: `M${sx - half} ${sy}h${2 * half}` });
  };
};

export const CassetteTape: Drawing = root => {
  const deck = part(root, "g");
  part(deck, "rect", { width: 20, height: 16, x: 2, y: 4, rx: 2 });
  const reels = [part(deck, "circle", { cx: 8, cy: 10, r: 2 }), part(deck, "circle", { cx: 16, cy: 10, r: 2 })];
  const tape = path(deck, "");
  const hatch = path(deck, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    // The same sigh, rewound. The right reel always answers a beat behind the left.
    const wl = h * wave(t, 2.2), wr = -h * wave(t, 2.2, -.14);
    // A filling reel swells more than an emptying one shrinks, keeping its hub open.
    const left = Math.max(0, wl) - .55 * Math.max(0, -wl), right = Math.max(0, wr) - .55 * Math.max(0, -wr);
    const slide = h * wave(t, 1.1, .2);
    const dipH = h * pulse(t % 2.2, .9, 1.25, 1.8);
    const snap = free * pulse(click, 0, .1, .5) * wave(click, .25, .25);
    const bounceL = free * pulse(click, .04, .22, .56), bounceR = free * pulse(click, .14, .34, .72);
    const lean = .8 * x * near;
    const r = [2 + .75 * left - .4 * hold + .5 * bounceL + .2 * near + .25 * Math.max(0, -lean),
      2 + .75 * right - .4 * hold + .5 * bounceR + .2 * near + .25 * Math.max(0, lean)];
    const cy = 10 + .3 * y;
    reels.forEach((reel, i) => set(reel, { r: Math.max(1.55, r[i]), cx: 8 + 8 * i + .35 * x - (i ? 1 : -1) * .35 * hold, cy }));
    const lx = 8 + .35 * x + .35 * hold, rx = 16 + .35 * x - .35 * hold;
    const sag = 1 * slide - .6 * hold + 1.1 * snap;
    set(tape, { d: `M${lx} ${cy + r[0]}Q${12 + 1.4 * slide + 1.2 * (left - right)} ${(2 * cy + r[0] + r[1]) / 2 + sag} ${rx} ${cy + r[1]}` });
    const top = 16 + 1.1 * dipH + .3 * y + .4 * hold - .4 * near;
    // Both hatch feet stay pinned to the shell's floor however far the window dips.
    set(hatch, { d: `m6 20 ${.7 + .2 * hold} ${top - 18.9}A1.4 1.4 0 0 1 8.1 ${top}h7.8a1.4 1.4 0 0 1 1.4 1L${18 + .2 * hold} 20` });
    // The whole shell rocks with the reel that is winding.
    pose(deck, { x: .3 * x, y: .3 * y, turn: 3.5 * (left - right) * (1 - hold) + 2 * x - 3 * snap, cx: 12, cy: 20 });
  };
};

export const ChartNoAxesCombined: Drawing = root => {
  const tops = [18.463, 14.656, 16, 14.639, 10.656];
  const bars = tops.map(() => path(root, ""));
  const line = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // Five tellers stack coins in turn while the kite string tugs upward.
    const soar = free * pulse(click, 0, .2, .6);
    const jump = free * pulse(click, .1, .32, .66);
    const land = free * pulse(click, .55, .76, 1);
    bars.forEach((bar, i) => {
      const rise = h * pulse((beat + 2 - .22 * i) % 2, 0, .3, .8);
      const crouch = (1.3 + .2 * i) * hold;
      const hop = i === 0 ? 2.4 * jump - .5 * land : .5 * free * pulse(click, .05 + .06 * i, .2 + .06 * i, .6);
      const lean = .25 * near * (x * (i - 2) / 2 - y);
      const top = tops[i] - 1.2 * rise + crouch - lean - .3 * near;
      // Feet stay planted while each top leans toward the pointer, taller tellers farther.
      const sway = near * (1.1 + .25 * (21 - tops[i]) / 4) * x * (1 - .5 * hold);
      // The string falls to the west everywhere but its middle dip, so a west lean also bows the top down to keep the gap.
      const bow = i === 2 ? 0 : Math.max(0, -sway);
      set(bar, { d: `M${4 * i + 4 + sway} ${top - hop + bow}L${4 * i + 4} ${21 - (i === 0 ? 2.4 * jump : 0)}` });
    });
    const tug = h * (.5 + .5 * wave(t, 1, .25));
    const ripple = (k: number) => h * wave(t, 1, -.2 * k) - 1.1 * tug;
    const tx = 22 + .9 * x + 1.4 * near + 1.6 * soar, ty = 3 + .6 * y - 1.2 * near - 2.4 * soar + 1.6 * hold + .4 * land + .7 * ripple(0);
    const ax = 13 - .4 * tug, ay = 12 + .7 * ripple(1) + 1.1 * hold - 1.1 * soar + .25 * y;
    const bx = 9 - .3 * tug, by = 8 + .7 * ripple(2) + .9 * hold - 1.2 * soar + .3 * y;
    const ey = 15 + .5 * ripple(3) + .5 * hold + .7 * y - 1.6 * jump;
    set(line, { d: `M${tx} ${ty}L${ax + .354} ${ay - .354}a.5.5 0 0 1-.708 0L${bx + .354} ${by + .354}a.5.5 0 0 0-.707 0L${2 + .8 * x} ${ey}` });
  };
};

// A chevron with its tip at (tip, cy) opening toward dir (+1 right, -1 left).
function chevron(root: SVGGElement) {
  const stroke = path(root, "");
  return (tip: number, cy: number, dir: number, depth: number, spread: number, skew = 0) =>
    set(stroke, { d: `M${tip + dir * depth} ${cy - spread + skew}L${tip} ${cy}L${tip + dir * depth} ${cy + spread + skew}` });
}

export const ChevronsLeftRight: Drawing = root => {
  const left = chevron(root), right = chevron(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // A shared breath in, then each usher stretches, the right one trying to win.
    const inhale = h * pulse(beat, 0, .22, .45);
    const pushL = h * pulse(beat, .3, .62, 1.2);
    const pushR = h * pulse(beat, .95, 1.32, 2.1) * 1.2;
    const sharp = h * (.5 + .5 * wave(t, .6)) * .7;
    const outL = free * pulse(click, 0, .2, .62);
    const outR = free * pulse(click, .1, .32, .74);
    const wobble = free * pulse(click, .4, .7, 1) * wave(click, .3);
    const lean = 1.3 * near;
    const L = 4 - lean + .9 * x - .25 * Math.abs(y) + .8 * inhale - 1.6 * pushL + .6 * pushR - 1.3 * hold - 2.4 * outL + .5 * wobble;
    const R = 20 + lean + .9 * x + .25 * Math.abs(y) - .8 * inhale - .6 * pushL + 1.6 * pushR + 1.3 * hold + 1.9 * outR - .5 * wobble;
    const depth = 5 + 1.1 * sharp - .7 * hold + .3 * inhale;
    const spread = 5 - .8 * sharp + .4 * hold - .3 * inhale;
    left(L, 12 + .8 * y, 1, depth + .4 * outL, spread - .3 * outL, -.6 * y);
    right(R, 12 + .8 * y, -1, depth + .4 * outR, spread - .3 * outR, -.6 * y);
  };
};

export const ChevronsRightLeft: Drawing = root => {
  const right = chevron(root), left = chevron(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // Two shuffles closer, a nose bump, then a crooked recoil.
    const shuffle = h * (.5 * ramp(beat, .05, .3) + .5 * ramp(beat, .45, .7)) * (1 - ramp(beat, .98, 1.5));
    const kiss = h * pulse(beat, .78, .9, 1.02);
    const recoil = h * pulse(beat, .92, 1.15, 1.9);
    const crook = recoil * wave(t, .5, .1);
    const spring = free * pulse(click, 0, .16, .5);
    const wobble = free * pulse(click, .1, .4, 1) * wave(click, .3);
    // Sustained pressure keeps the tips apart; the arms close up and carry the squeeze instead.
    const inward = (.6 * near + .8 * shuffle + .35 * kiss) * (1 - .6 * hold) - 1.4 * recoil + .15 * hold - 2.4 * spring;
    const L = 9 + inward + .9 * x, R = 15 - inward + .9 * x;
    const spread = 5 - .35 * near + .8 * kiss - 1.1 * hold + .5 * spring;
    const depth = 5 - .5 * kiss + .3 * hold;
    right(R, 12 + .7 * y - .5 * kiss - .5 * hold - .9 * crook - .4 * wobble, 1, depth, spread, 1.4 * crook + .8 * wobble);
    left(L, 12 + .7 * y + .5 * kiss + .5 * hold + .9 * crook + .4 * wobble, -1, depth, spread, -1.4 * crook - .8 * wobble);
  };
};

export const CircleArrowUpLeftExit: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");
  const ring = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // The arrow slips out through the gap and whistles home. The ring swivels after it.
    const slip = h * (pulse(beat, 0, .55, 1.25) + .45 * pulse(beat, 1.3, 1.6, 2.05));
    const swivel = h * (pulse(beat, .2, .75, 1.6) - .5 * pulse(beat, 1.4, 1.8, 2.2));
    const peek = near * (.8 - .3 * (x + y));
    const dart = free * pulse(click, 0, .16, .52);
    const recoil = free * pulse(click, .08, .3, 1) * wave(click, .46, .1);
    const out = peek + 1.7 * slip - .9 * hold + 2.2 * dart;
    const r = 10 - 1.2 * hold + .5 * recoil + .2 * near;
    set(ring, { d: arc(r, -90 + 16 * swivel - 10 * recoil + 4 * x - 4 * y, 180 + 16 * swivel - 10 * recoil + 4 * x - 4 * y) });
    const ax = 2 - out, ay = 2 - out;
    const arm = 6 + .5 * slip - .4 * hold - .8 * dart;
    const wag = .8 * h * wave(t, .55) * slip;
    set(head, { d: `M${ax + wag} ${ay + arm}L${ax} ${ay}L${ax + arm} ${ay - wag}` });
    set(shaft, { d: `M${ax} ${ay}L${12 - .5 * out + .3 * x} ${12 - .5 * out + .3 * y}` });
  };
};

export const CircleFadingArrowUp: Drawing = root => {
  const rim = path(root, "");
  const dashes = [[64.7, 109.6], [132.3, 156.4], [180.7, 198.2], [222.6, 229.7]].map(([a, b]) => {
    const angle = (a + b) * Math.PI / 360;
    return { a, b, dx: Math.cos(angle), dy: Math.sin(angle), stroke: path(root, "") };
  });
  const head = path(root, "");
  const shaft = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The flakes chase each other up the rim while the lamp keeps signalling.
    const climb = h * (pulse(beat, .1, .7, 1.5) + .6 * pulse(beat, 1.45, 1.9, 2.4));
    const flare = h * (pulse(beat, .45, .8, 1.3) + .8 * pulse(beat, 1.7, 2, 2.4));
    const leap = free * pulse(click, 0, .18, .55);
    const scatter = free * pulse(click, .04, .26, .8);
    const settle = free * pulse(click, .5, .74, 1);
    set(rim, { d: arc(10 + .3 * scatter, -90, 42.4) });
    dashes.forEach(({ a, b, dx, dy, stroke }, i) => {
      // The chase starts at the bottom fleck and travels up the faded side, each one lifting off the rim as it passes.
      const local = (beat + 2.4 - .17 * i) % 2.4;
      const chase = h * pulse(local, 0, .4, 1.1) - .5 * h * pulse(local, 1.3, 1.75, 2.3);
      const lift = h * pulse(local, .05, .3, .7);
      // Shimmer toward the pointer when it comes from the faded side.
      const toward = x * dx + y * dy;
      const shift = 7 * chase + 2 * toward;
      const grow = .6 * near + .9 * near * (.5 + .5 * wave(t, .8)) * over + .6 * Math.max(0, toward) + .8 * chase - .6 * hold;
      set(stroke, { d: arc(10 + (.4 + .65 * (1 - over)) * Math.max(0, toward) + .9 * lift + (1.6 + .3 * i) * scatter - .3 * hold, a + shift - grow, b + shift + grow) });
    });
    const tip = 8 - .3 * near - 1.8 * climb + 2.6 * hold - 2.2 * leap + .6 * settle + .9 * y;
    const wing = 4 + .8 * near + .9 * flare - .5 * hold + .8 * leap;
    const cx = 12 + .5 * x;
    set(head, { d: `M${cx + wing} ${tip + 4 - .3 * flare + .3 * hold}L${cx} ${tip}L${cx - wing} ${tip + 4 - .3 * flare + .3 * hold}` });
    set(shaft, { d: `M${12 + .25 * x} ${16 + .8 * y - .8 * climb + .5 * hold - 1 * leap}L${cx} ${tip}` });
  };
};

export const CircleSpeedLines: Drawing = root => {
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  const ball = part(root, "circle", { cx: 16, cy: 12, r: 6 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // A surge forward, then three breaths stream behind him in order.
    const surge = h * (pulse(beat, 0, .3, .9) + .6 * pulse(beat, .9, 1.2, 1.8));
    const bob = h * wave(t, .9, .2);
    const shoot = free * pulse(click, 0, .16, .5);
    const back = free * pulse(click, .4, .66, 1);
    const cx = 16 + .7 * x + .5 * near + 1.4 * surge - 1.3 * hold + 2.2 * shoot - .5 * back;
    const cy = 12 + .7 * y + .5 * bob;
    set(ball, { cx, cy });
    // Upper, middle and lower keep their own distance from the ball.
    [[-5, 8.662, 3.838], [0, 10, 4], [5, 8.662, 3.338]].forEach(([dy, gap, len], i) => {
      const whip = h * pulse((beat + 1.8 - .55 * [1, 0, 2][i]) % 1.8, .05, .35, .95);
      const trail = free * pulse(click, .06 + .07 * i, .3 + .07 * i, .9);
      const end = cx - gap - .4 * hold - .6 * whip;
      const length = len + 1.1 * near + 1.8 * whip - 1.4 * hold + 2.4 * trail + .4 * Math.abs(y) * (dy ? 1 : .5);
      const ly = cy + dy * (1 - .12 * hold) - .5 * y * (dy === 0 ? .3 : 1);
      set(lines[i], { d: `M${end} ${ly}H${end - length}` });
    });
  };
};
