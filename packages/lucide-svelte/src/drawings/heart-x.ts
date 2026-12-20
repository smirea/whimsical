import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Hover weight that survives a click without flashing back to rest.
function loopOf(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

// The Lucide house with movable walls, peak and eaves.
function house(l: number, r: number, lift = 0, px = 12, eaveL = 0, eaveR = 0, lb = l, rb = r) {
  return `M${l} ${10 - eaveL}a2 2 0 0 1 .709-1.528L${px - 1.291} ${2.472 - lift}a2 2 0 0 1 2.582 0
    L${r - .709} ${8.472 - eaveR}A2 2 0 0 1 ${r} ${10 - eaveR}L${rb} 19a2 2 0 0 1-2 2H${lb + 2}a2 2 0 0 1-2-2z`;
}

// The picture's mountain from (21, 15) to (6, 21), with a liftable peak.
function ridge(k: number, start = "M21 15") {
  return `${start}L17.914 ${11.914 - k}Q16.5 ${10.75 - 1.3 * k} 15.086 ${11.914 - k}L6 21`;
}

// A rounded quadrilateral through four corners, clockwise from top left.
function quad(p: [number, number][], r = 2) {
  const at = (i: number) => p[(i + 4) % 4]!;
  const toward = (a: [number, number], b: [number, number]) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    return `${a[0] + dx * r / len} ${a[1] + dy * r / len}`;
  };
  let d = `M${(p[0]![0] + p[1]![0]) / 2} ${(p[0]![1] + p[1]![1]) / 2}`;
  for (let i = 1; i <= 4; i++) d += `L${toward(at(i), at(i - 1))}Q${at(i)[0]} ${at(i)[1]} ${toward(at(i), at(i + 1))}`;
  return d + "Z";
}

// Arms folded across the corner, shoulder turned to the slot.
export const HeartX: Drawing = root => {
  const heart = path(root, "M21.955 8.774a5.5 5.5 0 0 0-9.546-2.95.6.6 0 0 1-.818 0A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.508 5.332a2 2 0 0 0 2.57.352");
  const a = path(root, "");
  const b = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .14, .42);
    const shudder = free * pulse(click, .12, .3, .95) * wave(click, .15);
    const loop = loopOf(over, hold, click);
    const beat = t % 1.9;
    // Arms clamp, open a crack to check the slot, clamp again.
    const fold = loop * (pulse(beat, 0, .22, .7) - .7 * pulse(beat, .75, 1, 1.45) + .6 * pulse(beat, 1.4, 1.62, 1.9));
    const away = loop * (pulse(beat, .1, .42, 1) + .55 * pulse(beat, 1.15, 1.45, 1.9));
    const twitch = loop * pulse(beat, .95, 1.04, 1.22);
    const angle = (20 * fold + 22 * snap + 6 * hold) * Math.PI / 180;
    const len = 3.54 * (1 - .14 * free * near - .22 * snap) - .3 * hold;
    const cx = 18 + free * .55 * x + .3 * hold, cy = 15 + free * .55 * y;
    const stroke = (theta: number) => {
      const dx = len * Math.cos(theta), dy = len * Math.sin(theta);
      return `M${cx - dx} ${cy - dy}L${cx + dx} ${cy + dy}`;
    };
    set(a, { d: stroke(Math.PI / 4 + angle) });
    set(b, { d: stroke(3 * Math.PI / 4 - angle) });
    pose(heart, { cx: 11.5, cy: 20.5, x: free * (.6 * x - .7 * away + 1.1 * shudder) - 1.5 * hold,
      y: free * .45 * y + .3 * hold, turn: free * (2 * x - 7 * away - 4 * twitch - 3 * shudder - 2 * near) - 7 * hold,
      sx: 1 + .05 * twitch, sy: 1 - .04 * twitch });
  };
};

// The kettle window breathes, and the roof rises with every breath.
export const HouseHeart: Drawing = root => {
  const shell = path(root, "");
  const heart = path(root, "M8.62 13.8A2.25 2.25 0 1 1 12 10.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .15, .72);
    const bloom = free * pulse(click, .1, .35, .9);
    const loop = loopOf(over, hold, click);
    const breath = loop * (.5 - .5 * wave(t, 2.2, .25));
    // The walls take the breath a beat after the roof.
    const walls = loop * (.5 - .5 * wave(t - .3, 2.2, .25));
    // The window beats twice under each slow breath, tugging first one
    // eave and then the other. Its fullest bloom belongs to the click.
    const flutter = loop * wave(t, 1.1, -.14);
    const scale = 1 + free * (.1 * near + .16 * breath - .08 * (loop - flutter) + .23 * bloom) - .2 * hold;
    const gaze = free * (1 - bloom - .6 * breath);
    pose(heart, { cx: 12, cy: 13.4, sx: scale, x: gaze * .8 * x, y: gaze * .6 * y - .22 * bloom });
    const lift = free * (.4 * near - .4 * y + 1.65 * breath + .36 * flutter + 1.5 * pop) - .5 * hold;
    const widen = free * (1.1 * walls + .2 * near) - .9 * hold;
    const eave = .85 * loop * wave(t, 1.1, -.36);
    set(shell, { d: house(3 - widen + free * .3 * x, 21 + widen + free * .3 * x, lift, 12 + free * .7 * x, eave, -eave, 3 - .6 * widen, 21 + .6 * widen) });
  };
};

// A new lodger bounces at the corner while the door and roof make room.
export const HousePlus: Drawing = root => {
  const shell = path(root, "");
  const door = path(root, "");
  const across = path(root, "");
  const upright = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .16, .45);
    const spring = free * (pulse(click, .12, .3, .58) - .45 * pulse(click, .5, .68, .95));
    const loop = loopOf(over, hold, click);
    const beat = t % 1.7;
    const hop = loop * Math.sin(Math.PI * beat / .85) ** 2;
    const stretch = loop * (pulse(beat, .15, .45, .9) + .5 * pulse(beat, 1, 1.2, 1.55));
    const shuffle = loop * (pulse(beat, .4, .75, 1.3) - .35 * pulse(beat, 1.2, 1.45, 1.7));
    const welcome = free * near * (1 - ramp(click, 0, .08) + ramp(click, .75, 1));
    const step = welcome * (1 - over * ramp(t, 0, .42));
    const px = 18 + free * (.65 * x - .5 * near - .25 * hop + .2 * pop) - .4 * step - hold;
    const py = 18 + free * (.6 * y - .35 * near - 1 * hop - 1.5 * pop) - .4 * step - .8 * hold;
    const arm = 3 - .55 * hold + free * .3 * pop;
    set(across, { d: `M${px - arm} ${py}h${2 * arm}` });
    set(upright, { d: `M${px} ${py - arm}v${2 * arm}` });
    const tall = free * (.3 * near + .5 * x + 1.4 * stretch + 1.6 * spring) + .95 * welcome * (1 - over * ramp(t, .15, .45)) - .6 * hold;
    set(door, { d: `M14.8 ${12.4 - tall}a1 1 0 0 0-.8-.4h-4a1 1 0 0 0-1 1v${8 + tall}` });
    const peak = 12 + free * (1.1 * x - 1.3 * shuffle - .3 * near) - .7 * welcome * near * (1 - over * ramp(t, .4, .75)) - .4 * hold;
    const lift = free * (.5 * pop - .3 * y + .3 * hop) + .7 * welcome * (1 - over * ramp(t, .36, .85)) - .3 * hold;
    set(shell, { d: `M12.35 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .71-1.53L${peak - 1.29} ${2.47 - lift}a2 2 0 0 1 2.58 0L20.29 8.47A2 2 0 0 1 21 10v2.35` });
  };
};

// The parlour cocks its roof like an ear and the signal cups toward the dot.
export const HouseWifi: Drawing = root => {
  const small = path(root, "");
  const dot = path(root, "");
  const shell = path(root, "");
  const big = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .16, .45);
    const spread = free * pulse(click, .08, .32, .9);
    const loop = loopOf(over, hold, click);
    const beat = t % 1.8;
    const cock = loop * -1.4 * wave(t, 1.8);
    const lean = loop * -.55 * wave(t - .3, 1.8);
    const cupBig = loop * pulse(beat, .05, .35, .75);
    const cupSmall = loop * pulse(beat, .25, .55, .95);
    const ping = loop * (pulse(beat, .5, .66, .95) + .5 * pulse(beat, 1.3, 1.45, 1.75));
    const eaveL = free * (.9 * Math.max(0, -x) + .3 * near - .5 * cock) + 0;
    const eaveR = free * (.9 * Math.max(0, x) + .3 * near + .5 * cock);
    const squeeze = .9 * hold;
    const lift = free * (.3 * near - .4 * y + 1.6 * pop);
    set(shell, { d: house(3 + squeeze + lean, 21 - squeeze + lean, lift, 12 + 1.1 * cock + free * .6 * x, eaveL, eaveR, 3 + squeeze, 21 - squeeze) });
    const cx = 12 + free * .6 * x, gy = free * .45 * y + .3 * hold;
    const arc = (w: number, r: number, yy: number) => `M${cx - w} ${yy}a${r} ${r} 0 0 1 ${2 * w} 0`;
    const wb = 5 + 1.1 * spread - .9 * cupBig - .6 * hold, ws = 2.5 + .7 * spread - .55 * cupSmall - .3 * hold;
    set(big, { d: arc(wb, Math.max(wb + .2, 8 + 4 * spread - 3 * cupBig), 10.754 + .9 * cupBig + gy) });
    set(small, { d: arc(ws, Math.max(ws + .2, 4 + 2 * spread - 1.3 * cupSmall), 13.87 + .6 * cupSmall + gy) });
    const dy = 17 + gy - .7 * ping - .4 * pop;
    set(dot, { d: `M${cx} ${dy}h.01` });
  };
};

// It wishes the dash past, sun tucked behind the ridge.
export const ImageMinus: Drawing = root => {
  path(root, "M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7");
  const dash = path(root, "");
  const sun = part(root, "circle", { cx: 9, cy: 9, r: 2 });
  const hill = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const away = free * (pulse(click, 0, .16, .5) - .3 * pulse(click, .45, .65, .9));
    const peek = free * pulse(click, .15, .4, .95);
    const loop = loopOf(over, hold, click);
    const beat = t % 2;
    const wipe = loop * (pulse(beat, 0, .35, .85) + .7 * pulse(beat, 1.1, 1.38, 1.8));
    const duck = loop * (pulse(beat, .12, .5, 1.1) + .65 * pulse(beat, 1.2, 1.5, 2));
    const sink = loop * (pulse(beat, .3, .7, 1.3) + .6 * pulse(beat, 1.3, 1.6, 2));
    // Each part keeps its flinch until its own first beat. A click lets the sun peek out even off the frame.
    const flinch = near * (1 - ramp(click, 0, .12) + ramp(click, .65, 1));
    const slide = flinch * (1 - over * ramp(t, .12, .42));
    const hide = flinch * (1 - over * ramp(t, .21, .53));
    const slump = flinch * (1 - over * ramp(t, .58, 1.1));
    const mx = free * (.85 * x + .45 * Math.abs(x) - .4 * near - 1.6 * slide - 1.7 * wipe + 1.6 * away) - .9 * hold;
    const my = 5 + free * (.4 * y + .8 * slide + .9 * wipe + .4 * loop * wave(t, .5));
    set(dash, { d: `M${16 + mx} ${my}h6` });
    set(sun, { cx: 9 + free * (.9 * x - .55 * hide * (1 + x) + .8 * duck) + .9 * hold, cy: 9 + free * (.6 * y + 1.3 * hide + 1.3 * duck - .9 * peek) + 1.5 * hold,
      r: 2 - free * .35 * duck - .8 * hold + .2 * peek });
    set(hill, { d: ridge(free * (-1.1 * sink - (1.2 + .3 * near) * slump - .3 * y + .5 * x + .4 * peek) - .5 * hold) });
  };
};

// Waves its cross at every camera, and the mountain stands taller for the photo.
export const ImagePlus: Drawing = root => {
  const cross = part(root, "g");
  path(cross, "M16 5h6");
  path(cross, "M19 2v6");
  path(root, "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5");
  const hill = path(root, "");
  const sun = part(root, "circle", { cx: 9, cy: 9, r: 2 });

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const spin = free * pulse(click, 0, .3, 1) * wave(click, .5, .1);
    const bounce = free * (pulse(click, .1, .28, .5) + .35 * pulse(click, .5, .65, .85));
    const loop = loopOf(over, hold, click);
    const beat = t % 2;
    // A twirl stops short of a cross so the plus always reads.
    const twirl = loop * (pulse(beat, 0, .25, .55) - pulse(beat, .45, .7, 1) + .8 * pulse(beat, 1.35, 1.55, 1.8) - .5 * pulse(beat, 1.7, 1.85, 2) + .3 * wave(t, .5, .5));
    const rise = loop * (pulse(beat, .2, .65, 1.4) + .25 * wave(t, 1, .1));
    const peak = loop * (pulse(beat, .5, 1.05, 1.55) + .6 * pulse(beat, 1.5, 1.75, 2));
    const reach = near * (1 - ramp(click, 0, .16) + ramp(click, .5, 1));
    const waveIn = reach * (1 - over);
    const dawn = reach * (1 - over * (.65 * ramp(t, .1, .6) + .35 * ramp(t, .65, 1.4)));
    const climb = reach * (1 - over * ramp(t, .5, 1.05));
    pose(cross, { cx: 19, cy: 5, turn: free * (6 * near * (.5 + .5 * x) - 20 * waveIn + 16 * twirl) + 16 * spin,
      x: free * (.35 * x + .2 * Math.abs(x)) - .5 * hold,
      y: free * (.55 * y * (1 - peak) - .78 * peak - .8 * climb) + .5 * hold, sx: 1 - .2 * hold + free * (.1 * twirl - .115 * peak) });
    set(sun, { cx: 9 + free * .6 * x, cy: 9 + free * (.4 * y - 1.1 * dawn - .9 * rise - 1.1 * bounce) + .3 * hold });
    set(hill, { d: ridge(free * (.3 * near + (.55 + .35 * near) * climb - .3 * y + 1.6 * peak + .6 * bounce) - .3 * hold) });
  };
};

// The postcard climbs in three steps, slips back, and tries again.
export const ImageUp: Drawing = root => {
  const frame = path(root, "");
  const head = path(root, "");
  const shaft = path(root, "");
  const sun = part(root, "circle", { cx: 9, cy: 9, r: 2 });

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const vault = free * (pulse(click, 0, .2, .6) - .25 * pulse(click, .55, .72, .95));
    const popSun = free * pulse(click, .12, .35, .85);
    const loop = loopOf(over, hold, click);
    const beat = t % 2.4;
    const steps = (ramp(beat, 0, .22) + ramp(beat, .55, .77) + ramp(beat, 1.05, 1.27)) / 3 - ramp(beat, 1.5, 2.3);
    const climb = loop * steps;
    const tremble = loop * (.3 + pulse(beat, 1.2, 1.4, 1.7)) * wave(t, .3);
    // The sun springs ahead of each step, then settles while the arrow catches up.
    const bounce = loop * wave(t, .48);
    const lift = free * (1.25 * near - .25 * y + 2 * climb + .24 * tremble + 2.2 * vault) - .8 * hold;
    const ax = 17 + free * (.25 * x - .4 * near);
    const wing = 3 + .5 * hold - free * .5 * vault;
    const drop = wing * (1 - .25 * hold) + free * (.55 * climb + .6 * vault - .32 * bounce);
    const tip = 16.5 - lift;
    set(head, { d: `M${ax - wing} ${tip + drop}l${wing} ${-drop}l${wing} ${drop}` });
    set(shaft, { d: `M${ax} ${22 - free * .4 * vault}V${tip}` });
    // Lift the frame corner with the ridge so the right wing has room to vault.
    const k = free * (1.1 * near + 2 * climb + 2.15 * vault) - .3 * hold;
    set(frame, { d: `M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V${15 - k}${ridge(k, "")}` });
    set(sun, { cx: 9 + free * (.55 * x + .28 * tremble - .5 * climb - .8 * vault), cy: 9 + free * (.27 * y - .58 * climb - .45 * bounce - .92 * popSun) + .6 * hold });
  };
};

// The night clerk's desk nods off on its hinge and jerks awake.
export const LaptopMinimal: Drawing = root => {
  const lid = path(root, "");
  const base = path(root, "M2 20h20");

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const flip = free * (pulse(click, 0, .18, .5) - .35 * pulse(click, .45, .62, .85));
    const wobble = free * pulse(click, .1, .3, 1) * wave(click, .3);
    const loop = loopOf(over, hold, click);
    const beat = t % 2;
    // A slow drowsy sag, a startled jerk past upright, then the base settles.
    const nod = loop * (ramp(beat, .05, 1.2) - ramp(beat, 1.2, 1.36)) * (1 + .15 * wave(t, .4));
    const jerk = loop * pulse(beat, 1.2, 1.34, 1.7);
    const recoil = loop * pulse(beat, 1.4, 1.66, 1.98);
    const sway = loop * wave(t, 1, .1);
    const top = 4 + free * (.5 * near + .5 * y + 3 * nod - jerk + 1.1 * recoil - 1.6 * flip) + 6 * hold;
    const narrow = free * (.7 * near - 1 * nod + .8 * jerk + .9 * flip) - 1.2 * hold;
    const skew = free * .8 * x;
    set(lid, { d: quad([[3 + narrow + skew, top], [21 - narrow + skew, top], [21, 16], [3, 16]]) });
    pose(base, { cx: 12, cy: 20, x: free * .3 * x, y: free * .25 * y + .2 * hold,
      turn: free * (2.2 * x + 3 * sway - 3 * jerk + 5 * recoil + 4 * wobble) });
  };
};

// Three notices that edge apart each night and get herded back crooked.
export const LayoutFreeform: Drawing = root => {
  const specs = [
    { x: 3, y: 3, cx: 6.5, cy: 6.5, dx: -.71, dy: -.71, lag: 0, skew: -1 },
    { x: 14, y: 4, cx: 17.5, cy: 7.5, dx: .8, dy: -.6, lag: .25, skew: 1 },
    { x: 4, y: 14, cx: 7.5, cy: 17.5, dx: -.6, dy: .8, lag: .5, skew: .7 },
  ];
  const squares = specs.map(s => part(root, "rect", { width: 7, height: 7, x: s.x, y: s.y, rx: 1 }));

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const bump = free * pulse(click, 0, .15, .45);
    const askew = free * pulse(click, .25, .5, 1);
    const loop = loopOf(over, hold, click);
    const beat = t % 2.4;
    specs.forEach((s, i) => {
      const facing = Math.max(0, x * s.dx + y * s.dy);
      const drift = loop * (pulse(beat, s.lag, s.lag + .55, 1.5 + .2 * i) + .34 * wave(t, 1.2, i / 3));
      const crooked = loop * pulse(beat, 1.36 + .25 * i, 1.65 + .25 * i, 2.1 + .14 * i);
      const spin = loop * (pulse(beat, .2 + s.lag, .45 + s.lag, .85 + s.lag) - .45 * pulse(beat, 1.4 + .25 * i, 1.65 + .25 * i, 2.1 + .1 * i));
      const out = free * (.3 * near + 1.45 * drift + .72 * crooked + 1.3 * bump) - .8 * hold;
      pose(squares[i]!, { cx: s.cx, cy: s.cy, x: out * s.dx + free * .5 * x, y: out * s.dy + free * .5 * y,
        turn: free * (14 * facing * s.skew + 10 * spin * s.skew + 9 * askew * s.skew + 4 * drift * s.skew) + 2 * hold * s.skew });
    });
  };
};

// The banner leans on one column, then the other, and each shoves it back up.
export const LayoutTemplate: Drawing = root => {
  const banner = part(root, "rect", { width: 18, height: 7, x: 3, y: 3, rx: 1 });
  const wide = part(root, "rect", { width: 9, height: 7, x: 3, y: 14, rx: 1 });
  const narrow = part(root, "rect", { width: 5, height: 7, x: 16, y: 14, rx: 1 });

  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const heave = free * (pulse(click, 0, .15, .42) - .3 * pulse(click, .4, .55, .75));
    const hop = free * (pulse(click, .1, .3, .62) - .2 * pulse(click, .6, .75, .95));
    const loop = loopOf(over, hold, click);
    const beat = t % 2.2;
    const tipL = loop * pulse(beat, 0, .35, .75);
    const tipR = loop * pulse(beat, 1, 1.35, 1.8);
    const pushL = loop * pulse(beat, .28, .48, .85);
    const pushR = loop * (pulse(beat, 1.28, 1.48, 1.85) + .8 * pulse(beat, 1.8, 1.98, 2.2));
    const settle = loop * pulse(beat, 1.72, 1.92, 2.2);
    const sway = loop * .25 * wave(t, 1.1, .2);
    const drop = free * ((1.1 - .8 * over) * near + .4 * y + .15 * (tipL + tipR) - 1.4 * hop - .9 * settle) + 1.3 * hold;
    pose(banner, { cx: 12, cy: 6.5, x: free * .6 * x, y: drop,
      turn: free * (-4 * tipL + 4 * tipR + 4 * sway + 1.5 * x - 3 * pushL + 3 * pushR - 4 * settle) });
    const squash = 1.2 * hold;
    const lw = free * (.8 * pushL + 1.2 * heave - .55 * y) - squash;
    const rw = free * (.8 * pushR + 1.2 * heave * .8 - .55 * y) - squash;
    set(wide, { x: 3 + free * .3 * x, y: 14 - lw, height: 7 + lw });
    set(narrow, { x: 16 + free * .3 * x, y: 14 - rw, height: 7 + rw });
  };
};
