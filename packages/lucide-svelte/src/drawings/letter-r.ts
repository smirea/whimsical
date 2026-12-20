import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const LetterR: Drawing = root => {
  const leg = path(root, "");
  const coat = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const beat = t / 1.56 % 1;
    const reach = dance * (pulse(beat, .04, .27, .64) - .9 * pulse(beat, .64, .86, 1));
    const hitch = dance * pulse(beat, .31, .51, .8);
    const kick = (1 - hold) * (pulse(click, 0, .154, .48) - .34 * pulse(click, .48, .63, .94));
    const hop = (1 - hold) * (pulse(click, .07, .25, .55) - .4 * pulse(click, .55, .7, .97));
    const stride = near * (1 - over * .7) * (1 - hold) * (1 - kick) + 1.48 * reach + 1.8 * kick;
    const toe = 18 + 2.05 * stride - 3.7 * hold;
    const lift = 1.62 * stride + 1.6 * hold - .34 * kick + 2.6 * dance * pulse(beat, .64, .86, 1);
    const top = 4 + 1.65 * hold - 1.9 * hop + .88 * dance * wave(t, .78, -.11);
    const radius = (12 - top) / 2;
    set(leg, { d: `M10 12Q${14 + .44 * stride + 1.6 * hold - 1.8 * kick} ${16 - lift * .22 + 1.65 * kick} ${toe} ${20 - lift}` });
    set(coat, { d: `M6 12H14a4 ${radius} 0 0 0 0 ${top - 12}H7a1 1 0 0 0-1 1V12L${6 + 2.5 * hitch} ${20 - 2.9 * hitch}` });
    pose(root, { x: .95 * x + 1.45 * dance * wave(t, 1.56, -.22) - .9 * kick,
      y: .82 * y - 1.15 * hitch + .78 * hold, turn: 5 * x - 6 * near + 10 * hitch + 5 * reach + 5.5 * kick });
  };
};

export const LetterSpacing: Drawing = root => {
  const bars = path(root, "");
  const guest = path(root, "M15 14H9M8 16l3.453-7.648a.6.6 0 0 1 1.094.001L16 16");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const beat = t / 2 % 1;
    const left = dance * pulse(beat, 0, .19, .49);
    const right = dance * pulse(beat, .46, .72, 1);
    const recoil = (1 - hold) * (pulse(click, 0, .18, .46) - .28 * pulse(click, .46, .64, .91));
    const space = 1.46 * near * (1 - hold) * (1 - .75 * over) - 1.86 * hold + 2.52 * recoil;
    const push = 2.55 * (right - left);
    const bob = dance * wave(t, 1, -.2);
    set(bars, { d: `M${3 - space - 2.45 * dance * pulse(beat, .08, .26, .56)} ${3 - bob}v18M${21 + space + 2.45 * dance * pulse(beat, .56, .8, 1)} ${3 + bob}v18` });
    pose(guest, { x: push, y: -.88 * bob + hold - 1.95 * recoil,
      turn: 5 * (right - left) + 5 * x * (1 - hold), sy: 1 - .17 * hold, sx: 1 });
    pose(root, { x: .6 * x, y: .93 * y });
  };
};

export const LetterU: Drawing = root => {
  const cup = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const swing = dance * wave(t, 1.88);
    const spread = (1 - hold) * (pulse(click, 0, .17, .48) - .36 * pulse(click, .48, .66, .97));
    const flare = dance * (1.22 + 1.58 * wave(t, .94, -.22)) + 4.1 * spread - 2.95 * hold;
    const tip = near * (1 - hold) * (1 - .78 * over);
    const radius = 6 - 1.55 * hold;
    const rim = 4 + 1.45 * hold + dance * wave(t, .94, .13);
    set(cup, { d: `M${6 - flare - 2 * tip} ${rim + 2 * tip - swing}L${12 - radius} 14a${radius} 6 0 0 0 ${2 * radius} 0L${18 + flare} ${rim + swing}` });
    pose(root, { cx: 12, cy: 7, turn: 19 * swing + 5 * x - 5 * tip - 7 * spread,
      y: .9 * y - 1.1 * swing * swing, x: .8 * x });
  };
};

export const LetterW: Drawing = root => {
  const gulls = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const beat = (1 - hold) * (pulse(click, 0, .15, .43) - .37 * pulse(click, .43, .58, .86));
    const left = dance * wave(t, 1.72);
    const right = dance * wave(t, 1.72, -.12);
    const flap = (wing: number) => 4 + 2.4 * dance + 4.45 * wing + 4.8 * hold - 2.75 * beat;
    const span = (wing: number) => 9 + 2.45 * wing - 2.55 * hold + 1.05 * beat;
    const peak = 11.157 - 3.24 * near * (1 - hold) * (1 - .72 * over) + 1.75 * dance * wave(t, .86, -.19)
      + 1.74 * hold - 2.6 * (1 - hold) * pulse(click, .07, .27, .61);
    const feet = 19.821 + 1.05 * dance * wave(t, 1.72, -.27);
    set(gulls, { d: `M${12 + span(right)} ${flap(right)}L16.206 ${feet}a.25.25 0 0 1-.471.021L12.232 ${peak}a.25.25 0 0 0-.464 0L8.265 ${feet + .021}a.25.25 0 0 1-.47-.021L${12 - span(left)} ${flap(left)}` });
    pose(root, { x: .9 * x, y: 1.2 * y - 1.4 * near * (1 - .55 * over) + .85 * hold, turn: 6 * x + 5 * left });
  };
};

export const LetterX: Drawing = root => {
  const front = path(root, "M18 4 6 20");
  const back = path(root, "M6 4 18 20");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const beat = t / 1.6 % 1;
    const clack = dance * (pulse(beat, 0, .18, .45) + pulse(beat, .48, .61, .91));
    const snap = (1 - hold) * (pulse(click, 0, .16, .44) - .42 * pulse(click, .44, .57, .94));
    const pinch = 17.5 * clack - 5 * dance + 18.5 * hold - 19.5 * snap;
    const slide = 2.68 * near * (1 - hold) * (1 - over * .9) + 2.75 * dance * wave(t, 1.6);
    const reply = 2.5 * dance * wave(t, 1.6, -.18) + 1.6 * snap;
    pose(front, { x: .6 * slide, y: -.8 * slide, turn: -pinch });
    pose(back, { x: .6 * reply, y: .8 * reply, turn: pinch });
    pose(root, { x: .8 * x, y, turn: 8 * x + 12 * dance * wave(t, 1.6, .19) + 4 * snap });
  };
};

export const LetterZ: Drawing = root => {
  const sleeper = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const beat = t / 2.16 % 1;
    const sag = dance * pulse(beat, 0, .74, .87);
    const start = dance * pulse(beat, .74, .87, 1);
    const wake = (1 - hold) * (pulse(click, 0, .15, .4) - .34 * pulse(click, .4, .56, .88));
    const drop = near * (1 - hold) * (1 - .78 * over);
    const shift = -3.7 * sag + 1.25 * start + 1.4 * wake;
    const top = 4 + 4.35 * hold + 3.65 * sag - 1.5 * start - 2.28 * wake;
    const floor = 20 - 3.5 * hold + 1.1 * wake + 1.16 * dance * wave(t, 2.16, -.09);
    const bend = 3.45 * sag - 1.45 * start - 2.4 * wake;
    set(sleeper, { d: `M${6 + shift} ${top + 3.28 * drop + 1.85 * sag}L${17.5 + shift} ${top}a.5.5 0 0 1 .387.817Q${12 + shift / 2 + bend} ${(top + floor) / 2 + bend} 6.114 ${floor - .817}a.5.5 0 0 0 .387.817H18` });
    pose(root, { x: x + .75 * dance * wave(t, 2.16, -.04), y: .8 * y + .88 * drop, turn: 5 * x - 4 * drop + 5.5 * dance * wave(t, 1.08, .13) });
  };
};

export const MirrorRectangular: Drawing = root => {
  const glass = part(root, "rect", { x: 4, y: 2, width: 16, height: 20, rx: 2 });
  const short = path(root, "");
  const long = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const sweep = dance * wave(t, 2.04, -.16);
    const first = (1 - hold) * pulse(click, 0, .14, .34);
    const second = (1 - hold) * pulse(click, .29, .46, .78);
    const gleam = first + .8 * second;
    const slide = near * (1 - hold) * (1 - .8 * over) * (1 - gleam) + 1.32 * sweep;
    const lift = 2.9 * slide + 1.82 * hold + .25 * y + 2.85 * first - 1.2 * second;
    // Shorten the reflection at the edges, keeping both slashes parallel.
    const length = 4 - .95 * dance - .66 * Math.abs(slide) - 2 * hold + .78 * gleam;
    const spark = 1.5 - .34 * dance + .28 * sweep - .58 * hold + .58 * gleam;
    set(glass, { y: 2 + 2 * hold, height: 20 - 4 * hold });
    set(long, { d: `M${12 + length} ${11 - length}L${12 - length} ${11 + length}` });
    set(short, { d: `M${9.5 + spark} ${7.5 - spark}L${9.5 - spark} ${7.5 + spark}` });
    // The top edge comes down on a half press. Let the long streak trail behind.
    const top = Math.max(lift, spark - 2.15 + 2 * hold);
    pose(short, { x: slide, y: top });
    pose(long, { x: slide, y: Math.max(lift, top - .95) });
    pose(root, { x: .74 * x, y: .66 * y, turn: (1 - hold) * (5 * x - 5 * near) + 13 * dance * wave(t, 2.04, -.37) + 6 * (first - second) });
  };
};

export const MirrorRound: Drawing = root => {
  const stand = path(root, "");
  const head = part(root, "g");
  const rim = part(head, "ellipse", { cx: 12, cy: 10, ry: 8 });
  const glint = path(head, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const swivel = dance * wave(t, 1.8);
    const bob = (1 - hold) * (pulse(click, 0, .19, .48) - .48 * pulse(click, .48, .64, .91));
    const wink = (1 - hold) * pulse(click, .08, .25, .5);
    const face = (1 - hold) * near * (1 - over * .77);
    const turn = 1.72 * face + 1.76 * swivel * swivel;
    const radius = 8 - turn + .6 * hold;
    const lean = 1.5 * x + 2.78 * swivel;
    const duck = 2.36 * hold - 1.92 * bob + .59 * y + .82 * dance * wave(t, .9, -.17);
    const rock = 1.32 * dance * wave(t, 1.8, -.1) + .7 * x - bob;
    set(stand, { d: `M${12 + lean} ${18 + duck - hold}L12 22M7 ${22 - rock}L17 ${22 + rock}` });
    set(rim, { rx: radius, ry: 8 - hold });
    const narrow = turn / 2.16;
    const drift = .45 * face + .5 * swivel;
    const cut = (2.75 - .68 * hold - .74 * narrow) * (1 - .89 * wink);
    const shortX = 9.3 + 1.1 * narrow;
    const shortY = 7.3 + .45 * hold;
    const longX = 12.25 + .24 * narrow;
    const longY = 10.25 + .58 * narrow + .35 * hold;
    set(glint, { d: `M${shortX + .7} ${shortY - .7}l-1.4 1.4M${longX + cut} ${longY - cut}l${-2 * cut} ${2 * cut}` });
    pose(glint, { y: drift });
    pose(head, { x: lean, y: duck });
  };
};

export const MouseLeft: Drawing = root => {
  const shell = path(root, "M5 10v5a7 7 0 0 0 14 0V9c0-3.527-2.608-6.515-6-7");
  const wheel = path(root, "M12 7.318V10");
  const ear = part(root, "circle", { cx: 7, cy: 4, r: 2 });
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const beat = t / 1.86 % 1;
    const listen = dance * (pulse(beat, 0, .097, .2) + .86 * pulse(beat, .2, .31, .46));
    const creep = dance * pulse(beat, .28, .71, 1);
    const run = (1 - hold) * (pulse(click, 0, .2, .51) - .39 * pulse(click, .51, .66, .93));
    const perk = near * (1 - hold) * (1 - .76 * over);
    pose(ear, { x: -1.48 * perk - 2.4 * listen - .86 * run + .7 * hold,
      y: -1.52 * perk - 1.45 * listen + 1.83 * hold - .8 * run });
    pose(shell, { y: 1.26 * hold, sy: 1 - .105 * hold, sx: 1, cy: 10 });
    pose(wheel, { y: 1.44 * hold + .78 * dance * wave(t, .93) - .86 * run });
    pose(root, { x: .95 * x - 2.94 * creep + 2.96 * run, y: .73 * y + .72 * dance * wave(t, .62) + .56 * perk,
      turn: 5.5 * x - 6 * perk - 7 * creep + 4 * listen + 8 * run });
  };
};

export const MouseOff: Drawing = root => {
  const mouse = part(root, "g");
  const back = path(mouse, "M12 6v.343M19 13.343V9A7 7 0 0 0 8.56 2.902");
  const belly = path(mouse, "M18.218 18.218A7 7 0 0 1 5 15V9a7 7 0 0 1 .782-3.218");
  const blanket = path(root, "M22 22 2 2");
  return ({ near, x, y, t, over, hold, click }) => {
    const dance = loop(over, hold, click);
    const breath = dance * wave(t, 2.46);
    const shrug = (1 - hold) * (pulse(click, 0, .18, .49) - .36 * pulse(click, .49, .65, .98));
    const sink = near * (1 - hold) * (1 - .76 * over);
    const rock = 9.4 * dance * wave(t, 2.46, -.21) - 6 * sink + 10 * shrug;
    pose(back, { x: .55 * breath + .85 * shrug, y: -.82 * breath - .86 * shrug, turn: -.33 * rock });
    pose(belly, { sx: 1 + .062 * breath });
    const width = 1 - .16 * hold, height = 1 - .24 * hold;
    pose(mouse, { sx: width, sy: height });
    // Shorten the blanket along the belly seam without changing the pen.
    const reach = 10 - 1.2 * sink - .7 * breath + .9 * shrug - 1.2 * hold;
    const drop = reach * height / width;
    set(blanket, { d: `M${12 + reach} ${12 + drop}L${12 - reach} ${12 - drop}` });
    pose(root, { x: .94 * x - 1.04 * dance * wave(t, 2.46, .18), y: .8 * y + 1.24 * sink + 1.58 * hold - 1.13 * breath - shrug,
      turn: 4 * x + rock + 9 * hold });
  };
};
