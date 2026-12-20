import { part, path, pose, pulse, ramp, set, type Drawing, type Pose } from "../runtime/art.js";

// Let the last anticipation run into the next downbeat. A tap borrows the
// motion from the loop, then hands it back as the smaller echoes die away.
function beats({ t, over, hold, click }: Pose, period: number) {
  const free = 1 - hold;
  const live = free * over * (1 - pulse(click, 0, .18, .91));
  const time = t % period;
  const beat = (a: number, b: number, c: number) => live * (pulse(time, a, b, c) + pulse(time + period, a, b, c));
  const tap = (a: number, b: number, c: number) => free * pulse(click, a, b, c);
  return { free, live, beat, tap };
}

// The two ears take turns listening. Their crests travel less than their tips.
export const FileSignal: Drawing = root => {
  const page = part(root, "g");
  path(page, "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z");
  const fold = path(page, "");
  const dot = path(root, "M8 15h.01");
  const inner = path(root, "");
  const outer = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 1.9);
    const drum = beat(1.78, 1.99, 2.22) + .63 * beat(.94, 1.1, 1.31) + tap(.41, .64, .94);
    const first = beat(.08, .35, .74) + .66 * beat(1.08, 1.32, 1.59) + tap(0, .15, .43);
    const last = beat(.28, .62, 1) + .73 * beat(1.23, 1.57, 1.94) + tap(.06, .23, .56) - .35 * tap(.5, .69, 1);
    const flick = beat(.55, .81, 1.08) - .48 * beat(.97, 1.19, 1.43) + tap(.22, .4, .72);
    const listen = free * near;
    const aim = free * x;
    const rise = free * y;
    pose(page, { cx: 20, cy: 8, sx: 1 + .063 * listen + .05 * drum, sy: 1 + .045 * first + .046 * last - .065 * hold });
    set(fold, { d: `M14 2q${-1.9 * flick} 2.5 ${-1.1 * flick} ${5 - .81 * flick}a1 1 0 0 0 1 1L20 8` });
    pose(dot, { cx: 8, cy: 15, x: .89 * aim - .47 * listen - .37 * drum + .42 * hold, y: 1.65 * rise, sx: 1 + .65 * drum });
    const a = 1.5 + .78 * listen + .97 * first - .4 * hold;
    const b = 3 + .22 * listen + .79 * last - .89 * hold;
    const ix = 11.5 + .57 * aim - .31 * listen + .48 * first - .11 * hold;
    const ox = 15 + .41 * aim + .36 * last - .93 * hold;
    set(inner, { d: `M${ix} ${15 + rise - a}a${2.5 + 1.24 * first - 1.4 * hold} ${a * 5 / 3} 0 0 1 0 ${2 * a}` });
    set(outer, { d: `M${ox} ${15 + .25 * rise + .21 * last - b}a${5 + .77 * last - 3 * hold} ${b * 5 / 3} 0 0 1 0 ${2 * b}` });
    pose(root, { turn: -4.3 * first + 5.7 * last - 4 * beat(1.55, 1.81, 2.09) - 3.5 * flick + 2.8 * drum, y: .55 * hold - .49 * last });
  };
};

// A deep breath in the cone rocks the page back, right down to its open edge.
export const FileVolume: Drawing = root => {
  const paper = part(root, "g");
  const sheet = path(paper, "");
  path(paper, "M14 2v5a1 1 0 0 0 1 1h5");
  const horn = path(root, "M8 14.502a.5.5 0 0 0-.826-.381l-1.893 1.631a1 1 0 0 1-.651.243H3.5a.5.5 0 0 0-.5.501v3.006a.5.5 0 0 0 .5.501h1.129a1 1 0 0 1 .652.243l1.893 1.633a.5.5 0 0 0 .826-.38z");
  const voice = path(root, "");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 2.1);
    const inhale = beat(1.65, 2, 2.27);
    const puff = beat(0, .28, .64) + .64 * beat(.96, 1.19, 1.54) + tap(0, .14, .38) - .22 * tap(.35, .49, .67);
    const shout = beat(.21, .49, .91) + .69 * beat(1.15, 1.42, 1.84) + tap(.07, .25, .51) - .41 * tap(.42, .57, .8);
    const rock = beat(.38, .72, 1.12) - .61 * beat(.83, 1.05, 1.35) + .63 * beat(1.4, 1.66, 1.98)
      + tap(.21, .42, .63) - .66 * tap(.56, .72, 1);
    const aim = x * free, lift = y * free;
    set(sheet, { d: `M4 ${11.55 - 1.65 * puff - .93 * near * free + .84 * lift}V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h${-1.95 + 1.37 * free * near + .43 * puff}` });
    pose(paper, { turn: 3.65 * near * free + 2.2 * aim + 5.1 * rock - 5 * inhale, x: .47 * near * free + .48 * rock,
      y: -.52 * shout - .54 * puff - .53 * rock, sy: 1 - .078 * hold });
    pose(horn, { cx: 4, cy: 18, turn: 14 * lift - 5 * puff + 6 * inhale,
      x: .48 * aim, y: -.63 * puff - .14 * free * near, sx: 1 + .13 * aim + .23 * puff - .23 * hold,
      sy: 1 + .1 * free * near + .17 * puff - .37 * hold - .13 * inhale });
    const height = 3 + .96 * shout - 1.08 * hold;
    const edge = 12 + .95 * aim + 1.23 * puff + .46 * shout - 2.23 * hold;
    set(voice, { d: `M${edge} ${18 - height}a${5 + 5.8 * shout - 2.8 * hold} ${height * 5 / 3} 0 0 1 0 ${2 * height}` });
    pose(voice, { cx: edge, cy: 18, y: 1.49 * lift - 1.6 * shout - .72 * puff, turn: 13 * lift - 5 * puff });
  };
};

// Both tails are sewn into the same seam but the nearer one leads the swish.
export const FolderBookmark: Drawing = root => {
  const ribbon = path(root, "");
  const folder = path(root, "");
  return state => {
    const { x, y, near, hold, open } = state;
    const { free, beat, tap } = beats(state, 2);
    const left = beat(1.94, 2.21, 2.59) - .58 * beat(.36, .64, .97);
    const right = beat(.15, .44, .8) - .74 * beat(.62, .87, 1.14);
    const parade = beat(.51, .83, 1.24) - .82 * beat(1, 1.31, 1.69);
    const flick = beat(1.26, 1.52, 1.83) - .61 * beat(1.68, 1.87, 2.12);
    const drop = tap(0, .21, .47) - .54 * tap(.34, .51, .72) + .25 * tap(.61, .76, 1);
    const spread = tap(.05, .28, .58);
    const chin = free * near + .73 * left + .82 * flick + .74 * tap(.14, .39, .67);
    set(folder, { d: `M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9
      L9.6 ${3.9 - .87 * chin}A2 2 0 0 0 7.93 ${3 - .87 * chin}H4a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2z` });
    const sway = 1.65 * free * x - 1.27 * left + .68 * right - .97 * parade;
    const length = Math.min(16.49, 13.751 + free * (1.09 * y + .94 * open) - 2.48 * hold + 1.92 * drop);
    const l = 12 + sway - .56 * free * Math.max(-x, 0) - 1.1 * spread + .42 * open + .63 * hold;
    const r = Math.min(18.94, 18 + sway + .54 * free * Math.max(x, 0) + .99 * spread - .42 * open - .63 * hold);
    const notch = (l + r) / 2 + .85 * flick;
    const high = length - 1.639 - .65 * flick - .54 * spread;
    set(ribbon, { d: `M12 6L${l} ${length - left}a.25.25 0 0 0 .407.195L${notch - .313} ${high}
      a.5.5 0 0 1 .627 0L${r - .406} ${length + .195 - right}a.25.25 0 0 0 .406-.195L18 6` });
    pose(root, { turn: 5.5 * parade + 2.28 * free * x - 2.6 * drop, y: 1.48 * hold + .59 * right - .54 * flick,
      sy: 1 - .18 * hold + .044 * drop });
  };
};

// Keep Lucide’s individual tooth coordinates for each stamp.
function gear(root: SVGGElement, teeth: string) {
  const wheel = part(root, "g");
  for (const tooth of teeth.slice(1).split("M")) path(wheel, `M${tooth}`);
  part(wheel, "circle", { cx: 18, cy: 18, r: 3 });
  return wheel;
}

// Each detent knocks the tab up. On the way back it catches once more.
export const FolderCog: Drawing = root => {
  const folder = path(root, "");
  const wheel = gear(root, "M14.305 19.53l.923-.382M15.228 16.852l-.923-.383M16.852 15.228l-.383-.923M16.852 20.772l-.383.924M19.148 15.228l.383-.923M19.53 21.696l-.382-.924M20.772 16.852l.924-.383M20.772 19.148l.924.383");
  return state => {
    const { near, x, y, hold, t } = state;
    const { free, live, beat, tap } = beats(state, 1.8);
    const u = t % 1.8;
    const clicks = live * (ramp(u, .05, .21) + ramp(u, .37, .53) + ramp(u, .71, .89)
      - ramp(u, 1.1, 1.3) - 2 * ramp(u, 1.39, 1.8));
    const jump = beat(.13, .29, .5) + beat(.45, .61, .84) + beat(.79, .99, 1.27)
      - .6 * beat(1.19, 1.39, 1.63) + .48 * beat(1.55, 1.74, 1.94);
    const spring = tap(0, .24, .74);
    const knock = jump + 1.3 * tap(.11, .35, .62) + .62 * tap(.57, .74, 1);
    const tab = 3 - 1.11 * knock + .77 * hold;
    const lean = free * (.96 * x - .57 * near) + .68 * knock;
    const reach = free * (.71 * y - .51 * near) - 1.36 * knock - .4 * spring;
    set(folder, { d: `M${10.3 + .6 * lean - .88 * spring} 20H4a2 2 0 0 1-2-2V${tab + 2}a2 2 0 0 1 2-2h3.98a2 2 0 0 1 1.69.9
      L10.33 5.1A2 2 0 0 0 12 6H${20 + lean}a2 2 0 0 1 2 2v${3.3 + reach}` });
    pose(folder, { turn: 2.95 * knock - 2.6 * spring + free * (1.9 * near + 1.36 * y), cy: 13, sy: 1 - .125 * hold, y: .81 * hold });
    pose(wheel, { cx: 18, cy: 18, turn: 45 * clicks + 90 * spring + 29 * tap(.58, .73, 1)
      + free * (21 * x + 9 * y) - 29 * hold, sx: 1 + .083 * free * near + .056 * knock - .097 * hold,
      x: .6 * free * x - .47 * spring, y: .61 * free * y - .83 * knock + .43 * hold });
  };
};

// The hill route tugs the trunk first. Only then does the coast string jump.
export const GitGraph: Drawing = root => {
  const top = part(root, "circle", { r: 3 });
  const string = path(root, "");
  const bottom = part(root, "circle", { r: 3 });
  const trunk = path(root, "");
  const hill = part(root, "circle", { r: 3 });
  const wire = path(root, "");
  return state => {
    const { x, y, near, hold } = state;
    const { free, beat, tap } = beats(state, 2.2);
    const sweep = beat(2.11, 2.56, 3.01) - .72 * beat(.58, .93, 1.28) + .44 * beat(1.24, 1.53, 1.96);
    const bend = beat(.25, .62, .99) - .85 * beat(.82, 1.17, 1.59) + .64 * beat(1.57, 1.89, 2.35);
    const toss = tap(0, .19, .47) - .59 * tap(.34, .51, .74) + .23 * tap(.65, .8, 1);
    const snap = tap(.08, .29, .53) - .72 * tap(.44, .63, .94);
    const high = beat(.78, 1.04, 1.31) - .47 * beat(1.24, 1.47, 1.7) + .57 * beat(1.83, 2.09, 2.37);
    const low = beat(1.02, 1.33, 1.68) - .67 * beat(1.53, 1.78, 2.11) - tap(.24, .45, .69) + .62 * tap(.55, .71, 1);
    const hx = 19 + free * (.68 * near + .86 * x) + 1.04 * sweep + 1.03 * toss - 1.63 * hold + .63 * snap + .68 * bend;
    const hy = 6 + free * (1.74 * y + .42 * near) + 2.06 * sweep - 1.62 * toss + 2.18 * hold;
    const pull = 1.31 * bend + 1.25 * snap - .8 * hold;
    set(hill, { cx: hx, cy: hy });
    set(wire, { d: `M${hx} ${hy + 3}A${9 - 2.34 * snap - sweep} ${9 + 3 * snap + 1.4 * sweep} 0 0 1
      ${16 + .61 * pull + .58 * free * x} ${15.7 + 1.25 * free * y + 1.43 * bend - snap}` });
    set(trunk, { d: `M${12 - .76 * hold} 3q${2 * pull} 9 0 18` });
    const a = 6 + 1.78 * high + .89 * hold - .56 * snap;
    const b = 18 - 1.67 * low - 1.72 * hold;
    set(top, { cx: 5, cy: a });
    set(bottom, { cx: 5, cy: b });
    set(string, { d: `M5 ${a + 3}Q${5 - 1.42 * (high - low)} 12 5 ${b - 3}` });
    pose(root, { turn: -2.1 * sweep + 2.5 * low + 2.5 * free * x, y: -.27 * low + .4 * high + .62 * sweep, sx: 1 - .057 * free * near - .092 * tap(0, .21, .58), sy: 1 - .13 * tap(.02, .29, .68) });
  };
};

// The map slides along the fixed diagonal. Both cut ends of the equator
// follow the latitude, so the upper opening never closes over the bar.
export const GlobeOff: Drawing = root => {
  const map = part(root, "g");
  const north = path(map, "");
  const south = path(map, "");
  const east = path(map, "");
  const west = path(map, "");
  const belt = path(map, "");
  const bar = path(root, "");
  return state => {
    const { x, y, near, hold } = state;
    const { free, beat, tap } = beats(state, 2.3);
    const rush = beat(2.1, 2.69, 3.13) + .71 * beat(.9, 1.21, 1.62);
    const shove = beat(.26, .61, 1.02) + .82 * beat(1.1, 1.46, 1.84);
    const slide = beat(.6, .92, 1.31) + beat(1.41, 1.81, 2.32);
    const knock = beat(1.64, 1.86, 2.07) - .56 * beat(1.99, 2.13, 2.35);
    const bloom = tap(0, .2, .49) - .53 * tap(.35, .54, .76) + .24 * tap(.64, .8, 1);
    const bend = tap(.14, .34, .68) - .32 * tap(.56, .71, 1);
    const gaze = free * (1.64 * x + .6 * near);
    const crowd = 1.65 * rush - 1.1 * slide + 1.37 * bloom;
    const lat = 1.81 * free * y + 1.83 * shove - 1.49 * slide + 1.27 * bend;
    const right = 15.892 + .54 * gaze - .57 * crowd;
    const left = 8.44 + .64 * gaze + .76 * crowd;
    set(north, { d: `M${10.114 + .64 * gaze} ${4.462 + .55 * rush}A14.5 14.5 0 0 1 12 2a10 10 0 0 1 9.313 13.643` });
    set(south, { d: `M${15.557 - .48 * crowd} ${15.556 - .48 * crowd}A${14.5 + gaze - crowd} 14.5 0 0 1 12 22 10 10 0 0 1 4.929 4.929` });
    set(east, { d: `M${right} ${10.234 + .57 * crowd}A${14.5 - 2.29 * gaze + 2 * crowd} 14.5 0 0 0 12 2a10 10 0 0 0-3.643.687` });
    set(west, { d: `M19.071 19.071A10 10 0 0 1 12 22 ${14.5 - 1.62 * gaze - 1.8 * crowd} 14.5 0 0 1 ${left} ${left + .01}` });
    const span = Math.sqrt(100 - lat * lat);
    set(belt, { d: `M${12 - span} ${12 + lat}H${12 + lat}M${17.656 + .6 * lat - .91 * shove} ${12 + lat}H${12 + span}` });
    const drift = .52 * (x + y) * free - 1.17 * rush + .85 * slide - .41 * bloom;
    pose(map, { sx: 1 - .052 * free * near - .17 * hold + .101 * bloom + .047 * shove, x: drift, y: drift });
    const bow = 1.48 * bend + .99 * knock + .62 * hold;
    set(bar, { d: `M2 2Q${12 - bow} ${12 + bow} 22 22` });
    pose(bar, { sx: 1 + .052 * knock + .038 * hold });
  };
};

// The lower coin rides the palm tilt so the fingertips can curl beneath it.
// The upper coin lands on its own beat before the wrist yields.
export const HandCoins: Drawing = root => {
  const hand = part(root, "g");
  path(hand, "M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17");
  const fingers = path(hand, "");
  path(hand, "m2 16 6 6");
  const lower = part(hand, "circle", { r: 2.9 });
  const upper = part(root, "circle", { r: 3 });
  return state => {
    const { x, y, near, hold } = state;
    const { free, beat, tap } = beats(state, 1.7);
    const flip = beat(1.61, 1.94, 2.23) + .39 * beat(.49, .64, .82)
      + tap(0, .2, .51) + .32 * tap(.48, .61, .77);
    const hop = beat(.19, .49, .79) + .41 * beat(.78, .91, 1.09)
      + tap(.1, .35, .65) + .34 * tap(.63, .78, 1);
    const catchIt = beat(.37, .61, .92) + .86 * beat(.82, 1.04, 1.34)
      + tap(.36, .56, .78) + .42 * tap(.72, .84, 1);
    const dip = beat(1.02, 1.31, 1.65) - .49 * beat(1.46, 1.64, 1.86) + tap(.57, .76, 1);
    const roll = free * (.87 * x + .7 * near);
    const tip = free * (-4.75 * near + 4.52 * y + 2 * x) + 4.58 * dip - 5.7 * flip;
    const curl = hold + .79 * catchIt - .45 * flip;
    set(fingers, { d: `M7 21l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2
      Q${19.1 + 1.64 * curl} ${15.6 - 1.24 * curl} ${21.4 - .92 * curl} ${13.4 - 1.68 * curl}
      a2 2 0 0 0-2.75-2.91L14.45 14.39` });
    pose(hand, { turn: tip, cx: 12, cy: 17, y: .73 * dip + .61 * hold, sy: 1 - .06 * hold });
    const rise = free * (2.14 * near + .74 * x - .14 * y);
    // A catch can overlap a toss on reactivation. Give them one arc of headroom.
    const arc = Math.hypot((3.34 - 1.05 * near) * flip, (2.96 - 1.4 * near) * catchIt);
    set(lower, { cx: 16 + roll + .65 * flip - 1.19 * hold - .52 * catchIt,
      cy: 9 - rise - arc - 3.06 * hold });
    set(upper, { cx: 6 + .81 * free * x - .69 * hop - .84 * dip,
      cy: 5 + free * (1.36 * near + .86 * y) - 2.19 * hop + 1.51 * hold + .87 * dip });
    pose(root, { sx: 1 - .055 * free * near - .068 * tap(0, .23, .59), y: .68 * flip - .59 * dip });
  };
};

// Wind comes out of the roof only after the wheel rattles the doorframe.
export const HouseCog: Drawing = root => {
  const house = path(root, "");
  const door = path(root, "");
  const wheel = gear(root, "M14.305 19.53l.923-.382M15.229 16.852l-.924-.383M16.852 15.228l-.383-.923M16.852 20.773l-.383.924M19.148 15.228l.383-.923M19.53 21.697l-.382-.924M20.773 16.852l.922-.383M20.773 19.148l.922.383");
  return state => {
    const { x, y, near, hold } = state;
    const { free, beat, tap } = beats(state, 2.4);
    const roll = beat(2.27, 3.72, 4.67);
    const crank = beat(2.09, 2.42, 2.75) - .57 * beat(.21, .4, .64);
    const rattle = beat(.35, .57, .82) - .83 * beat(.68, .87, 1.08) + .69 * beat(.98, 1.18, 1.41)
      + tap(.31, .51, .7) - .72 * tap(.6, .77, 1);
    const vent = beat(1.03, 1.52, 1.97) - .76 * beat(1.77, 2.07, 2.42);
    const lift = tap(0, .15, .41) - .59 * tap(.33, .48, .71) + .21 * tap(.58, .75, 1);
    const spin = tap(.04, .39, .94);
    const peak = 12 + free * (2.45 * x - .78 * near) + 1.04 * rattle - 1.48 * vent + 1.72 * crank;
    const roof = 2.473 + free * (1.32 * y + .66 * near) + 3.28 * hold - 1.78 * vent - 1.67 * lift + .65 * roll;
    const eave = 8.473 + .73 * hold - .89 * vent + .56 * free * y - 1.16 * spin - .34 * free * near;
    const floorEnd = 10.584 - .66 * spin - .41 * free * near;
    set(house, { d: `M${floorEnd} 21H5a2 2 0 0 1-2-2V${eave + 1.527}a2 2 0 0 1 .709-1.527
      L${peak - 1.291} ${roof}a2 2 0 0 1 2.582 0L20.291 ${eave}a2 2 0 0 1 .709 1.528v.583` });
    const post = floorEnd - 1.584 + .92 * rattle;
    const lintel = 12 + 1.24 * hold - 1.08 * roll - .54 * crank - .67 * rattle - 1.16 * lift;
    set(door, { d: `M${14 - 1.2 * hold - .72 * roll - 1.17 * free * near + .46 * rattle - .79 * spin} ${lintel}H${post + 1}a1 1 0 0 0-1 1V21` });
    pose(wheel, { cx: 18, cy: 18, turn: free * (90 * near + 16 * x) + 136 * roll + 149 * spin,
      y: .86 * hold - .63 * roll + .45 * free * y, x: .51 * free * x + .64 * rattle - .55 * spin,
      sx: 1 + .074 * near * free + .052 * spin });
    pose(root, { turn: -2.42 * rattle + 2.8 * vent - 3.85 * crank + 1.55 * free * x, sy: 1 - .082 * free * near - .073 * lift });
  };
};

// A tick lets just one line advance. The clock makes room as the line
// shuffles forward, then comes back to meet the next one.
export const ListClock: Drawing = root => {
  const clock = part(root, "g");
  part(clock, "circle", { cx: 17, cy: 15, r: 5 });
  const hands = path(clock, "");
  const top = path(root, "");
  const middle = path(root, "");
  const bottom = path(root, "");
  return state => {
    const { x, y, near, hold } = state;
    const { free, beat, tap } = beats(state, 2);
    const tick = beat(1.93, 2.15, 2.67) + .53 * beat(.7, .89, 1.31) + tap(0, .15, .61) - .36 * tap(.46, .63, 1) - .47 * beat(1.51, 1.82, 2.04);
    const next = beat(.1, .38, .77) - .5 * beat(.57, .78, 1.09) + tap(.05, .23, .46) - .52 * tap(.39, .57, .83);
    const last = beat(.36, .65, 1.14) - .57 * beat(.98, 1.23, 1.52) + tap(.18, .4, .65) - .54 * tap(.56, .72, 1);
    const stretch = beat(.91, 1.32, 1.72) - .86 * beat(1.53, 1.8, 2.09) + tap(.34, .56, .86);
    const lean = free * near;
    const forward = .76 * free * x;
    const bob = free * y;
    const check = beat(1.05, 1.32, 1.59);
    const dx = .46 * forward + .7 * (next + last) - .61 * hold + 1.03 * check - .57 * beat(1.65, 1.89, 2.13);
    const dy = .91 * bob - 1.06 * tick + .97 * last + .65 * stretch;
    pose(clock, { cx: 17, cy: 15, x: dx, y: dy, sx: 1 + .061 * lean + .054 * tick - .08 * hold });
    const read = .59 * lean + .21 * tick + .44 * hold;
    set(hands, { d: `M17 ${13.5 - read}V15.2l${1 + .48 * read} ${.625 - .26 * read}` });
    pose(hands, { cx: 17, cy: 15, turn: free * (93 * x + 78 * y + 36 * near + 40 * y * y) + 92 * tick + 38 * hold - 43 * check });
    const front = .67 * lean + forward - 1.94 * hold;
    const queue = 3 + .38 * lean - .68 * hold;
    const middleY = 12 + .55 * bob - .84 * next;
    const bottomY = 19 + .55 * bob - .84 * last;
    const topY = 5 + .54 * bob - .77 * stretch;
    set(middle, { d: `M${queue + 1.85 * next} ${middleY}L${Math.min(8.47 + dx - .18 * tick, 8.341 + front + 1.32 * next)} ${middleY + .23 * lean}` });
    set(bottom, { d: `M${queue + 1.91 * last} ${bottomY}L${Math.min(8.56 + dx - .17 * last, 8.462 + front + 1.54 * last)} ${bottomY - .23 * lean}` });
    set(top, { d: `M${3 - 1.1 * stretch + .42 * hold} ${topY}L${21 + 1.12 * stretch - 4.18 * hold + .57 * forward} ${topY + .65 * forward - .7 * tick - .45 * lean}` });
  };
};

// The foot stays joined to the stem even at the bottom of the stomp.
// The long line misses the beat and is still swaying on the next pickup.
export const ListMusic: Drawing = root => {
  const top = path(root, "");
  const middle = path(root, "");
  const bottom = path(root, "");
  const stem = path(root, "");
  const foot = part(root, "ellipse");
  return state => {
    const { near, x, y, hold } = state;
    const { free, beat, tap } = beats(state, 1.6);
    const hop = beat(1.56, 1.83, 2.08) + .57 * beat(.48, .64, .83) + tap(0, .21, .47) + .46 * tap(.51, .66, .89);
    const land = beat(.35, .48, .64) + .57 * beat(.76, .89, 1.08) + tap(.35, .48, .62) + .49 * tap(.75, .88, 1);
    const whip = beat(.08, .36, .63) - .68 * beat(.51, .73, .99) + tap(.05, .27, .47) - .6 * tap(.4, .56, .83);
    const low = beat(.39, .69, 1) - .68 * beat(.87, 1.1, 1.32) + tap(.11, .32, .59) - .52 * tap(.48, .64, .81);
    const mid = beat(.58, .89, 1.23) - .76 * beat(1.09, 1.31, 1.57) + tap(.23, .44, .7) - .53 * tap(.62, .76, .94);
    const high = beat(.81, 1.15, 1.48) - .72 * beat(1.31, 1.58, 1.89) + tap(.36, .57, .8) - .56 * tap(.68, .84, 1);
    const lean = free * x, pitch = free * y;
    const sway = .87 * lean + .58 * pitch - .52 * free * near;
    const cx = 18 + .63 * lean - .85 * hop - .49 * low;
    const cy = 16 - 3.54 * hop + 1.39 * land + 2.74 * hold + 1.24 * pitch;
    const rx = 3 + .46 * land + .65 * hold - .32 * hop;
    set(foot, { cx, cy, rx, ry: 3 + .23 * hop - .58 * land - 1.02 * hold });
    const tip = Math.max(18.92, 21 + 1.94 * lean - 1.17 * near * free - 1.71 * whip - .74 * hold);
    set(stem, { d: `M${cx + rx} ${cy}Q${cx + rx + 1.73 * whip} ${10.5 - 2 * hop + hold} ${tip} ${5 + 1.31 * pitch - 1.68 * hop + 2.83 * hold}` });
    // The wave lifts a whole row before its right end catches up.
    const tilt = .35 * sway;
    const drift = .47 * sway;
    set(bottom, { d: `M${3 - .74 * low} ${19 + drift - 1.5 * low}L${Math.min(cx - rx - 3.23, 11 + 1.08 * low - 2.66 * hold)} ${19 + drift + tilt - .94 * low}` });
    set(middle, { d: `M${3 - .74 * mid} ${12 + drift - 1.5 * mid}L${Math.min(cx - rx - 3.23, 11 + .71 * mid - 2.1 * hold)} ${12 + drift + tilt - .94 * mid}` });
    set(top, { d: `M${3 - .77 * high} ${5 + drift - 1.5 * high}L${Math.min(tip - 3.25, 16 + high - 4 * hold)} ${5 + drift + 1.5 * tilt - .94 * high}` });
  };
};
