import { part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The pin lands before the map gives way. Both longitudes slide between fixed poles.
export const GlobePlus: Drawing = root => {
  const map = part(root, "g");
  const west = path(map, "");
  const east = path(map, "");
  path(map, "M22 12H2");
  const pin = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.8;
    const reply = (1 - hold) * pulse(click, 0, .18, 1);
    const free = 1 - hold - reply;
    const look = free * (1 - .7 * over), live = free * over;
    const lift = live * (pulse(beat, 0, .32, .53) + .46 * pulse(beat, .55, .69, .84))
      + reply * (1.22 * (1 - ramp(click, .19, .43)) + .38 * pulse(click, .43, .59, .8));
    const land = live * (pulse(beat, .44, .59, .78) + .55 * pulse(beat, .76, .89, 1.11))
      + reply * pulse(click, .29, .46, .72);
    const turn = live * (pulse(beat, .64, 1.17, 1.56) - .58 * pulse(beat, 1.34, 1.59, 1.8))
      + reply * pulse(click, .35, .7, 1);
    const dip = hold + .74 * land - .25 * lift - .3 * turn;
    const shift = 1.62 * turn + .98 * look * x - .55 * near * free;
    set(west, { d: `M${15.929 + shift} 10.563A14.5 14.5 0 0 1 12 22a1 1 0 0 1 0-20
      A15 15 0 0 1 12.68 2.768` });
    set(east, { d: `M21.92 10.734A10 10 0 0 1 12 22
      A${14.5 - 3.625 * shift} 14.5 0 0 1 12 2A10 10 0 0 1 13.266 2.08` });
    pose(map, { turn: -4 * x * look + 8 * turn + 3 * land - 4 * lift, y: 1.42 * dip + .36 * y * look,
      sx: 1 + .054 * dip, sy: 1 - .15 * dip });
    const arm = 3 - .49 * hold + .46 * lift - .25 * land;
    set(pin, { d: `M19 ${5 - arm}v${2 * arm}M${19 - arm} 5h${2 * arm}` });
    pose(pin, { x: .7 * x * look + .32 * lift + .87 * turn + .62 * near * look, y: .81 * y * look - .68 * near * look
      - 1.47 * lift + 1.95 * hold + .96 * land, cx: 19, cy: 5, turn: 5 * lift - 3 * land });
  };
};

// The snip pulls the loose end of the equator back, then the heavy globe follows.
export const GlobeX: Drawing = root => {
  const map = part(root, "g");
  const wire = path(map, "");
  const blades = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.7;
    const reply = (1 - hold) * pulse(click, 0, .16, 1);
    const free = 1 - hold - reply;
    const look = free * (1 - .72 * over), live = free * over;
    const open = live * (pulse(beat, 0, .37, .53) + .36 * pulse(beat, .6, .77, 1.1))
      + reply * (1 - 1.48 * pulse(click, .22, .4, .61));
    const snip = live * pulse(beat, .39, .56, .74);
    const recoil = live * (pulse(beat, .49, .68, 1.09) - .24 * pulse(beat, .94, 1.21, 1.54))
      - reply * (.32 - .94 * pulse(click, .2, .44, .73));
    const swing = live * (pulse(beat, .58, 1.05, 1.57) - .42 * pulse(beat, 1.32, 1.52, 1.7))
      + reply * wave(click, .86, -.12);
    const pull = Math.max(0, 2.08 * near * look + 4.34 * recoil + 3.98 * hold);
    set(wire, { d: `M${22 - pull} 12Q12 ${12 + 2.18 * recoil + hold - 1.3 * y * look} 2 12
      M22 12A10 10 0 1 1 12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 4-10` });
    pose(map, { turn: -9 * swing + 4 * x * look + 4 * snip - 6 * open, x: -1.16 * swing + .48 * x * look,
      y: .56 * y * look + 1.26 * hold + .55 * snip + .75 * open, sy: 1 - .128 * hold - .075 * snip, sx: 1 });
    const spread = .49 * near * look + .68 * open - .68 * hold - .83 * snip;
    const dx = Math.max(1.85, 2.5 + spread), dy = 2.5 - .87 * spread - .44 * hold;
    set(blades, { d: `M${18.5 - dx} ${5.5 - dy}l${2 * dx} ${2 * dy}M${18.5 + dx} ${5.5 - dy}l${-2 * dx} ${2 * dy}` });
    pose(blades, { cx: 18.5, cy: 5.5, turn: 5 * x * look + 3 * swing,
      x: .87 * x * look - .57 * open + .9 * swing, y: .72 * y * look + 1.58 * hold - 1.26 * open + .32 * snip - 1.16 * swing - .21 * near * free });
  };
};

// The nib traces two false starts. The crease follows it down, then springs back up.
export const MailPen: Drawing = root => {
  const paper = part(root, "g");
  const edge = path(paper, "");
  const flap = path(paper, "");
  const pen = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2;
    const reply = (1 - hold) * pulse(click, 0, .21, 1);
    const free = 1 - hold - reply;
    const look = free * (1 - .72 * over), live = free * over;
    const scribble = live * (1 - ramp(beat, 1.23, 1.46));
    const circle = scribble * wave(beat, .68);
    const loop = scribble * (1 - wave(beat, .68, .25));
    const tap = live * pulse(beat, 1.29, 1.49, 1.78);
    const lift = live * pulse(beat, 1.53, 1.79, 2) + reply * pulse(click, .21, .48, .85);
    const stroke = reply * (2 * ramp(click, .04, .31) - 1);
    const dip = 1.93 * hold + 1.76 * live * pulse(beat, 1.39, 1.58, 1.95) - 1.62 * near * free
      - 1.5 * reply * wave(click, .8) - .58 * circle - .86 * lift + .51 * y * look;
    set(edge, { d: `M22 ${10.38 - 1.12 * near * free - 1.51 * lift - 1.18 * reply - .84 * hold}V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h${6.25 - 1.17 * hold - .75 * near * free}` });
    set(flap, { d: `M22 7L13.009 ${12.727 + dip}a2 2 0 0 1-2.009 0L2 7` });
    pose(paper, { turn: 3 * x * look - 3 * circle + 4 * tap - 3 * lift, x: -.48 * near * free - .61 * hold,
      y: .51 * y * look - .64 * loop - .87 * hold + .53 * tap, sx: 1, sy: 1 - .08 * hold });
    const bow = .94 * hold;
    set(pen, { d: `M15.363 17.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506
      q${1.507 + bow} ${-1.505 + bow} 3.013-3.009a1 1 0 1 0-3.004-3.004Q${16.87 + bow} ${16.13 + bow} 15.363 17.634Z` });
    pose(pen, { cx: 18, cy: 18, x: .86 * x * look + 1.44 * circle - 1.26 * hold + 1.69 * stroke - .72 * tap,
      y: .72 * y * look - 1.1 * loop - 1.27 * hold + .64 * tap - 1.85 * lift - .6 * near * look,
      turn: -10 * x * look - 6 * y * look - 13 * circle + 8 * loop + 11 * tap - 13 * lift + 12 * hold + 9 * stroke });
  };
};

// The cover buckles at the loose corner. Each landing travels down the binding.
export const NotebookDot: Drawing = root => {
  const strap = path(root, "");
  const cover = path(root, "");
  const rings = [6, 10, 14, 18].map(cy => ({ cy, ring: path(root, "") }));
  const dot = part(root, "circle", { cx: 18, cy: 5, r: 3 });

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.6;
    const reply = (1 - hold) * pulse(click, 0, .18, 1);
    const free = 1 - hold - reply;
    const live = free * over, look = free * (1 - .69 * over);
    const hop = live * (.7 * pulse(beat, 0, .19, .38) + pulse(beat, .42, .71, .96))
      + reply * (1.13 * (1 - ramp(click, .18, .42)) + .32 * pulse(click, .43, .58, .82));
    const knock = live * (.61 * pulse(beat, .29, .42, .58) + pulse(beat, .84, 1.02, 1.24))
      + reply * pulse(click, .29, .46, .74);
    const drag = live * (pulse(beat, .97, 1.24, 1.52) - .48 * pulse(beat, 1.29, 1.48, 1.6));
    const dent = 2.48 * hold + 1.98 * knock - .87 * hop - .81 * drag;
    const top = 2 + .76 * near * free + .52 * y * look + .56 * dent;
    set(strap, { d: `M16 ${11.75 + .65 * dent + .92 * drag}Q${16 - 1.92 * hold - knock} 17 16 22` });
    set(cover, { d: `M20 ${11.75 + dent + 1.14 * drag}Q${20 + 1.93 * hold + knock} 16 20 20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2
      V${top + 2}a2 2 0 0 1 2-2Q9 ${top - .54 * dent} ${11.65 - 1.09 * near * free - .59 * hop} ${top + .45 * dent}` });
    pose(dot, { cx: 18, cy: 5, x: 1.65 * x * look - 1.04 * hop + 1.5 * drag,
      y: 1.22 * y * look - .46 * near * look - 2.18 * hop + 2.83 * hold + 1.88 * knock + .71 * drag,
      sx: 1 + .11 * knock + .07 * hold, sy: 1 - .13 * knock - .14 * hold });
    rings.forEach(({ cy, ring }, i) => {
      const delay = .092 * i;
      const flick = Math.max(live * (.64 * pulse(beat, .38 + delay, .49 + delay, .69 + delay)
        + pulse(beat, .99 + delay, 1.12 + delay, 1.32 + delay)),
        (1 - hold) * pulse(click, .29 + delay, .47 + delay, .72 + delay));
      const reach = 2 - .61 * hold + 1.12 * flick + (i === 0 ? 1.03 * near * look : 0);
      const level = cy + .46 * dent + .67 * flick + (i === 0 ? .68 * y * look : 0);
      set(ring, { d: `M${4 - reach} ${level + flick}L${4 + reach} ${level - flick}` });
    });
  };
};

// The first wave takes the bump. The far wave folds back before its neighbours.
export const SmartphoneNfc: Drawing = root => {
  const phone = part(root, "rect", { x: 2, y: 6, width: 7, height: 12, rx: 2 });
  const waves = [[13, 3.68, 7.43], [16.46, 5.79, 11.76], [19.91, 7.9, 15.91]]
    .map(([edge, half, radius]) => ({ edge, half, radius, arc: path(root, "") }));

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.65;
    const reply = (1 - hold) * pulse(click, 0, .2, 1);
    const free = 1 - hold - reply;
    const live = free * over, look = free * (1 - .65 * over);
    const tip = live * (pulse(beat, 0, .32, .73) - .58 * pulse(beat, .53, .91, 1.29)
      + .39 * pulse(beat, 1.14, 1.4, 1.65)) - reply * wave(click, .73, .03);
    pose(phone, { cx: 5.5, cy: 12, x: 1.63 * hold + .98 * tip + .55 * x * look,
      y: 1.39 * y * look - .9 * tip + .8 * hold, turn: 14 * x * look + 15 * tip + 17 * hold,
      sx: 1, sy: 1 - .1 * hold + .09 * near * free });
    waves.forEach(({ edge, half, radius, arc }, i) => {
      const lag = i * .115;
      const spread = live * (ramp(beat, .2 + lag, .52 + lag) - ramp(beat, 1.06 - lag, 1.49 - lag))
        + (1 - hold) * pulse(click, lag, .21 + lag, .7 + lag);
      const fold = live * pulse(beat, 1.34 - lag, 1.5 - lag, 1.65 - lag) + reply * pulse(click, .53, .74, .97);
      const bend = (1 - .36 * i) * near * look;
      const length = half + (1.32 + .48 * i) * spread - 1.06 * fold - .83 * hold + 1.39 * bend;
      const start = edge + (1.72 - .38 * i) * hold + (.45 - .12 * i) * spread
        - .25 * fold + .39 * bend + .33 * x * look + 1.06 * tip;
      const r = radius + 3.21 * spread - 3.03 * fold + 1.77 * bend;
      set(arc, { d: `M${start} ${12 - length + .96 * y * look}a${r} ${r} 0 0 1 ${i === 2 ? .01 : 0} ${2 * length}` });
    });
  };
};

// Each knob jumps before its drawer slides out. The last drawer rocks the cabinet.
export const SquareList: Drawing = root => {
  const frame = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const rows = [8, 12, 16].map(cy => ({ cy, knob: path(root, `M8 ${cy}h.01`), drawer: path(root, "") }));

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.8;
    const reply = (1 - hold) * pulse(click, 0, .2, 1);
    const free = 1 - hold - reply;
    const live = over * free, look = free * (1 - .81 * over);
    const rock = live * (pulse(beat, 1.02, 1.33, 1.55) - .68 * pulse(beat, 1.42, 1.59, 1.8))
      + reply * .66 * wave(click, .83);
    const tug = live * (pulse(beat, .05, .28, .47) + pulse(beat, .44, .67, .86) + pulse(beat, .83, 1.06, 1.27));
    pose(root, { x: -.94 * tug, turn: 6.5 * rock + 3.4 * x * look, y: .54 * y * look + .65 * hold });
    pose(frame, { sx: 1 + .05 * hold + .054 * near * free + .044 * tug, sy: 1 - .144 * hold - .044 * rock });
    rows.forEach(({ cy, knob, drawer }, i) => {
      const start = i * .394;
      const lag = i * .133;
      const attention = look * Math.max(0, near - Math.abs(y - (i - 1) * near));
      const hop = live * pulse(beat, start, start + .155, start + .39)
        + (1 - hold) * pulse(click, .1 + lag, .31 + lag, .72 + lag);
      const pull = live * pulse(beat, start + .1, start + .36, start + .71)
        + (1 - hold) * pulse(click, lag, .17 + lag, .55 + lag);
      const level = cy + (12 - cy) * .128 * hold;
      pose(knob, { cx: 8, cy, x: -1.25 * hop - .59 * attention + .16 * hold, y: level - cy - .88 * hop
        - .98 * attention + .25 * pull, sx: 1 + .24 * hop + .24 * attention });
      const left = 12 - .78 * hold + .94 * pull - .76 * attention + .52 * x * attention;
      const right = 16 - 2.21 * hold + 1.95 * pull + 1.35 * attention + .54 * x * attention;
      set(drawer, { d: `M${left} ${level}L${right} ${level - .73 * hop + .62 * y * attention}` });
    });
  };
};

// The stem clears the notch, then drops into it hard enough to rattle the housing.
export const SquarePower: Drawing = root => {
  const box = part(root, "rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 });
  const dial = path(root, "M7.998 9.003a5 5 0 1 0 8-.005");
  const stem = path(root, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.9;
    const reply = (1 - hold) * pulse(click, 0, .16, 1);
    const free = 1 - hold - reply;
    const live = over * free, look = free * (1 - .83 * over);
    const lift = live * (ramp(beat, 0, .49) - ramp(beat, .93, 1.13)) + reply * (1 - ramp(click, .17, .38));
    const notch = live * (pulse(beat, .32, .71, 1.04) - .41 * pulse(beat, .91, 1.13, 1.36))
      + reply * (pulse(click, 0, .24, .55) - .47 * pulse(click, .42, .64, 1));
    const slam = live * (pulse(beat, 1, 1.16, 1.39) - .48 * pulse(beat, 1.27, 1.48, 1.75))
      + reply * pulse(click, .22, .42, .65);
    const rattle = live * (pulse(beat, 1.09, 1.22, 1.4) - .79 * pulse(beat, 1.33, 1.51, 1.68)
      + .49 * pulse(beat, 1.59, 1.73, 1.9)) - reply * wave(click, .86);
    pose(root, { x: -1.24 * notch, turn: -6 * notch, y: -.78 * lift + .56 * notch });
    pose(box, { turn: 6 * rattle, sx: 1 + .056 * hold + .045 * near * free, sy: 1 - .143 * hold
      + .066 * lift + .05 * near * free - .061 * slam, y: .65 * hold + .83 * slam - .47 * lift });
    pose(dial, { turn: 18 * notch, y: .62 * near * free + .65 * hold + .68 * slam - .41 * lift + .47 * y * look,
      x: .58 * x * look + .49 * rattle, sx: 1 + .081 * lift - .072 * hold });
    const top = 7 - .97 * near * look + .58 * y * look + 2.68 * hold - 1.95 * lift + 1.34 * slam;
    set(stem, { d: `M${12 + 1.38 * x * look + .48 * rattle} ${top}l${-.74 * x * look} ${4 + .85 * lift - .32 * hold}` });
  };
};

// The glass goes looking for a hat. The grip lags the lens, always hinged on its rim.
export const UserSearch: Drawing = root => {
  const head = part(root, "circle", { cx: 10, cy: 7, r: 4 });
  const coat = path(root, "");
  const glass = part(root, "g");
  part(glass, "circle", { cx: 17, cy: 17, r: 3 });
  const grip = path(glass, "");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.1;
    const reply = (1 - hold) * pulse(click, 0, .19, 1);
    const free = 1 - hold - reply;
    const live = over * free, look = free * (1 - .74 * over);
    const sweep = live * pulse(beat, 0, .64, 1.46);
    const retreat = live * pulse(beat, .17, .57, 1.03);
    const peer = live * pulse(beat, .77, 1.28, 1.95);
    const away = live * pulse(beat, 1.17, 1.66, 2.1);
    const swing = live * (pulse(beat, .12, .49, .96) - pulse(beat, .86, 1.37, 1.83)
      + .62 * pulse(beat, 1.56, 1.87, 2.1)) + reply * wave(click, .78);
    const nod = reply * wave(click, .77, -.24);
    const lean = 1.67 * peer - 1.87 * retreat + .44 * hold + .8 * x * look - .51 * near * free;
    pose(head, { cx: 10, cy: 7, x: lean, y: .95 * y * look + .91 * hold - 1.07 * retreat - .63 * sweep
      + 1.18 * peer - .78 * away + 1.36 * nod, sx: 1 + .07 * hold - .075 * retreat, sy: 1 - .1 * hold + .06 * peer });
    const tuck = 1.98 * hold + 1.36 * sweep - .78 * x * look + .76 * near * look;
    set(coat, { d: `M${10.3 - tuck} ${15 + 1.07 * hold + peer - retreat + .65 * y * look + .64 * nod}
      H7a4 4 0 0 0-4 4v${2 + .76 * retreat - .57 * hold}` });
    pose(glass, { cx: 17, cy: 17, x: 1.56 * x * look - .45 * near * look - 1.76 * hold + .56 * sweep
      + 1.92 * away + 1.62 * reply, y: 1.65 * y * look - .94 * near * look - 1.01 * hold - 4.66 * sweep
      + 1.26 * peer - 1.57 * away + .64 * reply, turn: 31 * swing - 16 * x * look + 13 * y * look + 9 * hold,
      sx: 1 + .08 * sweep + .07 * near * look });
    const end = 4 - .51 * hold + .64 * sweep + .38 * reply;
    set(grip, { d: `M${17 + end} ${17 + end}L19.1 19.1` });
  };
};

// The medal teeters from point to point. The shoulder takes a moment to stand proud.
export const UserStar: Drawing = root => {
  const medal = path(root, "M16.051 12.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.866l-1.156-1.153a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z");
  const shoulder = path(root, "M8 15H7a4 4 0 0 0-4 4v2");
  const head = part(root, "circle", { cx: 10, cy: 7, r: 4 });

  return ({ near, x, y, over, hold, click, t, open }) => {
    const beat = t % 2.2;
    const reply = (1 - hold) * pulse(click, 0, .19, 1);
    const free = 1 - hold - reply;
    const live = over * free, look = free * (1 - .75 * over);
    const proud = free * open * (1 - over);
    const rock = live * (pulse(beat, 0, .38, .82) - pulse(beat, .63, 1.07, 1.59)
      + .54 * pulse(beat, 1.49, 1.83, 2.2)) + reply * wave(click, .68, -.05);
    const admire = live * (pulse(beat, .19, .83, 1.59) - .47 * pulse(beat, 1.41, 1.87, 2.2));
    const shrug = live * (pulse(beat, .75, 1.42, 2.09) - .33 * pulse(beat, .14, .48, .82));
    const rise = reply * (1.7 * pulse(click, .09, .44, .84) - .48 * pulse(click, .62, .8, 1));
    const size = 1 + .075 * proud - .176 * hold + .125 * reply + .04 * Math.abs(rock);
    pose(medal, { cx: 17, cy: 17, turn: 29 * rock + (17 * x - 8 * y + 8 * near) * look,
      x: .75 * x * look + .85 * rock + .49 * hold + .65 * near * free + .62 * reply + .43 * proud,
      y: .72 * y * look + .41 * proud - .48 * Math.abs(rock)
        + .62 * shrug + .52 * hold + .37 * reply + .88 * admire, sx: size });
    pose(head, { cx: 10, cy: 7, x: -.11 * near * free + .67 * x * look + 1.15 * admire
      + 1.22 * hold - .71 * rise + .49 * proud, y: .36 * proud + .32 * near * free + .66 * y * look + .28 * admire - .62 * Math.abs(rock)
      - 1.32 * shrug + 2.15 * hold - rise, sx: 1 + .072 * hold, sy: 1 - .127 * hold - .06 * admire + .058 * rise });
    pose(shoulder, { cx: 3, cy: 21, x: .34 * admire - .23 * near * free + .52 * hold,
      y: 1.23 * hold - 1.6 * shrug - .58 * rise + .48 * y * look, turn: -9 * shrug + 6 * admire + 4 * x * look });
  };
};

// Each throw runs along its own arc. The catcher sinks, winds up and sends it back.
export const UsersCollaboration: Drawing = root => {
  const across = path(root, "");
  const back = path(root, "");
  const upper = part(root, "circle", { cx: 7, cy: 4, r: 2 });
  const lower = part(root, "circle", { cx: 17, cy: 14, r: 2 });
  const left = path(root, "M3 12a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2");
  const right = path(root, "M13 22a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2");

  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.3;
    const reply = (1 - hold) * pulse(click, 0, .19, 1);
    const free = 1 - hold - reply;
    const live = over * free, look = free * (1 - .72 * over);
    const first = look * (.62 * near - .39 * (x + y));
    const second = look * (.62 * near + .39 * (x + y));
    const toss = live * (pulse(beat, 0, .19, .48) - .84 * pulse(beat, 1.88, 2.09, 2.3))
      + (1 - hold) * pulse(click, .05, .29, .67);
    const catchBall = live * (pulse(beat, .75, .97, 1.17) - pulse(beat, 1.12, 1.37, 1.68))
      - (1 - hold) * pulse(click, .29, .55, .98);
    const send = live * (pulse(beat, .18, .76, 1.33) - .32 * pulse(beat, 0, .16, .39)) + reply;
    const receive = live * (pulse(beat, 1.32, 1.93, 2.3) - .34 * pulse(beat, 1.06, 1.31, 1.58)) + reply;
    // Draw each end in as it passes a head or shoulder.
    const trim = .86 * near * free + 1.3 * hold + reply;
    set(across, { d: `M${12.925 + .57 * trim} ${3.047 + .13 * trim}A9 9 0 0 1 ${20.541 - .41 * trim} ${9.157 - trim}` });
    set(back, { d: `M${3.889 + .37 * trim} ${15.9 + .67 * trim}A9 9 0 0 0 ${9.136 - .56 * trim} ${20.532 - .08 * trim}` });
    const reach = live * (pulse(beat, .42, .69, .97) - pulse(beat, 1.51, 1.79, 2.08));
    pose(root, { turn: 5 * reach, x: .72 * reach });
    pose(upper, { cx: 7, cy: 4, x: 1.04 * hold + .76 * x * look + .58 * toss - 1.14 * send,
      y: 1.62 * hold - 1.27 * toss - 1.09 * first, sx: 1 + .12 * first + .08 * send });
    pose(lower, { cx: 17, cy: 14, x: -1.14 * hold + .79 * x * look + .56 * catchBall - .31 * receive - .38 * send,
      y: -.7 * hold + 1.41 * catchBall - 1.23 * second, sx: 1 + .12 * second + .09 * receive });
    pose(left, { cx: 7, cy: 11, x: .23 * hold + .47 * x * look + .56 * toss - .33 * send - .47 * receive,
      y: .71 * hold - .68 * first - .52 * toss - .28 * send - .53 * receive, turn: 11 * toss + 9 * hold - 7 * send });
    pose(right, { cx: 17, cy: 21, x: -.86 * hold + .51 * x * look + .94 * catchBall,
      y: -.88 * hold - .77 * second + .75 * catchBall - .48 * receive, turn: 12 * catchBall - 8 * hold + 6 * receive });
    pose(across, { turn: 13 * send + 3 * x * look + 3 * hold, sx: 1 + .113 * first - .084 * hold + .139 * send,
      x: .52 * x * look, y: .4 * y * look - .42 * second });
    pose(back, { turn: 16 * receive - 3 * y * look + 2 * hold, sx: 1 + .132 * second - .049 * hold + .139 * receive,
      x: .41 * x * look, y: .52 * y * look + .96 * receive - .48 * toss });
  };
};
