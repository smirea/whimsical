import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const PaintGun: Drawing = root => {
  const gun = part(root, "g");
  const cup = path(gun, "M11 10v-.172a2 2 0 0 1 .586-1.414l.828-.828A2 2 0 0 0 13 6.172V3a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3.172a2 2 0 0 0 .586 1.414l.828.828A2 2 0 0 1 7 9.828V10");
  const trigger = path(gun, "");
  path(gun, "M13 12h1");
  path(gun, "m4 14-1.845 7.379A.5.5 0 0 0 2.64 22h2.58a1 1 0 0 0 .97-.758L8 14");
  part(gun, "rect", { x: 2, y: 10, width: 11, height: 4, rx: 1 });
  const mist = [-1, 1, -2, 0, 2].map(row => ({ row, dot: path(root, "M0 0h.01") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const aim = h * wave(t, 2.1);
    const squeeze = h * wave(t, .7, .17);
    const blast = free * (pulse(click, 0, .18, .52) + .38 * pulse(click, .49, .64, .93));
    const kick = .5 * h * (1 + wave(t, .7)) + blast;
    const shake = h * wave(t, .7, -.16) + free * pulse(click, .03, .25, .91) * wave(click, .49, -.2);
    const tilt = 4 * near + 4 * y + 5 * aim - 6 * kick;
    const up = .55 * y - .6 * near + .65 * aim;
    const push = 1.14 * near + .6 * x - 1.85 * kick - .95 * hold;
    pose(gun, { cx: 8, cy: 12, turn: tilt, x: push, y: up, sx: 1 - .05 * near - .07 * hold });
    const pull = .69 * squeeze + .77 * hold - .62 * blast;
    set(trigger, { d: `M${12 - .6 * pull} 14L${11.19 - pull} ${17.242 - .29 * pull}a1 1 0 0 1-.97.758H${7 + .12 * pull}` });
    pose(cup, { cx: 9, cy: 10, turn: -7 * near - 6 * x + 13 * shake, sy: 1 - .11 * hold, sx: 1 });
    // Two rows leave the nozzle before the three outer drops fan apart.
    for (const { dot, row } of mist) {
      const inner = Math.abs(row) === 1;
      const spray = h * wave(t, .7, inner ? -.08 : -.2) + free * pulse(click, inner ? .01 : .07, inner ? .21 : .32, .71);
      const spread = 2 + .4 * near + .87 * spray - .64 * hold;
      const dx = inner ? Math.max(push - .6, .32 * near + .83 * spray - 1.6 * hold) : .22 * x + .92 * spray - 1.04 * hold;
      set(dot, { d: `M${(inner ? 18.01 : 22.01) + dx} ${12 + up + (inner ? .15 : .22) * tilt + spread * row}h.01` });
    }
  };
};

export const PaintRoller: Drawing = root => {
  const drum = part(root, "rect", { rx: 2 });
  const wire = path(root, "");
  const grip = part(root, "rect", { width: 4, height: 6, rx: 1 });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const pass = h * wave(t, 1.92);
    const bend = h * wave(t, 1.92, -.12);
    const turn = h * wave(t, .96, -.07);
    const spring = free * (pulse(click, 0, .2, .52) - .42 * pulse(click, .47, .65, 1));
    const wag = free * pulse(click, 0, .25, .96) * wave(click, .54, -.15);
    const w = 16 - 2.8 * near - 1.35 * turn + 1.9 * hold + 1.15 * spring;
    const center = 10 + 1.24 * near + .93 * x + 2.9 * pass - .9 * hold - 1.85 * spring;
    const mid = 5 + .76 * near + .7 * y + 1.1 * turn - 1.5 * hold - .66 * spring;
    const thick = 6 - 2.65 * hold + 1.31 * spring - .6 * turn;
    const edge = center + w / 2;
    const joint = Math.max(edge + 3.22, 22 - .91 * near + .66 * x + 1.25 * bend - 1.5 * spring);
    const axle = 10 - .92 * near + .62 * x - 2.12 * bend + .85 * hold + 1.7 * wag;
    const elbow = Math.max(mid + thick / 2 + 3.25, 12 + .47 * y + .95 * bend - 1.3 * hold);
    const top = elbow + 4 - .62 * hold;
    set(drum, { x: center - w / 2, y: mid - thick / 2, width: w, height: thick });
    set(wire, { d: `M${axle} ${top}V${elbow + 2}q0-2 2-2H${joint - 2}q2 0 2-2V${mid + 2}q0-2-2-2H${edge}` });
    set(grip, { x: axle - 2, y: top });
    pose(grip, { cx: axle, cy: top, turn: 11 * near - 6 * x - 25 * pass + 27 * wag - 17 * hold });
  };
};

export const PenTool: Drawing = root => {
  const nib = part(root, "g");
  path(nib, "m18 13-.654-4.736a4 4 0 0 0-2.756-3.266l-9.163-2.9a2 2 0 0 0-2.017.493l-.82.819a2 2 0 0 0-.492 2.017l2.9 9.163a4 4 0 0 0 3.266 2.756L13 18");
  const collar = path(nib, "M18.648 12.352a1.205 1.205 0 0 1 1.704 0l1.296 1.296a1.205 1.205 0 0 1 0 1.704l-6.296 6.296a1.205 1.205 0 0 1-1.704 0l-1.296-1.296a1.205 1.205 0 0 1 0-1.704z");
  const slit = path(nib, "");
  part(nib, "circle", { cx: 11, cy: 11, r: 2 });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const sweep = h * wave(t, 1.83, -.06);
    const drag = h * wave(t, 1.83, -.2);
    const flourish = free * (pulse(click, 0, .23, .54) - .48 * pulse(click, .43, .65, 1));
    const clack = free * (pulse(click, .06, .31, .58) - .48 * pulse(click, .52, .75, 1));
    const angle = -9 * near + 5 * (x - y) + 23 * sweep + 12 * hold + 32 * flourish;
    // Ease the eye away from the edge the point is travelling towards.
    pose(nib, { cx: 11, cy: 11, turn: angle, x: .58 * x - .048 * angle + .55 * near - 1.18 * hold, y: .58 * y + .048 * angle + .55 * near - 1.18 * hold, sx: 1 - .063 * near - .045 * hold });
    // Hand the slit from the pointer to the swing without stacking both bends.
    const bend = (.32 * near + .62 * x) * (free - h) + 1.55 * drag;
    const bow = bend * (1 - Math.abs(clack)) - 1.55 * clack;
    set(slit, { d: `M3 3Q${6.3 + bow} ${6.3 - bow} 9.586 9.586` });
    pose(collar, { cx: 15.5, cy: 15.5, turn: 3 * near - 8 * sweep + 5 * drag - 6 * hold + 9 * clack - 11 * flourish });
  };
};

// Each end travels with its own bend in the receiver. The two long arcs take up the slack.
function handset(root: SVGGElement) {
  const body = path(root, "");
  return (dx: number, dy: number, turn: number, ear: number, mouth: number, tuck: number) => {
    set(body, { d: `M${13.832 - tuck} ${16.568 + mouth}a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 ${17 - tuck} ${15 + mouth}h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 ${2 + ear} ${4 + tuck}a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233A14 14 0 0 0 ${13.832 - tuck} ${16.568 + mouth}` });
    pose(body, { x: dx, y: dy, turn, sx: 1 - .006 * Math.abs(turn) });
  };
}

export const PhoneForwarded: Drawing = root => {
  const receiver = handset(root);
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const slide = h * wave(t, 1.64, -.08);
    const lean = h * wave(t, 1.64, -.19);
    const nod = h * wave(t, .82, -.2);
    const zip = free * (pulse(click, 0, .18, .48) - .37 * pulse(click, .42, .61, .92));
    const rock = free * (pulse(click, .05, .29, .61) - .47 * pulse(click, .54, .73, 1));
    const tip = 22 + .56 * near + .45 * x + 1.76 * slide - 3.47 * hold + 1.8 * zip;
    const mid = 6 + .65 * near + .76 * y - .53 * lean + .85 * hold;
    const spread = 4 + .53 * near + .93 * slide - 1.23 * hold + .91 * zip;
    const run = 4 - .69 * near - .88 * slide - .44 * hold - .61 * zip;
    const start = tip - 8 + .95 * near - .61 * lean + 1.58 * hold - .35 * zip;
    set(arrow, { d: `M${start} ${mid}H${tip}m${-run} ${-spread}l${run} ${spread}l${-run} ${spread}` });
    receiver(-.45 * near + .46 * x + .5 * lean - .6 * hold, .65 * y + .55 * near + .55 * nod,
      5 * near + 8 * lean - 9 * hold + 12 * rock, -1.1 * near + 1.28 * nod - .83 * hold,
      .32 * near - .72 * lean + .69 * rock, 1.14 * near + .63 * lean + 1.25 * hold);
  };
};

export const PhoneMissed: Drawing = root => {
  const receiver = handset(root);
  const cross = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const shrug = h * wave(t, 1.8);
    const sulk = h * wave(t, 1.8, -.2);
    const rattle = h * wave(t, .45) * (.73 + .27 * wave(t, .9));
    const snap = free * (pulse(click, 0, .16, .44) - .47 * pulse(click, .4, .56, .84));
    const jolt = free * pulse(click, 0, .24, .97) * wave(click, .44, -.23);
    const width = 3 - .24 * near + .81 * rattle - .71 * hold + 1.15 * snap;
    const height = 3 + .32 * near - .56 * rattle + .23 * hold - .66 * snap;
    set(cross, { d: `M${-width} ${-height}L${width} ${height}M${width} ${-height}L${-width} ${height}` });
    pose(cross, { cx: 0, cy: 0, x: 19 + .46 * near + .75 * x - .81 * rattle + .96 * jolt, y: 5 - .18 * near + .62 * y - .89 * sulk + 1.22 * hold, turn: 7 * near + 4 * x + 6 * shrug - 11 * hold - 14 * snap });
    receiver(.5 * x - .63 * near + 1.23 * rattle + 1.5 * jolt, .37 * y + .48 * near + .91 * sulk + 1.14 * hold - 1.34 * snap,
      -5 * near + 4 * rattle + 6 * shrug + 8 * hold + 9 * jolt,
      -.49 * near + .73 * shrug, .88 * near + .88 * sulk + .63 * hold, 1.4 * near + 1.11 * shrug + 1.95 * hold);
  };
};

export const PhoneOutgoing: Drawing = root => {
  const receiver = handset(root);
  const arrow = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const wind = h * wave(t, 1.96, -.04);
    const fling = h * (wave(t, 1.96, -.13) + .32 * wave(t, .98, -.25));
    const throat = h * wave(t, .98, .08);
    const launch = free * (pulse(click, 0, .21, .5) - .41 * pulse(click, .47, .61, .87));
    const recoil = free * (pulse(click, .02, .28, .61) - .44 * pulse(click, .51, .7, 1));
    const reach = .48 * near + 1.88 * fling - 4.46 * hold + 2.06 * launch;
    const corner = 6 + .9 * near + 1.32 * wind - 2.42 * hold + 1.21 * launch;
    const shaft = 6 + 1.55 * near + .89 * throat - 1.46 * hold + 1.21 * launch;
    set(arrow, { d: `M${-shaft} ${shaft}L0 0M${-corner} 0H0V${corner}` });
    pose(arrow, { cx: 0, cy: 0, x: 22 + reach + .65 * x, y: 2 - reach + .65 * y, turn: -8 * near + 6 * x + 5 * y + 10 * wind + 17 * hold + 9 * launch });
    receiver(.49 * x - .6 * near + .96 * wind - .85 * recoil, .49 * y + .56 * near - .96 * wind + .85 * recoil,
      7 * near - 12 * wind - 11 * hold + 14 * recoil,
      -1.28 * near + 1.1 * throat - .71 * hold, 1.12 * near + .66 * throat + .52 * hold, 1.1 * near - .88 * wind + .76 * hold);
  };
};

export const PlaneLanding: Drawing = root => {
  const strip = path(root, "");
  const plane = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const dip = h * wave(t, 2.12, .02);
    const float = h * wave(t, 2.12, -.14);
    const wag = h * wave(t, 1.06, -.12);
    const bounce = free * (pulse(click, 0, .2, .48) + .43 * pulse(click, .43, .62, 1));
    const shudder = free * pulse(click, 0, .25, .87) * wave(click, .36, -.12);
    const tail = .19 * near + .46 * x + 1.26 * wag - 1.57 * hold + 1.07 * shudder;
    set(plane, { d: `M3.77 10.77 2 9l${2 + tail} -4.5 1.1.55C${5.65 + tail} 5.33 6 5.89 6 6.5c0 .61.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38` });
    const descent = 1.16 * near + .48 * y + .84 * dip + .62 * float - 2.91 * bounce + 1.09 * hold;
    const pitch = 7.5 * near + 3 * y + 9 * dip - 11 * bounce - 14 * hold;
    pose(plane, { cx: 19, cy: 17, x: -.8 * near + .63 * x + 1.33 * float + .75 * bounce,
      y: Math.min(1.21, descent) + .19 * hold, turn: pitch, sx: 1 - .076 * near - .056 * bounce });
    const ripple = .72 * near + 1.23 * h * wave(t, 1.06, -.26) + 1.55 * shudder + .45 * hold;
    set(strip, { d: `M2 ${22 - .5 * near}C8 ${22 - 1.65 * ripple} 13 ${22 + ripple} 22 ${22 + .32 * ripple}` });
  };
};

export const PlaneOff: Drawing = root => {
  const airframe = part(root, "g");
  const nose = path(airframe, "M16.328 10.672 19.5 7.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5l-3.172 3.172");
  const wings = path(airframe, "");
  const bar = path(airframe, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const taxi = h * wave(t, 2.04);
    const flutter = h * wave(t, .51, .1);
    const droop = h * wave(t, 1.02, -.14);
    const twang = free * (pulse(click, 0, .16, .38) - .64 * pulse(click, .32, .48, .68) + .27 * pulse(click, .65, .77, 1));
    const twitch = free * pulse(click, .02, .25, .95) * wave(click, .42, -.36);
    const bank = 3.42 * near + 1.51 * (x + y) + 4.85 * h * wave(t, 1.02, .04) - 6.3 * hold + 6.71 * twitch;
    pose(airframe, { turn: bank });
    const shift = 1.07 * near + .37 * (x - y) + 1.22 * taxi - 1.45 * hold + .85 * twang;
    const lift = 1.01 * near - .48 * y + 1.1 * flutter - 1.72 * hold + 1.23 * twitch;
    const flap = .62 * near + .43 * x - 1.1 * flutter - 1.32 * hold + 1.24 * twitch;
    const tail = .68 * near + 1.15 * droop + .5 * hold - .86 * twitch;
    // Keep both cut wing roots on the moving diagonal.
    const stop = .17 * near - .91 * h * wave(t, 2.04, -.1) - .47 * hold + 1.28 * twang;
    const a = 6.594 + .53 * stop, b = 17.406 - .53 * stop;
    set(wings, { d: `M${a} ${a}L${4.8 - .84 * lift - .36 * near} ${6.2 - lift}c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 ${2 + tail}L8 ${21 + tail}l1-1V17l3-2L${15.5 + .85 * flap - .15 * near} ${20.3 + flap + .35 * near}c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2L${b} ${b}` });
    pose(nose, { cx: 15, cy: 9, x: .65 * shift, y: -.65 * shift, sx: 1 - .18 * hold + .07 * droop });
    pose(wings, { x: .59 * shift, y: -.59 * shift, sx: 1 - .08 * hold });
    const block = .59 * shift;
    set(bar, { d: `M${2 + block - stop} ${2 - block - stop}L${22 + block + stop} ${22 - block + stop}` });
  };
};

export const PlaneTakeoff: Drawing = root => {
  const plane = path(root, "");
  const strip = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const rear = h * wave(t, 1.76, -.06);
    const climb = h * wave(t, 1.76, -.23);
    const trail = h * wave(t, 1.76, -.36);
    const leap = free * (pulse(click, 0, .21, .56) - .31 * pulse(click, .51, .67, .93));
    const hum = free * pulse(click, .02, .27, 1) * wave(click, .41, -.33);
    const tail = .4 * near + .86 * rear - .34 * climb + .86 * leap - 1.27 * hold;
    set(plane, { d: `M6.36 17.4 4 17l-2 ${-4 + tail} 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.4 2.4 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z` });
    pose(plane, { cx: 6, cy: 17, x: 1.54 * near + .68 * x + 1.79 * climb - 1.32 * hold + 1.88 * leap,
      y: -.61 * near + .58 * y - 1.84 * climb + 1.93 * hold - 2.28 * leap,
      turn: -8 * near + 3 * y - 11 * rear + 18 * hold - 8 * leap, sx: 1 - .07 * near - .04 * leap });
    const pull = 2.14 * near - .64 * x - 1.96 * climb + 1.5 * hold - 2.21 * leap;
    const sag = .85 * near + 1.87 * trail - 2.52 * hold + 2.72 * hum;
    set(strip, { d: `M${2 + .31 * pull} ${22 - .38 * near}Q${12 - pull} ${22 - sag} ${22 - 1.39 * pull} ${22 - .64 * near + .74 * rear}` });
  };
};

export const RedoDot: Drawing = root => {
  const dot = part(root, "circle", { r: 1 });
  const head = path(root, "");
  const arc = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const whip = h * wave(t, 1.83, .03);
    const arch = h * wave(t, 1.83, -.1);
    const roll = h * wave(t, 1.83, -.23);
    const snap = free * (pulse(click, 0, .2, .52) - .43 * pulse(click, .46, .63, 1));
    const hop = free * (pulse(click, .07, .34, .6) + .54 * pulse(click, .55, .73, 1));
    const dx = .68 * near + .82 * x + 1.56 * whip - 3.54 * hold + 1.72 * snap;
    const dy = 1.5 * near + .85 * y + 2.47 * whip - 4.15 * hold + 2.83 * snap;
    const crown = 8 - 1.26 * near + .6 * y + 2.13 * arch - 2.43 * hold - 1.55 * snap;
    const left = 3 + .47 * x + 1.3 * arch + 1.44 * hold - .7 * snap;
    const base = 17 + .5 * y + 1.93 * roll + 1.22 * hold - 2.43 * snap;
    const top = 12 + .5 * x + 1.72 * arch - 1.47 * hold;
    const turn = 9 * near + 6 * x + 14 * whip - 25 * hold + 11 * snap;
    const angle = turn * Math.PI / 180;
    const tipX = 21 + dx, tipY = 13 + dy;
    // Turn the last straight and its incoming tangent with the two barbs.
    const run = 3 * Math.cos(angle) - 2.7 * Math.sin(angle);
    const rise = 3 * Math.sin(angle) + 2.7 * Math.cos(angle);
    set(arc, { d: `M${left} ${base}C${left} ${base - 5} ${top - 5} ${crown} ${top} ${crown}C${top + 2.287} ${crown} ${tipX - 1.57 * run} ${tipY - 1.57 * rise} ${tipX - run} ${tipY - rise}L${tipX} ${tipY}` });
    set(head, { d: `M${tipX} ${tipY - 6}v6h-6` });
    pose(head, { cx: tipX, cy: tipY, turn });
    const jump = h * (1 + wave(t, .915, -.24));
    const stop = Math.max(left + 4.56, 12 + .79 * x - 1.52 * near + 3.08 * roll - 1.23 * hold + 1.52 * hop);
    // Leave room below the returning corner for a second hop during hover.
    const gap = Math.max(0, tipX - 6 * Math.cos(angle) - stop);
    const floor = 17.65 + dy - 6 * Math.sin(angle) - .11 * gap ** 2;
    set(dot, { cx: stop, cy: Math.max(floor, 17 + 1.87 * near + .65 * y - 1.51 * jump + 1.56 * hold - 3.38 * hop) });
  };
};
