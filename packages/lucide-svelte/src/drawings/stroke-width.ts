import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

export const StrokeWidth: Drawing = root => {
  const fine = path(root, "");
  const middle = part(root, "rect", { rx: 1 });
  const heavy = part(root, "rect", { rx: 1 });

  return ({ near, x, y, over, hold, click, t }) => {
    const live = play(over, hold, click);
    const boast = live * (.5 + .5 * wave(t, 1.8, -.1));
    const grumble = live * wave(t, 1.8, -.34);
    const shake = live * wave(t, .9, -.15);
    const snap = (1 - hold) * (pulse(click, 0, .16, .39) - .54 * pulse(click, .3, .46, .66) + .23 * pulse(click, .6, .74, 1));
    const lift = 2.06 * hold + .72 * y;
    // Scale the caller's pen about the headline and compensate its length.
    const weight = 1 + .38 * near + .66 * boast - .43 * hold + .43 * snap;
    const half = (8.75 - 1.25 * near + 3.15 * boast + 1.6 * snap) / weight;
    const bend = (1.7 * near + 1.35 * boast + 3.9 * snap - 1.6 * hold) / weight;
    set(fine, { d: `M${12 - half} 3Q12 ${3 - bend} ${12 + half} 3` });
    pose(fine, { x: 1.35 * x, y: lift + .44 * near, cy: 3, sx: weight, turn: 3 * x + 2 * shake });

    const width = 18 - 2.2 * boast + 2.5 * hold + .95 * grumble;
    set(middle, { x: 12 - width / 2 - x, y: 7 + .31 * near + .72 * y + 1.42 * hold + .53 * boast,
      width, height: 4 - .68 * boast - .77 * hold + .38 * snap });
    const base = 18 - 1.7 * grumble + 2 * hold;
    set(heavy, { x: 12 - base / 2 + .8 * x + 1.7 * shake, y: 15 + .7 * y + .63 * grumble + .76 * near + .42 * shake + .23 * hold,
      width: base, height: 6 - 1.6 * hold - .8 * grumble - .43 * near });
    pose(heavy, { cy: 18, turn: -2.3 * x + 4 * grumble - 4 * (1 - hold) * pulse(click, .15, .35, .72) });
  };
};

// Each end keeps its own bite. The usher can slip the two ends vertically
// past one another along the diagonal tear.
function ticket(root: SVGGElement) {
  const paper = path(root, "");
  return (width: number, height: number, left: number, right: number, slip = 0) => {
    const l = 12 - width, r = 12 + width;
    const top = 12 - height, bottom = 12 + height;
    set(paper, { d: `M${l} ${9 - slip}a${left} 3 0 0 1 0 6V${bottom - 2 - slip}a2 2 0 0 0 2 2
      H${8 + slip}l${-2 * slip} ${2 * slip}H${r - 2}a2 2 0 0 0 2-2V${15 + slip}a${right} 3 0 0 1 0-6
      V${top + 2 + slip}a2 2 0 0 0-2-2H${16 - slip}l${2 * slip} ${-2 * slip}H${l + 2}a2 2 0 0 0-2 2Z` });
  };
}

export const TicketMinus: Drawing = root => {
  const paper = ticket(root);
  const minus = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const slip = live * wave(t, 1.72);
    const wince = live * wave(t, .86, -.31);
    const punch = (1 - hold) * (pulse(click, 0, .18, .45) - .37 * pulse(click, .36, .52, .9));
    const narrow = .68 * near + .82 * wince + 1.13 * hold - .86 * punch;
    const bite = 3 - .72 * near - .78 * wince - .66 * hold;
    paper(10 - narrow, 7 - 1.36 * hold + .68 * wince, bite + .95 * slip, bite - .95 * slip);
    pose(root, { x: .94 * x - .63 * slip, y: 1.24 * y + .86 * live * wave(t, 1.72, -.21), turn: 6 * x - 6 * slip });
    const span = 3 - .96 * near - .34 * hold + 1.57 * punch + .36 * wince;
    const center = 12 + .53 * x + 2.41 * slip;
    set(minus, { d: `M${center - span} ${12 + .95 * y}h${2 * span}` });
  };
};

export const TicketPlus: Drawing = root => {
  const paper = ticket(root);
  const plus = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const flourish = live * wave(t, 1.92);
    const wink = live * wave(t, .96, -.18);
    const toss = (1 - hold) * (pulse(click, 0, .2, .49) - .28 * pulse(click, .42, .61, .95));
    const puff = .72 * near + .99 * wink + 1.07 * toss;
    const bite = 3 - .34 * near - .65 * toss - .6 * hold;
    paper(10 + .62 * wink - .78 * hold, 7 + puff - 1.44 * hold, bite - .8 * flourish, bite + .8 * flourish);
    const bank = 5 * x - 7 * flourish;
    pose(root, { x: .91 * x + .61 * flourish, y: 1.11 * y + .77 * live * wave(t, .96, .08), turn: bank });
    const arm = 3 + .27 * near + .45 * wink + 1.03 * toss;
    const stem = arm - 1.03 * hold;
    set(plus, { d: `M${12 - arm} 12h${2 * arm}M12 ${12 - stem}v${2 * stem}` });
    // The hat tips against the paper, always within a fifth of a quarter turn.
    pose(plus, { turn: 6 * x + 5 * near + 7 * flourish - 13 * toss - bank, y: .47 * y - .72 * flourish });
  };
};

export const TicketSlash: Drawing = root => {
  const paper = ticket(root);
  const slash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const rip = live * (.5 + .5 * wave(t, 1.66, -.28));
    const sweep = live * wave(t, 1.66, .05);
    const clap = (1 - hold) * (pulse(click, 0, .16, .39) - .4 * pulse(click, .34, .52, .9));
    // Slide along the cut in one direction so the edges never double back.
    const split = Math.max(0, .42 * near + .68 * rip + .52 * hold - .94 * clap);
    paper(10 - .82 * hold + .45 * sweep, 7 + 1.46 * near - 1.27 * hold + .46 * sweep, 3, 3, -split);
    pose(root, { x: 1.02 * x + .65 * sweep, y: 1.12 * y + .84 * live * wave(t, .83), turn: 4 * x - 4 * sweep });
    const run = 2.5 + .26 * near + .29 * sweep - .93 * hold + .51 * clap;
    const draw = .24 * (x - y) + .84 * sweep;
    set(slash, { d: `M${12 - run + draw} ${12 + run - draw}l${2 * run} ${-2 * run}` });
  };
};

export const TicketX: Drawing = root => {
  const paper = ticket(root);
  const cross = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const snip = live * wave(t, .84, -.12);
    const switchArm = live * wave(t, 1.68, .12);
    const recoil = live * wave(t, .84, -.31);
    const spring = (1 - hold) * (pulse(click, 0, .17, .42) - .31 * pulse(click, .34, .54, .93));
    paper(10 + .68 * recoil - 1.1 * hold, 7 + .84 * near - .6 * hold + .63 * snip,
      3 - .44 * near + .58 * switchArm, 3 - .44 * near - .58 * switchArm);
    pose(root, { x: 1.06 * x + 1.34 * recoil, y: 1.12 * y + .7 * switchArm, turn: 4 * x - 5 * switchArm });
    const dx = 2.5 - .31 * near + .55 * snip - .41 * hold + .96 * spring;
    const dy = 2.5 + .39 * near - .34 * snip + .34 * spring;
    const a = 1 + .18 * switchArm, b = 1 - .18 * switchArm;
    set(cross, { d: `M${12 - a * dx} ${12 + a * dy}l${2 * a * dx} ${-2 * a * dy}
      M${12 - b * dx} ${12 - b * dy}l${2 * b * dx} ${2 * b * dy}` });
  };
};

export const TrashLeaf: Drawing = root => {
  const bin = path(root, "");
  const lid = path(root, "M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2");
  const leaf = part(root, "g");
  const vein = path(leaf, "");
  path(leaf, "M17 22a4 4 0 0 1-.847-7.91c2.723-.587 3.621-.885 4.568-1.996a.253.253 0 0 1 .426.053c.46 1.067.853 2.459.853 4.353 0 3-2.239 5.5-5 5.5");

  return ({ near, x, y, over, hold, click, t }) => {
    const live = play(over, hold, click);
    const breeze = live * wave(t, 2.08);
    const nod = live * wave(t, 2.08, -.19);
    const rustle = live * wave(t, 1.04, -.14);
    const hop = (1 - hold) * (pulse(click, 0, .18, .46) - .34 * pulse(click, .38, .58, .91));
    const sprout = (1 - hold) * pulse(click, .09, .31, .79);
    const dip = 2.06 * hold + .92 * rustle;
    const tilt = 5.6 * x + 7.8 * nod - 6 * hop;
    const rim = 7 * Math.tan(tilt * Math.PI / 180);
    pose(root, { x: .65 * x, y: .79 * y, turn: -3.2 * x + 4.4 * nod });
    pose(lid, { cy: 6, turn: tilt, y: dip - 1.69 * hop });
    set(bin, { d: `M10 ${11 + dip}v${3.123 - hold}M14 ${11 + .78 * dip - .23 * near}h.01
      M19 ${6 + dip + rim}v${2.483 - .86 * hold - .5 * sprout + .35 * breeze}
      M8 22H7a2 2 0 0 1-2-2V${6 + dip - rim}` });
    pose(leaf, { cx: 17, cy: 18, x: .62 * near + .27 * breeze, y: .52 * hold - .53 * sprout + .55 * rustle,
      turn: 7 * near + 7 * x + 16 * breeze + 18 * hold - 9 * sprout,
      sx: 1 + .09 * near + .095 * rustle - .22 * hold, sy: 1 + .08 * near - .27 * hold + .09 * sprout });
    set(vein, { d: `M12 22c0-1.333.84-2.382 2.31-2.667 1.1-.213 2.236-.889 ${2.69 + .45 * nod} ${-1.333 + .76 * nod - .51 * sprout}` });
  };
};

export const TrashOff: Drawing = root => {
  const bin = path(root, "");
  const handle = path(root, "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-1.576.768");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const shake = live * wave(t, 1.58);
    const rattle = live * wave(t, .79, .16);
    const knock = live * wave(t, 1.58 / 4, -.07);
    const twang = (1 - hold) * (pulse(click, 0, .15, .37) - .57 * pulse(click, .28, .45, .64) + .26 * pulse(click, .56, .71, 1));
    const top = 6 + 2.21 * hold + .53 * near + .54 * rattle + .36 * knock;
    const tip = .57 * x + .92 * shake;
    const side = 19 - 1.38 * hold;
    const left = 24 - side;
    const base = 22 - hold;
    const start = top + tip;
    const catchX = 6 + .81 * hold + .24 * tip;
    const stop = top - .57 * tip;
    pose(root, { x: .93 * x + 1.02 * shake, y: .93 * y + .58 * rattle, turn: -4 * x + 4 * rattle });
    pose(handle, { x: .47 * hold - .65 * tip, y: stop - 6, cy: 6, cx: 16, turn: -4 * rattle });
    // Keep both short ribs rooted on the vibrating bar.
    const bow = .65 * near + 3.42 * twang + .51 * rattle;
    const rib = (u: number, inset: number) => {
      const offset = 2 * u * (1 - u) * bow;
      return `M${catchX + (side - catchX) * u - offset} ${start + (side - start) * u + offset + inset}`;
    };
    set(bin, { d: `M${left - 2} ${start}H${catchX}M${side + 2} ${stop}H${11.656 + .47 * hold}
      M${side} ${stop}V${13.344 - hold + .58 * rattle}
      M${left} ${start}V${base - 2}a2 2 0 0 0 2 2H${side - 2}a2 2 0 0 0 2-2V${side}
      ${rib(4 / 13, 1)}V${17 - .52 * hold}${rib(8 / 13, 0)}V${17 - .52 * hold}` });
    set(bar, { d: `M${2 - .9 * x} ${2 - .91 * y}L${catchX} ${start}Q${(catchX + side) / 2 - bow} ${(start + side) / 2 + bow} ${side} ${side}L22 22` });
  };
};

export const TriangleRight: Drawing = root => {
  const wedge = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const live = play(over, hold, click);
    const climb = live * wave(t, 2.04, .06);
    const glide = live * wave(t, 2.04, -.17);
    const runout = live * wave(t, 2.04, -.36);
    const jump = (1 - hold) * (pulse(click, 0, .19, .46) - .45 * pulse(click, .36, .55, .78) + .13 * pulse(click, .68, .8, 1));
    const snow = (1 - hold) * pulse(click, .12, .36, .77);
    const peak = 22 - 2.03 * near + 2.18 * x - 2.47 * climb - 1.44 * jump;
    const top = 5 - .69 * near + 1.9 * y - 2.58 * climb + 5.58 * hold - 3.16 * jump;
    const toe = 2.6 + 1.07 * x + .86 * live + 1.62 * runout - .96 * hold;
    const base = 20 + .73 * y - .61 * near + 1.24 * hold + .76 * runout + .54 * live * wave(t, 1.02, -.13);
    const trough = 1.18 * near + (3.58 - 1.22 * glide) * glide + 2.42 * snow - 1.93 * hold;
    // The belly of the slope travels downhill while the heel bears the load.
    const u = .5 + .16 * glide - .14 * runout + .1 * snow;
    const end = peak - 1.6;
    const y0 = base - 1.3, y1 = top - .7;
    set(wedge, { d: `M22 ${base - 2}a2 2 0 0 1-2 2H${toe + .4}c-1.1 0-1.3-.6-.4-1.3
      Q${toe + (end - toe) * u} ${y0 + (y1 - y0) * u + trough} ${end} ${y1}
      c.9-.7 1.6-.4 1.6.7Q${(22 + peak) / 2 + 1.72 * glide} ${(top + base - 2) / 2} 22 ${base - 2}Z` });
  };
};

export const TvMinimal: Drawing = root => {
  const screen = path(root, "");
  const foot = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const live = play(over, hold, click);
    const sweep = live * wave(t, 2.24);
    const step = live * wave(t, 2.24, -.12);
    const bow = live * wave(t, 1.12, -.36);
    const skid = (1 - hold) * (pulse(click, 0, .18, .46) - .53 * pulse(click, .36, .56, .93));
    const catchUp = (1 - hold) * pulse(click, .12, .33, .73);
    const lean = 2.41 * x + 3.21 * sweep + 2.24 * skid;
    const bottom = 17 + .78 * y - .76 * near - .38 * bow - 1.92 * catchUp;
    const top = 3 + .8 * y + 1.16 * near + 4.07 * hold + 1.64 * bow - 1.29 * catchUp;
    const bend = 1.24 * near + 2.47 * bow + 1.79 * hold;
    const width = 10 - .88 * near + .84 * hold + .67 * bow;
    const l = 12 - width, r = 12 + width;
    // The top crosses the map first. The lower corners lag behind the sweep.
    set(screen, { d: `M${l + 2 + lean} ${top}q${width - 2} ${bend} ${2 * width - 4} 0
      a2 2 0 0 1 2 2L${r} ${bottom - 2}a2 2 0 0 1-2 2Q12 ${bottom + .51 * bend} ${l + 2} ${bottom}
      a2 2 0 0 1-2-2L${l + lean} ${top + 2}a2 2 0 0 1 2-2Z` });
    pose(screen, { x: -.29 * lean, turn: 3.44 * x + 5.17 * step, cy: bottom });
    const heel = 12 - 2.37 * x - 3.76 * step - 4.73 * skid;
    const reach = 5 + .83 * bow + 1.7 * hold + .87 * catchUp;
    set(foot, { d: `M${heel - reach} 21h${2 * reach}` });
    pose(foot, { cx: heel, cy: 21, turn: 2 * x + 4 * sweep + 6 * skid, y: .78 * y - .11 * bow + .92 * hold });
  };
};

export const UtilityPole: Drawing = root => {
  const post = path(root, "");
  const arm = part(root, "g");
  path(arm, "M2 5h20");
  const birds = [3, 7, 17, 21].map(cx => ({ cx, pin: path(arm, "") }));
  const braces = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const seesaw = live * wave(t, 2, -.08);
    const flutter = live * wave(t, 1, -.28);
    const toss = (1 - hold) * (pulse(click, 0, .18, .42) - .47 * pulse(click, .32, .52, .78) + .17 * pulse(click, .67, .8, 1));
    const top = 5 + .28 * near + .98 * y + 1.13 * live + .83 * flutter + 3.18 * hold - .96 * toss;
    const angle = 7 * x + 11 * seesaw + 7 * toss;
    const lean = 1.54 * x + .91 * seesaw;
    const joint = 12 + 1.17 * y - .38 * near + 1.7 * live + 2.79 * hold + 1.47 * flutter + 1.12 * toss;
    const rise = 7 * Math.sin(angle * Math.PI / 180);
    const reach = 7 * Math.cos(angle * Math.PI / 180);
    set(post, { d: `M12 ${top - 3}V22` });
    pose(root, { x: lean });
    pose(arm, { cy: 5, y: top - 5, turn: angle });
    for (const [i, { cx, pin }] of birds.entries()) {
      const hop = live * (.5 + .5 * wave(t, 2, .19 - i / 4)) ** 5;
      const twitch = 1.2 * near - .59 * live + 2.66 * hop - .42 * toss - 1.43 * hold;
      set(pin, { d: `M${cx} 5l${.62 * x + (i % 2 ? 1 : -1) * (.38 * near + .5 * hop)} ${-2 - twitch}` });
    }
    const flex = 1.28 * flutter - .96 * (near - live) + .38 * hold - 1.64 * toss;
    set(braces, { d: `M${12 - reach} ${top - rise}Q8.5 ${(top - rise + joint) / 2 + flex} 12 ${joint}
      Q15.5 ${(top + rise + joint) / 2 + flex} ${12 + reach} ${top + rise}` });
  };
};
