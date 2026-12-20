import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .36, 1));
}

export const BeachBall: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const stripe = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    // Keep rolling under the hand. The stripe and the rim share both poles.
    const roll = over * wave(t, 2.08);
    const bounce = over * wave(t, 1.04, -.17);
    const flip = remainingTurn(hold) * (86 * pulse(click, 0, .26, .68) - 13 * pulse(click, .6, .76, 1));
    const hop = (1 - hold) * (pulse(click, 0, .16, .36) - .43 * pulse(click, .3, .48, .78));
    const flat = .21 * hold + .081 * bounce - .086 * hop;
    pose(root, { x: 1.12 * x + 1.68 * roll, y: y + 1.5 * flat + 1.25 * hold - 1.86 * hop,
      sx: 1 + .52 * flat, sy: 1 - flat });
    const width = 4 + .92 * near + 1.65 * over * wave(t, 1.04, .13) - .92 * hold + .84 * hop;
    set(stripe, { d: `M19.07 4.93A10 ${width} 135 0 0 4.93 19.07 10 ${width} 135 0 0 19.07 4.93` });
    pose(stripe, { turn: 25 * near + 13 * x + 9 * y + 62 * over * wave(t, 2.08, .08) + flip });
  };
};

export const BeanOff: Drawing = root => {
  const bean = part(root, "g");
  path(bean, "M9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22a13.96 13.96 0 0 0 9.9-4.1M10.75 5.093A6 6 0 0 1 22 8c0 2.411-.61 4.68-1.683 6.66");
  const dimple = path(bean, "");
  const ruler = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const peek = live * wave(t, 1.83, -.34);
    const curl = live * wave(t, 1.83, .03);
    const slap = (1 - hold) * (pulse(click, 0, .14, .33) - .46 * pulse(click, .26, .44, .73));
    const flinch = (1 - hold) * pulse(click, .06, .24, .55);
    pose(root, { x: .72 * x, y: .72 * y, turn: -5 * near + 4 * x - 7 * curl + 8 * slap });
    const hide = .1 * near + .087 * curl + .17 * hold + .09 * flinch;
    const slide = -.74 * near + 1.65 * peek + .7 * hold - 1.4 * flinch;
    pose(bean, { x: slide, y: slide, sx: 1 - hide });
    const r = 4 - .27 * near - .29 * hold - .39 * live * wave(t, 1.83, -.1);
    set(dimple, { d: `M5.341 10.62A${r} ${r} 0 0 0 11.828 11.828M10.62 5.341a4 4 0 0 1 2.039 2.04` });
    const shield = 1.43 * live * wave(t, 1.83, -.19) + 2.4 * slap;
    set(ruler, { d: `M${2 + shield} ${2 + shield}L${22 + .63 * shield} ${22 + .63 * shield}` });
  };
};

export const BedDouble: Drawing = root => {
  const pillows = path(root, "");
  const quilt = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const steal = live * wave(t, 1.96);
    const tug = live * wave(t, 1.96, -.14);
    const sink = live * wave(t, .98, -.23);
    const left = (1 - hold) * (pulse(click, 0, .145, .43) - .36 * pulse(click, .37, .54, .8));
    const right = (1 - hold) * (pulse(click, .08, .27, .58) - .32 * pulse(click, .49, .68, .92));
    const seam = 12 + 1.36 * near + 1.21 * x + 2.28 * tug - 1.55 * hold + 1.62 * (left - right);
    const middle = 4 - .85 * near + .56 * y + 1.84 * hold - .8 * (left + right) + .69 * sink;
    const a = middle - 1.24 * steal - 1.26 * left;
    const b = middle + 1.24 * steal - 1.26 * right;
    const edge = 10 + .75 * y + 1.41 * hold + .75 * sink - .65 * (left + right);
    const sag = .68 * near + 2.18 * hold - .85 * sink - .71 * right;
    const ratio = (seam - 4) / 16;
    const foot = edge + 4 * ratio * (1 - ratio) * sag;
    set(pillows, { d: `M4 ${edge}V${a + 2}a2 2 0 0 1 2-2Q${seam - 1} ${a} ${seam} ${middle}Q${seam + 1} ${b} 18 ${b}a2 2 0 0 1 2 2V${edge}M${seam} ${middle}V${foot}` });
    set(quilt, { d: `M2 20V${edge + 2}a2 2 0 0 1 2-2Q12 ${edge + 2 * sag} 20 ${edge}a2 2 0 0 1 2 2V20M2 18Q12 ${18 + sag} 22 18` });
    pose(root, { x: .79 * x - .7 * steal, y: .42 * y, turn: 2.5 * x + 3.7 * tug });
  };
};

export const BedSingle: Drawing = root => {
  const crown = path(root, "");
  const sheet = path(root, "");
  const frame = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const fluff = live * wave(t, 2.36, -.11);
    const breath = live * wave(t, 2.36, -.29);
    const dip = live * wave(t, 1.18, .1);
    const kick = (1 - hold) * (pulse(click, 0, .16, .38) - .3 * pulse(click, .31, .49, .77));
    const leap = (1 - hold) * (pulse(click, .04, .24, .52) - .26 * pulse(click, .45, .62, .9));
    const top = 4 - 1.46 * near - 1.43 * fluff + 3 * hold + .52 * y + .52 * kick;
    const edge = 10 + y - 1.22 * breath + 2.71 * hold - 1.1 * leap;
    const bow = 1.45 * near + 1.42 * fluff - 2.53 * hold;
    const lean = 1.62 * x + .95 * live * wave(t, 2.36, .15);
    set(crown, { d: `M5 ${edge}L${5 + lean} ${top + 2}a2 2 0 0 1 2-2Q${12 + lean} ${top - bow} ${17 + lean} ${top}a2 2 0 0 1 2 2L19 ${edge}` });
    const rail = 18 + 1.08 * dip + 1.22 * hold - 1.88 * leap;
    const foot = rail + 2 + 2.65 * kick - .72 * hold;
    set(sheet, { d: `M3 ${rail}V${edge + 2}a2 2 0 0 1 2-2Q12 ${edge - 2 * breath + 1.6 * hold} 19 ${edge}a2 2 0 0 1 2 2V${rail}` });
    set(frame, { d: `M${3 - 1.66 * kick} ${foot}L3 ${rail}Q12 ${rail + 1.45 * dip} 21 ${rail}L${21 + 1.66 * kick} ${foot}` });
    pose(root, { x: .6 * x, y: .5 * y, turn: 2.2 * x - 2.5 * dip });
  };
};

export const BeefOff: Drawing = root => {
  const steak = part(root, "g");
  const fat = path(steak, "M11.771 6.109a2.5 2.5 0 0 1 3.12 3.12");
  path(steak, "M17.852 12.185a6.5 6.5 0 0 0-9.035-9.04M18.5 6l2.19 4.5a6.48 6.48 0 0 1-.139 4.393");
  const edge = path(steak, "");
  const chalk = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const twitch = live * wave(t, .82, .14);
    const recoil = live * wave(t, 1.64, .03);
    const push = live * wave(t, 1.64, -.21);
    const hit = (1 - hold) * (pulse(click, 0, .17, .36) - .57 * pulse(click, .29, .48, .76) + .2 * pulse(click, .67, .8, 1));
    const wobble = (1 - hold) * pulse(click, .09, .29, .65);
    pose(root, { turn: 4.7 * near + 3.9 * x + 5.6 * push - 11 * hit, x: .86 * x, y: .9 * y + .92 * push - 1.2 * hit });
    pose(steak, { sx: 1 - .17 * hold - .061 * recoil - .06 * near + .056 * wobble });
    pose(fat, { cx: 13.33, cy: 7.67, turn: 21 * twitch - 12 * wobble, x: .52 * twitch, y: .52 * twitch });
    const bend = .8 * near + 1.42 * recoil - 1.2 * wobble;
    set(edge, { d: `M18.013 18.013C15.029 ${20.349 - bend} 10.831 ${22 - bend} 7 ${22 - bend}a3 3 0 0 1-2.68-1.66L2.4 ${16.5 - bend}M6.355 6.37a7 7 0 0 0-.075.23c-1.1 3.13-.78 3.9-3.18 ${6.08 - bend}A3 3 0 0 0 5 ${18 - bend}C8.356 ${18 - bend} 11.993 ${16.733 - bend} 14.85 14.849` });
    const swipe = 1.08 * near + 1.13 * push - 2.4 * hit;
    set(chalk, { d: `M${2 + swipe} ${2 + swipe}L${22 + .44 * swipe} ${22 + .44 * swipe}` });
  };
};

export const BeerOff: Drawing = root => {
  const mug = path(root, "");
  const ear = path(root, "M17 11h1a3 3 0 0 1 2.745 4.211");
  const froth = path(root, "");
  const cap = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const rise = live * wave(t, 2.14);
    const pop = live * wave(t, 1.07, .045);
    const capDown = live * wave(t, 2.14, -.21);
    const shake = live * wave(t, 2.14 / 3, .12);
    const swing = (1 - hold) * (pulse(click, 0, .18, .43) - .23 * pulse(click, .34, .51, .72) + .24 * pulse(click, .59, .77, 1));
    const fizz = (1 - hold) * (pulse(click, .06, .27, .52) - .35 * pulse(click, .43, .64, .94));
    pose(root, { x: .91 * x, y: .74 * y + .87 * capDown + .53 * pop, turn: 4.8 * x - 4 * near + 4.6 * capDown - 5 * swing });
    const base = 22 - 1.38 * hold + .97 * capDown - 1.2 * swing;
    set(mug, { d: `M5 8V${base - 2}a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V17M17 11.47V8M13 13V${base - 4}M9 14.6V${base - 4}` });
    pose(ear, { cx: 17, cy: 11, turn: -9 * near - 10 * shake - 28 * swing + 7 * hold, sx: 1 + .12 * shake + .12 * swing });
    const crown = 2 - 1.51 * near - 1.49 * rise + 3.04 * hold - 1.35 * fizz;
    const lobe = 3 - .75 * near - 1.25 * pop + 1.88 * hold - 1.1 * fizz;
    const r = (8 - lobe) / 2;
    const lip = 2.5 - .18 * near - .15 * pop + .51 * hold;
    set(froth, { d: `M7.536 7.535C6.766 7.649 6.154 8 5.5 8A${lip} ${lip} 0 0 1 3.732 3.732M8.727 3.204C9.306 2.767 9.885 ${crown} 11 ${crown}C12.56 ${crown} 13 ${lobe + .5} 14 ${lobe + .5}S15.72 ${lobe} 16.5 ${lobe}a${r} ${r} 0 1 1 0 ${2 * r}c-.78 0-1.5-.5-2.5-.5a3.2 3.2 0 0 0-.842.12` });
    const tip = 2 + 1.95 * capDown - 1.4 * fizz;
    set(cap, { d: `M${tip} ${tip}L22 22` });
  };
};

export const BicepsFlexed: Drawing = root => {
  const arm = path(root, "");
  const fist = path(root, "M10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1");
  const crease = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const wind = live * wave(t, 2.02, .17);
    const pump = live * wave(t, 1.01, -.12);
    const vein = live * wave(t, 1.01, -.27);
    const pop = (1 - hold) * (pulse(click, 0, .145, .37) - .39 * pulse(click, .31, .48, .66) + .28 * pulse(click, .56, .73, 1));
    const clench = (1 - hold) * pulse(click, .06, .24, .54);
    const flex = 1.64 * near + 1.74 * pump + .65 * wind - 3.44 * hold + 2.34 * pop;
    const lift = .72 * vein + .79 * clench - .62 * hold;
    const high = 15 - lift;
    const radius = 5 + flex;
    const swell = .21 * flex;
    const dx = .88 * x + .62 * near + 1.32 * wind - 2.96 * hold + .64 * clench - .55 * Math.max(0, flex);
    const dy = .63 * y - .25 * near + .42 * wind + 1.65 * hold - 1.36 * clench;
    const turn = 14 * near + 24 * wind + 6 * x - 33 * hold + 18 * clench;
    pose(fist, { cx: 10, cy: 2, x: dx, y: dy, turn });
    // Follow the knuckles around the wrist with the inner edge of the forearm.
    const rad = turn * Math.PI / 180;
    const wristX = 10 + dx - .036 * Math.cos(rad) - 4.825 * Math.sin(rad);
    const wristY = 2 + dy - .036 * Math.sin(rad) + 4.825 * Math.cos(rad);
    set(arm, { d: `M${12.409 + swell} ${high - .3966 * radius}A5 ${radius} 0 0 1 ${22 + swell} ${high}C${22 + swell} ${high + 3.866} 18 22 13 22c-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 ${2 + dy} ${10 + dx} ${2 + dy}` });
    const tuck = lift + .3966 * flex;
    set(crease, { d: `M${15 + swell} ${14 - tuck}a${5 + swell} 5 0 0 0${-7.584 - swell} 2M${wristX} ${wristY}C${wristX - 1.945} ${wristY + 1.152} ${9.5 + vein} ${13 - tuck} 8 ${15 - tuck}` });
    pose(root, { x: .68 * x, y: .61 * y, turn: -4 * near + 3 * x - 3.8 * vein + 4 * hold - 5 * pop });
  };
};

export const BigWave: Drawing = root => {
  const foam = path(root, "");
  const swell = path(root, "");
  const tide = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const drift = live * wave(t, 2.24, -.04);
    const draw = live * wave(t, 2.24, -.23);
    const surf = live * wave(t, 1.12, -.17);
    const crash = (1 - hold) * (pulse(click, 0, .2, .48) - .3 * pulse(click, .42, .6, .87));
    const wash = (1 - hold) * pulse(click, .09, .31, .7);
    const peak = 10 + 2.28 * near + 1.94 * x + 2.25 * drift + 1.59 * hold + 2.41 * crash;
    const high = 3 - 1.25 * near + .84 * y - 1.37 * drift - 1.38 * hold + 3.07 * crash;
    const lip = high + 3 + .9 * near + 1.16 * draw + .37 * hold + .28 * crash;
    const roll = 13.5 + 1.81 * near + 1.18 * x + 1.93 * drift + 1.28 * hold + 1.66 * crash;
    const trough = 15 - .7 * near + .58 * surf - .8 * hold + .87 * wash;
    // Keep a broad hollow in the wave even as the lip drops toward the trough.
    const r = (trough - lip) / 2;
    const curl = 4.5 + .81 * drift + .47 * x - .98 * draw - .66 * crash;
    const back = 7.383 + 1.51 * draw + 1.1 * y - 1.16 * hold + 2.95 * crash;
    const reach = 19.5 + .85 * surf + .99 * wash;
    set(swell, { d: `M2 ${back}C4.583 ${back - 2.07} ${peak - 3.603} ${high} ${peak} ${high}C${peak + 1.984} ${high} ${roll + .13} ${lip - 1.917} ${roll + .446} ${lip - .496}c.06.27-.17.496-.446.496a${curl} ${r} 0 1 0 0 ${2 * r}C${(reach + roll) / 2} ${trough} ${(reach + roll) / 2} ${trough - 2} ${reach} ${trough - 2}C${reach + 1.3} ${trough - 2} 21.4 ${trough - 1.5} 22 ${trough - 1}` });
    const small = 6 + .59 * near + .63 * surf + 1.35 * wash + .4 * drift;
    set(foam, { d: `M2 ${14 - .67 * surf}c.6.5 1.2 1 2.5 1C5.133 ${15 - .67 * surf} ${small - .394} ${14.872 - .67 * surf} ${small} ${14.68 - .67 * surf}` });
    const slide = 1.93 * live * wave(t, 2.24, -.37) + 2.05 * wash + .7 * x;
    const depth = 2 + .75 * surf + 1.11 * hold - .8 * wash;
    set(tide, { d: `M2 20C2.6 20.5 ${3.2 + slide} 21 ${4.5 + slide} 21c2.5 0 2.5 ${-depth} 5 ${-depth}c2.6 0 2.4 ${depth} 5 ${depth}c2.5 0 2.5 ${-depth} 5 ${-depth}C${20.8 + slide} ${21 - depth} 21.4 19.5 22 20` });
    pose(root, { x: .63 * x, y: .75 * y + .52 * draw });
  };
};

export const BluetoothConnected: Drawing = root => {
  const rune = path(root, "");
  const left = path(root, "");
  const right = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const hail = live * wave(t, 1.72);
    const answer = live * wave(t, 1.72, -.36);
    const together = live * wave(t, .86, -.17);
    const buzz = (1 - hold) * (pulse(click, 0, .14, .32) - .79 * pulse(click, .23, .4, .57) + .4 * pulse(click, .47, .64, .91));
    const ring = (1 - hold) * pulse(click, .07, .23, .52);
    const h = 10 - 1.08 * near + 1.15 * together - 1.51 * hold + 1.87 * ring;
    const w = 5 + .52 * near + .65 * hail - .71 * hold + 1.09 * buzz;
    set(rune, { d: `M${12 - w} ${12 - h / 2}L${12 + w} ${12 + h / 2}L12 ${12 + h}V${12 - h}L${12 + w} ${12 - h / 2}L${12 - w} ${12 + h / 2}` });
    pose(root, { x: .96 * x + .76 * answer, y: .93 * y + .58 * together, turn: 5.4 * x + 5.6 * answer + 10.4 * buzz });
    const gap = 6 - .21 * near - .94 * hold + 1.13 * ring;
    const span = 9 + 1.2 * near - 1.78 * hold + .72 * together;
    set(left, { d: `M${12 - span + 1.89 * hail} 12H${12 - gap + .74 * hail}` });
    set(right, { d: `M${12 + span - 1.89 * answer} 12H${12 + gap - .74 * answer}` });
  };
};

export const BluetoothOff: Drawing = root => {
  const upper = path(root, "");
  const lower = path(root, "");
  const slash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const reach = live * wave(t, 1.94, .05);
    const droop = live * wave(t, 1.94, -.19);
    const nick = live * wave(t, .97, -.24);
    const flick = (1 - hold) * (pulse(click, 0, .155, .39) - .45 * pulse(click, .31, .51, .8));
    const trim = (1 - hold) * pulse(click, .09, .29, .67);
    const tip = 12 + .59 * x + .57 * near + .71 * reach - .61 * hold;
    const top = 2 + .56 * y - 1.24 * reach + 1.21 * hold + .37 * trim;
    const outer = 17 + 1.41 * near + 1.22 * reach - 2 * hold + .53 * x;
    const end = 6.5 - .46 * near + 1.04 * nick + .3 * hold + .45 * trim;
    set(upper, { d: `M${14.5 + .45 * reach - .34 * hold} ${9.5 + .45 * reach - .34 * hold}L${outer} ${7 + .86 * nick}L${tip} ${top}L12 ${end}` });
    const elbow = 17 + .86 * droop - .52 * hold;
    const toe = 22 - .8 * near + 1.32 * droop - .87 * hold + .71 * trim;
    set(lower, { d: `M${elbow} ${elbow}L12 ${toe}V12L${7 + 1.12 * hold - 1.28 * nick} ${17 + 1.85 * droop - .51 * hold}` });
    const cut = 1.53 * nick - 1.68 * flick + .72 * hold;
    set(slash, { d: `M${2 + cut} ${2 + cut}L${22 + cut} ${22 + cut}` });
    pose(root, { x: .8 * x, y: .95 * y, turn: -3.7 * near + 4.1 * x + 4.4 * droop + 11 * flick });
  };
};
