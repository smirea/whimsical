import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// Release beat with one softer rebound, already weighted by the free hand.
function kick(click: number, free: number, lead = 0) {
  return free * (pulse(click, lead, lead + .14, lead + .44) - .42 * pulse(click, lead + .34, lead + .54, lead + .84));
}

function cycle(t: number, period: number, phase = 0) {
  return ((t / period + phase) % 1 + 1) % 1;
}

// A rounded bar drawn from real geometry so stretches keep the caller's pen.
// It turns about any pivot given in drawing units.
function bar(root: SVGGElement) {
  const node = part(root, "rect", { rx: 2 });
  return (cx: number, cy: number, w: number, h: number, turn = 0, px = cx, py = cy) => {
    set(node, { x: cx - w / 2, y: cy - h / 2, width: w, height: h });
    pose(node, { turn, cx: px, cy: py });
  };
}

// A straight guide that can bow sideways from its midpoint.
function rod(root: SVGGElement) {
  const node = path(root, "");
  return (x1: number, y1: number, x2: number, y2: number, bend = 0) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const qx = (x1 + x2) / 2 - bend * dy / len, qy = (y1 + y2) / 2 + bend * dx / len;
    set(node, { d: `M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}` });
  };
}

export const StickyNoteX: Drawing = root => {
  const note = part(root, "g");
  const fold = path(note, "");
  const one = path(root, "");
  const body = path(note, "");
  const two = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const snip = h * wave(t, .85, .1);
    const crumple = h * (.55 + .55 * wave(t, 1.7, -.2));
    const shudder = h * wave(t, .425, .3);
    const snap = kick(click, free);
    const flap = kick(click, free, .07);
    // The approach pose is a first wince: it yields to the squeeze once pressed.
    const lean = near * free;
    // k folds the dog-ear further in. Arcs are translated, so the rest path is Lucide's.
    const k = crumple + .9 * lean + 2 * hold - 1.5 * flap;
    set(fold, { d: `M${15 - k} 3v${5 + k}a1 1 0 0 0 1 1h${5 + k}` });
    set(body, { d: `M21 12V${9 + k}a2.4 2.4 0 0 0-.706-1.706L${16.706 - k} 3.706A2.4 2.4 0 0 0 ${15 - k} 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7` });
    pose(note, { x: .35 * shudder + .35 * x, y: .3 * y, sx: 1 - .05 * hold, cx: 12, cy: 12 });
    // The cross works like scissors around its own centre.
    const open = 22 * lean * (1 - .6 * snap) + 18 * snip - 10 * hold + 34 * snap;
    const len = 3.54 * (1 + .1 * lean - .22 * hold + .12 * snap);
    const cx = 18.5 + .65 * x + .2 * near, cy = 18.5 + .7 * y + .2 * near;
    const stroke = (node: SVGPathElement, deg: number) => {
      const a = deg * Math.PI / 180, ux = Math.cos(a) * len, uy = Math.sin(a) * len;
      set(node, { d: `M${cx - ux} ${cy - uy}L${cx + ux} ${cy + uy}` });
    };
    stroke(one, 45 + open / 2 + 8 * x);
    stroke(two, -45 - open / 2 + 8 * x);
  };
};

export const AlignHorizontalDistributeCenter: Drawing = root => {
  const big = bar(root), small = bar(root);
  const lowB = rod(root), highB = rod(root), lowA = rod(root), highA = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const bobA = h * wave(t, 2.2), bobB = h * wave(t, 2.2, .58);
    const sway = h * wave(t, 2.2, -.16);
    const bounce = kick(click, free);
    const dyA = -.9 * near + .31 * y - 1.5 * bobA - 1.8 * bounce;
    const dyB = .5 * y + .53 * near - 2 * bobB + 2.1 * bounce;
    const dxA = .5 * x + .45 * sway, dxB = .5 * x - .45 * sway;
    const hA = 14 - 3 * hold, hB = 10 - 2.4 * hold;
    big(7 + dxA, 12 + dyA, 6, hA, 5 * sway - 3 * bounce, 7 + dxA, 12 + dyA - hA / 2);
    small(17 + dxB, 12 + dyB, 6, hB, -5 * sway + 3 * bounce, 17 + dxB, 12 + dyB - hB / 2);
    lowB(17, 22, 17 + dxB, 12 + dyB + hB / 2, .5 * sway);
    highB(17 + dxB, 12 + dyB - hB / 2, 17, 2, .5 * sway);
    lowA(7, 22, 7 + dxA, 12 + dyA + hA / 2, -.5 * sway);
    highA(7 + dxA, 12 + dyA - hA / 2, 7, 2, -.5 * sway);
  };
};

// The slump creeps for most of the cycle, then the sleeper jerks awake.
function doze(t: number, phase: number) {
  const u = cycle(t, 2.4, phase);
  return ramp(u, 0, .6) - ramp(u, .6, .7);
}

export const AlignHorizontalDistributeEnd: Drawing = root => {
  const big = bar(root), small = bar(root), poleA = rod(root), poleB = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const sA = h * doze(t, 0), sB = h * doze(t, .5);
    // A drowsy nod keeps both heads moving between stops.
    const nod = h * wave(t, .8), nodB = h * wave(t, .8, .4);
    const peel = kick(click, free), peelB = kick(click, free, .06);
    const press = .8 * hold, lean = 3.5 * near + 1.5 * x;
    const ox = .5 * x, oy = .45 * y;
    const wA = 6 - .6 * hold, wB = 6 - .6 * hold;
    const yA = 12 + oy + 1.6 * sA + .3 * nod, yB = 12 + oy + 1.7 * sB + .3 * nodB;
    // Each sleeper pivots on the shoulder that touches its pole.
    big(10 + ox + press - wA / 2 - .7 * peel, yA, wA, 14, lean + 12 * sA + 2 * nod + 9 * peel, 10 + ox, yA - 5);
    small(20 + ox + press - wB / 2, yB, wB, 10, lean + 12 * sB + 2 * nodB + 5 * peelB, 20 + ox, yB - 3);
    poleA(10 + ox, 2, 10 + ox, 22, -2.4 * hold + 1.3 * peel - .3 * sA);
    poleB(20 + ox, 2, 20 + ox, 22, -2.4 * hold + 1.3 * peelB - .3 * sB);
  };
};

export const AlignHorizontalDistributeStart: Drawing = root => {
  const big = bar(root), small = bar(root), mastA = rod(root), mastB = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const gustA = h * (.5 - .5 * wave(t, 1.9, .25)), gustB = h * (.5 - .5 * wave(t, 1.9, -.05));
    const bendA = h * wave(t, 1.9, .1), bendB = h * wave(t, 1.9, -.2);
    const crack = kick(click, free), crackB = kick(click, free, .07);
    const flutterA = near * (2 + 5 * (1 - x) / 2), flutterB = near * (2 + 6 * (1 + x) / 2);
    const swingA = 6 * gustA + .7 * flutterA + 2 * crack;
    // The tall hem draws inward as it swings so it never reaches the second mast.
    const wA = 6 - 2.4 * hold + .4 * crack - .14 * swingA;
    const wB = 6 + .35 * gustB * gustB - 2.4 * hold + .8 * crackB;
    const ax = 4 + .4 * x + .35 * bendA, bx = 14 + .4 * x + .35 * bendB;
    const oy = .22 * y - .48 * near;
    const rippleA = .46 * h * wave(t, .95, -.08), rippleB = .52 * h * wave(t, .95, -.38);
    // Flags hinge on their top inner corner so the free end lifts away from the mast.
    big(ax + wA / 2, 12 + oy + rippleA, wA, 14, -swingA, ax, 6 + oy);
    small(bx + wB / 2, 12 + oy + rippleB, wB, 10, -11 * gustB - .8 * flutterB - 7 * crackB, bx, 8 + oy);
    mastA(4 + .4 * x, 2, 4 + .4 * x, 22, -.7 * bendA - .6 * hold + .8 * crack);
    mastB(14 + .4 * x, 2, 14 + .4 * x, 22, -.7 * bendB - .6 * hold + .8 * crackB);
  };
};

export const AlignHorizontalJustifyCenter: Drawing = root => {
  const left = bar(root), right = bar(root), fence = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    // Lean in to whisper, then rear back with a little hop of mock horror.
    const talkA = h * (.25 + .75 * wave(t, 2.3, .06)), talkB = h * (.25 + .75 * wave(t, 2.3, .56));
    // The retreating aunt hops twice through the whisper peak, so neither sits parked.
    const hopA = h * Math.max(0, -wave(t, 2.3, -.1)) * (.55 + .45 * wave(t, 1.15, .3));
    const hopB = h * Math.max(0, -wave(t, 2.3, .4)) * (.55 + .45 * wave(t, 1.15, .8));
    const tip = (1.78 * near + .55 * Math.max(0, -y)) * (1 - .61 * h);
    const quiver = h * wave(t, .575, .2) * (.6 + .4 * wave(t, 2.3, .1));
    const rear = kick(click, free), rearB = kick(click, free, .05);
    const ox = .45 * x, oy = .4 * y, squeeze = .8 * hold;
    const hA = 14 - 2 * hold, hB = 10 - 1.4 * hold;
    const yA = 19 + oy + Math.min(0, talkA) - 2.3 * hopA - .9 * rear - .46 * quiver;
    const yB = 17 + oy + Math.min(0, talkB) - 2.3 * hopB - .9 * rearB + .54 * quiver;
    left(5 + ox + squeeze, yA - hA / 2, 6, hA, 4.5 * talkA - 3 * hopA + 1.7 * tip - 5.5 * rear, 5 + ox + squeeze, yA);
    right(19 + ox - squeeze, yB - hB / 2, 6, hB, -8 * talkB + 3 * hopB - 2.1 * tip + 7 * rearB, 19 + ox - squeeze, yB);
    fence(12 + ox, 2, 12 + ox, 22, .55 * quiver + 1.1 * (rear - rearB) * 2);
  };
};

export const AlignHorizontalJustifyEnd: Drawing = root => {
  const rear = bar(root), front = bar(root), door = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const shove = h * (.5 + .5 * wave(t, 1.8)), bump = h * (.5 + .5 * wave(t, 1.8, -.13));
    const rattle = h * wave(t, .3) * (.45 + .55 * wave(t, 1.8, -.22));
    const reel = kick(click, free), reelB = kick(click, free, .05);
    const ox = .4 * x, oy = .4 * y;
    // Approaching, the front one already hurries for the door and the rear one tips in behind.
    const hurry = near * free * (1 - .8 * h);
    const wA = 6 - hold, wB = 6 - 1.1 * hold;
    // The back passenger leans in from the heels and shoves the front one into the door.
    const rA = 8 + ox + shove + .5 * hurry + 1.4 * hold - .4 * reel;
    const rB = 18 + ox + .6 * hurry + 1.1 * bump + 1.1 * hold - 1.5 * reelB;
    rear(rA - wA / 2, 12 + oy - .5 * reel, wA, 14, 3 * shove + 3.5 * hurry - h - 4 * reel, rA - wA / 2, 19 + oy);
    front(rB - wB / 2, 12 + oy, wB, 10, -1.5 * bump + 3.5 * hurry - 7 * reelB, rB - wB / 2, 17 + oy);
    door(22, 2, 22, 22, -.7 * rattle - .7 * hurry - .8 * hold + 1.2 * reelB);
  };
};

export const AlignHorizontalJustifyStart: Drawing = root => {
  const tall = bar(root), short = bar(root), wall = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const sA = h * (.5 + .5 * wave(t, 2)), sB = h * (.5 + .5 * wave(t, 2, .5));
    const shoot = kick(click, free), shootB = kick(click, free, .04);
    const lean = h * (.5 + .5 * wave(t, 1, .2)) + .6 * shoot;
    const ox = .3 * x, oy = .1 * y, south = near * Math.max(0, y);
    // Noticed, both draw themselves up at once, the one on your side the most.
    const reach = near * free * (1 - .55 * h), up = Math.max(0, -y) * free * (1 - .55 * h);
    // Feet stay nearly pinned to the floor so every stretch shows at the top.
    const footA = 19 + oy - .15 * sA - .3 * reach - .2 * shoot, footB = 17 + oy - .15 * sB - .3 * reach - .2 * shootB;
    const hA = 14 + 2 * sA + 1.5 * reach - x * free + .8 * up + 1.4 * south - 3 * hold + 2.2 * shoot;
    const hB = 10 + 2.4 * sB + 1.5 * reach + x * free + .8 * up + .5 * south - 2.5 * hold + 2.6 * shootB;
    const wA = 6 - .4 * sA - .3 * reach + .4 * hold, wB = 6 - .4 * sB - .3 * reach + .4 * hold;
    tall(9 + ox, footA - hA / 2, wA, hA, 2 * (sB - sA), 9 + ox, footA);
    short(19 + ox, footB - hB / 2, wB, hB, 2 * (sA - sB), 19 + ox, footB);
    wall(2 + ox, 22, 2 + ox - .6 * lean - .7 * reach, 2, .3 * lean + .2 * reach);
  };
};

export const AlignHorizontalSpaceAround: Drawing = root => {
  const portrait = bar(root), left = rod(root), right = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const part = h * wave(t, 2.4), drape = h * wave(t, 1.2, -.12);
    const bow = h * (.5 + .5 * wave(t, 2.4, -.07));
    const swing = kick(click, free), swingB = kick(click, free, .05);
    const off = .8 * near + 1.5 * part - 2.4 * hold + 1.8 * swing;
    const offB = .8 * near + 1.5 * part - 2.4 * hold + 1.8 * swingB;
    const ox = .4 * x, oy = .4 * y;
    // The portrait bows by dipping its top while the curtains move.
    const top = 7 + oy + 1.6 * bow + .5 * hold, foot = 17 + oy;
    const w = 6 - .6 * hold;
    portrait(12 + .7 * x, (top + foot) / 2, w, foot - top, 5 * bow - 3 * swing + 2 * x, 12 + .7 * x, foot);
    left(4 + ox - off, 22, 4 + ox - off, 2, .9 * drape - 1.3 * swing);
    right(20 + ox + offB, 2, 20 + ox + offB, 22, .9 * drape - 1.3 * swingB);
  };
};

export const AlignHorizontalSpaceBetween: Drawing = root => {
  const left = bar(root), right = bar(root), endA = rod(root), endB = rod(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const push = h * (.5 + .5 * wave(t, 2.1)) + .5 * near;
    const swayA = h * (.5 + .5 * wave(t, 1.05, .25)), swayB = h * (.5 + .5 * wave(t, 1.05, .6));
    const wide = kick(click, free), wideB = kick(click, free, .05);
    const ox = .4 * x, oy = .4 * y;
    // Each bookend carries its own line, so the shelf grows as they shuffle apart.
    const la = 3 + ox - .9 * push - 1.2 * wide, rb = 21 + ox + .9 * push + 1.2 * wideB;
    const sq = 2.2 * hold, w = 6 - .5 * hold;
    left(la + sq + w / 2, 12 + oy, w, 14, 5 * swayA + 3 * wide, la + sq, 19 + oy);
    right(rb - sq - w / 2, 12 + oy, w, 10, -5 * swayB - 3 * wideB, rb - sq, 17 + oy);
    endA(la, 2, la, 22, .5 * wide);
    endB(rb, 2, rb, 22, .5 * wideB);
  };
};

export const AlignVerticalDistributeCenter: Drawing = root => {
  const lowRight = rod(root), highRight = rod(root), lowLeft = rod(root), highLeft = rod(root);
  const lower = bar(root), upper = bar(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const shB = h * wave(t, 2), shA = h * wave(t, 2, .56);
    // Rolling on the skewer reads as the bar thinning at double speed.
    const rollB = h * (.5 + .5 * wave(t, 1, .1)), rollA = h * (.5 + .5 * wave(t, 1, .6));
    const wob = h * wave(t, 2, -.2);
    const swap = kick(click, free), swapA = kick(click, free, .05);
    const oy = .4 * y;
    const bx = 12 + (.9 + .5 * near) * x + 1.6 * shB + 2.2 * swap, ax = 12 + .5 * x + 1.6 * shA - 2.2 * swapA;
    const wB = 10 - 2.4 * hold, wA = 14 - 3 * hold;
    const hB = 6 - 1 * rollB - .6 * hold, hA = 6 - 1 * rollA - .6 * hold;
    upper(bx, 7 + oy, wB, hB, 2 * wob);
    lower(ax, 17 + oy, wA, hA, -1.5 * wob);
    highRight(22, 7 + oy, bx + wB / 2, 7 + oy, .5 * wob);
    highLeft(bx - wB / 2, 7 + oy, 2, 7 + oy, .5 * wob);
    lowRight(22, 17 + oy, ax + wA / 2, 17 + oy, -.5 * wob);
    lowLeft(ax - wA / 2, 17 + oy, 2, 17 + oy, -.5 * wob);
  };
};
