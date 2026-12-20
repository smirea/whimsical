import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const MonitorPc: Drawing = root => {
  const screen = part(root, "g");
  path(screen, "M10 15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6");
  const stand = path(root, "M10 19H5");
  const tower = part(root, "g");
  const shell = part(tower, "rect", { x: 14, width: 8, rx: 1 });
  const slots = path(tower, "");
  const lamp = path(tower, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const hum = h * wave(t, 1.8);
    const listen = h * wave(t, 1.8, -.21);
    const blink = h * pulse(t % 1.8, .44, .58, .78);
    const stretch = (1 - hold) * (pulse(click, 0, .2, .51) - .36 * pulse(click, .36, .58, .94));
    const rock = (1 - hold) * wave(click, 1, -.1) * pulse(click, 0, .24, 1);
    const top = 3 - .78 * near - 1.95 * hum + 3.7 * hold - 2 * stretch;
    pose(tower, { x: .43 * x + .52 * near + .62 * listen, y: .52 * y - .68 * hum, cx: 18, sx: 1 + .093 * listen, sy: 1 });
    set(shell, { y: top, height: 21 - top });
    const upper = top + 4 - .68 * hum - .25 * hold;
    set(slots, { d: `M14 ${upper}h8M14 ${upper + 4 + 1.1 * h * wave(t, 1.8, -.12)}h8` });
    const light = 17 + .5 * y - .78 * near - .59 * hum + 1.23 * hold;
    const wink = .005 + (near - .7 * h) * .96 + 1.3 * blink;
    set(lamp, { d: `M${18 - wink} ${light}h${2 * wink}`, opacity: 1 - .51 * blink });
    const foot = 9 + .13 * x - .59 * near - .78 * listen - 1.13 * rock;
    const neck = 15 - .94 * near + .57 * y + 2.31 * hold - 1.28 * listen - 1.6 * rock;
    pose(screen, { cx: 9, cy: 15, x: foot - 9, y: neck - 15, turn: 3 * x + 3.2 * near + 6.4 * listen - 5 * hold + 8 * rock });
    set(stand, { d: `M${foot + 1} 19h-5M${foot} 19V${neck}` });
  };
};

export const NavigationOff: Drawing = root => {
  const wing = path(root, "");
  const tail = path(root, "m16.1 16.1-2.17 5.28a1 1 0 0 1-1.87-.04l-2.03-5.58a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8L7.9 7.9");
  path(root, "M2 2 22 22");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const flare = (1 - hold) * (pulse(click, 0, .18, .53) - .42 * pulse(click, .4, .63, 1));
    const gust = h * wave(t, 1.55);
    const ruffle = h * wave(t, 1.55 / 3, -.15);
    const drift = .76 * near + .45 * (x + y) + 1.42 * gust - .8 * hold;
    const reach = .85 * near + 1.16 * gust + 1.34 * flare - 2.45 * hold;
    const span = .53 * near + .9 * h * wave(t, 1.55, .23) - 1.9 * hold + 1.6 * flare;
    // Slide the broken ends parallel to the slash, keeping their gap.
    set(wing, { d: `M${11.9 - span} ${6.25 - span}L${19.62 + reach + .65 * x} ${3.07 - reach + .65 * y}a1 1 0 0 1 1.3 1.31L${17.75 + span} ${12.09 + span}` });
    pose(wing, { x: drift, y: drift });
    const tremor = .3 * ruffle + .42 * h * wave(t, 1.55, -.19) - .78 * flare;
    pose(tail, { cx: 12, cy: 12, sx: 1 + .09 * near - .23 * hold + .11 * gust + .18 * flare, x: tremor, y: tremor });
    pose(root, { turn: 3.3 * (x + y) - 2 * near + 3.4 * gust, x: .46 * x, y: .46 * y });
  };
};

export const NavigationVertical: Drawing = root => {
  const dart = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const launch = (1 - hold) * (pulse(click, 0, .21, .57) - .31 * pulse(click, .42, .66, 1));
    const climb = h * wave(t, 1.65);
    const kick = h * wave(t, 1.65, .15);
    const flutter = (1 - hold) * pulse(click, .07, .32, 1) * wave(click, .33);
    const nose = 2.62 - 1.45 * near + 1.1 * y * (1 - launch) - 1.58 * climb + 5 * hold - 2.42 * launch;
    const centre = 11.07 + 2.16 * x + .89 * kick;
    const wing = 1.8 * h * wave(t, 1.65, .36) + .81 * near + 1.23 * hold + 1.7 * flutter;
    const base = 20.9 + .4 * y - 2 * climb - 3.8 * launch + .72 * hold;
    const notch = base - 2.5 - 1.62 * kick - 2.53 * hold - 1.52 * flutter;
    set(dart, { d: `M${5.43 - wing} ${base}a1 1 0 0 1-1.36-1.28L${centre} ${nose}a1 1 0 0 1 1.85 0L${19.92 + wing} ${base - 1.28}a1 1 0 0 1-1.35 1.28L${13.29 + x} ${notch}a3 3 0 0 0-2.58 0z` });
  };
};

export const NotebookText: Drawing = root => {
  const cover = path(root, "");
  const rings = [6, 10, 14, 18].map(y => path(root, `M2 ${y}h4`));
  const notes = [8, 12, 16].map(y => path(root, `M9.5 ${y}`));
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const phase = t % 2.1;
    const flip = (1 - hold) * (pulse(click, 0, .2, .48) - .45 * pulse(click, .34, .59, 1));
    const lift = .9 * near + 1.92 * h * wave(t, 2.1, .16) - 1.35 * hold + 2.13 * flip;
    const edge = 20 + .83 * near + .57 * x + 1.35 * h * wave(t, 2.1, -.09) - 1.8 * hold;
    set(cover, { d: `M4 4a2 2 0 0 1 2-2L${edge - 2} ${2 - lift}a2 2 0 0 1 2 2V${20 - lift}a2 2 0 0 1-2 2L6 22a2 2 0 0 1-2-2Z` });
    pose(root, { x: .48 * x, y: .61 * y, turn: 2.5 * x - 2.65 * near + 3.8 * h * wave(t, 2.1, -.27) });
    rings.forEach((ring, i) => {
      const tick = pulse(phase, .15 + i * .4, .34 + i * .4, .67 + i * .4);
      const jingle = (1 - hold) * pulse(click, .04 * i, .26 + .05 * i, 1) * wave(click, .38, -.12 * i);
      pose(ring, { cx: 4, cy: 6 + 4 * i, x: -.88 * h * tick, turn: 10 * near - 32 * h * tick + 29 * jingle - 10 * hold });
    });
    notes.forEach((line, i) => {
      const write = pulse(phase, .03 + .44 * i, .45 + .44 * i, 1.51 + .29 * i);
      const dash = (1 - hold) * pulse(click, .07 * i, .2 + .07 * i, .72 + .12 * i);
      const width = 5 + (i === 1 ? 1.5 : i === 2 ? -.5 : 2.4 * near);
      const length = width + (2.4 - width) * hold + (2 + 5.8 * write - width) * h + (7.64 - width) * dash;
      set(line, { d: `M9.5 ${8 + i * 4 - .37 * lift}l${length} ${-.06 * lift * length + .31 * h * wave(t, .35, i / 3)}` });
    });
  };
};

// The tape ends halfway along the moving front lip. Leave a different
// opening in the right face for each stamp.
function carton(root: SVGGElement, side: number, lip: string) {
  const box = part(root, "g");
  const shell = path(box, "");
  const folds = path(box, "");
  return (lift: number, seam: number, shift: number, rise: number, tilt: number, squash: number) => {
    const joint = 12 + seam;
    const front = 12 - lift;
    set(shell, { d: `M21 ${side}V8a2 2 0 0 0-1-1.73L13 ${2.27 - lift}a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l${lip}` });
    set(folds, { d: `M3.29 7L${joint} ${front} 20.71 7M${joint} ${front} 12 22M7.5 ${4.27 - lift / 2}L${(joint + 21) / 2} ${9.418 - lift / 2}` });
    pose(box, { x: shift, y: rise, turn: tilt, sy: 1 - squash, cy: 16 });
  };
}

export const PackageMinus: Drawing = root => {
  const box = carton(root, 13, "1.675-.955");
  const bar = path(root, "M16 17h6");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const flap = h * wave(t, 1.85, .19);
    const float = h * wave(t, 1.85, -.17);
    const slide = h * wave(t, 1.85);
    const flick = (1 - hold) * (pulse(click, 0, .16, .47) - .26 * pulse(click, .36, .58, 1));
    const jump = (1 - hold) * (pulse(click, .055, .29, .6) - .32 * pulse(click, .46, .67, 1));
    const lift = .91 * near + 1.68 * flap + 1.06 * flick - 1.62 * hold;
    box(lift, -.7 * near + .63 * x - 1.04 * flap, -.53 * near - .59 * slide,
      -.66 * near - 1.32 * float - 1.83 * jump, -3.4 * slide - 2 * near, .16 * hold);
    pose(bar, { x: 1.37 * near + 1.69 * slide + 2.64 * flick - 2.04 * hold,
      y: .47 * y + .87 * flap - 1.27 * jump, sx: 1 - .19 * hold, sy: 1, cx: 19 });
    pose(root, { x: .58 * x, y: .48 * y });
  };
};

export const PackageSearch: Drawing = root => {
  const box = carton(root, 10.498, ".98-.559");
  const lens = part(root, "g");
  part(lens, "circle", { cx: 18.5, cy: 16.5, r: 2.5 });
  const handle = path(lens, "M20.27 18.27 22 20");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sweep = h * wave(t, 2);
    const trail = h * wave(t, 2, -.18);
    const shake = h * wave(t, 1, -.06);
    const recoil = (1 - hold) * pulse(click, 0, .19, .63);
    const clatter = (1 - hold) * pulse(click, 0, .29, .93) * wave(click, .37);
    const tilt = 2.85 * x - 3.25 * near + 6.8 * shake + 7.8 * clatter;
    box(.5 * shake, -1.04 * near + 1.3 * trail - .87 * hold, -.82 * near - .53 * shake,
      -.76 * near - .49 * trail + .64 * clatter, -1.6 * sweep, .095 * hold);
    pose(lens, { x: 1.39 * near + 1.57 * sweep + .39 * x + 2.26 * recoil - 1.84 * hold,
      y: .58 * y + .39 * near - 1.22 * sweep + .58 * trail + 1.76 * recoil - .36 * hold });
    pose(handle, { cx: 18.5, cy: 16.5, turn: -15 * near + 32 * trail + 32 * hold + 31 * clatter });
    // The carton kicks back as the glass springs away from it.
    pose(root, { x: .47 * x - 1.8 * recoil, y: .74 * y, cy: 16, turn: tilt });
  };
};

export const PackageX: Drawing = root => {
  const box = carton(root, 10.5, ".13-.074");
  const stamp = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const snip = h * wave(t, 1.6);
    const rear = h * wave(t, 1.6, -.16);
    const clamp = h * wave(t, 1.6, -.29);
    const wide = (1 - hold) * (pulse(click, 0, .17, .48) - .4 * pulse(click, .35, .52, .88));
    const slam = (1 - hold) * pulse(click, .05, .3, .69);
    const shake = (1 - hold) * wave(click, .32) * pulse(click, .16, .39, 1);
    box(.8 * near - 1.53 * clamp - 1.93 * slam, -.85 * near + .59 * x + .95 * rear,
      -.91 * near - .87 * rear + .76 * shake, -1.1 * near - .43 * rear + .75 * shake,
      -2.3 * near - 2.51 * rear + 1.31 * x, .11 * hold + .06 * slam);
    const dx = 2.5 + .56 * near - .48 * h + .91 * snip - .72 * hold + 1.12 * wide;
    const dy = 2.5 + .56 * near - .56 * snip - .67 * hold - .74 * wide;
    set(stamp, { d: `M${-dx} ${-dy}L${dx} ${dy}M${-dx} ${dy}L${dx} ${-dy}` });
    pose(stamp, { cx: 0, cy: 0, x: 19 + .84 * near - 1.7 * hold + .84 * wide + .67 * snip,
      y: 17 + .42 * y - .19 * hold + .43 * wide + .51 * rear + .53 * near, turn: -5 * x + 7 * clamp });
    pose(root, { x: .54 * x, y: .6 * y, turn: -3.9 * rear + 1.64 * x });
  };
};

export const PanelTop: Drawing = root => {
  const frame = part(root, "rect", { rx: 2 });
  const rail = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const run = h * wave(t, 2, -.21);
    const pull = h * wave(t, 2, -.34);
    const jiggle = (1 - hold) * pulse(click, .05, .27, 1) * wave(click, .39);
    const snap = (1 - hold) * (pulse(click, 0, .17, .41) - .67 * pulse(click, .31, .49, .83));
    const top = 3 - .9 * near + 1.87 * pull + 3.1 * hold - 1.32 * snap + .73 * jiggle;
    const edge = 3 - .56 * near + 1.14 * h * wave(t, 2, .03) - .66 * hold + .8 * jiggle;
    const drop = 9 - 1.55 * near + .53 * y + .52 * h + 2.15 * run + 3.05 * hold - 1.85 * snap;
    const bar = Math.max(top + 4.15, Math.min(drop, 10.55));
    set(frame, { x: edge, y: top, width: 24 - 2 * edge, height: 21 - top });
    set(rail, { d: `M${edge} ${bar + .94 * x}L${24 - edge} ${bar - .94 * x}` });
    pose(root, { x: .69 * x, y: .46 * y, turn: 2 * x + 2.5 * jiggle });
  };
};

export const Printer3d: Drawing = root => {
  const frame = path(root, "");
  const rail = path(root, "");
  const carriage = part(root, "g");
  path(carriage, "M8.635 10.093A2 2 0 0 1 8 8.631V7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-.293.707l-1 1a1 1 0 0 1-1.414 0z");
  const drip = path(carriage, "M10 11v1");
  const arch = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t % 2.2;
    const shuttle = h * wave(t, 2.2, -.22);
    const hum = h * wave(t, .55, -.12);
    const bead = h * (pulse(u, .24, .55, .68) + pulse(u, 1.18, 1.44, 1.58));
    const layer = h * (ramp(u, .5, .68) + ramp(u, 1.4, 1.6) - 2 * ramp(u, 1.79, 2.2));
    const pop = (1 - hold) * (pulse(click, 0, .23, .53) - .37 * pulse(click, .42, .64, 1));
    const bounce = (1 - hold) * pulse(click, 0, .29, 1) * wave(click, .48);
    const height = 16 + 1.12 * h - 1.43 * layer - 2.22 * pop;
    const head = 10 + 1.9 * near + (1.54 - 1.2 * h) * x + 2.78 * shuttle + 1.81 * bounce;
    const track = 8 + 1.33 * near + .42 * y - 1.93 * h - .48 * layer + .39 * hum - 2.51 * pop;
    const level = track + (height - 4 - track) * hold;
    const roof = 2 - .44 * near - 1.14 * h + .51 * hum - 1.02 * pop + 2.55 * hold;
    set(frame, { d: `M4 20H20M4 22V${roof + 2}a2 2 0 0 1 2-2H18a2 2 0 0 1 2 2V22` });
    set(rail, { d: `M4 ${level}H${head - 2}M${head + 2} ${level}H20` });
    pose(carriage, { x: head - 10, y: level - 8 });
    pose(drip, { y: bead * (height - level - 4) });
    set(arch, { d: `M15 20V${height + 1}a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1V20` });
    pose(root, { x: .64 * x + .31 * hum, y: .55 * y - .69 * near, turn: 1.8 * x + 2.4 * bounce });
  };
};

export const PrinterCheck: Drawing = root => {
  const body = path(root, "");
  const sheet = path(root, "");
  const tray = path(root, "");
  const tick = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t % 2.3;
    const feed = h * (ramp(u, .03, .26) + ramp(u, .4, .62) + ramp(u, .76, .97) - 3 * ramp(u, 1.59, 2.3));
    const bump = h * (pulse(u, 0, .12, .34) + pulse(u, .36, .47, .68) + pulse(u, .72, .83, 1.06));
    const proof = h * pulse(u, 1, 1.48, 2.13);
    const eject = (1 - hold) * (pulse(click, 0, .19, .5) - .36 * pulse(click, .38, .56, .88));
    const flourish = (1 - hold) * pulse(click, .055, .31, .79);
    const lid = 9 - .78 * near + .62 * y + .84 * bump + 1.7 * hold - 1.02 * eject - 1.28 * proof;
    const top = 2 - .94 * near + .93 * feed + 3.74 * hold - 1.34 * eject - 2.31 * proof;
    const bottom = 22 - .7 * near - 2.4 * h + 1.43 * feed + 2.4 * eject - 2.23 * hold;
    const lip = 14 - .76 * near - .95 * h + .61 * feed + .46 * eject + .74 * hold;
    const left = 2 + .61 * bump - .66 * near + 1.38 * proof;
    set(body, { d: `M6 ${lip + 4 - 2 * hold}H${left + 2}a2 2 0 0 1-2-2V${lid + 2}a2 2 0 0 1 2-2H20a2 2 0 0 1 2 2v${2 - .85 * near - .9 * flourish - .64 * hold - .55 * h}` });
    set(sheet, { d: `M6 ${lid}V${top + 1}a1 1 0 0 1 1-1H17a1 1 0 0 1 1 1V${lid}` });
    set(tray, { d: `M${13.5 - .96 * near} ${bottom}H7a1 1 0 0 1-1-1V${lip + 1}a1 1 0 0 1 1-1H17a1 1 0 0 1 1 1v.5` });
    const heel = 21 - .15 * near - 1.25 * h + 1.05 * feed - .26 * hold + 1.52 * eject;
    const reach = 4 + .32 * near - .42 * h + 1.3 * proof + .9 * flourish;
    const rise = 4 + .95 * near - .95 * h + 2.16 * proof + 1.3 * flourish - .7 * hold;
    set(tick, { d: `M16 ${heel - 2}l2 2 ${reach} ${-rise}` });
    pose(root, { x: .67 * x - .55 * near + .61 * bump, y: .51 * y, turn: 2.75 * x - 2.2 * near - 3.1 * bump + 6.42 * proof });
  };
};
