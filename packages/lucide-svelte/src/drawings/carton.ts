import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const Carton: Drawing = root => {
  const body = path(root, "");
  const fold = path(root, "");
  const cap = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .17, .44) - .42 * pulse(click, .44, .59, .87));
    const flap = h * wave(t, .9) + (1 - hold) * (pulse(click, .1, .31, .52) - .6 * pulse(click, .52, .67, .96));
    const sway = h * wave(t, 1.8);
    const lip = 6 + .65 * y + .85 * flap + 2.6 * hold - .65 * pop;
    const tilt = .82 * x + .6 * sway + .68 * pop;
    const left = 8 + 1.55 * x + sway + .75 * flap;
    const right = left + 8 - 1.5 * flap;
    const height = 4 + .66 * near - .85 * hold + .85 * pop - .6 * flap;
    const crease = 13 - 1.18 * near + .7 * x + 1.65 * h * wave(t, 1.8, -.17) + 1.3 * pop;
    const shoulder = 10 + 2.3 * hold + .45 * y + .76 * flap + .45 * near;
    const a = 5 - hold + .43 * x, b = 19 + hold + .43 * x;
    const slosh = 1.88 * h * wave(t, 1.8, -.32) - 1.12 * flap;
    set(cap, { d: `M${left} ${lip - tilt}v${1 - height}q0 -1 1 -1L${right - 1} ${lip + tilt - height}q1 0 1 1v${height - 1}L${left} ${lip - tilt}` });
    set(body, { d: `M${left} ${lip - tilt}L${a + .539} ${shoulder - 1.367}Q${a} ${shoulder - .79} ${a} ${shoulder}V20q0 2 2 2H${b - 2}q2 0 2-2V${shoulder}q0-.79-.539-1.367L${right} ${lip + tilt}` });
    set(fold, { d: `M${right} ${lip + tilt}L${crease + .539} ${shoulder - 1.367}q-.539.577-.539 1.367L13 22M${a} ${shoulder}Q${(a + crease) / 2} ${shoulder + slosh} ${crease} ${shoulder}` });
  };
};

export const Castle: Drawing = root => {
  const wall = path(root, "");
  const gate = path(root, "");
  const crown = path(root, "");
  const teeth = [0, 1, 2, 3].map(() => path(root, ""));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const gap = (1 - hold) * (pulse(click, 0, .19, .51) + .4 * pulse(click, .51, .66, .94));
    const yaw = h * (.32 + .68 * wave(t, 2.2, -.18)) + gap - .83 * hold;
    const lean = 1.55 * x + 1.75 * h * wave(t, 2.2);
    const rail = 11 - 1.12 * near + .38 * y + 2.68 * hold + .64 * h * wave(t, 1.1) - .45 * gap;
    const roof = 5 - 1.13 * near + .36 * y + 3.65 * hold + .59 * h * wave(t, 1.1, -.16);
    const width = 3 + yaw, top = 15 - 1.45 * yaw + 1.6 * hold;
    set(wall, { d: `M22 ${rail - 2}V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V${rail - 2}M2 ${rail}H22` });
    set(gate, { d: `M${12 - width} 21V${top + width}a${width} ${width} 0 0 1 ${2 * width} 0V21` });
    set(crown, { d: `M${6 + lean} ${roof}h12` });
    teeth.forEach((tooth, i) => {
      const hop = (1 - hold) * pulse(click, .03 + .09 * i, .22 + .09 * i, .55 + .09 * i);
      const length = 2 + h * (1.15 * wave(t, 1.1, -.19 * i) + .16) + 1.63 * hop - .6 * hold;
      const base = 6 + 4 * i;
      set(tooth, { d: `M${base + lean} ${roof - length}V${roof}${i === 0 || i === 3 ? `L${base + .24 * lean} ${rail}` : ""}` });
    });
  };
};

export const Cat: Drawing = root => {
  const face = path(root, "");
  const eyes = [path(root, ""), path(root, "")];
  const nose = path(root, "M11.25 16.25h1.5L12 17z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const phase = (t / 2.4) % 1;
    const blink = h * pulse(phase, .36, .51, .67) + hold;
    const sniff = h * (pulse(phase, .04, .12, .23) + pulse(phase, .21, .29, .39)) + (1 - hold) * pulse(click, .39, .58, .8);
    const ear = (delay: number) => h * (2.8 * pulse(phase, .05 + delay, .16 + delay, .33 + delay) - .9 * pulse(phase, .33 + delay, .4 + delay, .5 + delay))
      + 3.65 * hold - (1 - hold) * (1.78 * pulse(click, delay * .22, .18 + delay * .22, .44 + delay * .22) - 1.25 * pulse(click, .44 + delay * .22, .58 + delay * .22, .85 + delay * .22));
    const l = ear(0), r = ear(.48);
    const look = 1.32 * x + .67 * h * wave(t, 2.4);
    const perk = near * (1.6 - .6 * hold);
    const lx = 3.5 + look - .35 * l + perk, rx = 20.42 + look + .35 * r - perk;
    pose(root, { x: .29 * x, y: .48 * y });
    const ly = 3 + l + .52 * y + .65 * x, ry = 3 + r + .52 * y - .65 * x;
    set(face, { d: `M12 5c.67 0 1.35.09 2 .26C15.78 3.26 ${rx - 1.39} ${ry - .58} ${rx} ${ry}c1.4.58 ${20 - rx} ${10 - ry} ${20 - rx} ${10 - ry} .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44C4 10 ${lx - 1.39} ${ly + .58} ${lx} ${ly}S8.22 3.23 10 5.23A9 9 0 0 1 12 5` });
    pose(face, { cx: 12, cy: 7, sx: 1 + .047 * h * wave(t, 1.2, .09), sy: 1 + .056 * h * wave(t, 1.2, -.16) - .03 * sniff });
    // Keep the glance inside the cheeks as they draw in for the sniff.
    const gaze = (1.24 - .4 * h) * y + .64 * h * wave(t, 1.2, -.2);
    const focus = look - .39 * x * h;
    eyes.forEach((eye, i) => {
      const cx = 8 + 8 * i + focus, cy = 14.25 + gaze;
      set(eye, { d: `M${cx - blink} ${cy - .25 * (1 - blink)}l${2 * blink} ${.5 * (1 - blink)}`, "stroke-width": 2 - .91 * blink });
    });
    pose(nose, { x: .84 * focus + .53 * sniff, y: .69 * gaze - .66 * sniff });
  };
};

export const Cctv: Drawing = root => {
  const arm = path(root, "");
  path(root, "M2 21v-4");
  const barrel = part(root, "g");
  const hood = path(barrel, "M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97");
  path(barrel, "M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z");
  const eye = path(barrel, "M7 9h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const sweep = h * wave(t, 2.6, -.12);
    const nod = h * pulse(t % 2.6, 1.65, 2.15, 2.47);
    const start = (1 - hold) * (pulse(click, 0, .17, .38) - .54 * pulse(click, .38, .52, .69) + .23 * pulse(click, .69, .78, .97));
    const dx = .83 * x + .67 * near + .72 * sweep + .51 * hold + .66 * h * wave(t, 1.3, .12);
    const dy = .54 * y - .48 * near + 1.3 * nod + 1.12 * h * wave(t, 1.3, -.16) + 1.55 * hold - .88 * start;
    set(arm, { d: `M2 19h${3.76 + dx}a2 2 0 0 0 1.8-1.1L${9 + dx} ${15 + dy}` });
    pose(barrel, { cx: 9, cy: 15, x: dx, y: dy, turn: 11 * y - 5 * x - 6 * near + 12 * sweep + 22 * nod - 12 * hold - 18 * start });
    pose(hood, { cx: 16, cy: 13.5, turn: 9 * nod - 5 * start + 4 * h * wave(t, 1.3, -.12) });
    const pupil = 7 + .83 * x + .75 * sweep;
    set(eye, {
      d: `M${pupil - nod} ${9 + .5 * y}h${.01 + 2 * nod}`,
      "stroke-width": 2 + .52 * near + .5 * hold + .54 * start - 1.38 * nod
    });
  };
};

export const Certificate: Drawing = root => {
  const paper = path(root, "");
  const first = path(root, "");
  const second = path(root, "");
  const tails = path(root, "m20.69 15.479 1.29 4.88a.5.5 0 0 1-.698.591l-1.843-.849a1 1 0 0 0-.879.001l-1.846.85a.5.5 0 0 1-.692-.593l1.29-4.88");
  const seal = part(root, "circle", { cx: 19, cy: 13, r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const kick = (1 - hold) * (pulse(click, 0, .2, .43) - .65 * pulse(click, .43, .6, .9));
    const flash = (1 - hold) * pulse(click, .07, .29, .59);
    const roll = h * wave(t, 2);
    const dx = .88 * x + .69 * roll - .28 * flash;
    const dy = .78 * y - .13 * near + .69 * h * wave(t, 1, -.1) + 1.46 * hold + .68 * flash;
    const swish = -10 * near * (1 - hold) + 12 * h * wave(t, 2, -.19) + 15 * kick;
    const edge = 12 - 1.45 * near + .71 * x - 1.85 * flash - .87 * h - 1.35 * kick;
    set(paper, { d: `M22 ${6.675 - .675 * near}V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2H${edge}` });
    const phase = t % 2;
    // Pivot at the nearest corner to keep the seal clear of the paper.
    pose(paper, { cx: 22, cy: 6, turn: 3.4 * h * wave(t, 2, -.16) - 2.8 * hold + 2 * kick });
    set(first, { d: `M6 10h${6 - 1.28 * near + .35 * x - 3.45 * h * pulse(phase, .02, .33, .95) - 1.46 * hold - 1.25 * flash}` });
    set(second, { d: `M6 14h${4 + .62 * x - 2.55 * h * pulse(phase, .88, 1.23, 1.92) + .6 * hold - .55 * flash}` });
    const radius = 1 + .21 * near + .07 * h * wave(t, 1, .23);
    pose(tails, { cx: 19, cy: 13, x: dx, y: dy, turn: swish, sx: 1 + .12 * near, sy: radius - .33 * hold - .085 * near + .07 * flash });
    pose(seal, { cx: 19, cy: 13, x: dx, y: dy, turn: 34 * roll, sx: radius + .18 * hold + .16 * flash, sy: radius - .29 * hold - .15 * h + .11 * flash });
  };
};

export const Cheese: Drawing = root => {
  const rind = path(root, "");
  const hole = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * pulse(click, 0, .18, .47);
    const jiggle = (1 - hold) * (pulse(click, .17, .35, .56) - .62 * pulse(click, .56, .71, .92));
    const lean = 1.43 * x + 1.74 * h * wave(t, 1.9) + .86 * jiggle;
    // Tip onto each corner as the wink passes down the rind.
    const rock = h * wave(t, .95, -.06);
    const wink = .62 * near + h * (.84 * wave(t, .95) - .61) - 1.32 * pop - .26 * hold;
    const w = 3 + .74 * near + .99 * h * wave(t, 1.9, -.2) + .86 * pop;
    const mid = 11 + .84 * x + .83 * h * wave(t, 1.9, .16);
    // Wink down from both edges but leave daylight through the window.
    const bottom = 3 - wink;
    const bite = (delay: number) => 1.18 * h * wave(t, 1.9, -delay) + .26 * h * wave(t, .95, -2 * delay) + .64 * (1 - hold) * wave(click, .49, -delay) * pulse(click, 0, .33, .93);
    const low = 2 + bite(.44), side = 2 + bite(.21), roof = bite(0);
    set(hole, { d: `M2 11H${mid - w}a${w} ${bottom} 0 0 0 ${2 * w} 0Q${mid} ${9 + .09 * wink} ${mid - w} 11M${mid + w} 11H22` });
    set(rind, { d: `M14.292 2.436a1.55 1.55 0 0 1 1.463-.088l.278.13A10.33 10.33 0 0 1 22 11v8a2 2 0 0 1-2 2h-1.75a.28.28 0 0 1-.265-.25C17.72 ${21 - 1.32 * low} 14.28 ${21 - 1.32 * low} 14.015 20.75a.28.28 0 0 1-.265.25H4a2 2 0 0 1-2-2v-.75a.28.28 0 0 1 .25-.265C${2 + 1.32 * side} 17.72 ${2 + 1.32 * side} 14.28 2.204 14.01a.21.21 0 0 1-.204-.214v-2.678a2 2 0 0 1 .952-1.703l6.062-3.732a.3.3 0 0 1 .27-.002C${10.97 + roof} ${6.64 + roof} ${13 + roof} ${5.44 + roof} 13 3.5l-.002-.104a.3.3 0 0 1 .122-.24z` });
    set(root, { transform: `matrix(${1 + .066 * hold} 0 ${-lean / 13} ${1 - .18 * hold - .041 * near + .027 * pop} ${1.45 * lean - .792 * hold} ${3.78 * hold + .24 * near + .91 * y - .72 * pop - .77 * rock})` });
  };
};

export const Cherry: Drawing = root => {
  const fruit = [2, 12].map(a => path(root, `M${a} 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3`));
  const stems = path(root, "");
  const leaf = path(root, "M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const u = t % 1.8;
    const bounce = (1 - hold) * (pulse(click, 0, .21, .44) + .45 * pulse(click, .44, .61, .92));
    const swing = h * (pulse(u, 0, .55, .94) + .53 * pulse(u, .94, 1.23, 1.8)) + bounce;
    const clack = h * pulse(u, .8, .95, 1.09) + (1 - hold) * pulse(click, .32, .44, .56);
    const rock = h * wave(t, 1.8);
    const dx = .81 * x + .64 * rock;
    const dy = -1.05 * near + .78 * h * wave(t, .9, .22) - 1.1 * bounce;
    const distance = 5 + 1.02 * swing - 1.03 * hold - .47 * clack;
    const top = 2 + .65 * near + .72 * y + 1.63 * hold + .65 * rock;
    const fork = 12 + 1.28 * x - .87 * rock;
    const drop = .94 * rock + .39 * x + .87 * bounce;
    // Keep the cheeks tangent on the squeeze, then open a gap between the fruit.
    const scale = 1 - .16 * swing - .205 * hold - .09 * clack;
    fruit.forEach((berry, i) => {
      const side = 2 * i - 1;
      pose(berry, { cx: 7 + 10 * i, cy: 14, x: dx + side * (distance - 5), y: dy + side * drop, sx: scale, sy: 1 + .11 * hold - .15 * clack });
    });
    const bow = 2.7 * swing + 1.6 * hold;
    set(stems, { d: `M${12 + dx - distance} ${14 + dy - drop}C${10.22 + dx - bow} ${11.09 + dy} ${fork - .71} ${top + 3.25} ${fork} ${top}C${fork + 1.66} ${top + 2.38} ${16.94 + dx + bow} ${11 + dy} ${12 + dx + distance} ${14 + dy + drop}` });
    const flutter = h * wave(t, .9, -.11) + (1 - hold) * (pulse(click, .09, .27, .5) - .67 * pulse(click, .5, .66, .91));
    pose(leaf, { cx: 12, cy: 2, x: fork - 12, y: top - 2, turn: -17 * near + 2 * y - 11 * flutter, sx: 1 - .09 * near - .06 * x, sy: 1 });
  };
};

export const Church: Drawing = root => {
  const nave = path(root, "");
  const tower = path(root, "");
  const cross = path(root, "M10 9h4M12 7v5");
  const door = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const sway = h * wave(t, 2.1);
    const ring = (1 - hold) * (pulse(click, 0, .17, .38) - .62 * pulse(click, .38, .53, .72) + .32 * pulse(click, .72, .82, .98));
    const hum = h * wave(t, 1.05, -.21) + (1 - hold) * pulse(click, .07, .29, .54);
    const dx = 1.45 * x + 1.75 * sway - .96 * ring;
    const dy = .45 * y + 1.34 * near + .57 * h * wave(t, 1.05) + 1.96 * hold - 1.15 * ring;
    const width = 2 + .35 * near + .51 * hum - .62 * hold;
    const peak = 16 - .66 * hum + 1.12 * hold;
    set(door, { d: `M${12 - width} 21V${peak + width}a${width} ${width} 0 0 1 ${2 * width} 0V21` });
    set(nave, { d: `M${18 + dx} ${9 + dy}L21.52 ${11.147 + .79 * dy}a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V${12.001 + .79 * dy}a1 1 0 0 1 .48-.854L${6 + dx} ${9 + dy}` });
    set(tower, { d: `M6 21L${6 + dx} ${9 + dy}v-2a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 ${18 + dx} ${7 + dy}v2L18 21` });
    pose(cross, { cx: 12, cy: 9, x: dx, y: .62 * dy - .27 * near + .53 * hold, turn: 11 * x + 15 * near + 18 * h * wave(t, 2.1, -.16) - 38 * ring - 12 * hold });
  };
};

export const Cigarette: Drawing = root => {
  const paper = part(root, "g");
  path(paper, "M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14");
  const filter = path(paper, "");
  const end = path(paper, "M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1");
  const curls = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const nod = (1 - hold) * (pulse(click, 0, .18, .41) - .64 * pulse(click, .41, .54, .7) + .43 * pulse(click, .7, .78, .96));
    const coil = (1 - hold) * (pulse(click, .09, .29, .52) - .53 * pulse(click, .52, .68, .97));
    const lift = .85 * y + .74 * near + .75 * h * wave(t, 1.2, -.14) + 1.26 * nod;
    pose(paper, { cx: 3, cy: 14, turn: 3.15 * lift, x: .53 * x, y: .34 * y });
    pose(end, { x: .67 * x + .46 * h * wave(t, 2.4), y: .52 * y + .52 * nod });
    const tap = 1.36 * h * wave(t, 1.2) - hold + .84 * coil;
    set(filter, { d: `M${7 + tap} 12L${7 + .42 * tap} 16` });
    curls.forEach((curl, i) => {
      const side = 2 * i - 1;
      const drift = side * h * wave(t, 2.4);
      const rise = side * h * wave(t, 2.4, -.21);
      const bx = 18 + 4 * i + .73 * x - .87 * near + .45 * drift + side * (.67 * near + .56 * hold + .38 * coil);
      const by = 8 + .58 * lift + .52 * y - .66 * rise + .33 * hold;
      const tx = 16 + 4 * i + 1.12 * x - .97 * near + 1.08 * drift - .38 * hold - .5 * coil + side * (.67 * near + .56 * hold + .38 * coil);
      const ty = 3 + .75 * y - 1.16 * rise + 3.74 * hold - 1.34 * coil;
      const bend = 1.14 * h * wave(t, 2.4, .09) + 2.4 * coil;
      set(curl, { d: `M${bx} ${by}C${bx + bend} ${(by + ty) / 2 - 1.45 * hold} ${tx - bend} ${(by + ty) / 2 + 1.45 * hold} ${tx} ${ty}` });
    });
  };
};

export const Cinema: Drawing = root => {
  const screen = part(root, "rect", { x: 2, y: 2, width: 20, height: 14, rx: 2 });
  const play = path(root, "M15.03 8.44a.65.65 0 0 1 0 1.12l-4.06 2.35a.64.64 0 0 1-.97-.56v-4.7a.647.647 0 0 1 .96-.56z");
  const seats = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .18, .42) - .38 * pulse(click, .42, .59, .88));
    const breath = h * wave(t, 1.95);
    const flutter = h * wave(t, .65) * (.62 + .38 * wave(t, 1.95, -.17));
    const dx = .66 * x, dy = .44 * y - 1.04 * near - .39 * breath - .88 * pop;
    pose(screen, { cx: 12, cy: 9, x: dx, y: dy, sx: 1 - .058 * near + .065 * breath, sy: 1 + .08 * breath - .14 * hold + .055 * pop });
    pose(play, { cx: 12, cy: 9, x: 1.71 * x + .77 * flutter, y: dy + .45 * y - .41 * flutter, turn: -6 * near + 10 * flutter + 11 * pop, sx: 1 + .16 * near + .12 * breath - .31 * hold + .24 * pop, sy: 1 + .08 * near + .08 * flutter - .24 * hold + .17 * pop });
    seats.forEach((seat, i) => {
      const side = 1 - 2 * i;
      const bounce = (1 - hold) * pulse(click, .04 + .16 * i, .23 + .16 * i, .52 + .16 * i);
      const lean = .5 * h * (1 + side * wave(t, 1.95, -.16));
      const height = 2 + .26 * near - 1.1 * hold + .4 * bounce;
      set(seat, { d: `M${2 + 12 * i} 22a2 ${height} 0 0 1 2 ${-height}h4a2 ${height} 0 0 1 2 ${height}` });
      pose(seat, {
        cx: 6 + 12 * i, cy: 22, x: side * (.38 * near + .82 * lean) + .36 * x,
        y: .17 * hold - .34 * lean - .56 * bounce, turn: side * (12 * lean + 5 * bounce), sx: 1 - .09 * lean, sy: 1
      });
    });
  };
};
