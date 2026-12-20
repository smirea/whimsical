import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const CircleDollarSignOff: Drawing = root => {
  const lower = path(root, "M19.071 19.071A1 1 0 0 1 4.93 4.93");
  const upper = path(root, "M8.357 2.687a10 10 0 0 1 12.956 12.956");
  const tail = path(root, "M12 18v-2M15.414 15.414A2 2 0 0 1 14 16H8");
  const curl = path(root, "M8.586 8.586A2 2 0 0 0 10 12h2");
  const crown = path(root, "M12 6.344V6M16 8h-2.344");
  const slash = path(root, "M2 2L22 22");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const jolt = (1 - hold) * (pulse(click, 0, .19, .49) - .4 * pulse(click, .42, .6, .9));
    const shrug = h * wave(t, 1.8) + jolt;
    const sigh = h * wave(t, 1.8, -.17) + (1 - hold) * pulse(click, .13, .36, .83);
    const twitch = h * wave(t, .9, -.18) + jolt;
    pose(root, { x: .54 * x + .55 * twitch, y: .54 * y + .45 * sigh, turn: 3 * x - 2 * y + 4 * shrug });
    pose(slash, { sx: 1 + .065 * near + .035 * hold, sy: 1, turn: -1.6 * near });
    // Stretch along the normal to the slash, leaving both cut ends pinned.
    const sag = .056 * sigh - .065 * hold;
    set(lower, { transform: `translate(12 12) matrix(${1 + sag} ${-sag} ${-sag} ${1 + sag} 0 0) translate(-12 -12)` });
    pose(upper, { x: .26 * near - .36 * sigh - .61 * hold, y: -.26 * near + .32 * sigh + .61 * hold, turn: 4.5 * twitch - 1.15 * near });
    pose(tail, { x: -.72 * shrug + .25 * hold, y: .59 * shrug - .36 * hold, turn: -10 * twitch, cx: 12, cy: 16, sx: 1 - .2 * hold, sy: 1 });
    pose(curl, { x: -.53 * near - .43 * twitch + .38 * hold, y: .54 * near + .43 * twitch - .38 * hold, turn: 11 * shrug, sx: 1 - .18 * hold });
    pose(crown, { x: .86 * shrug - .2 * hold, y: -.41 * shrug + .36 * hold, turn: 10 * twitch, cx: 14, cy: 8 });
  };
};

export const CircleLetterS: Drawing = root => {
  const seal = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const letter = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const whip = (1 - hold) * (pulse(click, 0, .17, .41) - .55 * pulse(click, .36, .57, .9));
    const high = h * wave(t, 1.7) + whip;
    const low = h * wave(t, 1.7, -.26) + (1 - hold) * pulse(click, .09, .31, .65);
    const roll = h * wave(t, 1.7, -.13) + (1 - hold) * wave(click, 1, -.06) * pulse(click, 0, .38, 1);
    pose(seal, { x: .52 * x + .72 * roll, y: .52 * y + .38 * low, sx: 1 - .055 * high, sy: 1 + .058 * high - .08 * hold, turn: 26 * near });
    const top = 8 - .85 * high + .65 * hold;
    const bottom = 16 + .86 * low - .65 * hold;
    const a = 11 + .95 * high;
    const b = 13 + .95 * low;
    const end = 14.5 + 1.5 * high - .52 * near;
    set(letter, { d: `M${end} ${top + .47 * near - .22 * high} Q${end} ${top} ${a} ${top}
      A${2 + .2 * near} ${(12 - top) / 2} 0 0 0 ${a} 12 H${b}
      A${2 + .2 * near} ${(bottom - 12) / 2} 0 0 1 ${b} ${bottom} Q${9 + low} ${bottom} ${9 + 1.6 * low} ${bottom - .64 * low}` });
    pose(letter, { x: x * .93, y: y * .88, turn: 9 * x + 12 * roll - 11 * hold, sx: 1 - .17 * hold, sy: 1 });
  };
};

export const CirclePoundSterling: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const pound = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 2 % 1;
    const tip = .55 * near + h * (1.25 * pulse(u, 0, .16, .38) - 1.6 * pulse(u, .24, .45, .73)) + 1.28 * hold
      - (1 - hold) * (2.45 * pulse(click, 0, .2, .48) - .7 * pulse(click, .44, .6, .92));
    const drawer = h * wave(t, 2, -.28) + (1 - hold) * wave(click, .48, -.3) * pulse(click, .08, .37, .9);
    const step = h * wave(t, 2, -.49) + (1 - hold) * pulse(click, .23, .49, .9);
    const nod = h * wave(t, 1, -.18) - (1 - hold) * wave(click, .82) * pulse(click, 0, .27, .95);
    pose(rim, { x: .5 * x, y: .53 * y + .66 * nod, sx: 1 + .025 * nod, sy: 1 - .044 * nod - .055 * hold });
    const hat = 9.5 + .68 * tip;
    const shelf = 12 + .31 * tip;
    const shoe = 16 + .52 * step - .5 * hold;
    set(pound, { d: `M10 ${shoe} V${hat} C10 ${hat - 3.33} ${15 + .42 * tip} ${hat - 3.33} ${15 + .28 * tip} ${hat + .24 * tip}
      M${8 + drawer + .4 * hold} ${shelf} h${4 + 1.17 * drawer - .85 * hold}
      M8 ${shoe} H${15 + 1.6 * step}` });
    pose(pound, { x: .89 * x, y: .79 * y, turn: 5 * x + 3.5 * tip - 4 * drawer });
  };
};

export const CircleUserRound: Drawing = root => {
  const hatch = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const shoulders = path(root, "");
  const head = part(root, "ellipse");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const nod = h * wave(t, 1.85, .1) - (1 - hold) * pulse(click, 0, .18, .46);
    const shrug = h * wave(t, 1.85, -.22) - (1 - hold) * pulse(click, .11, .36, .73);
    const lean = h * wave(t, 1.85, -.39) + (1 - hold) * wave(click, .84) * pulse(click, .14, .48, 1);
    pose(root, { x: .52 * x + .76 * lean + .31 * h * wave(t, .925, .19), y: .48 * y - .63 * shrug + .52 * h * wave(t, .925, -.06), turn: -7 * x + 7 * lean - 4 * near });
    pose(hatch, { sx: 1 + .034 * shrug, sy: 1 + .025 * shrug, cy: 20 });
    const cx = 12 + 1.07 * x + 1.25 * nod;
    const neck = 15 + .32 * h + .59 * y + .58 * nod - 1.18 * shrug + 1.35 * hold;
    const ry = 4 - .42 * nod - .24 * h - .95 * hold;
    set(head, { cx, cy: neck-ry, rx: 4 + .32 * nod + .36 * hold, ry });
    const bend = 17.2 - 1.35 * shrug - 1.45 * hold;
    set(shoulders, { d: `M6.074 20.057 C6.45 ${bend} ${cx - 3.12} ${neck} ${cx} ${neck}
      C${cx + 3.12} ${neck} 17.55 ${bend} 17.925 20.056` });
  };
};

// Keep the two ends of each clock case on the same circle as they pay out.
function clockRim(rim: SVGPathElement, right: number, bottom: number) {
  const edge = (v: number) => 12 + Math.sqrt(100 - v * v);
  set(rim, { d: `M${edge(right)} ${12 + right} A10 10 0 1 0 ${12 + bottom} ${edge(bottom)}` });
}

export const ClockArrowDown: Drawing = root => {
  const rim = path(root, "");
  const hands = path(root, "");
  const weight = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 1.9 % 1;
    const fall = h * (2.04 * pulse(u, .06, .29, .77) - 1.27 * wave(t, 1.9, .35))
      + (1 - hold) * (2.92 * pulse(click, 0, .2, .53) - .9 * pulse(click, .47, .68, 1));
    const sag = h * wave(t, 1.9, -.22) + (1 - hold) * pulse(click, .11, .34, .75);
    const recoil = h * wave(t, .95, -.25);
    const tug = h * wave(t, 1.9, -.38) + (1 - hold) * wave(click, .59, -.31) * pulse(click, .08, .33, .96);
    pose(root, { x: .48 * x, y: .48 * y });
    clockRim(rim, 1.849 + 1.18 * tug - 1.18 * near, 1.265 - 1.62 * near + 1.09 * sag - .38 * fall - .87 * hold);
    pose(rim, { sy: 1 + .068 * tug - .035 * hold, sx: 1 - .024 * tug, x: -.51 * recoil, y: .62 * sag + .38 * recoil });
    set(hands, { d: `M${12 + 1.15 * x + 2.88 * sag - 2.7 * hold} ${6 + .4 * y + 1.35 * sag + .6 * hold + .66 * sag * sag + .4 * near} L12 12 l2.422 ${1.211 + .87 * tug}` });
    const tip = 21 + .61 * near + .27 * y + .77 * fall - 1.74 * hold;
    const wing = 3 - .38 * hold + .13 * sag;
    const shaft = 6 + .47 * fall - 1.78 * hold;
    set(weight, { d: `M15 ${tip - wing} L18 ${tip} l3 ${-wing} M18 ${tip} v${-shaft}` });
    pose(weight, { x: .32 * x + .48 * sag + .33 * near, turn: 3 * x + 6 * sag, cx: 18, cy: 18 });
  };
};

export const ClockArrowUp: Drawing = root => {
  const rim = path(root, "");
  const hands = path(root, "");
  const flag = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 2.15 % 1;
    const lift = h * (1.82 * pulse(u, 0, .15, .7) + 2.52 * pulse(u, .28, .44, .84) - 1.15)
      + (1 - hold) * (3.07 * pulse(click, 0, .18, .55) + .81 * pulse(click, .51, .68, .94));
    const salute = h * (pulse(u, .07, .23, .44) + 1.24 * pulse(u, .39, .56, .87) - .4)
      + (1 - hold) * pulse(click, .05, .29, .66);
    const ring = h * wave(t, 1.075, -.32) + (1 - hold) * wave(click, .51, -.21) * pulse(click, 0, .34, 1);
    pose(root, { x: .51 * x, y: .52 * y });
    clockRim(rim, 1.265 - .89 * lift - 1.13 * salute - 1.23 * near, 1.847 - 1.22 * ring - 1.64 * hold);
    pose(rim, { x: .36 * ring, y: -.52 * salute, sx: 1 + .042 * ring, sy: 1 - .028 * ring - .045 * hold });
    set(hands, { d: `M${12 + 1.45 * x + 1.48 * ring} ${6 + .56 * y + .63 * ring + .36 * near} L12 12 l${2.229 + .69 * salute - .24 * near - .17 * lift} ${1.114 - 2.54 * salute - .45 * lift + .46 * hold}` });
    const top = 15 - .62 * near - lift + 2.35 * hold + .22 * y;
    const wing = 3 - .34 * hold + .22 * ring;
    set(flag, { d: `M15 ${top + wing} L18 ${top} l3 ${wing} M18 ${top} v${6 + .29 * lift - 1.55 * hold}` });
    pose(flag, { x: .32 * x + .38 * ring + .36 * near, turn: 4 * x - 5 * ring, cx: 18, cy: 16 });
  };
};

export const CloudExclamationPoint: Drawing = root => {
  const cloud = path(root, "");
  const bolt = path(root, "");
  const dot = path(root, "M12 20h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 1.6 % 1;
    const strike = h * (pulse(u, .04, .31, .42) - .86 * pulse(u, .33, .51, .94))
      + (1 - hold) * (1.25 * pulse(click, 0, .18, .37) - .65 * pulse(click, .33, .52, .92));
    const puff = h * wave(t, 1.6, -.16) + (1 - hold) * pulse(click, .11, .35, .8);
    const skip = h * wave(t, .8, -.05) + (1 - hold) * wave(click, .65, -.16) * pulse(click, .08, .33, .98);
    pose(root, { x: .52 * x, y: .52 * y });
    const bank = 4.5 + .65 * puff - .4 * hold;
    set(cloud, { d: `M8.128 16.949A7 7 0 1 1 15.71 8H17.5a${bank} ${bank} 0 0 1 0 ${2 * bank} h${-1.642 - .46 * puff - .32 * hold + .84 * near}` });
    pose(cloud, { sx: 1 + .056 * puff - .07 * hold, sy: 1 + .08 * puff - .07 * hold, y: -.09 * near - .74 * puff + .85 * hold, turn: 2.7 * x + 2.3 * skip });
    const foot = 16 + 1.61 * strike - .54 * hold;
    const shift = .23 * x + .41 * skip;
    set(bolt, { d: `M${12 + .36 * x - .51 * skip} ${12 + .64 * strike + 1.2 * hold - .66 * near} L${12 + shift} ${foot}` });
    pose(dot, { x: .63 * x + 1.41 * skip + .32 * near, y: .84 * strike + .45 * y - .35 * hold });
  };
};

export const FileExclamationPoint: Drawing = root => {
  const sheet = path(root, "");
  const shout = path(root, "");
  const dot = path(root, "M12 17h.01");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const u = t / 1.75 % 1;
    const call = h * (1.13 * pulse(u, .15, .31, .52) - pulse(u, .42, .64, .95))
      - (1 - hold) * (1.38 * pulse(click, 0, .19, .46) - .46 * pulse(click, .43, .63, .96));
    const hop = h * wave(t, 1.75, -.05) - (1 - hold) * pulse(click, .06, .28, .61);
    const flap = h * wave(t, .875, -.05) + (1 - hold) * wave(click, .61, -.27) * pulse(click, .12, .36, 1);
    const ear = 6 + flap + .24 * flap * flap - .62 * hold;
    set(sheet, { d: `M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${20 - ear}a2.4 2.4 0 0 1 1.704.706l${ear - 2.412} ${ear - 2.412}Q20 ${1.3 + ear} 20 ${2 + ear}V20a2 2 0 0 1-2 2Z` });
    pose(sheet, { x: .49 * x, y: .49 * y + .63 * hop, turn: (3.5 * x+4 * flap) * (1 - hold), sy: 1 - .043 * call + .05 * hold, sx: 1 + .044 * call - .05 * hold });
    const top = 9 - 1.37 * near + 2.45 * call + 3.1 * hold;
    const base = 13 + 1.18 * call + .35 * hop + .48 * hold;
    set(shout, { d: `M${12 + x - .7 * flap} ${top + .53 * y} L${12 + x + .52 * flap} ${base + .53 * y}` });
    pose(dot, { x: x + .85 * flap, y: .53 * y + .74 * call + 1.08 * hop });
  };
};

export const FilePenLine: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const pen = path(root, "M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z");
  const ink = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const sign = (1 - hold) * pulse(click, 0, .2, .54);
    const sweep = h * wave(t, 2.1, -.18) + sign;
    const lift = h * wave(t, 2.1, -.45) + (1 - hold) * pulse(click, 0, .24, .66);
    const flourish = h * wave(t, 1.05, -.36) + (1 - hold) * wave(click, .74) * pulse(click, 0, .25, .94);
    const dash = h * wave(t, 2.1, -.28) + (1 - hold) * pulse(click, .1, .37, .83);
    pose(root, { x: .51 * x - 1.15 * sign, y: .5 * y });
    const fold = 14 + 1.31 * flourish - .49 * lift - 1.36 * hold - .42 * near;
    set(page, { d: `M20 ${19.645 + .43 * sweep + .63 * near}Q20 22 18 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${fold}a2.4 2.4 0 0 1 1.704.706l${2.516 - .43 * lift - .75 * near} ${2.516 - .43 * lift - .75 * near}` });
    set(ear, { d: `M${fold} 2v${5 - .56 * lift - .78 * hold - .74 * near}a1 1 0 0 0 .487 .858` });
    pose(pen, { cx: 13, cy: 18, x: .39 * x + 1.45 * sweep - .46 * hold + .29 * near, y: .25 * y - 1.05 * lift + 1.1 * hold - .97 * near,
      turn: 8 * near + 3 * x + 11 * flourish + 7 * lift - 14 * hold });
    set(ink, { d: `M${8 - .61 * dash} 18 h${1 + 1.16 * near + 1.66 * dash - .94 * hold}` });
  };
};

export const FileSearchCorner: Drawing = root => {
  const page = path(root, "");
  const ear = path(root, "");
  const handle = path(root, "");
  const lens = part(root, "circle", { r: 3 });
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click);
    const hop = (1 - hold) * (pulse(click, 0, .18, .49) - .44 * pulse(click, .43, .6, .9));
    const across = h * wave(t, 1.95) + hop;
    const up = h * wave(t, 1.95, -.25) - .69 * hop;
    const wag = h * wave(t, 1.95, -.12) + (1 - hold) * wave(click, .68, -.18) * pulse(click, .06, .34, .97);
    const twitch = h * wave(t, .975, -.29) + (1 - hold) * wave(click, .57, -.33) * pulse(click, .13, .42, 1);
    pose(root, { x: .49 * x, y: .48 * y });
    const reach = (1 - over) * (1 - hold);
    const fold = 14 + 1.17 * twitch;
    const edge = 8 - 1.06 * twitch;
    set(page, { d: `M${11.1 - (.43 + .58 * reach) * near} ${22 - .93 * across + .47 * hold} Q8 22 6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${fold}
      q1 0 1.706 .706 L19.295 ${edge - 1.706} Q20 ${edge - 1} 20 ${edge} V${11.25 - 1.18 * near * reach - 1.32 * up - 1.08 * hold}` });
    set(ear, { d: `M${fold} 2V${edge - 1}a1 1 0 0 0 1 1H20` });
    const cx = 16 + .58 * near * (1 - reach) + (.64 + .91 * reach) * x + 1.66 * across - 2.62 * hold;
    const cy = 17 + .44 * near * (1 - reach) + (.57 + .85 * reach) * y - 1.45 * up - 2.1 * hold;
    set(lens, { cx, cy });
    set(handle, { d: `M18.12 19.12l${2.88 - .92 * hold} ${2.88 - .92 * hold}` });
    pose(handle, { x: cx-16, y: cy-17, turn: 26 * wag - 6 * x + 15 * hold, cx: 16, cy: 17 });
  };
};
