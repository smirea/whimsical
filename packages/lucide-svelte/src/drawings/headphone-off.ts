import { carryHover, clamp, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const HeadphoneOff: Drawing = root => {
  const all = part(root, "g");
  const band = (ex: number, ey: number) => `M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7A9 9 0 0 1 ${ex} ${ey}`;
  const left = path(all, band(5.636, 5.636));
  const right = part(all, "g");
  path(right, "M21 14h-1.343");
  path(right, "M9.128 3.47A9 9 0 0 1 21 12v3.343");
  path(right, "M20.414 20.414A2 2 0 0 1 19 21h-1a2 2 0 0 1-2-2v-3");
  const slash = path(all, "m2 2 20 20");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // She eases the cups off her ears, then shushes herself with the slash.
    const lift = h * (ramp(beat, 0, .45) - ramp(beat, 1.5, 2.2));
    const shush = h * (pulse(beat, .35, .55, .8) - .8 * pulse(beat, .7, .9, 1.15) + .5 * pulse(beat, 1.05, 1.25, 1.6));
    const wag = free * pulse(click, 0, .12, 1) * wave(click, .32);
    const droop = free * pulse(click, .2, .45, 1);
    // The right cup moves along the slash so its gap stays around the finger.
    const slide = 1.1 * lift - 1 * hold + .9 * droop + .3 * near;
    const leftTurn = 6 * lift - 5 * hold - 4 * droop + 3 * near + 2 * x, leftY = .7 * droop;
    // On approach the finger rises to her lips and leans toward you.
    const slashTurn = 5 * shush + 7 * wag - 2.5 * x * near, slashY = -.9 * near - .4 * hold;
    // The band's cut end follows the slash: intersect the slash with the band's 9-unit circle in the band's own frame.
    const [ax, ay] = turned(2, 2, slashTurn, 17, 17);
    const [ux, uy] = turned(Math.SQRT1_2, Math.SQRT1_2, slashTurn - leftTurn, 0, 0);
    const [bx, by] = turned(ax, ay + slashY - leftY, -leftTurn, 12, 3);
    const dx = bx - 12, dy = by - 12, b = dx * ux + dy * uy;
    const s = -b - Math.sqrt(Math.max(0, b * b - dx * dx - dy * dy + 81));
    set(left, { d: band(bx + s * ux, by + s * uy) });
    pose(left, { turn: leftTurn, y: leftY, cx: 12, cy: 3 });
    // The right side turns most of the way with the slash so the wag never reaches the headband.
    pose(right, { x: slide, y: slide + .5 * droop, turn: .7 * slashTurn, cx: 17, cy: 17 });
    pose(slash, { y: slashY, turn: slashTurn, cx: 17, cy: 17 });
    pose(all, { x: .7 * x, y: .7 * y - .3 * lift });
  };
};

function turned(px: number, py: number, deg: number, cx: number, cy: number) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [cx + c * (px - cx) - s * (py - cy), cy + s * (px - cx) + c * (py - cy)];
}

function houseLeft(dx: number, dy: number, sill = 0) {
  return `M${12.343 - sill} 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.527L${10.709 + dx} ${2.473 + dy}a2 2 0 0 1 2.582 0L20.291 8.473A2 2 0 0 1 21 10.001v2.354`;
}

export const HouseArrowLeft: Drawing = root => {
  const house = part(root, "g");
  const shell = path(house, houseLeft(0, 0));
  const door = path(house, "M9 21v-8a1 1 0 0 1 1-.999h4a1 1 0 0 1 .857.485");
  const cat = part(root, "g");
  const tail = path(cat, "m18 15-3 3");
  path(cat, "M21 18h-6l3 3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // The cat strolls in with little steps, stops on the step, then drifts off again.
    const walk = ramp(beat, 0, 1) - ramp(beat, 1.55, 2.4);
    const steps = (ramp(beat, 0, .1) - ramp(beat, .85, 1) + .8 * (ramp(beat, 1.5, 1.65) - ramp(beat, 2.25, 2.4))) * Math.abs(Math.sin(Math.PI * beat / .3));
    const swish = h * wave(t, 1.2, .3);
    const flick = h * pulse(beat, .95, 1.15, 1.55) * wave(t, .4);
    const welcome = h * pulse(beat, .6, 1.15, 2);
    const hop = free * pulse(click, 0, .14, .42);
    const shiver = free * pulse(click, .12, .3, .85) * wave(click, .16);
    const settle = free * pulse(click, .4, .62, 1);
    // The roof tips toward the visitor and the wall leans out for the cat.
    const lean = 3 * welcome + .8 * h * wave(t, 2.4, .7) + 1.2 * near + 1.5 * hold - 1.2 * settle;
    const catX = -1.3 * h * walk + .5 * x - 2 * hold + .55 * shiver;
    // The doorway draws its lintel and sill back as the cat steps through.
    const inward = Math.max(0, -catX + .2 * lean), lintel = 1.8 * clamp(.6 * inward / 1.8), sill = 1.8 * clamp((.7 * inward - .3) / 1.8);
    const arc = Math.max(0, 1 - lintel);
    pose(house, { turn: lean, y: -.9 * hop + .3 * settle, cx: 3, cy: 21 });
    set(door, { d: `M9 21v-8a1 1 0 0 1 1-.999h${4 - Math.max(0, lintel - 1) * .8}a1 1 0 0 1 ${.857 * arc} ${.485 * arc}` });
    set(shell, { d: houseLeft(.9 * x + .4 * near + .5 * welcome, .5 * y - .5 * near + .7 * hold - 1.6 * hop + .5 * settle, sill) });
    pose(cat, { x: catX, y: -.6 * h * steps + .4 * y + .2 * hold, cx: 15, cy: 18 });
    pose(tail, { turn: 9 * swish + 12 * flick + 10 * hold + 10 * near * (.5 - .5 * y), cx: 15, cy: 18 });
  };
};

function houseRight(dx: number, dy: number, bulge: number, tip = 0) {
  const wall = 2.344 - tip;
  return `M12.353 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528L${10.709 + dx} ${2.472 + dy}a2 2 0 0 1 2.582 0L20.291 8.472A2 2 0 0 1 21 10q${bulge} ${wall / 2} 0 ${wall}`;
}

export const HouseArrowRight: Drawing = root => {
  const house = part(root, "g");
  const shell = path(house, houseRight(0, 0, 0));
  path(house, "M14.87 12.508A1 1 0 0 0 14 12h-4a1 1 0 0 0-1 1v8");
  const teen = part(root, "g");
  path(teen, "m17.999 21 3-3h-6");
  path(teen, "m20.999 18-3-3");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2;
    // One sharp shove from the wall, a stumble, and the roof cranes to watch.
    const shove = h * pulse(beat, 0, .12, .45);
    const out = h * (ramp(beat, .05, .35) - ramp(beat, .7, 2));
    // Slouching back up the path in heavy steps while the roof keeps peering.
    const trudge = h * (ramp(beat, .55, .7) - ramp(beat, 1.7, 1.95)) * Math.abs(Math.sin(Math.PI * beat / .32));
    const peer = h * pulse(beat, .5, 1.1, 1.9) * wave(t, .8);
    const stumble = h * pulse(beat, .25, .45, 1) * wave(t, .5, .1);
    // The roof keeps craning after him through the return steps and only straightens at the seam.
    const crane = h * (ramp(beat, .3, .8) - ramp(beat, 1.75, 2));
    const bolt = free * pulse(click, 0, .14, .58);
    const settle = free * pulse(click, .3, .55, 1);
    const teenX = 1.5 * out + .5 * x + .4 * near - 1.6 * hold + 2.6 * bolt - .4 * settle;
    // The wall tip pulls back as the arrow passes under it.
    const tip = 1.7 * clamp((.75 * (teenX - .1 * y) + .6 * shove) / 1.7);
    const watch = Math.max(0, -x) * (1 - over) * free;
    pose(house, { turn: 2 * shove + 1.2 * near + 3.5 * watch - 1.5 * hold - .8 * settle, y: .4 * settle, cx: 3, cy: 21 });
    set(shell, { d: houseRight(.9 * x + 1.3 * crane + .5 * peer + .3 * near, .5 * y - .4 * near - .9 * crane + .4 * hold + .6 * settle, 1 * near + 1.6 * shove * (1 - .5 * tip) - .8 * hold, tip) });
    // Pressure winds the arrow back into the doorway, release lets it bolt.
    pose(teen, {
      x: teenX,
      y: .4 * y + .3 * stumble - .4 * trudge,
      turn: 9 * stumble - 4 * hold - 6 * bolt * wave(click, .5),
      cx: 21,
      cy: 18,
    });
  };
};

export const HouseCrackGround: Drawing = root => {
  const site = part(root, "g");
  path(site, "M2 15h6.838a1 1 0 0 1 .316.051l6.772 2.257a2 2 0 0 0 1.158.033L22 16");
  path(site, "M17.084 17.34a2 2 0 0 1-1.158-.032");
  const house = part(site, "g");
  path(house, "m12.961 16.32 1.215-4.534a1 1 0 0 0-.709-1.228l-1.936-.52a1 1 0 0 0-1.227.71l-1.15 4.303");
  path(house, "m18.213 17.033 1.851-6.914a1.6 1.6 0 0 0-.232-1.331L15.657 2.68a1.6 1.6 0 0 0-2.002-.538l-6.667 3.2a1.6 1.6 0 0 0-.865 1.036L3.816 15");
  // The crack is drawn, not stretched: it widens sideways from a root pinned in the ground and keeps its pen.
  const rift = (w: number, kick: number) => `m12 16${-2.766 * w} 1.76a.5.5 0 0 0${-.067 * w} .793l${1.625 * w} 1.464a.5.5 0 0 1${-.051 * w} .784L${12 - 3 * w} ${22 + kick}`;
  const crack = path(site, rift(1, 0));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // A late train passes underneath: the ground rumbles, then a smaller wagon follows.
    const train = h * (pulse(beat, .1, .5, 1.1) + .6 * pulse(beat, 1.1, 1.4, 1.9));
    const rumble = train * wave(t, .14);
    const sway = h * wave(t, 2.2, .1);
    const jolt = free * pulse(click, 0, .1, .4);
    const right = free * pulse(click, .05, .3, .75);
    const wobble = free * pulse(click, .45, .65, 1) * wave(click, .3);
    pose(site, { x: .6 * x + .25 * rumble, y: .3 * y + .2 * near + .4 * hold + .3 * jolt });
    // She clamps her roof down like a hat while she leans with the tremor.
    // In the quiet after the wagon she straightens her roof with a small nod before the next train.
    const recover = h * pulse(beat, 1.7, 1.95, 2.2);
    const brace = free * (1 - over) * near;
    pose(house, { turn: 3 * sway - 2.5 * x * near - 9 * right + 3 * wobble - 2 * recover, sy: 1 - .03 * near - .07 * brace - .07 * train - .12 * hold + .04 * right + .03 * recover, cx: 11, cy: 16 });
    set(crack, { d: rift(1 + .25 * near + .45 * train + .25 * hold + .7 * jolt, Math.min(.5, .2 * hold + .6 * jolt + .15 * train)) });
  };
};

export const KeyboardMusic: Drawing = root => {
  const box = part(root, "g");
  const lid = part(box, "rect", { width: 20, height: 16, x: 2, y: 4, rx: 2 });
  const bar = path(box, "M6 8h4");
  const dots = [path(box, "M14 8h.01"), path(box, "M18 8h.01")];
  const rail = path(box, "M2 12h20");
  const keys = [6, 10, 14, 18].map(k => path(box, `M${k} 12v4`));
  // Two fingers up and down the lullaby, tripping on the third key every time.
  const tune: [number, number, number][] = [[0, 0, 1], [1, .3, 1], [2, .6, .5], [2, .78, 1], [1, 1.12, .8], [0, 1.42, .7]];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.1;
    const sag = .8 * hold;
    set(rail, { d: `M2 12Q12 ${12 + 2 * sag} 22 12` });
    const reach = 1.5 + 1.8 * x;
    const spring = free * pulse(click, 0, .08, .3);
    keys.forEach((key, i) => {
      let dip = 1.2 * near * clamp(1 - Math.abs(i - reach) / 1.6);
      for (const [k, at, amp] of tune) if (k === i) dip += 1.9 * amp * h * pulse(beat, at, at + .08, at + .34);
      const u = (4 * i + 4) / 20, top = 12 + 2 * u * (1 - u) * sag;
      // Keys sink with a soft stop so daylight always remains above the base.
      const sink = dip + 1.7 * hold;
      set(key, { d: `M${4 * i + 6} ${top}V${16 + 1.3 * (1 - Math.exp(-sink / 1.3)) - 1.2 * spring}` });
    });
    const hops = [
      h * (pulse(beat, .02, .14, .34) + pulse(beat, 1.14, 1.26, 1.46)),
      h * (.5 * pulse(beat, .62, .7, .8) + pulse(beat, .8, .92, 1.12)),
    ];
    const leaps = [0, 1].map(i => free * pulse(click, .1 * i, .18 + .1 * i, .5 + .1 * i));
    const toss = free * pulse(click, .2, .36, .7);
    // The lid lifts with every leap so the notes never hit the ceiling.
    const raise = .3 * near + .9 * Math.max(...hops) + 1.2 * Math.max(...leaps, toss);
    set(lid, { y: 4 - raise, height: 16 + raise });
    dots.forEach((dot, i) => {
      const leap = leaps[i];
      pose(dot, { x: .5 * x, y: .6 * y - .4 * near - 1.3 * hops[i] - 1.5 * leap + .3 * hold, sx: 1 + .2 * hold, sy: 1 - .15 * hold, cx: 14 + 4 * i, cy: 8 });
    });
    pose(bar, { x: .5 * x, y: .4 * y + .3 * hold - 1.1 * toss, turn: -8 * h * wave(t, 2.1, .2) - 10 * toss, cx: 8, cy: 8 });
    pose(box, { turn: 3 * h * wave(t, 2.1, .05) + 1.5 * x * near, x: .3 * x, y: .5 * y + .3 * hold, cx: 12, cy: 20 });
  };
};

export const KeyboardOff: Drawing = root => {
  const frame = part(root, "g");
  path(frame, "M20 4a2 2 0 0 1 2 2");
  path(frame, "M22 6v10.41");
  const lid = path(frame, "M9.69 4H20");
  path(frame, "M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2");
  const space = path(frame, "M7 16h9");
  const keys = [[14, 8], [18, 8], [6, 8]].map(([kx, ky]) => path(frame, `M${kx} ${ky}h.01`));
  const lone = path(frame, "M8 12h.01");
  const slash = path(root, "m2 2 20 20");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 1.8;
    // Tap, tap, tap, a stubborn pause, and one more for the record.
    const taps = h * (pulse(beat, 0, .06, .18) + pulse(beat, .22, .28, .4) + pulse(beat, .44, .5, .62) + .8 * pulse(beat, 1.2, 1.26, 1.4));
    const bounce = h * (pulse(beat, .06, .16, .3) + pulse(beat, .28, .38, .52) + pulse(beat, .5, .6, .8) + .8 * pulse(beat, 1.26, 1.36, 1.6));
    // In the pause he sinks lower and waves the picket line about.
    const slump = h * (.4 + .8 * pulse(beat, .6, .95, 1.4));
    const picket = h * (pulse(beat, .6, .85, 1.2) + pulse(beat, 1.3, 1.55, 1.8)) * wave(t, .6, .1);
    const spring = free * pulse(click, 0, .12, .4);
    const rattle = (i: number) => free * pulse(click, .08 + .05 * i, .2 + .05 * i, .6 + .05 * i) * wave(click, .14, .25 * i);
    const sag = 1.1 * slump + 1.3 * hold - .6 * spring;
    set(lid, { d: `M9.69 4Q14.845 ${4 + sag} 20 4` });
    pose(frame, { x: .5 * x, y: .5 * y + .4 * hold, turn: -1.5 * slump + .8 * hold });
    // The drummed dot flattens by drawing a wider tap, so its pen keeps the frame's weight.
    set(lone, { d: `M${8 - .5 * taps} 12h${.01 + taps}` });
    pose(lone, { x: .4 * rattle(3), y: .5 * taps + .3 * slump });
    keys.forEach((key, i) => pose(key, { x: .5 * rattle(i), y: .4 * slump * (i < 2 ? 1 : .5) - .5 * spring, cx: key === keys[2] ? 6 : 14 + 4 * i, cy: 8 }));
    pose(space, { x: .6 * rattle(4), y: .3 * slump });
    // The picket line goes rigid as you approach and pins him down on press.
    pose(slash, { x: .7 * x, y: .7 * y - .7 * bounce + .9 * hold - 1.2 * spring, turn: 5 * picket, sx: 1 + .05 * near, cx: 12, cy: 12 });
  };
};

export const LayoutPanelLeft: Drawing = root => {
  const tall = part(root, "rect", { width: 7, height: 18, x: 3, y: 3, rx: 1 });
  const top = part(root, "rect", { width: 7, height: 7, x: 14, y: 3, rx: 1 });
  const low = part(root, "rect", { width: 7, height: 7, x: 14, y: 14, rx: 1 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.4;
    // Upstairs blows first, she leans her ear high, then downstairs answers.
    const upper = h * pulse(beat, .1, .45, 1.1);
    const lower = h * pulse(beat, 1.2, 1.55, 2.2);
    const earUp = h * pulse(beat, .2, .55, 1.25);
    const earDown = h * pulse(beat, 1.3, 1.65, 2.35);
    const stand = free * pulse(click, 0, .14, .5);
    const jostle = free * pulse(click, .15, .35, 1) * wave(click, .28);
    const grow = 1.4 * stand - .9 * hold;
    set(tall, { y: 3 - grow + .5 * hold, height: 18 + grow });
    pose(tall, { x: .6 * x + .7 * earDown, y: .5 * y, turn: 2 * near + 4.5 * earUp - 2.5 * earDown - 3 * stand, cx: 6.5, cy: 12 });
    // A squeezed lodger swells wide and short around its own centre.
    const room = (node: SVGElement, squeeze: number, cy: number, shove: number) => {
      const w = 7 + .9 * squeeze + .4 * hold, ht = 7 - 1.8 * squeeze - .6 * hold;
      set(node, { x: 17.5 - w / 2 + .4 * x + shove, y: cy - ht / 2 + .4 * y, width: w, height: ht });
    };
    const breath = .63 * h * wave(t, 1.2, -.08);
    room(top, upper, 6.5 + hold - breath, .7 * jostle + .42 * earUp);
    room(low, lower, 17.5 - hold + breath, -.7 * jostle + .42 * earDown);
  };
};

export const LetterA: Drawing = root => {
  const bar = path(root, "M17.117 14H6.883");
  const legs = path(root, "m4 20 7.55-15.712a.5.5 0 0 1 .9 0L20 20");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // Feet apart, test the rung with one foot then the other, stretch, come back down.
    const splay = h * (ramp(beat, 0, .4) - ramp(beat, 1.5, 2.1));
    const climbL = h * (ramp(beat, .35, .6) - ramp(beat, 1.4, 2));
    const climbR = h * (ramp(beat, .6, .85) - ramp(beat, 1.5, 2.1));
    const test = h * pulse(beat, .85, .95, 1.15);
    const stretch = h * pulse(beat, .8, 1.15, 1.7);
    const bounce = free * (pulse(click, 0, .12, .38) - .4 * pulse(click, .35, .55, .85));
    const snap = free * pulse(click, .08, .22, .55) * wave(click, .5, .1);
    const spread = .4 * near + .5 * Math.max(0, y) + .9 * splay + 1.5 * hold - .9 * snap;
    const shuffle = .9 * x + .7 * h * wave(t, 1.1);
    const lx = 4 - spread + shuffle, rx = 20 + spread + shuffle;
    const ax = 11.55 + .3 * x + .82 * h * wave(t, 2.2, -.21), ay = 4.288 - .6 * near + .6 * y - .9 * stretch + 1.1 * hold;
    set(legs, { d: `M${lx} 20L${ax} ${ay}a.5.5 0 0 1 .9 0L${rx} 20` });
    // Each end of the rung rides its own leg so the bar never leaves the ladder.
    const lift = .4 * hold - 1.4 * bounce + .3 * test;
    const left = 14 - 1.3 * climbL + lift, right = 14 - 1.3 * climbR + lift;
    const leftX = lx + (ax - lx) * (20 - left) / (20 - ay);
    const rightX = rx + (ax + .9 - rx) * (20 - right) / (20 - ay);
    set(bar, { d: `M${rightX} ${right}L${leftX} ${left}` });
  };
};

export const LetterJ: Drawing = root => {
  const hook = part(root, "g");
  const line = path(hook, "M17 4v11a5 5 0 0 1-10 0");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.2;
    // A nibble: the curl twitches, the line dips after it, then a long hopeful swing.
    const swing = h * wave(t, 2.2, .05);
    const twitch = h * (pulse(beat, .7, .78, .95) + .7 * pulse(beat, .95, 1.03, 1.2));
    const tug = h * pulse(beat, .85, 1.05, 1.6);
    const yank = free * pulse(click, 0, .12, .42);
    const flick = free * (pulse(click, .08, .2, .45) - .6 * pulse(click, .4, .58, .9));
    // The pressed curl stops while the tip still points mostly up, so it never reads as a d.
    const curl = 14 * near + 28 * twitch + 20 * hold - 30 * flick;
    const cy = 15 + .5 * y + .4 * near + 1.1 * tug - .6 * hold;
    const a = curl * Math.PI / 180;
    set(line, { d: `M17 4V${cy}A5 5 0 ${curl > 0 ? 1 : 0} 1 ${12 - 5 * Math.cos(a)} ${cy - 5 * Math.sin(a)}` });
    pose(hook, { x: .4 * x, y: -1.8 * yank, turn: 7 * swing - 5 * x * near + 1.5 * near + 6 * pulse(click, .1, .3, 1) * wave(click, .45) * free, cx: 17, cy: 3 });
  };
};

export const LetterP: Drawing = root => {
  const group = part(root, "g");
  const line = path(group, "M6 12h8a4 4 0 0 0 0-8H7a1 1 0 0 0-1 1v15");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = looping(over, hold, click), free = 1 - hold;
    const beat = t % 2.3;
    // A long breath in, a beat to hold it, then out through the lips with a wobble.
    const puff = h * (ramp(beat, 0, .8) - ramp(beat, 1.15, 1.45));
    const whistle = h * pulse(beat, 1.15, 1.35, 2.3) * wave(t, .2);
    // The stem keeps rocking back through the held breath, then recoils across the loop seam.
    const rock = h * (ramp(beat, .45, 1.2) - ramp(beat, 1.2, 1.6));
    const recoil = h * pulse(beat, 1.55, 1.95, 2.3);
    const strain = h * pulse(beat, .75, 1, 1.2);
    const pop = free * pulse(click, 0, .12, .4);
    const wobble = free * pulse(click, .15, .35, 1) * wave(click, .32, .1);
    const bulge = .5 * near + 1.9 * puff + .4 * strain + .5 * whistle + 1 * hold + 2.4 * pop;
    const top = 4 - .3 * near - .7 * puff + 1.6 * hold - .9 * pop, bottom = 12 + .3 * puff + .3 * hold + .3 * pop;
    const reach = 14 + .4 * puff + .3 * pop;
    set(line, { d: `M6 ${bottom}H${reach}A${4 + bulge} ${(bottom - top) / 2} 0 0 0 ${reach} ${top}H7a1 1 0 0 0-1 1V20` });
    pose(group, { x: .5 * x, y: .5 * y, turn: -2 * puff - 2.5 * rock + 2.5 * recoil + 2 * x * near + 7 * wobble, cx: 6, cy: 20 });
  };
};
