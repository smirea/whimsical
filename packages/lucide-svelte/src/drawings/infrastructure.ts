import { part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

// The walls follow the rim at its two ends. The heavy bottom tin catches up last.
export const Database: Drawing = root => {
  const lid = part(root, "ellipse", { cx: 12, cy: 5, rx: 9 });
  const stack = path(root, "");
  const band = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .17, .47);
    const rock = free * pulse(click, .22, .43, .82);
    const play = over * (free - pop - .65 * rock);
    const look = (free - pop) * (1 - .75 * over);
    const u = t % 2.4;
    const peek = play * pulse(u, 0, .39, 1.13);
    const tip = 1.95 * peek - 1.55 * play * pulse(u, .86, 1.28, 1.84)
      + play * wave(t, 2.4, .04) * .48 - 1.92 * x * look + 2 * pop - 1.55 * rock;
    const settle = play * pulse((t + .74) % 2.4, 0, .34, .78);
    const lift = -1.46 * settle + (.91 * near - .25 * y) * look + .6 * peek + 1.22 * pop - .58 * rock;
    const cy = 5 - lift + 2.75 * hold;
    const angle = Math.asin(tip / 9);
    const edge = 9 * Math.cos(angle);
    set(lid, { ry: 3 - .64 * Math.max(0, lift) - .45 * hold - .27 * Math.abs(tip) });
    pose(lid, { cy: 5, turn: angle * 180 / Math.PI, y: cy - 5 });

    const slide = play * (pulse(u, .33, .84, 1.53) - .94 * pulse(u, 1.29, 1.81, 2.22) + .53 * pulse((t + .34) % 2.4, 0, .26, .58))
      + free * (pulse(click, .07, .31, .59) - .62 * pulse(click, .47, .65, .93));
    const dx = 1.52 * slide;
    const shelf = 12 + 1.3 * hold + .65 * slide + .65 * play * wave(t, 2.4, .65);
    const sag = play * (pulse(u, .72, 1.17, 1.76) - .93 * pulse((t + .38) % 2.4, .02, .51, .97))
      + free * (pulse(click, .21, .49, .74) - .7 * pulse(click, .63, .79, 1));
    const base = 19 - 1.25 * hold + .8 * sag - .72 * settle;
    set(stack, { d: `M${12 - edge} ${cy - tip}L${3 + dx} ${shelf}L3 ${base}a9 ${3 + .72 * sag} 0 0 0 18 0L${21 + dx} ${shelf}L${12 + edge} ${cy + tip}` });
    set(band, { d: `M${3 + dx} ${shelf}a9 ${3 - .42 * hold + .52 * slide} 0 0 0 18 0` });
  };
};

// The bell wire tilts under tension before it lifts either weight.
export const Network: Drawing = root => {
  const wire = path(root, "");
  const stem = path(root, "");
  const box = { width: 6, height: 6, rx: 1 };
  const bell = part(root, "rect", { ...box, x: 9, y: 2 });
  const left = part(root, "rect", box);
  const right = part(root, "rect", box);
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const jump = free * pulse(click, 0, .17, .43);
    const kick = free * pulse(click, .09, .34, .67);
    const play = over * (free - Math.max(jump, kick));
    const look = (free - jump) * (1 - .65 * over);
    const u = t % 1.9;
    const dip = play * (pulse(u, 0, .25, .62) - .56 * pulse(u, .48, .77, 1.11));
    const answer = play * pulse((t + .55) % 1.9, 0, .34, .79);
    const tug = play * pulse(u, .25, .55, .97) + .75 * answer + free * pulse(click, .24, .47, .71);
    const echo = play * pulse(u, .61, .97, 1.46) + free * pulse(click, .47, .68, 1);
    const lean = 1.55 * x * look + .85 * (echo - tug);
    const drop = (.55 * y - .58 * near) * look + 1.92 * dip + 2.48 * hold - 1.23 * jump - .85 * answer;
    pose(bell, { cx: 12, cy: 8, x: lean * .5, y: drop, turn: lean * 8 });
    const tilt = 1.58 * play * wave(t, .95, -.13) + 1.23 * free * pulse(click, .11, .35, .85) * wave(click, .32);
    const bar = 12 + .66 * dip + 1.12 * hold - .7 * kick - .52 * answer;
    const span = 7 - 2.38 * hold + .92 * kick - .55 * (tug + echo);
    const ly = 16 - (near - x) * look - 2.43 * tug;
    const ry = 16 - (near + x) * look - 2.36 * echo;
    const l = Math.min(ly - 2.18, bar - tilt);
    const r = Math.min(ry - 2.18, bar + tilt);
    set(left, { x: 9 - span, y: ly });
    set(right, { x: 9 + span, y: ry });
    set(wire, { d: `M${12 - span} ${ly}V${l + 1}a1 1 0 0 1 1 -1L${11 + span} ${r}a1 1 0 0 1 1 1V${ry}` });
    set(stem, { d: `M12 ${(l + r) / 2}L${12 + lean * .5} ${8 + drop}` });
  };
};

// Both feet of the shackle stay seated while the world averts its gaze.
export const GlobeLock: Drawing = root => {
  const earth = part(root, "g");
  const globe = path(earth, "");
  const equator = path(earth, "");
  const shackle = path(root, "");
  const lock = part(root, "rect", { width: 8, height: 5, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const leap = free * pulse(click, 0, .16, .36);
    const clack = free * pulse(click, .23, .4, .61);
    const play = (free - Math.max(leap, clack)) * over;
    const look = (free - leap) * (1 - .74 * over);
    const u = t % 2.3;
    const test = play * pulse(u, .01, .34, .58);
    const shut = play * pulse(u, .42, .63, .96);
    const rattle = free * pulse(click, .17, .39, .84) * wave(click, .29);
    const check = play * pulse(u, .93, 1.32, 1.65);
    const catchUp = play * pulse((t + .79) % 2.3, .03, .35, .77);
    const wind = play * pulse((t + .18) % 2.3, 0, .38, .75);
    const cx = 18 - 1.18 * wind + .82 * x * look + .73 * rattle - .66 * shut - 1.22 * check + .67 * catchUp;
    const top = 6 + .69 * near * look + .73 * test + 1.27 * shut - .78 * leap + 1.32 * clack
      + 1.1 * check - .74 * catchUp;
    const arch = Math.max(3.23, 4 + 1.06 * check - .71 * catchUp + .35 * y * look - .64 * near * look - .68 * test + 2.16 * shut
      + 1.64 * hold - .75 * leap + 2.12 * clack + .44 * rattle);
    set(lock, { x: cx - 4, y: top });
    set(shackle, { d: `M${cx + 2} ${top}V${arch}a2 2 0 1 0-4 0V${top}` });

    const sweep = play * (2.49 * pulse(u, .6, .99, 1.55) - 2.36 * pulse((t + .82) % 2.3, .01, .37, .88))
      + free * (3.55 * pulse(click, .04, .29, .67) - 1.72 * pulse(click, .53, .72, 1));
    const bow = Math.min(6.84, 4 + (1.96 * near + .79 * x) * look + sweep);
    const radius = (100 + bow * bow) / (2 * bow);
    set(globe, { d: `M15.686 15A14.5 14.5 0 0 1 12 22A${radius} ${radius} 0 0 1 12 2a10 10 0 1 0 9.542 13` });
    set(equator, { d: `M2 12h${8.5 - .63 * (bow - 4)}` });
    pose(earth, { turn: -4 * wind + 1.5 * check - 8 * catchUp + sweep, sx: 1 - .15 * hold, x: -.76 * hold, y: .74 * hold + .57 * wind + .31 * clack });
  };
};

// A pair of stud winks unlocks the drawer. The lid lifts off the sliding lip.
export const HardDrive: Drawing = root => {
  const casework = path(root, "");
  const lip = path(root, "");
  const left = path(root, "M6 16h.01");
  const right = path(root, "M10 16h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const flash = free * pulse(click, 0, .15, .39);
    const reply = free * pulse(click, .1, .31, .58);
    const rise = free * pulse(click, .13, .4, .74);
    const play = over * (free - Math.max(flash, reply, rise));
    const look = (free - flash) * (1 - .5 * over);
    const u = t % 2;
    const wink = play * pulse(u, 0, .17, .36);
    const answer = play * pulse(u, .26, .46, .67);
    const slide = play * pulse(u, .42, .91, 1.43) + reply;
    const lift = play * pulse(u, .83, 1.31, 1.69) + rise;
    const land = play * pulse((t + .45) % 2, 0, .28, .63) + free * pulse(click, .58, .77, 1);
    const seam = 12.013 + .81 * wink - .69 * answer - 1.14 * near * look + 1.82 * slide - .52 * lift + .72 * land;
    const floor = 20 + 1.89 * slide - .76 * lift + .78 * land;
    const top = 4 + 4.1 * hold - 2.35 * lift + 1.85 * land + .76 * slide - .74 * wink + .58 * answer;
    const skew = 1.32 * x * look + 1.12 * (wink - answer) + .73 * play * wave(t, 2);
    set(casework, { d: `M2.212 ${seam - .436}a2 2 0 0 0-.212.896V${floor - 2}a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V${seam + .46}a2 2 0 0 0-.212-.896L${18.55 + skew} ${top + 1.11}a2 2 0 0 0-1.79-1.11H${7.24 + skew}a2 2 0 0 0-1.79 1.11z` });
    set(lip, { d: `M21.946 ${seam}H2.054` });
    const dx = (1.56 * x + .82 * near) * look;
    const dy = (seam + floor - 32.013) / 2 + .81 * y * look;
    pose(left, { cx: 6, cy: 16, x: dx, y: dy - .67 * flash, sx: 1 - .55 * hold + .81 * flash + .43 * answer, sy: 1 - .55 * hold + .81 * flash - .94 * wink });
    pose(right, { cx: 10, cy: 16, x: dx, y: dy - .67 * reply, sx: 1 - .55 * hold + .81 * reply + .43 * wink, sy: 1 - .55 * hold + .81 * reply - .94 * answer });
  };
};

// The plugs pivot at the strain reliefs so the skipping cord never lets go.
export const Cable: Drawing = root => {
  const cord = path(root, "");
  const upper = part(root, "g");
  const lower = part(root, "g");
  path(upper, "M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z");
  path(lower, "M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z");
  const up = path(upper, "");
  const down = path(lower, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const free = 1 - hold;
    const fling = free * pulse(click, 0, .18, .48);
    const pull = free * pulse(click, .28, .51, .84);
    const play = over * (free - fling - .54 * pull);
    const look = (free - fling) * (1 - .75 * over);
    const side = .7 * (x + y);
    const a = (near - side) * .5 * look;
    const b = (near + side) * .5 * look;
    const skip = play * wave(t, 1.6);
    const follow = play * wave(t, 1.6, -.17);
    const trail = play * wave(t, 1.6, -.35);
    const squeeze = 1.05 * hold - .93 * fling + .81 * pull;
    const ax = 5 + squeeze + .9 * follow + .62 * a;
    const bx = 19 - squeeze + .95 * trail - .62 * b;
    const ay = 10 + 1.75 * hold + 1.44 * follow - .81 * fling + y * look;
    const by = 14 - 1.75 * hold - 1.44 * trail + .81 * fling + y * look;
    const gap = Math.min(6.32, (bx - ax) / 2);
    const mid = Math.max(ax + gap, Math.min(bx - gap, 12 + 1.68 * skip - .53 * x * look));
    const high = 6.5 + 1.68 * skip + 1.35 * hold - 1.05 * fling;
    const low = 17.5 + 1.69 * follow - 1.35 * hold + 1.05 * fling;
    set(cord, { d: `M${bx} ${by}V${high}a${(bx - mid) / 2} ${3.5 - .64 * hold} 0 0 0 ${mid - bx} 0V${low}a${(mid - ax) / 2} ${3.5 - .64 * hold} 0 0 1 ${ax - mid} 0V${ay}` });
    const flick = free * pulse(click, .06, .3, .74);
    const last = free * pulse(click, .24, .54, 1);
    const twist = (9 * x + 4 * y) * look;
    pose(upper, { cx: 5, cy: 10, x: ax - 5, y: ay - 10, turn: twist - 10 * follow + 9 * flick - 8 * pull });
    pose(lower, { cx: 19, cy: 14, x: bx - 19, y: by - 14, turn: -twist + 10 * trail + 9 * last });
    const fan = 1.23 * a + .74 * play * wave(t, .8, -.22) + 1.22 * flick;
    const spread = 1.23 * b + .74 * play * wave(t, .8, -.46) + 1.22 * last;
    set(up, { d: `M3 5l${-fan} -2M7 5l${fan} -2` });
    set(down, { d: `M17 19l${-spread} 2M21 19l${spread} 2` });
  };
};

// Two opinions diverge, then the original shakes its head underneath them.
export const GitFork: Drawing = root => {
  const branch = path(root, "");
  const stem = path(root, "");
  const left = part(root, "circle", { r: 3 });
  const right = part(root, "circle", { r: 3 });
  const base = part(root, "circle", { r: 3 });
  return ({ near, x, y, over, hold, t, click }) => {
    const free = 1 - hold;
    const spring = free * pulse(click, 0, .19, .49);
    const recoil = free * pulse(click, .32, .52, .8);
    const play = over * (free - spring - .7 * recoil);
    const look = (free - spring) * (1 - .67 * over);
    const u = t % 2.2;
    const split = play * pulse(u, 0, .45, 1.28) + spring;
    const compare = play * pulse(u, 1.18, 1.68, 2.17) + .66 * recoil;
    const flex = play * pulse(u, .22, .78, 1.38) + free * pulse(click, .09, .32, .6);
    const shake = play * pulse(u, .66, 1.24, 1.91) * wave(t, .55) + free * pulse(click, .22, .52, 1) * wave(click, .36);
    const sway = play * wave(t, 2.2, .22);
    const reach = 6 + 1.7 * split - 1.54 * compare - 1.88 * hold + .49 * near * look;
    const middle = 12 + 1.61 * x * look + 1.23 * sway;
    const level = 6 + (.91 * y - .91 * near) * look - 1.45 * split + .7 * compare;
    const tilt = .88 * play * wave(t, 1.1, -.08) + .76 * x * look;
    const bar = 12 - 1.42 * flex + .64 * compare + .8 * hold;
    const foot = 12 + 1.97 * shake - .76 * sway;
    const low = 18 + 1.66 * hold - 1.81 * flex + .89 * recoil;
    const arm = 6 + 1.22 * flex - 1.18 * compare - 1.58 * hold;
    set(left, { cx: middle - reach, cy: level + tilt });
    set(right, { cx: middle + reach, cy: level - tilt });
    set(base, { cx: foot, cy: low });
    set(branch, { d: `M${middle + reach} ${level - tilt + 3}L${12 + arm} ${bar - 1}c0 .6-.4 1-1 1H${13 - arm}c-.6 0-1-.4-1-1L${middle - reach} ${level + tilt + 3}` });
    set(stem, { d: `M12 ${bar}L${foot} ${low - 3}` });
  };
};

// The stamp hits a taut wire. Its two free ends feel the blow a beat later.
export const GitCommitHorizontal: Drawing = root => {
  const bead = part(root, "ellipse");
  const wire = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const pop = free * pulse(click, 0, .19, .49);
    const ring = free * pulse(click, .1, .36, .74);
    const look = (free - pop) * (1 - .67 * over);
    const play = over * (free - Math.max(pop, ring));
    const u = t % 1.8;
    const seek = play * (pulse(u, 0, .44, 1.28) - .79 * pulse((t + .56) % 1.8, .01, .36, .9));
    const stamp = play * pulse(u, .36, .63, .92) + free * .63 * pulse(click, .39, .55, .79);
    const spring = play * pulse(u, .67, .9, 1.23) + pop;
    const twang = play * pulse(u, .54, .83, 1.46);
    const ripple = twang * wave(t, .45) + free * pulse(click, .09, .37, 1) * wave(click, .38);
    const cx = 12 + 3.65 * seek + 2.54 * x * look;
    const cy = 12 + (1.57 * y - .6 * near) * look + 1.46 * stamp - 1.15 * spring;
    const rx = 3 + 1.07 * stamp + 1.04 * pop + 1.23 * hold + .6 * near * look;
    const ry = 3 - 1.23 * stamp + 1.07 * spring - 1.26 * hold + .51 * near * look;
    const end = 3 + 1.55 * hold - 1.84 * ring - 1.3 * twang;
    const bend = 1.74 * ripple + .72 * play * wave(t, .9, .23);
    set(bead, { cx, cy, rx, ry });
    set(wire, { d: `M${end} ${12 - bend}Q${(end + cx - rx) / 2} ${cy + 1.98 * ripple} ${cx - rx} ${cy}M${cx + rx} ${cy}Q${(24 - end + cx + rx) / 2} ${cy + 1.98 * ripple} ${24 - end} ${12 - bend}` });
  };
};

// A hesitant double tap stops short of the reader, even at full extension.
export const GitPullRequest: Drawing = root => {
  const stem = path(root, "");
  const arm = path(root, "");
  const reader = part(root, "circle", { r: 3 });
  const clerk = part(root, "circle");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const reach = free * pulse(click, 0, .17, .49);
    const jump = free * pulse(click, .1, .34, .62);
    const look = (free - reach) * (1 - .69 * over);
    const play = over * (free - Math.max(reach, jump));
    const u = t % 2.5;
    const tap = play * (pulse(u, .01, .38, .65) + .94 * pulse(u, .57, .79, 1.18));
    const step = play * (pulse(u, .75, 1.08, 1.47) - pulse(u, 1.32, 1.63, 1.96));
    const turn = play * pulse(u, 1.41, 1.91, 2.35);
    const nod = play * pulse((t + .38) % 2.5, 0, .32, .69) + free * pulse(click, .44, .65, 1);
    const tx = 6 - (1.21 * near - .72 * x) * look - 1.26 * tap - 1.88 * turn + .72 * reach + .98 * nod;
    const ty = 6 + 1.18 * y * look - .76 * tap - 1.42 * turn + 1.39 * nod - 1.64 * jump;
    const bx = 18 + 2.13 * step + .95 * x * look - 1.26 * reach + .79 * nod;
    const by = 18 - 1.06 * Math.abs(step) - 1.91 * jump + .93 * nod + .76 * play * wave(t, 1.25, .2);
    const size = 3 - .42 * hold + .36 * jump;
    const elbow = 18 + .46 * (bx - 18) - 1.21 * tap + .79 * turn;
    const level = 6 + 1.06 * y * look - 1.16 * tap + 2.65 * hold - 1.61 * reach + 1.53 * step + 1.42 * turn;
    const tip = Math.max(tx + 6.04, 13 - (2.23 * near - .44 * x) * look - 3.02 * tap + 1.2 * hold - 2.85 * reach + 1.5 * turn);
    set(reader, { cx: tx, cy: ty });
    set(clerk, { cx: bx, cy: by, r: size });
    set(stem, { d: `M${tx} ${ty + 3}L6 21` });
    set(arm, { d: `M${tip} ${level}H${elbow - 2}a2 2 0 0 1 2 2L${bx} ${by - size}` });
  };
};

// The bend tightens before the second queue advances. The upright makes room.
export const GitMerge: Drawing = root => {
  const branch = path(root, "");
  const first = part(root, "circle", { r: 3 });
  const second = part(root, "circle", { r: 3 });
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const join = free * pulse(click, 0, .19, .5);
    const bump = free * pulse(click, .21, .41, .65);
    const look = (free - join) * (1 - .76 * over);
    const play = over * (free - Math.max(join, bump));
    const u = t % 2.1;
    const bend = play * pulse(u, .01, .37, .93) + join;
    const jog = play * pulse(u, .19, .77, 1.46) + join;
    const aside = play * pulse(u, .65, 1.09, 1.6) + bump;
    const sway = play * wave(t, 1.05, -.07) * pulse((t + .05) % 2.1, 1.14, 1.66, 2.1);
    const jostle = free * wave(click, .39) * pulse(click, .21, .57, 1);
    const tx = 6 - 1.94 * aside + 1.5 * sway + .88 * x * look - .94 * jostle;
    const ty = 6 - 1.26 * aside + 1.06 * sway + .87 * jostle;
    const foot = 6 - 1.6 * sway - .7 * jog;
    const bx = 18 - (2.86 * near - .99 * x) * look - 4.92 * jog + 1.82 * hold + 1.17 * jostle;
    const by = 18 + 1.63 * y * look - 2.55 * bend + .92 * aside + 1.31 * jostle - 1.23 * hold
      + 1.12 * play * wave(t, 1.05, .18);
    const round = 4.971 - 3.45 * bend + .74 * aside + 2.83 * hold;
    const sweep = Math.min(round, .76 * (bx - 3 - tx));
    set(first, { cx: tx, cy: ty });
    set(second, { cx: bx, cy: by });
    set(branch, { d: `M${foot} 21L${tx} ${ty + 3}C${tx} ${ty + 3 + round} ${bx - 3 - sweep} ${by} ${bx - 3} ${by}` });
  };
};

// Each pin asks separately. The socket answers on its own hinge, never mating.
export const Unplug: Drawing = root => {
  const plug = part(root, "g");
  const socket = part(root, "g");
  path(plug, "M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z");
  path(socket, "m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z");
  const pins = path(plug, "");
  const tail = path(plug, "");
  const lead = path(socket, "");
  return ({ near, x, y, over, t, click, hold }) => {
    const free = 1 - hold;
    const snap = free * pulse(click, 0, .19, .48);
    const rebound = free * pulse(click, .34, .53, .81);
    const play = over * (free - snap - .64 * rebound);
    const look = (free - snap) * (1 - .72 * over);
    const u = t % 2;
    const first = play * pulse(u, .01, .31, .68);
    const second = play * pulse(u, .31, .63, 1.05);
    const listen = play * pulse(u, .53, .98, 1.49);
    const shrug = play * pulse((t + .56) % 2, .03, .43, .92);
    const quiver = free * pulse(click, .12, .41, .86) * wave(click, .27);
    const tilt = (x + y) * look;
    const reach = 1.32 * near * look + .48 * quiver - .68 * listen;
    const a = 2.5 + reach + 1.22 * first - .68 * second;
    const b = 2.5 + reach + 1.22 * second - .68 * first;
    const slide = .77 * hold - 1.46 * snap + .47 * rebound;
    const wag = 11 * play * wave(t, 1) + 12 * quiver + 7 * tilt;
    const angle = 13 * near * look + 7 * tilt - 16 * listen + 13 * shrug + 11 * snap;
    pose(plug, { cx: 9, cy: 15, turn: wag, x: slide + .51 * first - .84 * second, y: -slide - .51 * second + .84 * first });
    pose(socket, { cx: 15, cy: 9, turn: angle, x: -slide - .36 * listen + .72 * tilt, y: slide + .36 * listen + .72 * tilt });
    set(pins, { d: `M7.5 13.5l${a} ${-a}M10.5 16.5l${b} ${-b}` });
    const whip = free * pulse(click, .15, .48, 1) * wave(click, .51);
    const loose = 2.23 * play * wave(t, 1, -.22) + 1.98 * whip;
    const trail = 2.39 * play * wave(t, 1, -.41) + 2.1 * whip;
    set(tail, { d: `M5 19l${-3 + loose + snap} ${3 + loose - snap}` });
    set(lead, { d: `M19 5l${3 + trail - snap} ${-3 + trail + snap}` });
  };
};
