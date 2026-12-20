import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const Heading6: Drawing = root => {
  const letter = path(root, "");
  const string = path(root, "");
  const spool = part(root, "circle");

  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const swing = live * wave(t, 1.84);
    const wind = live * wave(t, .92, -.22);
    const drop = (1 - hold) * (pulse(click, 0, .18, .45) - .51 * pulse(click, .32, .54, .82) + .2 * pulse(click, .68, .8, 1));
    const tug = (1 - hold) * pulse(click, .1, .29, .63);
    const lean = 1.65 * x - 1.3 * near - 2.4 * live * wave(t, 1.84, -.1) + 1.9 * hold - 2.1 * tug;
    const top = 6 + y + 1.65 * hold - 1.2 * wind - 1.5 * tug;
    const bar = (18 + top) / 2;
    set(letter, { d: `M4 18L${4 + lean} ${top}M12 18L${12 + lean} ${top}M${4 + lean / 2} ${bar}h8` });

    const r = 2 + .32 * near + .24 * wind + .28 * drop;
    const cx = 19 + .56 * near + .62 * x + 1.64 * swing + .8 * hold;
    const cy = 16 + 1.4 * near + 1.3 * y + 2.26 * wind - 4.45 * hold + 3.25 * drop;
    set(spool, { cx, cy, r });
    const tip = 20 + .76 * near + 1.1 * x + .54 * swing + 1.04 * hold + .58 * drop;
    const height = 10 + .52 * y - 2.97 * hold - .94 * tug;
    set(string, { d: `M${tip} ${height}C${tip - 2} ${height + 2} ${cx - r} ${cy - 2.5} ${cx - r} ${cy}` });
  };
};

export const ReceiptPoundSterling: Drawing = root => {
  const paper = path(root, "");
  const pound = part(root, "g");
  const hook = path(pound, "");
  const bar = path(pound, "");
  path(pound, "M8 17h7");

  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const nod = live * wave(t, 2.12);
    const straighten = (1 - hold) * (pulse(click, 0, .18, .46) - .33 * pulse(click, .34, .56, .88));
    const flutter = (1 - hold) * pulse(click, .1, .31, .72);
    // Follow the cut from opposite ends so the ripple runs down one edge and back along the other.
    const edge = (side: number) => {
      const shift = (i: number) => side * (1.04 * hold - .76 * flutter +
        1.06 * live * wave(t, 1.06, i * -.14 + side * .13) + (i % 2 ? .64 : -.32) * hold);
      const start = `${12 - 8 * side} ${12 - 9 * side + shift(0)}`;
      let d = `a1 1 0 0 1 ${side} ${-side}a1.3 1.3 0 0 1 ${.7 * side} ${.2 * side}`;
      for (let i = 1; i <= 6; i++) {
        const dy = (i % 2 ? .6 : -.6) * side + shift(i) - shift(i - 1);
        d += `l${(i % 3 === 2 ? .934 : .933) * side} ${dy}a1.3 1.3 0 0 ${i % 2 ? 0 : 1} ${(i === 6 ? .7 : 1.4) * side} ${i === 6 ? -.2 * side : 0}`;
      }
      return { start, teeth: d + `a1 1 0 0 1 ${side} ${side}` };
    };
    const bow = 2.1 * hold + 1.02 * nod - .48 * flutter;
    const bottom = edge(-1);
    const top = edge(1);
    set(paper, { d: `M${top.start}${top.teeth}Q${20 + bow} 12 ${bottom.start}${bottom.teeth}Q${4 - bow} 12 ${top.start}Z` });
    pose(root, { x: .84 * x, y: .83 * y, turn: 4 * x - 3.5 * nod });
    const bend = .68 * near + .46 * x + 1.21 * nod - 1.46 * straighten;
    const crown = 9.5 + .67 * near + .24 * y + .58 * nod + .78 * hold - 1.37 * straighten;
    set(hook, { d: `M10 17L${10 + bend} ${crown}a2.5 2.5 0 0 1 5 0` });
    set(bar, { d: `M${8 + .44 * bend + .72 * live * wave(t, 2.12, -.19)} ${13 + .41 * hold - .5 * straighten}h5` });
    pose(pound, { y: -.49 * hold, turn: 4 * near + 4 * nod - 7 * straighten });
  };
};

export const RectangleHorizontalPlus: Drawing = root => {
  const frame = part(root, "rect", { rx: 2 });
  const nail = part(root, "g");
  const vertical = path(nail, "");
  const horizontal = path(nail, "");

  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const drive = live * wave(t, .88);
    const catchUp = live * wave(t, .88, -.23);
    const spread = live * wave(t, 1.76, -.08);
    const burst = (1 - hold) * (pulse(click, 0, .15, .4) - .32 * pulse(click, .33, .53, .87));
    const recoil = (1 - hold) * pulse(click, .08, .26, .56);
    const w = 10 - .41 * near + 1.54 * spread + .69 * catchUp - 1.54 * hold + 1.2 * recoil;
    const h = 7 + .84 * near + .93 * drive - 1.39 * hold + 1.52 * burst;
    set(frame, { x: 12 - w, y: 12 - h, width: 2 * w, height: 2 * h });
    pose(frame, { x: .68 * x, y: .8 * y, turn: 3 * x + 4 * spread - 4 * recoil });
    const v = 3 + .66 * near + .98 * drive - 1.14 * hold + 1.48 * burst;
    const a = 3 + 1.06 * near + 1.27 * catchUp - 1.44 * hold + 1.88 * recoil;
    set(vertical, { d: `M12 ${12 - v}v${2 * v}` });
    set(horizontal, { d: `M${12 - a} 12h${2 * a}` });
    pose(nail, { x: 1.39 * x + .37 * spread, y: 1.33 * y + .26 * catchUp, turn: 5 * x - 7 * drive + 6 * burst });
  };
};

export const Repeat2: Drawing = root => {
  const porters = [1, -1].map(side => {
    const porter = part(root, "g");
    if (side < 0) pose(porter, { turn: 180 });
    return { side, track: path(porter, ""), head: path(porter, "") };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const haul = live * wave(t, 1.98, -.08);
    pose(root, { x: .76 * x, y: .92 * y, turn: 4.1 * x + 4.4 * haul });
    for (const { side, track, head } of porters) {
      const delay = side === 1 ? 0 : .095;
      const flip = (1 - hold) * (pulse(click, delay, .16 + delay, .44 + delay) - .42 * pulse(click, .38 + delay, .58 + delay, .87 + delay));
      const shrug = live * wave(t, 1.98, side === 1 ? .1 : -.4);
      const lag = live * wave(t, 1.98, side === 1 ? -.09 : .41);
      const left = 5 + 1.18 * hold + 1.04 * haul * side - .48 * flip;
      const tip = 6 - 1.48 * near + .8 * y * side - 1.81 * shrug + 2.87 * hold - 1.74 * flip;
      const base = 18 - 1.3 * hold - 1.34 * lag + .98 * flip;
      const end = 13 - .94 * near - 1.03 * hold + 1.13 * haul * side - .32 * flip;
      const wing = 3 - .38 * hold + .69 * shrug + .81 * flip;
      const tilt = .7 * x * side + 1.27 * lag - 1.71 * flip;
      set(track, { d: `M${end} ${base}H${left + 2}a2 2 0 0 1-2-2V${tip}` });
      set(head, { d: `M${left - wing} ${tip + 3 - tilt}L${left} ${tip}L${left + wing} ${tip + 3 + tilt}` });
    }
  };
};

// Both ends of the crease travel with the cut corner.
function dogEar(root: SVGGElement) {
  const flap = path(root, "");
  return (top: number, right: number, depth: number, curl: number) => {
    const start = right - depth;
    const end = top + depth;
    set(flap, { d: `M${start} ${top}q${-curl} 2 0 ${depth - 1}a1 1 0 0 0 1 1q2 ${curl} ${depth - 1} 0` });
    return `H${start}a2.4 2.4 0 0 1 1.706 .706l${depth - 2.412} ${depth - 2.412}A2.4 2.4 0 0 1 ${right} ${end}`;
  };
}

export const StickyNoteCheck: Drawing = root => {
  const fold = dogEar(root);
  const paper = path(root, "");
  const tick = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const draw = live * wave(t, 1.92, .04);
    const flap = live * wave(t, .96, -.22);
    const proud = live * wave(t, 1.92, -.16);
    const flick = (1 - hold) * (pulse(click, 0, .14, .41) - .32 * pulse(click, .34, .54, .85));
    const bounce = (1 - hold) * pulse(click, .09, .3, .69);
    const top = 3 + 2.5 * hold + .66 * flap - .78 * bounce;
    const right = 21 + .62 * near - 1.2 * hold + .73 * proud;
    const edge = fold(top, right, 6 + .63 * near + .98 * flap - 1.01 * hold + 1.04 * bounce, 1.15 * flap + bounce - .53 * hold);
    set(paper, { d: `M11.5 21H5a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2${edge}V${13 - .78 * near - .44 * draw - .67 * flick}` });
    pose(root, { x: .85 * x, y: .9 * y, turn: 4 * x - 4 * near - 6 * proud + 4 * bounce });
    const long = 4 + .86 * near + 1.61 * draw - 1.11 * hold + 1.24 * flick;
    const short = 2 + .26 * near + .42 * live * wave(t, 1.92, .27) + .48 * bounce;
    set(tick, { d: `M${17 - short} ${21 - short}L17 21l${long} ${-long}` });
    pose(tick, { cx: 17, cy: 21, x: .4 * x + .51 * near + .61 * draw, y: .39 * y + .52 * proud + .64 * hold, turn: 7 * near + 7 * draw + 6 * flick });
  };
};

export const StickyNoteOff: Drawing = root => {
  const fold = dogEar(root);
  const lower = path(root, "");
  const upper = path(root, "");
  const slash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const slide = live * wave(t, 2.24);
    const curl = live * wave(t, 2.24, -.18);
    const shrug = live * wave(t, 1.12, -.16);
    const flip = (1 - hold) * (pulse(click, 0, .17, .41) - .47 * pulse(click, .32, .52, .9));
    const recoil = (1 - hold) * pulse(click, .12, .31, .72);
    const inset = .21 * near + 1.21 * hold + .81 * shrug;
    const lift = -.73 * near + 1.54 * hold - .67 * curl + .57 * shrug;
    const size = 6 + .72 * near + .38 * y + .94 * curl - 1.28 * hold - 1.23 * flip;
    const edge = fold(3 + lift, 21 - lift, size, .87 * curl - .65 * flip);
    set(upper, { d: `M${8.656 + lift} ${3 + lift}${edge}V${15.344 - lift}` });
    set(lower, { d: `M${3.586 + inset} ${3.586 + inset}a2 2 0 0 0-.586 1.414V${19 - inset}a2 2 0 0 0 2 2H${19 - inset}a2 2 0 0 0 1.414-.586` });
    const shift = .64 * (x + y) + 1.41 * slide - .97 * recoil;
    set(slash, { d: `M${2 + shift} ${2 + shift}l20 20` });
    pose(root, { turn: 4.62 * near + 4 * x + 5.8 * shrug - 6 * recoil, x: .73 * x - .64 * slide, y: .86 * y + .82 * shrug });
  };
};

export const AirVent: Drawing = root => {
  const box = path(root, "");
  const slot = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const puff = live * wave(t, 2.08, -.15);
    const sigh = live * wave(t, 1.04, -.1);
    const gust = (1 - hold) * (pulse(click, 0, .15, .46) - .4 * pulse(click, .35, .56, .85));
    const echo = (1 - hold) * (pulse(click, .075, .26, .59) - .32 * pulse(click, .5, .7, 1));
    const top = 3 + 1.12 * hold - .91 * sigh + .8 * gust;
    const lip = 12 - 1.06 * hold + .55 * puff - .47 * near - .75 * gust;
    set(box, { d: `M6 ${lip}H4a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2V${lip - 2}a2 2 0 0 1-2 2h-2` });
    const half = 6 - .98 * near + 2.2 * sigh - 1.76 * hold + 1.67 * echo;
    set(slot, { d: `M${12 - half} ${(lip + top) / 2 + .5 - .4 * near}h${2 * half}` });
    const a = 1.48 * x - 1.64 * near + 1.87 * puff - 1.62 * gust;
    const b = 1.28 * x + .8 * near + 2.12 * live * wave(t, 2.08, .18) + 1.1 * echo;
    const l = 17 + .68 * y + 1.46 * live * (1 + wave(t, 2.08)) - 1.86 * hold + 2.64 * gust;
    const r = 19.53 + .66 * y - 1.74 * puff - 3.57 * hold + 1.61 * echo;
    set(left, { d: `M10 ${lip}C10 ${lip + 2.5} ${10 + a} ${l - 3} ${10 + a} ${l}a2 2 0 1 1-3.4-1.428` });
    set(right, { d: `M14 ${lip}C14 ${lip + 3} ${14 + b} ${r - 3} ${14 + b} ${r}a2.5 2.5 0 1 0 4-2.03` });
    pose(root, { x: .8 * x, y: .93 * y, turn: 3.1 * x + 2.5 * puff });
  };
};

export const Axis3d: Drawing = root => {
  const axes = path(root, "");
  const foot = path(root, "");
  const middle = path(root, "m9 15 1.5-1.5");
  const far = path(root, "M13.5 10.5 15 9");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const jump = live * wave(t, 1.62);
    const land = live * wave(t, 1.62, -.24);
    const flex = live * wave(t, .81, -.12);
    const hop = (1 - hold) * (pulse(click, 0, .13, .36) - .33 * pulse(click, .32, .49, .74));
    const leap = (1 - hold) * (pulse(click, .044, .24, .58) - .26 * pulse(click, .49, .68, 1));
    const bend = 1.36 * near - 2.69 * hold + 1.92 * flex - 2 * hop;
    set(axes, { d: `M${4 - bend + x} ${4 + y + 2 * hold}L4 19a1 1 0 0 0 1 1L${20 + x - 2 * hold} ${20 + bend + y}` });
    const reach = 1.2 * near + 1.12 * jump - .86 * hold + 1.77 * hop;
    const chase = 2.42 * near + 1.92 * land - 1.76 * hold + 3.91 * leap;
    const spring = 1.707 - .55 * hold + .34 * jump;
    set(foot, { d: `M4.293 19.707l${spring} ${-spring}` });
    pose(foot, { cx: 4.293, cy: 19.707, turn: 8 * flex });
    pose(middle, { x: reach + .9 * jump, y: -reach + .9 * jump, cx: 9, cy: 15, turn: 18 * jump });
    pose(far, { x: chase - 1.6 * land, y: -chase - 1.6 * land, cx: 13.5, cy: 10.5, turn: -23 * land });
    pose(root, { x: .73 * x, y: .73 * y, turn: 5 * (x + y) - 2.6 * flex });
  };
};

export const BaggageClaim: Drawing = root => {
  const trolley = path(root, "");
  const caseHandle = path(root, "");
  const suitcase = part(root, "rect", { rx: 1 });
  const back = part(root, "ellipse");
  const front = part(root, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const roll = live * wave(t, 2.18);
    const bump = live * wave(t, 1.09, -.11);
    const rattle = live * wave(t, 1.09, -.33);
    const brake = (1 - hold) * (pulse(click, 0, .18, .48) - .38 * pulse(click, .39, .61, .93));
    const bounce = (1 - hold) * pulse(click, .065, .28, .63);
    const grip = 5 - 1.85 * near + 1.24 * y + 2.14 * bump + 3.67 * hold - 1.3 * brake;
    const tilt = .86 * x + .64 * roll + .98 * brake - .73 * near;
    set(trolley, { d: `M22 18H6a2 2 0 0 1-2-2L${4 + tilt} ${grip + 2}a2 2 0 0 0-2-2` });
    const bottom = 14 + .37 * y + .72 * rattle + .53 * hold - .93 * bounce;
    const top = 6 + .56 * y + 1.06 * rattle + 3.18 * hold - .6 * bounce;
    const center = 14.5 + .51 * x - .67 * roll + .98 * brake;
    const width = 13 + 1.07 * hold - .62 * bump;
    set(suitcase, { x: center - width / 2, y: top, width, height: bottom - top });
    const handle = top - 2 + .43 * bump + .42 * hold;
    set(caseHandle, { d: `M${center + 2.5} ${bottom}V${handle}a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2V${bottom}` });
    const skid = 1.77 * brake + .65 * hold;
    const ry = 2 - .3 * brake - .24 * hold;
    set(back, { cx: 9 + 1.5 * roll + skid, cy: 18 + ry, rx: 4 - ry, ry });
    set(front, { cx: 18 + 1.32 * live * wave(t, 2.18, -.09) + .73 * skid, cy: 18 + ry, rx: 4 - ry, ry });
    pose(root, { x: .8 * x + .83 * roll - .85 * brake, y: .71 * y - .53 * bump, turn: 4.6 * x - 3.9 * near + 5 * roll + 8 * brake });
  };
};

export const BallWave: Drawing = root => {
  const sea = path(root, "");
  const stripe = path(root, "M7.757 13.243a2 6 45 1 0 8.486-8.486 2 6 45 1 0-8.486 8.486");
  const ball = part(root, "circle", { cx: 12, cy: 9, r: 6 });
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    // Keep the roll running through a tap. Only the height of the swell gives way.
    const drift = over * wave(t, 2.36);
    const swell = live * wave(t, 1.18, -.17);
    const toss = (1 - hold) * (pulse(click, 0, .2, .47) - .38 * pulse(click, .38, .58, .86));
    const splash = (1 - hold) * (pulse(click, .07, .29, .59) - .39 * pulse(click, .48, .69, 1));
    const dx = 2 * x + 3.7 * drift - 1.25 * toss;
    const dy = -1.1 * near + 1.18 * y - 1.96 * swell + 3.43 * hold - 1.73 * toss;
    const spin = 23 * near + 19 * x + 81 * drift + 19 * over * wave(t, 1.18, -.17) - 16 * hold + 55 * toss - 18 * splash;
    pose(ball, { x: dx, y: dy });
    pose(stripe, { x: dx, y: dy, cy: 9, turn: spin });
    const level = 20 + .63 * y + 1.33 * hold;
    const height = 1 + .51 * near + .72 * swell + 1.55 * splash - .51 * hold;
    const tide = 1.36 * over * wave(t, 1.18, .08) + .66 * x - .78 * splash;
    set(sea, { d: `M2 ${level}c.6 ${.5 * height} 1.2 ${height} ${2.5 + tide} ${height}
      c2.5 0 2.5 ${-2 * height} 5 ${-2 * height}c2.6 0 2.4 ${2 * height} 5 ${2 * height}
      c2.5 0 2.5 ${-2 * height} 5 ${-2 * height}c${(2.5 - tide) * .52} 0 ${(2.5 - tide) * .76} ${.5 * height} ${2.5 - tide} ${height}` });
  };
};
