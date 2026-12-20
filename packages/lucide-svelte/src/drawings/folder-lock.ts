import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The plain Lucide folder with movable sides, tab height and top line.
function folder(left = 2, right = 22, top = 6, tab = 3, bottom = 20, shoulder = 12.1) {
  return `M${right - 2} ${bottom}a2 2 0 0 0 2-2V${top + 2}a2 2 0 0 0-2-2H${shoulder}
    a2 ${2 * tab / 3} 0 0 1-1.69 ${-.3 * tab}l-.81 ${-.4 * tab}a2 ${2 * tab / 3} 0 0 0-1.67 ${-.3 * tab}
    H${left + 2}a2 2 0 0 0-2 2V${bottom - 2}a2 2 0 0 0 2 2Z`;
}

// The shackle stretches rather than lifting free, so the lock never opens.
export const FolderLock: Drawing = root => {
  const file = path(root, "");
  const lock = part(root, "g");
  part(lock, "rect", { width: 8, height: 5, x: 14, y: 17, rx: 1 });
  const shackle = path(lock, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.6;
    const free = 1 - hold;
    const hop = pulse(click, 0, .16, .42);
    const thunk = free * pulse(click, .3, .48, .9);
    const loop = over * (1 - hop);
    const tug = loop * (pulse(beat, 0, .15, .34) + .5 * pulse(beat, .86, 1.02, 1.24));
    const jam = loop * (pulse(beat, .32, .4, .6) + .4 * pulse(beat, 1.22, 1.3, 1.5));
    const rattle = loop * (pulse(beat, .36, .5, 1.1) + .45) * wave(t, .27);
    // Ease the upward gaze while standing guard so the corner can still clear the shackle.
    const watch = (1 - over) * (1 - hop);
    const guard = free * near * watch;
    const gazeY = y * (1 - .6 * watch);
    const lift = .55 * guard * near + free * (.5 * near - .35 * gazeY + 1.35 * tug - .95 * jam + 1.5 * hop - .5 * thunk) - 1.15 * hold;
    set(shackle, { d: `M20 17v${-2 - lift}a2 2 0 1 0-4 0v${2 + lift}` });
    const drop = .25 * hold - guard + free * (.45 * gazeY + .55 * thunk + .3 * jam);
    pose(lock, { cx: 18, cy: 22, x: free * (.65 * x + .32 * rattle), y: drop,
      turn: 4 * guard + free * (3 * x + 6 * rattle - 4 * thunk) });
    const flinch = 1.2 * guard + free * (.35 * near + .3 * x + 1.1 * jam + .9 * thunk + .45 * loop * wave(t, .8, .2)) + .6 * hold;
    set(file, { d: `M${10 - .7 * flinch} 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2
      a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2V${Math.min(10.5 - .9 * flinch, 10.4 - lift + drop)}` });
  };
};

// It sucks in from both sides at once, and the last line holds its breath with it.
export const FolderMinus: Drawing = root => {
  const file = path(root, "");
  const line = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .15, .45);
    const exhale = free * pulse(click, .28, .52, 1);
    const loop = over * (1 - snap);
    const breath = loop * (.5 - .5 * wave(t, 2, .25));
    const dip = loop * (.5 - .5 * wave(t, 2, .12));
    const tremor = loop * .45 * wave(t, .5, .1);
    const pinch = free * (.35 * near + 1.35 * breath + tremor - 1.6 * snap + .4 * exhale) + 1.85 * hold;
    const width = 3 - pinch;
    const cx = 12 + free * (.9 * x + .3 * tremor), cy = 13 + free * .75 * y;
    set(line, { d: `M${cx - width} ${cy}h${2 * width}` });
    const waist = free * (.25 * near + .85 * breath + .35 * tremor - .7 * exhale) + .9 * hold;
    set(file, { d: folder(2 + waist + free * .3 * x, 22 - waist + free * .3 * x, 6 + free * .35 * y,
      3 - 1.1 * dip - .5 * hold + free * (.35 * near + .9 * snap)) });
  };
};

// Gossip passes along the pipe, left ear first, with the folder bobbing on its stem.
export const FolderNetwork: Drawing = root => {
  const stem = path(root, "");
  const file = path(root, "M17 4a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6l.6.8a1.5 1.5 0 0 0 1.2.6z");
  const right = path(root, "");
  const left = path(root, "");
  const node = part(root, "circle", { cx: 12, cy: 20, r: 2 });

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.8;
    const free = 1 - hold;
    const shoot = free * pulse(click, 0, .16, .5);
    const ring = free * pulse(click, .1, .4, 1) * wave(click, .25);
    const loop = over * (1 - shoot);
    const pump = loop * (pulse(beat, 0, .2, .5) + .6 * pulse(beat, .9, 1.1, 1.4));
    const leftTwitch = loop * (pulse(beat, .3, .45, .7) - .4 * pulse(beat, 1.3, 1.45, 1.75));
    const rightTwitch = loop * (pulse(beat, .55, .7, .95) - .4 * pulse(beat, 1.5, 1.62, 1.8));
    const r = 2 + free * (.45 * near + .55 * pump + .5 * ring + .2 * loop * wave(t, .6, .2)) - .55 * hold;
    const nx = 12 + free * .9 * x, ny = 20 + free * .3 * y;
    set(node, { cx: nx, cy: ny, r });
    const reach = 1.7 * hold - free * (.35 * near + 1.3 * shoot);
    set(left, { d: `M${3 + reach} ${20 - 1.3 * leftTwitch + free * .35 * y}L${nx - r} ${ny}` });
    set(right, { d: `M${21 - reach} ${20 - 1.3 * rightTwitch + free * .35 * y}L${nx + r} ${ny}` });
    const bob = free * (-.3 * near + .6 * y - .9 * pump + .4 * loop * wave(t, .9, .1) - .6 * shoot) + .7 * hold;
    pose(file, { x: free * .65 * x, y: bob });
    set(stem, { d: `M${12 + free * .65 * x} ${14 + bob}L${nx} ${ny - r}` });
  };
};

// The porter's chevron waves you along twice before pointing the whole way.
export const FolderSymlink: Drawing = root => {
  const file = path(root, "");
  const chevron = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.2;
    const free = 1 - hold;
    const flick = free * pulse(click, 0, .16, .46);
    const straighten = free * pulse(click, .3, .52, 1);
    const loop = over * (1 - flick);
    const beckon = loop * (pulse(beat, 0, .18, .42) + pulse(beat, .42, .6, .84));
    const sweep = loop * (pulse(beat, .84, 1.2, 1.7) + .25 * wave(t, 1.1, .3));
    // A porter's small bow closes the loop while the arm comes home.
    const nod = loop * pulse(beat, 1.45, 1.8, 2.2);
    const reach = free * (1.65 * near + .4 * x - .9 * beckon + 1.9 * sweep + 2.3 * flick - .5 * straighten) - 1.3 * hold;
    const tip = 11 + reach;
    const cy = 13 + free * (.7 * y + 1.2 * nod);
    const span = 3 - 1.3 * hold + free * (.5 * beckon + .3 * flick);
    const depth = 3 - 1.5 * hold - free * (1.2 * beckon - .4 * flick - .6 * x);
    set(chevron, { d: `M${tip - depth} ${cy - span}l${depth} ${span}l${-depth} ${span}` });
    const bow = free * (.65 * near + .5 * y - .4 * x + .9 * sweep + .7 * beckon + 1.1 * nod - .8 * straighten) + .5 * hold;
    set(file, { d: `M2 9.35V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10
      a2 2 0 0 1-2 2Q12 ${20 + 2 * bow} 4 20a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2L${tip} ${cy}` });
  };
};

// Hops on the launch pad, each hop popping the tab like a hatch.
export const FolderUp: Drawing = root => {
  const file = path(root, "");
  const shaft = path(root, "");
  const head = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const launch = free * pulse(click, 0, .17, .5);
    const lid = free * pulse(click, .08, .3, .75);
    const loop = over * (1 - launch);
    const phase = (t % .5) / .5;
    const hop = loop * Math.sin(Math.PI * phase) ** 2;
    const pop = loop * pulse(phase, .25, .5, .9);
    const crouch = 2 * hold - free * .4 * near;
    const lift = free * (.7 * near - .5 * y + 1.7 * hop + 2.1 * launch);
    const ax = 12 + free * .85 * x;
    const top = 6 - free * (.4 * near + .5 * pop + 1 * lid) + .3 * hold;
    // The nose stops short of the lid so the two never fuse at button size.
    const tipY = Math.max(top + 2.6, 10 + crouch - lift);
    const baseY = 16 - free * (.6 * hop + .6 * launch) + .2 * hold;
    const wing = 3 + .5 * hold - free * .4 * launch;
    const drop = 3 - 1.2 * hold + free * .4 * launch;
    set(shaft, { d: `M${ax} ${tipY}V${baseY}` });
    set(head, { d: `M${ax - wing} ${tipY + drop}l${wing} ${-drop}l${wing} ${drop}` });
    set(file, { d: folder(2, 22, top,
      3 + free * (.3 * near + 1.1 * pop + .9 * lid + .3 * x) - .6 * hold) });
  };
};

// Two clerks slide drafts across at once, then pretend nothing happened.
export const GitCompare: Drawing = root => {
  const upper = part(root, "circle", { r: 3 });
  const lower = part(root, "circle", { r: 3 });
  const outward = path(root, "");
  const inward = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2;
    const free = 1 - hold;
    const shove = free * pulse(click, 0, .15, .42);
    const recoil = free * pulse(click, .3, .52, 1);
    const loop = over * (1 - shove);
    const first = loop * (pulse(beat, 0, .3, .7) + .35 * pulse(beat, 1.5, 1.7, 2));
    const second = loop * (pulse(beat, .55, .85, 1.3) + .35 * pulse(beat, 1.15, 1.35, 1.65));
    const eye = loop * (wave(t, 2, .1) + .35 * wave(t, .67, .3));
    const lean = 1.3 * hold + free * (.5 * near - .6 * recoil);
    const ax = lean + free * (.5 * x + .5 * eye), ay = lean + free * (.5 * y - .5 * eye);
    const bx = -lean + free * (.5 * x - .5 * eye), by = -lean + free * (.5 * y + .5 * eye);
    set(upper, { cx: 6 + ax, cy: 6 + ay });
    set(lower, { cx: 18 + bx, cy: 18 + by });
    const e1 = free * (1.5 * first + 1.6 * shove - .4 * recoil) - .6 * hold;
    const e2 = free * (1.5 * second + 1.6 * shove - .4 * recoil) - .6 * hold;
    set(outward, { d: `M${13 - e1 + .8 * ax} ${6 + ay}H${16 + bx}a2 2 0 0 1 2 2V${15 + by}` });
    set(inward, { d: `M${11 + e2 + .8 * bx} ${18 + by}H${8 + ax}a2 2 0 0 1-2-2V${9 + ay}` });
  };
};

// The vertical hiccups first, the horizontal answers, then both tiptoe back.
export const Grid2X2: Drawing = root => {
  const across = path(root, "");
  const down = path(root, "");
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.2;
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .14, .4);
    const shiver = free * pulse(click, .1, .35, 1) * wave(click, .2);
    const loop = over * (1 - snap);
    const hic = (start: number) => pulse(beat, start, start + .08, start + 1.5) + .4 * pulse(beat, start + 1.5, start + 1.6, 2.2);
    const side = loop * (2 * hic(0) - .6 * wave(t, 1.1, .2) + .3 * wave(t, .44, .1));
    const up = loop * (1.8 * hic(.28) - .5 * wave(t, 1.1, .45));
    const pin = (corner: number) => hold * (1.6 + .7 * corner);
    const cx = 12 + pin(x) + free * (1.6 * x + .3 * near + side - 1.4 * snap);
    const cy = 12 + pin(y) + free * (1.6 * y + .3 * near - up - 1.4 * snap);
    set(down, { d: `M${cx} 3V21` });
    set(across, { d: `M3 ${cy}H21` });
    pose(frame, { sx: 1 + .03 * shiver - .015 * hold, sy: 1 - .03 * shiver - .015 * hold, turn: 1.2 * shiver });
  };
};

// Two uprights shuffle along the shelf to spread the five clerks over six holes.
export const Grid3X2: Drawing = root => {
  const second = path(root, "");
  const shelf = path(root, "");
  const first = path(root, "");
  part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.4;
    const free = 1 - hold;
    const spring = free * pulse(click, 0, .16, .5) - .45 * free * pulse(click, .4, .62, 1);
    const loop = over * (1 - Math.abs(spring));
    const step = (a: number, b: number) => ramp(beat, a, b);
    const rightGo = step(0, .22) - step(1.2, 1.42);
    const leftGo = step(.3, .52) - step(1.5, 1.72);
    const wobble = loop * .3 * wave(t, .6, .1);
    const squeeze = 1.6 * hold;
    // Both uprights shed the sideways lean as they make room for the shuffle.
    const lean = x * (1 - .8 * loop - .65 * Math.abs(spring));
    const l = 9 + squeeze + free * ((1.1 - .5 * loop) * near + 1.1 * lean + loop * 1.7 * leftGo + wobble - 1.3 * spring);
    const r = 15 - squeeze + free * (.2 * near + 1.1 * lean + loop * 1.7 * rightGo - wobble + 1.3 * spring);
    const tilt = free * .8 * lean;
    set(first, { d: `M${l + tilt} 3L${l - tilt} 21` });
    set(second, { d: `M${r + tilt} 3L${r - tilt} 21` });
    const level = 12 + free * .9 * y;
    const bow = free * (.5 * y + loop * (1.2 * pulse(beat, 0, .3, .6) + 1.2 * pulse(beat, 1.2, 1.5, 1.8) + .4 * wave(t, 1.2))) + .6 * hold;
    set(shelf, { d: `M3 ${level}Q12 ${level + 2 * bow} 21 ${level}` });
  };
};

// Old Barrow rocks back on his squeaky wheel, the crates sliding up his frame.
export const HandTruck: Drawing = root => {
  const truck = part(root, "g");
  const crates = path(truck, "m15.614 7.108-2.115-4.53a1 1 0 0 0-1.329-.484l-2.3 1.073a1 1 0 0 0-.484 1.33l4.783 10.247a1 1 0 0 0 1.329.483l5.925-2.765a1 1 0 0 0 .483-1.329l-2.245-4.81a1 1 0 0 0-1.329-.484l-6.831 3.188");
  path(truck, "M2 3.268a2 2 0 0 1 2.812.886l7 15a2 2 0 0 0 2.659.967L20 17.54");
  const wheel = part(root, "circle", { cx: 10, cy: 20, r: 2 });

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const hop = free * pulse(click, 0, .17, .48);
    const spin = free * (pulse(click, .05, .3, .7) - .4 * pulse(click, .55, .75, 1));
    const loop = over * (1 - hop);
    const rock = loop * wave(t, 2.2, .05);
    const jostle = loop * (.6 * wave(t, 2.2, -.1) + .4 * wave(t, .55, .2));
    const roll = free * (.45 * x + .5 * loop * wave(t, 2.2, -.2) + .9 * spin);
    pose(truck, { cx: 10, cy: 20, x: roll, turn: free * (-4 * near - 3 * y + 3 * x - 7 * rock + 3 * hop) + 2 * hold });
    set(wheel, { cx: 10 + roll });
    // Slide along the frame so the crates never cross the rail.
    const slide = free * (.3 * near + 1.1 * jostle + 1.8 * hop) - .9 * hold;
    pose(crates, { cx: 16, cy: 15, x: -.42 * slide, y: -.906 * slide, sx: 1 + .04 * hold, sy: 1 - .07 * hold });
  };
};

// One beat leaves with each telegram. The heart lets out a little air and waits for it back.
export const HeartMinus: Drawing = root => {
  const heart = path(root, "m14.876 18.99-1.368 1.323a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5a5.2 5.2 0 0 1-.244 1.572");
  const minus = path(root, "M15 15h6");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const tug = free * pulse(click, 0, .16, .45);
    const dip = free * pulse(click, .2, .45, .9);
    const loop = over * (1 - tug);
    const away = loop * (.5 - .5 * wave(t, 2.2, .25) + .25 * pulse(t % 2.2, .9, 1.1, 1.4));
    const flutter = loop * .45 * wave(t, .44);
    const gone = free * (.5 * near + 1.4 * away + 1.6 * tug) + 1.5 * hold;
    pose(minus, { cx: 18, cy: 15, x: Math.min(1.7, gone + free * .4 * x), y: .5 * gone + free * (.5 * y + flutter), sx: 1 - .15 * hold });
    const shrink = free * (.02 * near + .11 * away - .03 * dip + .025 * flutter) + .13 * hold;
    pose(heart, { cx: 11, cy: 13, sx: 1 - shrink, sy: 1 - shrink * 1.1, x: free * .5 * x, y: free * (.5 * y + 1.1 * dip) });
  };
};
