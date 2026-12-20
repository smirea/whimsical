import { part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

const f = (v: number) => Math.round(1000 * v) / 1000;

// The parcel goes up first. The courier needs the full elbow behind both jabs.
export const GitPullRequestArrow: Drawing = root => {
  const desk = part(root, "circle", { r: 3 });
  const stem = path(root, "");
  const parcel = part(root, "circle", { r: 3 });
  const point = path(root, "");
  const elbow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2;
    const kick = pulse(click, 0, .18, .47);
    const hop = pulse(click, .09, .32, .66) - .32 * pulse(click, .55, .74, 1);
    const free = (1 - hold) * (1 - .85 * kick);
    const play = over * free;
    const lift = play * wave(t, 2, -.09);
    const jab = play * (pulse(beat, .25, .51, .84) + .83 * pulse(beat, .78, 1, 1.43));
    const wind = play * (.6 + .65 * wave(t, 2, .38));
    const sway = play * wave(t, 2, .08);
    const dx = 5 + (.61 * x - .31 * near) * free - .55 * jab + .4 * sway;
    const dy = 6 + (.77 * y - .42 * near) * free + .82 * sway - .88 * play * wave(t, 1, -.04) - 1.5 * hop * (1 - hold);
    set(desk, { cx: dx, cy: dy });
    set(stem, { d: `M${f(dx)} ${f(dy + 3)}Q${f(dx - 1.8 * sway)} 15 ${f(5 + x * free + 2.1 * sway)} 21` });

    const px = 19 + .46 * x * free + .65 * wind + .65 * hold;
    const py = 18 + .53 * y * free - 1.34 * lift + 1.01 * play * wave(t, 1, .39) + .67 * jab - hop * (1 - hold);
    const top = 6 + .58 * y * free - 1.15 * lift + .92 * hold + .64 * hop * (1 - hold);
    const tip = Math.min(px - 5.55, Math.max(dx + 6, 12 + (.31 * x - .77 * near) * free + 1.48 * wind - 1.27 * jab
      + 1.25 * hold - 1.5 * kick * (1 - hold)));
    const wing = 3 - .51 * hold + .4 * jab;
    set(parcel, { cx: px, cy: py });
    set(point, { d: `M${f(tip + wing)} ${f(top + 3)}l${f(-wing)} -3 ${f(wing)} -3` });
    set(elbow, { d: `M${f(tip)} ${f(top)}H${f(px - 2)}a2 2 0 0 1 2 2V${f(py - 3)}` });
  };
};

// The stamp narrows from the sides. Keep daylight above the petition even at full pressure.
export const GitPullRequestClosed: Drawing = root => {
  const stamp = part(root, "g");
  const down = path(stamp, "");
  const up = path(stamp, "");
  const stub = path(root, "");
  const post = path(root, "M6 9v12");
  const pot = part(root, "circle");
  const supervisor = part(root, "circle", { cx: 6, cy: 6, r: 3 });
  return ({ near, x, y, over, hold, t, click }) => {
    const snap = pulse(click, 0, .2, .49);
    const bow = pulse(click, .14, .39, .71) - .41 * pulse(click, .56, .75, 1);
    const free = (1 - hold) * (1 - .88 * snap);
    const play = over * free;
    const climb = play * wave(t, 1.9, -.12);
    const scissor = play * (.44 + .61 * wave(t, 1.9, -.28) + .21 * wave(t, .95, .17));
    const shrink = play * (.5 + .5 * wave(t, 1.9, -.42));
    const jump = snap * (1 - hold);
    const lean = bow * (1 - hold);
    const sx = 18 + .7 * x * free + .78 * climb;
    const sy = 6 + (.45 * y - .59 * near) * free - .98 * climb + 2 * hold - 1.28 * jump;
    const w = Math.max(2, 2.5 - .42 * scissor + .43 * hold + 1.08 * jump - .26 * lean);
    const h = 2.5 + .2 * near * free + .27 * scissor - .42 * hold - .31 * jump;
    set(down, { d: `M${f(18 - w)} ${f(6 - h)}L${f(18 + w)} ${f(6 + h)}` });
    set(up, { d: `M${f(18 - w)} ${f(6 + h)}L${f(18 + w)} ${f(6 - h)}` });
    pose(stamp, { cx: 18, cy: 6, x: sx - 18, y: sy - 6, turn: 9 * x * free - 9 * climb + 7 * lean });
    const radius = 3 - .62 * shrink - .34 * hold + .29 * jump;
    const base = 18 + .59 * y * free - .67 * climb + .55 * hold + .8 * lean;
    const reach = Math.max(sy + h + 2.5, 11.62 - 2.13 * climb + 2 * hold + .5 * y * free - jump);
    set(pot, { cx: 18, cy: base, r: radius });
    set(stub, { d: `M${f(sx - 2.1 * lean)} ${f(reach)}Q${f(18 + climb - 3 * lean)} ${f((base - radius + reach) / 2)} 18 ${f(base - radius)}` });
    const study = play * wave(t, .95, .16);
    const nod = .55 * x * free + 1.12 * scissor + 1.24 * study;
    const dip = .65 * y * free + .72 * shrink + .7 * hold + 1.02 * play * wave(t, .95, -.06);
    pose(supervisor, { x: nod, y: dip });
    pose(post, { cx: 6, cy: 21, turn: nod * 4.7, sy: 1 - dip / 12 });
  };
};

// The needle makes two descending stitches. The pencil keeps its foot planted.
export const GitPullRequestDraft: Drawing = root => {
  const loop = part(root, "ellipse", { cx: 18 });
  const pencil = part(root, "g");
  part(pencil, "circle", { cx: 6, cy: 6, r: 3 });
  path(pencil, "M6 9v12");
  const first = path(root, "M18 6V5");
  const next = path(root, "M18 11v-1");
  return ({ near, x, y, over, hold, t, click }) => {
    const split = pulse(click, 0, .19, .53);
    const blink = pulse(click, .15, .34, .56) - .28 * pulse(click, .5, .71, 1);
    const free = (1 - hold) * (1 - .91 * split);
    const play = over * free;
    const step = play * wave(t, 1.7, -.05);
    const follow = play * wave(t, 1.7, -.23);
    const watch = play * wave(t, 1.7, -.36);
    const spring = split * (1 - hold);
    const wink = blink * (1 - hold);
    const tilt = 5.8 * x * free + 6.6 * watch + 3.2 * play - 5 * spring + 3 * wink;
    const lift = (.58 * y - 1.04 * near) * free * (1 - .72 * over);
    pose(pencil, { cx: 6, cy: 21, turn: tilt, y: lift + .66 * follow + .71 * play * wave(t, .85, -.11) + 1.15 * hold });
    const high = (.68 * near + .62 * y) * free + 1.61 * step + .46 * hold - 1.84 * spring;
    const cy = 18 + .69 * watch + .41 * y * free + .32 * spring;
    const ry = 3 - wink - .66 * follow * (1 - Math.max(0, wink));
    const low = Math.min(cy - ry - 14.22, Math.max(high - .44 * free - .9 * hold, .56 * y * free + 1.46 * follow - .46 * hold + spring));
    // Pivot around each stitch so the tips stay in the column even at full lean.
    pose(first, { cx: 18, cy: 5.5, x: .21 * x * free + .16 * follow, y: Math.min(high, low + .64),
      turn: 6 * x * free - 9 * step - 13 * spring, sx: 1, sy: 1 + .24 * play });
    pose(next, { cx: 18, cy: 10.5, x: .17 * x * free + .2 * watch, y: low,
      turn: -14 * follow + 13 * spring, sx: 1, sy: 1 + .22 * play });
    set(loop, { cy, rx: 3 + .67 * wink - .47 * hold + .36 * follow, ry });
  };
};

// The watch winds back and forth. A small kick in the teeth sends a wave up the aerial.
export const WifiCog: Drawing = root => {
  const arcs = [
    path(root, "M8.5 16.429a5 5 0 0 1 1.998-1.2"),
    path(root, "M5 12.859a10 10 0 0 1 10.18-2.342"),
    path(root, "M2 8.82a15 15 0 0 1 20 0"),
  ];
  const gear = part(root, "g");
  path(gear, "m14.305 19.53.923-.382");
  path(gear, "m15.228 16.852-.923-.383");
  path(gear, "m16.852 15.228-.383-.923");
  path(gear, "m16.852 20.772-.383.924");
  path(gear, "m19.148 15.228.383-.923");
  path(gear, "m19.53 21.696-.382-.924");
  path(gear, "m20.772 16.852.924-.383");
  path(gear, "m20.772 19.148.924.383");
  part(gear, "circle", { cx: 18, cy: 18, r: 3 });
  return ({ near, x, y, over, hold, t, click }) => {
    const spin = pulse(click, 0, .24, .65);
    const fan = pulse(click, .04, .29, .58) - .3 * pulse(click, .49, .72, 1);
    const free = (1 - hold) * (1 - .86 * spin);
    const play = over * free;
    const wind = play * wave(t, 1.8, -.16);
    const chatter = play * wave(t, .3);
    pose(gear, { cx: 18, cy: 18, x: .7 * x * free - .55 * wind - .45 * hold,
      y: .69 * y * free + .4 * wind + .62 * fan * (1 - hold),
      turn: (17 * near + 13 * x + 7 * y) * free + 53 * wind + 6 * chatter + 103 * spin * (1 - hold),
      sx: 1 - .18 * hold + .047 * chatter });
    arcs.forEach((arc, i) => {
      const ring = wave(t, .9, -.17 * i);
      const rise = (.49 + .23 * i) * play * ring;
      set(arc, { opacity: 1 - .21 * play * (1 - ring) });
      pose(arc, { cx: 12, cy: 12, x: .44 * x * free,
        y: (.45 * y - .59 * near) * free - rise + (1 + i * .26) * hold - i * .83 * fan * (1 - hold),
        turn: 3.6 * x * free + 3.9 * wind, sx: 1 - .12 * hold, sy: 1 - .06 * hold + .06 * rise });
    });
  };
};

// The cut ends lean around their outside curves. Only the bell can bend the slash.
export const LinkHorizontalOff: Drawing = root => {
  const left = path(root, "M9 17H7A5 5 0 0 1 7 7");
  const right = path(root, "M15 7h2a5 5 0 0 1 4 8");
  const bar = path(root, "");
  const slash = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 2.1;
    const ring = pulse(click, 0, .14, .99) * wave(click, .47, -.08) * (1 - hold);
    const sigh = pulse(click, 0, .25, .58) - .33 * pulse(click, .51, .73, 1);
    const free = (1 - hold) * (1 - .82 * sigh);
    const play = over * free;
    const tug = play * (pulse(beat, .03, .56, .84) + .87 * pulse(beat, .77, 1.33, 1.63) + .66 * pulse(beat, 1.55, 1.85, 2.1));
    const lean = play * wave(t, 2.1, .31);
    const reach = .83 * near * free + 1.23 * tug - .34 * lean - 1.21 * hold + 1.45 * sigh * (1 - hold);
    const tip = 5 * x * free + 7.5 * play * wave(t, 1.05, -.14);
    const lift = .52 * y * free + .58 * lean + .91 * play * pulse(beat, .79, 1.03, 1.31);
    const strain = Math.min(.94, .8 * near * free * (1 - over) + .43 * tug + .49 * play * wave(t, .7, .26));
    const leftY = lift + strain, rightY = lift - strain;
    // Pivot on the cut tip. It can slide along the slash, but must yield to its backswing.
    const leftX = Math.min(.75, reach + .37 * x * free, leftY - .12 * near * free + 2 * Math.min(0, ring));
    const turn = -tip - 1.8 * reach;
    const rightX = Math.max(-reach + .37 * x * free, rightY - 2.35 + .13 * turn + .27 * lean + 2 * Math.max(0, ring));
    pose(left, { cx: 7, cy: 7, x: leftX, y: leftY, turn: tip - 5 * reach, sx: 1 - .16 * hold, sy: 1 - .09 * tug });
    pose(right, { cx: 17, x: rightX, y: rightY, turn, sx: 1 - .16 * hold, sy: 1 + .09 * lean });
    const start = 8 + .26 * reach - 1.55 * tug;
    set(bar, { d: `M${f(start)} ${f(12 + .52 * leftY)}L${f(12 + ring)} ${f(12 - ring)}` });
    set(slash, { d: `M2 2Q${f(12 + 2 * ring)} ${f(12 - 2 * ring)} 22 22` });
  };
};

// Wax makes the shelf slip ahead of the usher's elbow. The frame catches it a beat late.
export const PanelLeftClose: Drawing = root => {
  const frame = part(root, "g");
  part(frame, "rect", { width: 18, height: 18, x: 3, y: 3, rx: 2 });
  const shelf = path(frame, "");
  const elbow = path(frame, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const beat = t % 1.85;
    const kick = pulse(click, 0, .22, .5) - .27 * pulse(click, .45, .63, .9);
    const flick = pulse(click, .1, .31, .63) - .41 * pulse(click, .54, .74, 1);
    const free = (1 - hold) * (1 - .85 * kick);
    const play = over * free;
    const slide = play * (pulse(beat, .01, .47, 1.25) + .42 * pulse(beat, 1.12, 1.37, 1.78));
    const push = play * (pulse(beat, .19, .68, 1.29) + .54 * pulse(beat, 1.27, 1.52, 1.85));
    const rock = play * wave(t, 1.85, -.2);
    const roll = play * wave(t, .925, .26);
    const rail = 9 - .75 * near * free - 1.92 * slide - .98 * hold + 1.65 * kick * (1 - hold);
    const tip = Math.max(rail + 3.22, 13 - (1.08 * near - .46 * x) * free - 2.46 * push - 1.71 * hold
      + (1.57 * kick + 1.72 * flick) * (1 - hold));
    const span = 3 + .68 * push + .65 * hold - .62 * flick * (1 - hold);
    const mid = 12 + 1.28 * y * free + 1.19 * rock;
    set(shelf, { d: `M${f(rail)} 3v18` });
    set(elbow, { d: `M${f(tip + span)} ${f(mid - span)}L${f(tip)} ${f(mid)}l${f(span)} ${f(span)}` });
    pose(frame, { turn: (3 * x + 1.7 * y) * free - 4.3 * rock + 2 * flick * (1 - hold),
      x: -.58 * push + .35 * x * free, y: .57 * roll, sx: 1 - .059 * push - .07 * hold, sy: 1 + .039 * roll });
  };
};

// One pluck travels down the cord while the crate opens above and below it.
export const SquareAxisHorizontal: Drawing = root => {
  const bottom = path(root, "M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3");
  const top = path(root, "M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3");
  const cord = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const pluck = pulse(click, 0, .15, .44);
    const lift = pulse(click, .03, .28, .62) - .39 * pulse(click, .49, .69, 1);
    const free = (1 - hold) * (1 - .96 * pluck);
    const play = over * free;
    const hum = play * wave(t, .4) * (2.55 + .92 * wave(t, 1.6, -.08))
      + 2.7 * (1 - hold) * pulse(click, .17, .38, 1) * wave(click, .32);
    const sag = 1.58 * y * free + hum;
    const end = .76 * near * free + .5 * pluck * (1 - hold) - 1.37 * hold;
    const tilt = .86 * x * free + play * wave(t, .8, .13);
    const parting = .6 * near * free + .32 * play - 1.05 * hold + .93 * lift * (1 - hold);
    const air = play * wave(t, 1.6);
    const pull = .049 * near * free + .065 * play * wave(t, .8, -.06) - .07 * hold;
    pose(top, { y: -parting - .86 * air, turn: 2.8 * tilt, sx: 1 + pull, sy: 1 });
    pose(bottom, { y: parting + .87 * play * wave(t, 1.6, -.16), turn: -2 * tilt, sx: 1 + pull, sy: 1 });
    const node = 1.52 * play * wave(t, .4, .25);
    set(cord, { d: `M${f(22 + end)} ${f(12 + .47 * tilt)}C17 ${f(12 + sag + node)} 7 ${f(12 + sag - node)} ${f(2 - end)} ${f(12 - .47 * tilt)}` });
  };
};

// The pole sways from its foot. One wall swings open before the other catches up.
export const SquareAxisVertical: Drawing = root => {
  const pole = path(root, "");
  const right = path(root, "M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3");
  const left = path(root, "M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3");
  return ({ near, x, y, over, hold, t, click }) => {
    const launch = pulse(click, 0, .17, .46);
    const swing = pulse(click, .07, .33, .65) - .42 * pulse(click, .54, .76, 1);
    const free = (1 - hold) * (1 - .88 * launch);
    const play = over * free;
    const sway = play * wave(t, 2.2);
    const bend = play * wave(t, 1.1, -.21);
    const parting = .69 * near * free + .45 * play - .99 * hold + 1.11 * swing * (1 - hold);
    const leftSwing = play * wave(t, 2.2, .12);
    const rightSwing = play * wave(t, 2.2, -.11);
    const ride = y * free + .94 * bend;
    pose(left, { cx: 6, x: -parting - leftSwing, turn: 4 * leftSwing + 2 * x * free, y: .82 * ride, sx: 1, sy: 1 - .1 * hold });
    pose(right, { cx: 18, x: parting + rightSwing, turn: 4 * rightSwing + 2 * x * free, y: -.82 * ride, sx: 1, sy: 1 - .1 * hold });
    // Allow for the inward swing of the top corners before tilting the pole.
    const leftLimit = -1 - parting - .37 * leftSwing + .32 * x * free;
    const rightLimit = 1 + parting + .37 * rightSwing + .32 * x * free;
    const lean = Math.min(rightLimit, Math.max(leftLimit, 1.25 * x * free + 1.69 * sway + .79 * swing * (1 - hold)));
    const peak = 2 - .76 * near * free + .46 * ride + 3.27 * hold - 1.1 * launch * (1 - hold);
    const foot = 22 + .56 * near * free - .87 * hold - (2.52 * launch - .76 * swing) * (1 - hold);
    set(pole, { d: `M${f(12 + lean)} ${f(peak)}Q${f(12 - .88 * lean + 1.36 * bend)} 12 12 ${f(foot)}` });
  };
};

// Eight different radii pass the bulge around the pastry. The curl counts out the change.
export const BadgeEuro: Drawing = root => {
  const seal = path(root, "");
  const bar = path(root, "");
  const curl = path(root, "");
  const edges = ["4.78 -4.77", "6.74 0", "4.78 4.78", "0 6.74", "-4.77 4.78", "-6.75 0", "-4.78 -4.77", "0 -6.76"];
  const restAngle = Math.asin(2.6 / 4);
  const center = 15 - 4 * Math.cos(restAngle);
  return ({ near, x, y, over, hold, t, click }) => {
    const strike = pulse(click, 0, .16, .49);
    const flare = pulse(click, .04, .29, .61) - .31 * pulse(click, .52, .73, 1);
    const free = (1 - hold) * (1 - .91 * strike);
    const play = over * free;
    const count = play * wave(t, 1, -.11);
    const roll = play * wave(t, 2, .14);
    const bloom = flare * (1 - hold);
    const reach = free * (1 - .55 * over);
    let rim = "M3.85 8.62";
    for (let i = 0; i < edges.length; i++) {
      const rise = .39 * near * reach + play * wave(t, 2, -i / 8) + .48 * bloom * wave(click, .57, -i / 8);
      const radius = f(Math.max(3.4, 4 + (rise < 0 ? -1.77 : -.54) * rise + .89 * hold));
      rim += `a${radius} ${radius} 0 0 1 ${edges[i]}`;
    }
    set(seal, { d: rim });
    pose(seal, { x: .78 * x * reach, y: .74 * y * reach, turn: 7.5 * x * reach + 9.8 * roll + 5 * bloom,
      sx: 1 + .048 * count - .07 * hold + .077 * bloom, sy: 1 - .054 * count - .07 * hold + .077 * bloom });
    const tilt = .85 * y * reach + .48 * roll;
    const start = restAngle + .24 * play - .29 * count - .25 * hold;
    const finish = restAngle + .26 * play - .33 * play * wave(t, 1, -.32) - .25 * hold;
    const r = 4 + .42 * roll - .36 * hold + .41 * bloom;
    const cx = center + .95 * x * reach;
    set(curl, { d: `M${f(cx + r * Math.cos(start))} ${f(12 + tilt - r * Math.sin(start))}a${f(r)} ${f(r)} 0 1 0 ${f(r * (Math.cos(finish) - Math.cos(start)))} ${f(r * (Math.sin(finish) + Math.sin(start)))}` });
    const from = 7 - 1.25 * near * reach + .47 * count + .37 * hold + .42 * play;
    const to = 12 + .94 * count + .95 * x * reach - 1.27 * hold + 3.46 * strike * (1 - hold);
    set(bar, { d: `M${f(from)} ${f(12 + tilt)}H${f(to)}` });
  };
};

// Keep the pages anchored while the edge of the cover slides over the portrait.
export const BookUser: Drawing = root => {
  const collar = path(root, "");
  const cover = path(root, "");
  const head = part(root, "ellipse");
  return ({ near, x, y, over, hold, t, click }) => {
    const pop = pulse(click, 0, .17, .46);
    const shut = pulse(click, .06, .28, .51) - .42 * pulse(click, .43, .62, .91);
    const bob = pulse(click, .3, .48, .69) - .36 * pulse(click, .61, .79, 1);
    const free = (1 - hold) * (1 - .87 * pop);
    const play = over * free;
    const beat = t % 2.3;
    const notice = near * free * (1 - over);
    const open = .58 * notice + play * (.54 + .57 * wave(t, 2.3, -.13));
    const peek = play * wave(t, 2.3, -.26);
    const shrug = .86 * notice + play * (pulse(beat, .49, .86, 1.27) + .82 * pulse(beat, 1.24, 1.59, 2.05));
    const flex = play * wave(t, 1.15, .07);
    const close = shut * (1 - hold);
    const edge = 20 - 2.23 * open + .43 * x * free + close - .67 * hold;
    const hinge = 4 - .58 * near * free - 1.35 * notice + 1.48 * flex + 1.24 * hold - .66 * close;
    const lid = 2 + .41 * y * free + .59 * flex + 1.25 * hold - .4 * close - .44 * shrug;
    set(cover, { d: `M4 19.5Q${f(hinge)} 12 4 ${f(lid + 2.5)}a2.5 2.5 0 0 1 2.5 -2.5H${f(edge - 1)}a1 1 0 0 1 1 1V17H20v4a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H${f(edge)}` });
    const body = 12 - 1.15 * open + .58 * x * free;
    const bounce = (.65 * bob - pop) * (1 - hold);
    const neck = 13 - .83 * shrug + .65 * hold + .55 * bounce + .42 * y * free;
    const span = 3 + .59 * shrug + .44 * hold - .31 * flex;
    set(collar, { d: `M${f(body + span)} ${f(neck)}a${f(span)} ${f(3 - .61 * hold)} 0 1 0 ${f(-2 * span)} 0` });
    set(head, { cx: body + 1.21 * peek + (.37 + .5 * (1 - over)) * x * free, cy: Math.max(lid + 4.87, neck - 5 - .7 * near * free + .88 * hold + .61 * bounce + .48 * flex),
      rx: 2 + .28 * hold - .12 * peek, ry: 2 - .32 * hold + .16 * peek });
    pose(root, { turn: (3.2 * x - 2.3 * near) * free + 4.1 * play * wave(t, 2.3, .03) + 3.1 * close,
      y: .81 * play * wave(t, 1.15, -.26) });
  };
};
