import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loopWeight(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .34, 1));
}

export const LayoutDashboard: Drawing = root => {
  const slates = Array.from({ length: 4 }, () => part(root, "rect", { rx: 1 }));
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const gap = 4 - .75 * hold;
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      const swing = wave(t, 1.9, .22 - i * .19);
      const pop = free * (pulse(click, i * .09, .18 + i * .12, .56 + i * .1) - .32 * pulse(click, .55, .72, 1));
      const split = 12 + .52 * y * free - side * (2 + 1.35 * near * (free - loop)
        + loop * (3.15 * swing - 2) - 1.4 * hold - 2.9 * pop);
      const edge = 3 + 1.65 * hold - .92 * pop + .55 * loop * wave(t, .95, i * .4);
      const left = 12 + .65 * x * free + side * (5.5 + .8 * pop - .65 * hold) - 3.5 + .25 * hold;
      const width = 7 - .5 * hold;
      set(slates[i * 2], { x: left, y: edge, width, height: split - gap / 2 - edge });
      set(slates[i * 2 + 1], { x: left, y: split + gap / 2, width, height: 24 - edge - split - gap / 2 });
    }
  };
};

export const LightbulbOff: Drawing = root => {
  const glass = part(root, "g");
  const bulb = path(glass, "M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5");
  path(glass, "M2 2 22 22");
  const neck = path(glass, "");
  const threads = [path(root, ""), path(root, "")];
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const flick = free * (pulse(click, 0, .16, .38) - .52 * pulse(click, .32, .49, .8));
    const breath = .21 * near * free + loop * (.16 * wave(t, 1.8) - .11) - .24 * hold + .09 * flick;
    const hush = 6 * loop * wave(t, 1.8, -.23) + 8 * flick;
    pose(bulb, { cx: 12, cy: 8, sx: 1 + breath, sy: 1 + breath * .62,
      x: .49 * x * free, y: .31 * y * free + .43 * near * free - .53 * loop * wave(t, 1.8, .25) });
    // Swing the slash and its welded neck together, clear of the socket.
    pose(glass, { turn: hush });
    const bow = 6 * breath + .64 * x * free;
    set(neck, { d: `M6.3 6.3c${-.7 - bow} 1.7 ${-.3 - bow} 3.8 1.2 5.2c.7.7 1.3 1.5 1.5 2.5` });
    threads.forEach((line, i) => {
      const hop = free * pulse(click, .09 * i, .22 + .11 * i, .59 + i * .12);
      const tap = loop * wave(t, .9, -.16 * i);
      const dx = .58 * x * free + .8 * tap - .35 * loop - 1.7 * hop - .21 * Math.max(0, hush);
      const dy = .6 * tap - 1.1 * hop - .56 * hold;
      set(line, { d: `M${9 + i + dx} ${18 + i * 4 + dy}h${6 - 2 * i - .98 * near * free - hold + .35 * hop}` });
    });
  };
};

export const LinkBroken: Drawing = root => {
  const top = path(root, "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13");
  const bottom = path(root, "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11");
  const sparks = Array.from({ length: 4 }, () => path(root, ""));
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const snap = free * (pulse(click, 0, .17, .45) - .13 * pulse(click, .37, .56, .92));
    const reach = .93 * near * free + 1.37 * hold - 1.99 * snap;
    const flinch = loop * (1.08 * wave(t, 1.72) - .42 * wave(t, .86) - .92);
    const tilt = 4 * near * free + 9 * loop * wave(t, 1.72, .26) - 10 * snap;
    pose(root, { x: .65 * x * free, y: .65 * y * free, turn: tilt });
    pose(top, { x: -reach - flinch, y: reach + flinch, turn: -tilt * .32, cx: 16, cy: 8 });
    pose(bottom, { x: reach + flinch, y: -reach - flinch, turn: tilt * .32, cx: 8, cy: 16 });
    sparks.forEach((line, i) => {
      const flare = loop * wave(t, .86, -.14 * i) + free * pulse(click, i * .035, .22 + i * .04, .64 + i * .04);
      const side = i < 2 ? 1 : -1;
      const a = 12 + side * (5 - .68 * hold + .29 * flare);
      const b = 12 + side * (8 - .99 * hold + .28 * flare);
      const end = b + side * (2 + 1.1 * flare);
      set(line, { d: i % 2 ? `M${b} ${a}H${end}` : `M${a} ${b}V${end}` });
    });
  };
};

export const LinkInterlocked: Drawing = root => {
  const upper = path(root, "M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-.72.71");
  const lower = path(root, "M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l.71-.71");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const slack = free * (pulse(click, 0, .19, .51) - .38 * pulse(click, .43, .62, .94));
    const sway = loop * wave(t, 2, -.13) + free * (pulse(click, .06, .29, .59) - .44 * pulse(click, .46, .67, 1));
    const haul = 1.12 * near * free + loop * (1.58 * wave(t, 2) - 1.12);
    const lag = .54 * near * free + loop * (1.58 * wave(t, 2, -.062) - .54);
    pose(root, { turn: 9 * near * free + 16 * sway - 10 * hold + 4 * x * free, x: .54 * x * free, y: .54 * y * free });
    const pull = haul + .34 * hold - 1.52 * slack;
    const follow = lag - .34 * hold - .36 * slack;
    pose(upper, { x: pull, y: -pull, turn: -4 * sway, cx: 15, cy: 9 });
    pose(lower, { x: follow, y: -follow, turn: 4 * sway, cx: 9, cy: 15 });
  };
};

export const LinkOff: Drawing = root => {
  const upper = path(root, "M11.328 5.672 12.5 4.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5l-1.172 1.172");
  const lower = path(root, "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11");
  const stub = path(root, "");
  const bar = path(root, "M2 2 22 22M9 15 12 12");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const knock = free * (pulse(click, 0, .14, .31) - .65 * pulse(click, .27, .41, .61) + .26 * pulse(click, .58, .73, 1));
    const strain = near * free + loop * wave(t, 1.92);
    const peek = loop * wave(t, 1.92, -.24);
    const bend = .21 * strain - 1.15 * hold;
    pose(root, { x: .65 * x * free, y: .6 * y * free, turn: 5 * near * free + 6 * peek });
    pose(upper, { x: -bend, y: bend, turn: -3 * strain, cx: 16, cy: 8 });
    pose(lower, { x: -.86 * peek - .8 * near * free - hold, y: .86 * peek + .8 * near * free + hold,
      turn: 7 * near * free + 14 * peek - 7 * hold, cx: 8, cy: 16 });
    pose(bar, { turn: 1.1 * x * free + 4.7 * knock + 4.25 * peek + 4 * loop * wave(t, .96, .1) });
    const tap = near * free + .85 * loop * wave(t, .96, -.14) + 1.3 * knock;
    set(stub, { d: `M${14.828 - .34 * tap} ${9.172 + .34 * tap}l${.172 + .96 * tap + .4 * hold} ${-.172 - .55 * tap - .4 * hold}` });
  };
};

export const MoonStar: Drawing = root => {
  const moon = path(root, "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401");
  const lead = part(root, "g");
  const spark = path(lead, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const pop = free * (pulse(click, 0, .16, .41) - .34 * pulse(click, .37, .53, .86));
    const tip = free * (pulse(click, .07, .3, .59) - .36 * pulse(click, .51, .7, 1));
    const rock = loop * wave(t, 2.4, -.09);
    const skip = loop * wave(t, 1.2, .17);
    const nod = loop * wave(t, 1.2, -.02);
    const roll = 4 * near * free + 15 * rock + 4 * nod - 15 * tip - 14 * hold;
    pose(lead, { turn: roll * .74 });
    pose(moon, { turn: roll,
      sx: 1 - .12 * hold, sy: 1 - .18 * hold + .055 * nod, x: .52 * x * free, y: .62 * y * free + hold });
    const r = 2 + .71 * near * free + .47 * skip - .48 * hold + .85 * pop;
    set(spark, { d: `M${20 - r} 5h${2 * r}M20 ${5 - r}v${2 * r}` });
    pose(spark, { cx: 20, cy: 5, x: .64 * x * free - .75 * near * free + .98 * rock - .36 * pop,
      y: .58 * y * free - 1.14 * skip + 1.4 * hold - .64 * pop,
      turn: 11 * near * free + 79 * nod + 10 * pop });
  };
};

export const MoveUpRight: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const dart = free * (pulse(click, 0, .16, .44) - .32 * pulse(click, .37, .55, .85));
    const shake = free * (pulse(click, .09, .23, .37) - .64 * pulse(click, .34, .48, .65) + .3 * pulse(click, .6, .74, 1));
    const dash = wave(t, 1.62) + .32 * wave(t, .81);
    const whip = loop * wave(t, 1.62, -.16) + free * pulse(click, .06, .3, .65);
    const reach = 1.87 * near * free + loop * (2.16 * dash - 1.37) - 4.9 * hold + 1.67 * dart;
    const u = 19 + reach + 1.08 * x * free, v = 5 - reach + 1.08 * y * free;
    const flex = .76 * near * free + 1.63 * loop * wave(t, 1.62, -.08) + 1.56 * shake;
    const length = 6 + flex - 1.18 * hold;
    const bend = .74 * flex - .42 * hold;
    set(head, { d: `M${u - length} ${v + bend}Q${u - length / 2} ${v - bend} ${u} ${v}Q${u + bend} ${v + length / 2} ${u - bend} ${v + length}` });
    const bow = 1.45 * near * free - 3.35 * hold - 2.54 * whip + 1.63 * dart;
    // Keep the tangent between the two arms even as the tail whips past.
    const neck = 4.67 - 1.42 * hold;
    set(shaft, { d: `M${u} ${v}C${u - neck} ${v + neck} ${9.667 + bow} ${14.333 + bow} ${5 + 2.5 * whip - hold} ${19 - 1.4 * whip + hold}` });
  };
};

export const NotebookTabs: Drawing = root => {
  const cover = part(root, "rect", { rx: 2 });
  const rings = Array.from({ length: 4 }, () => path(root, ""));
  const page = path(root, "");
  const tabs = Array.from({ length: 3 }, () => path(root, ""));
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const fan = free * (pulse(click, 0, .18, .45) - .4 * pulse(click, .4, .58, .88));
    const sway = loop * wave(t, 1.8, -.16);
    const right = 20 + .86 * near * free + .91 * sway - 1.45 * hold + .98 * fan;
    const inset = .62 * loop * wave(t, .9) + 1.2 * hold - .55 * fan;
    const centre = 15 - .45 * near * free - 1.2 * sway + .22 * hold - 1.06 * fan;
    const lean = -.89 * near * free + .88 * loop * wave(t, 1.8, .1) + .53 * x * free;
    pose(root, { x: .51 * x * free, y: .52 * y * free, turn: 3.6 * sway });
    set(cover, { x: 4, width: right - 4, y: 2 + inset, height: 20 - 2 * inset });
    set(page, { d: `M${centre + lean} ${2 + inset}L${centre - lean} ${22 - inset}` });
    tabs.forEach((tab, i) => {
      const flutter = loop * wave(t, .9, -.14 * i) + (1 - i) * fan;
      const start = (i - 1) * (5 - inset / 2) + .67 * flutter;
      const end = (i - 1) * (5 - inset / 2) - 1.18 * flutter - (i === 0 ? 1.25 * near * (free - loop) : 0);
      set(tab, { d: `M${centre - lean * start / (10 - inset)} ${12 + start}L${right} ${12 + end}` });
    });
    rings.forEach((ring, i) => {
      const jiggle = loop * wave(t, .9, -.13 * i) + 1.52 * free * wave(click, .34, -.14 * i) * pulse(click, 0, .28, .91);
      const mid = 12 + (i - 1.5) * (4 - .5 * inset);
      set(ring, { d: `M${2 - .55 * jiggle} ${mid + .68 * jiggle}l${4 + .5 * jiggle} ${-1.25 * jiggle}` });
    });
  };
};

export const PackageCheck: Drawing = root => {
  const box = part(root, "g");
  const outline = path(box, "");
  const lid = path(box, "");
  const tape = path(box, "");
  const seam = path(box, "");
  const medal = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const flash = free * (pulse(click, 0, .17, .44) - .32 * pulse(click, .38, .58, .9));
    const pop = free * (pulse(click, .055, .29, .58) - .36 * pulse(click, .48, .68, 1));
    const puff = loop * wave(t, 2.1, -.16);
    const slide = loop * wave(t, 2.1, -.31);
    const flourish = loop * wave(t, 1.05, .12);
    const lift = .86 * near * free + puff * 1.12 + 1.24 * pop;
    const apex = 12 + .88 * x * free + .98 * slide;
    const ridge = 12 - .26 * lift;
    pose(box, { sy: 1 - .2 * hold + .092 * puff, sx: 1 + .05 * hold + .095 * slide, cy: 21, y: .54 * y * free - .67 * slide });
    set(outline, { d: `M21 11.127V8a2 2 0 0 0-1-1.73L13 ${2.27 - lift}a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753` });
    set(lid, { d: `M3.29 7L${apex} ${ridge} 20.71 7` });
    const fraction = .5 + .15 * slide - .036 * near * free + .11 * pop;
    set(tape, { d: `M${4 + 7 * fraction} ${6.27 - (4 + lift) * fraction}L${apex + (20.71 - apex) * fraction} ${ridge + (7 - ridge) * fraction - .082}` });
    set(seam, { d: `M12 22Q${12 - 1.46 * puff - .88 * near * free + 1.3 * pop} 17 ${apex} ${ridge}` });
    const draw = 1 + .15 * near * free + .45 * flourish - .27 * hold + .32 * flash;
    set(medal, { d: `M16 17l2 2 ${4 * draw} ${-4 * draw}` });
    pose(medal, { cx: 18, cy: 19, x: 1.02 * near * free + .4 * x * free + .6 * flourish + .58 * slide,
      y: -1.1 * near * free + .54 * y * free - .42 * flourish + .67 * hold - .46 * flash - .67 * slide,
      turn: 9 * near * free + 7 * slide + 9 * flash });
  };
};

export const PaintBucket: Drawing = root => {
  const pail = part(root, "g");
  const handle = path(pail, "M11 7 6 2");
  const surface = path(pail, "");
  path(pail, "m8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33");
  const drop = path(root, "M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const loop = loopWeight(over, hold, click);
    const fall = free * (pulse(click, 0, .22, .52) - .38 * pulse(click, .47, .67, 1));
    const clack = free * (pulse(click, .04, .25, .42) - .58 * pulse(click, .37, .51, .69) + .2 * pulse(click, .61, .74, 1));
    const tilt = loop * wave(t, 2.2);
    const swing = loop * wave(t, 2.2, -.19);
    const drip = loop * wave(t, 1.1, -.18);
    const angle = 7.7 * near * free + 12.8 * tilt - 35 * hold + 6 * clack;
    pose(pail, { turn: angle, cx: 10, cy: 11, x: .68 * x * free + .95 * swing, y: .48 * y * free - .68 * tilt + hold });
    pose(handle, { cx: 8.5, cy: 4.5, turn: -12 * near * free - 29 * swing + 31 * clack + 23 * hold });
    const slosh = .72 * near * free + 1.04 * swing - 3.8 * hold + .43 * fall;
    const left = 12 + slosh;
    const right = 12 - .74 * slosh + .83 * hold;
    // Follow the rounded left wall while the right end rides the straight lip.
    const edge = 2.041 + .14 * slosh * slosh - .12 * slosh + .28 * hold;
    set(surface, { d: `M${30.992 - right} ${right}Q11 ${12 + 3.4 * tilt - 1.66 * clack + .55 * hold} ${edge} ${left}` });
    pose(drop, { cx: 20, cy: 19, sx: 1 + .22 * near * free - .14 * drip - .12 * hold,
      sy: 1 + .12 * near * free + .25 * drip - .17 * hold + .13 * fall,
      x: -.16 * near * free + .68 * x * free + .62 * swing + .54 * hold - .68 * tilt,
      y: .48 * y * free + .9 * drip - 1.92 * hold + 1.51 * fall + 1.63 * tilt + .81 * near * free, turn: 13 * swing });
  };
};
