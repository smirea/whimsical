import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const HourglassCog: Drawing = root => {
  const glass = part(root, "g");
  const rim = path(glass, "");
  const bowl = path(glass, "");
  path(glass, "M5 22h6.159");
  const wheel = part(root, "g");
  part(wheel, "circle", { cx: 18, cy: 18, r: 3 });
  for (let i = 0; i < 8; i++) {
    pose(path(wheel, "M18 15v-1"), { turn: 22.5 + i * 45, cx: 18, cy: 18 });
  }
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const spin = (1 - hold) * pulse(click, 0, .29, .79);
    const tip = (1 - hold) * (pulse(click, .04, .24, .54) - .44 * pulse(click, .46, .63, .95));
    const beat = t / 1.8 % 1;
    // Three ratchet steps, then the spring winds back for another count.
    const teeth = ramp(beat, 0, .11) + ramp(beat, .23, .34) + ramp(beat, .46, .57) - 3 * ramp(beat, .72, 1);
    const pinch = run * wave(t, .6, -.05);
    const tilt = .8 * near + .55 * x + 1.25 * run * wave(t, 1.8) - 1.32 * hold;
    const top = 2 + .8 * near + 2.38 * hold + .6 * pinch;
    const waist = 12 - .75 * near + 1.15 * pinch + .69 * hold + .4 * x;
    const throat = 12 + .55 * y - .9 * pinch + .53 * hold;
    set(rim, { d: `M5 ${top + tilt}L19 ${top - tilt}` });
    set(bowl, { d: `M17 ${top - tilt * 5 / 7}V6.172a2 2 0 0 1-.586 1.414L${waist} ${throat} 7.586 16.414A2 2 0 0 0 7 17.828V22M7 ${top + tilt * 5 / 7}V6.172a2 2 0 0 0 .586 1.414L${waist} ${throat}l.774 .774` });
    pose(glass, { cx: 8, cy: 22, turn: 1.8 * x - 11 * tip, sx: 1 - .074 * hold + .085 * pinch, sy: 1 });
    pose(wheel, { cx: 18, cy: 18, turn: 23 * near + run * 45 * teeth + 107 * spin - 26 * hold,
      x: .32 * near + .39 * x + .25 * run * wave(t, 1.8), y: -.75 * near + .35 * y + .45 * pinch + 1.02 * hold,
      sx: 1 + .1 * near - .045 * hold - .12 * pinch + .1 * tip });
  };
};

export const ImageExclamationPoint: Drawing = root => {
  const frame = path(root, "");
  const hill = path(root, "");
  const sun = part(root, "ellipse");
  const finger = path(root, "");
  const dot = path(root, "M20.99 21H21");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const phase = t / 1.65 % 1;
    const jab = run * (pulse(phase, .03, .16, .3) + pulse(phase, .3, .4, .58));
    const hop = run * (pulse(phase, .17, .3, .4) + pulse(phase, .44, .64, .94));
    const spring = (1 - hold) * (pulse(click, 0, .21, .5) + .38 * pulse(click, .5, .66, .94));
    const blink = (1 - hold) * pulse(click, .11, .28, .53);
    const shrug = run * wave(t, 1.65, -.42) + spring;
    const jump = 1.5 * near - .4 * y + 1.75 * hop - 1.8 * hold - 1.2 * jab + 2.6 * spring;
    const right = 20.99 + .6 * x + .45 * near - .6 * hold;
    const lift = .7 * near + .46 * jump + .42 * shrug;
    const recoil = .81 * run * wave(t, 1.65, .04) + .55 * jab;
    set(frame, { d: `M${16.99 - .8 * near - .7 * shrug} 21H${5 - .48 * near}a2 2 0 0 1-2-2V${5 - .42 * recoil}a2 2 0 0 1 2-2L19 ${3 - recoil}a2 2 0 0 1 2 2V${9 - lift}` });
    set(hill, { d: `M${17.286 - .22 * near + .26 * x} ${11.49 - lift}a2 2 0 0 0-2.2.424L${6 + .7 * x + 2 * shrug} 21` });
    set(sun, { cx: 9 + .42 * x - .41 * near - .84 * jab + .65 * run * wave(t, 1.65), cy: 9 + .31 * y - .28 * near - .68 * jab + .2 * shrug,
      rx: 2 + .24 * near - .5 * hold, ry: 2 + .14 * near - .46 * jab - 1.99 * blink + .35 * hold });
    set(finger, { d: `M${right - .55 * x} ${13 - lift + jab + .5 * hold}L${right} ${17 - jump + .85 * hold + .52 * jab}` });
    pose(dot, { x: right - 20.99, y: -jump, cx: 21, cy: 21, sx: 1 + .3 * near + .22 * hop + .25 * spring - .26 * hold });
  };
};

export const LayoutGridCircles: Drawing = root => {
  const jars = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dy]) =>
    ({ dx, dy, jar: part(root, "circle") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    for (const [i, { jar, dx, dy }] of jars.entries()) {
      const gaze = (dx * x + dy * y) * (1 - run) * (1 - hold);
      const fill = run * wave(t, 2, .16 - i / 4);
      const pass = run * wave(t, 2, -.07 - i / 4);
      const delay = .096 * i;
      const pop = (1 - hold) * (pulse(click, delay, .18 + delay, .53 + delay) - .34 * pulse(click, .49 + delay, .61 + delay, .98));
      const span = 5.5 + .21 * near + .12 * fill - 1.54 * hold + .93 * pop;
      set(jar, { cx: 12 + dx * span + .43 * x - dy * .44 * pass,
        cy: 12 + dy * span + .43 * y + dx * .44 * pass,
        r: 3.5 - .33 * near + .8 * gaze + 1.09 * fill + .14 * pass - .86 * hold + .57 * pop });
    }
  };
};

export const ListXCorner: Drawing = root => {
  const top = path(root, "");
  const middle = path(root, "");
  const last = path(root, "");
  const cross = path(root, "m15 16 5 5M20 16l-5 5");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const phase = t / 1.95 % 1;
    const write = run * wave(t, 1.95, .03);
    const follow = run * wave(t, 1.95, -.18);
    const sneak = run * pulse(phase, .28, .72, .82);
    const slap = run * pulse(phase, .71, .81, 1);
    const flick = (1 - hold) * (pulse(click, 0, .18, .46) - .35 * pulse(click, .42, .6, .94));
    const snap = (1 - hold) * pulse(click, .05, .29, .7);
    const slant = .85 * y - .72 * near - 1.2 * hold + .9 * snap;
    set(top, { d: `M3 ${5 + .73 * write}L${16 + near + x + 3.8 * write - 4 * hold + 3 * snap} ${5 + slant - 1.17 * follow}` });
    set(middle, { d: `M3 ${12 + .81 * follow}L${16 + x + 3.5 * follow - 2 * hold + 2.5 * snap} ${12 + .7 * slant + 1.04 * write - .65 * slap}` });
    set(last, { d: `M3 19L${11.5 - 2.55 * near + .5 * x + 3.34 * sneak - 2.4 * slap - 3 * hold + 1.5 * snap} ${19 + .8 * y - sneak + 1.65 * slap + 2 * hold}` });
    pose(cross, { cx: 17.5, cy: 18.5, x: .4 * x + .95 * sneak - 2.45 * slap - 1.7 * hold + .9 * flick,
      y: .56 * y + .48 * near + .69 * follow - 1.36 * flick,
      turn: 9 * near - 18 * sneak + 11 * slap - 23 * flick - 9 * hold,
      sx: 1 + .13 * near - .46 * hold + .13 * flick, sy: 1 + .13 * slap + .22 * hold + .2 * flick });
  };
};

export const MailQuestionMark: Drawing = root => {
  const envelope = path(root, "");
  const flap = path(root, "");
  const hook = path(root, "M20 18.5c.5-1 2-1 2-2.5a2 2 0 0 0-2-2 2.5 2.5 0 0 0-2 1");
  const dot = path(root, "M20 22h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const scratch = run * wave(t, .95);
    const nod = run * wave(t, 1.9, -.16);
    const dip = run * wave(t, 1.9, -.34);
    const hop = (1 - hold) * (pulse(click, 0, .2, .48) + .4 * pulse(click, .48, .64, .91));
    const shrug = (1 - hold) * (pulse(click, .08, .3, .58) - .44 * pulse(click, .5, .73, 1));
    const fold = 12.7 + 1.47 * near + .34 * y + 2.33 * dip + 1.42 * hold - 4.45 * shrug;
    const center = 12 - 1.67 * near + .55 * x - 1.43 * nod - .55 * hold - 1.05 * dip;
    const seam = 7 - .83 * near - .47 * dip + .76 * hold - .28 * shrug;
    const up = .13 * near - .3 * y + .71 * nod + 1.28 * hop - .91 * hold;
    const shoulder = 6 - .72 * near + .47 * hold - .4 * dip;
    set(envelope, { d: `M22 ${10.35 - up - .58 * near}V${shoulder}a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2H${16.3 - 1.12 * near - nod - .9 * hop}` });
    set(flap, { d: `M22 ${seam}L${center + 1.03} ${fold}a2 2 0 0 1-2.06 0L2 ${7 - .62 * near + .92 * nod + .55 * hold - .59 * shrug}` });
    const side = .14 * near + .44 * x + .41 * dip;
    pose(hook, { cx: 20, cy: 16, turn: -19 * near - 6 * x + 21 * scratch + 17 * hold + 27 * shrug,
      sx: 1 + .06 * near + .18 * scratch - .15 * hold, sy: 1 + .025 * near - .13 * scratch - .25 * hold,
      x: side, y: -up });
    pose(dot, { cx: 20, cy: 22, sx: 1 + .27 * near + .24 * hop,
      x: side + .47 * near - .8 * scratch, y: .01 * near - .74 * nod + .19 * dip - 1.49 * hop });
  };
};

export const MapPinHouse: Drawing = root => {
  const pin = part(root, "g");
  const hood = path(pin, "");
  const lamp = part(pin, "circle", { cx: 10, cy: 10 });
  const house = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const peek = run * wave(t, 2.1, .16);
    const welcome = run * wave(t, 1.05, -.17);
    const door = run * wave(t, 1.05, -.31);
    const pop = (1 - hold) * (pulse(click, 0, .19, .51) + .33 * pulse(click, .49, .64, .92));
    const sway = (1 - hold) * (pulse(click, .05, .3, .61) - .44 * pulse(click, .53, .73, 1));
    // Draw the lip back along the arc to make room for the rising roof.
    const arc = .26 * near * (1 - .72 * hold) + .13 * peek + .13 * welcome + .15 * pop;
    set(hood, { d: `M${10 + 8 * Math.cos(arc)} ${10 - 8 * Math.sin(arc)}A8 8 0 0 0 2 10c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 .601.2` });
    pose(pin, { cx: 10, cy: 22, turn: 3.6 * near + 2.3 * x + 5.2 * peek - 8 * sway,
      x: -.71 * near, y: -1.17 * near + .33 * y - .49 * peek + .84 * hold - .57 * pop,
      sy: 1 - .05 * near - .13 * hold - .037 * peek, sx: 1 - .062 * near + .035 * peek });
    set(lamp, { cx: 10 + .31 * x - .42 * near - .36 * peek, cy: 10 + .38 * y - .4 * welcome - .46 * pop,
      r: 3 + .17 * near + .77 * run * wave(t, 1.05) - .95 * hold + .71 * sway });
    const ridge = 14.168 - 1.27 * near + .4 * y - 1.02 * welcome + 2.9 * hold - 2.05 * pop;
    const eave = 17 - .49 * near - .48 * welcome + 1.47 * hold - .86 * pop;
    const lean = .65 * x + .56 * peek;
    const latch = 19 - .54 * near - .9 * door + 1.33 * hold - 1.35 * pop;
    set(house, { d: `M15 22a1 1 0 0 1-1-1V${eave}a1 1 0 0 1 .445-.832L${17.445 + lean} ${ridge}a1 1 0 0 1 1.11 0L21.555 ${eave - .832}A1 1 0 0 1 22 ${eave}V21a1 1 0 0 1-1 1zM18 22V${latch}` });
  };
};

function openPin(root: SVGGElement, shoulder: string, tail: string) {
  const pin = part(root, "g");
  const edge = path(pin, `${shoulder}a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0${tail}`);
  const ring = part(pin, "circle", { cx: 12, cy: 10, r: 3 });
  return { pin, ring, edge };
}

export const MapPinMinus: Drawing = root => {
  const { pin, ring } = openPin(root, "M18.977 14C19.6 12.701 20 11.343 20 10", " 32 32 0 0 0 .824-.738");
  const dash = path(root, "M16 18h6");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const float = run * wave(t, 1.85, .04);
    const draw = run * wave(t, 1.85, -.15);
    const slide = run * wave(t, 1.85, -.33);
    const out = (1 - hold) * (pulse(click, 0, .23, .56) - .32 * pulse(click, .49, .67, .93));
    const settle = (1 - hold) * (pulse(click, .05, .32, .61) - .36 * pulse(click, .55, .73, 1));
    pose(pin, { cx: 12, cy: 10, x: .86 * x - .66 * near - .95 * slide, y: .52 * y - .51 * near - 1.21 * float + 1.54 * hold + .65 * settle,
      sx: 1 - .04 * near - .095 * draw + .04 * hold, sy: 1 - .06 * near - .065 * float - .12 * hold + .025 * settle,
      turn: 3.5 * x - 3 * draw - 5 * settle });
    set(ring, { cx: 12 + .7 * x + .78 * slide, cy: 10 + .6 * y - .6 * draw,
      r: 3 - .29 * near - .71 * draw + .91 * hold + .78 * out });
    pose(dash, { cx: 19, cy: 18, x: .6 * x - .67 * near - 1.51 * slide + 1.82 * out,
      y: .54 * y + .52 * near - .9 * draw + 1.18 * hold, sx: 1 - .26 * near - .15 * draw + .11 * hold + .49 * out,
      sy: 1 + .14 * near - .49 * hold + .16 * draw + .22 * out });
  };
};

export const MapPinOff: Drawing = root => {
  const lower = part(root, "g");
  const upper = part(root, "g");
  path(lower, "M17.072 17.072c-1.634 2.17-3.527 3.912-4.471 4.727a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 1.432-4.568");
  path(upper, "M8.475 2.818A8 8 0 0 1 20 10c0 1.183-.31 2.377-.81 3.533");
  const brow = path(upper, "M12.75 7.09a3 3 0 0 1 2.16 2.16");
  const chin = path(lower, "M9.13 9.13a3 3 0 0 0 3.74 3.74");
  const slash = path(root, "m2 2 20 20");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const slip = run * wave(t, 1.55);
    const drift = run * wave(t, 1.55, -.22);
    const avert = run * wave(t, 1.55, -.36);
    const ease = (1 - hold) * (pulse(click, 0, .24, .56) - .34 * pulse(click, .48, .65, .98));
    const split = 1.08 * near + .82 * drift + .47 * hold - .83 * ease;
    const along = .45 * (x + y) + 1.79 * slip;
    const scale = 1 - .081 * near - .17 * hold - .052 * drift + .056 * ease;
    pose(lower, { x: -split + .54 * x + .7 * slip, y: .63 * split + .49 * y + .74 * slip, turn: 6 * drift + 2 * y - 2.1 * slip, sx: scale });
    pose(upper, { x: split + .54 * x - .6 * slip, y: -.82 * split + .34 * y - .46 * near - .46 * slip, turn: -6 * drift + 2 * x - 3 * near, sx: scale });
    pose(brow, { cx: 12, cy: 10, turn: -13 * near - 25 * avert + 13 * ease, y: -.31 * near - .5 * avert, x: .38 * near });
    pose(chin, { cx: 12, cy: 10, turn: -11 * near - 21 * avert + 15 * ease, x: -.68 * avert, y: -.39 * near });
    pose(slash, { x: along, y: .8 * along + 1.5 * hold, turn: -6.5 * near + 1.6 * (x - y) + 5 * slip + 8 * hold + 9 * ease,
      sx: 1 - .085 * near - .04 * slip * slip + .05 * hold });
  };
};

export const MapPinPlus: Drawing = root => {
  const { pin, ring, edge } = openPin(root, "M19.914 11.105A7 7 0 0 0 20 10", " 32 32 0 0 0 .824-.738");
  const across = path(root, "");
  const upright = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const phase = t / 1.55 % 1;
    const hop = run * (pulse(phase, 0, .24, .46) + .47 * pulse(phase, .46, .63, .84));
    const plant = run * wave(t, 1.55, -.27);
    const tall = run * wave(t, 1.55, -.4);
    const wide = run * wave(t, 1.55, -.58);
    const stamp = (1 - hold) * (pulse(click, 0, .16, .43) - .37 * pulse(click, .35, .54, .86));
    const pop = (1 - hold) * (pulse(click, .03, .26, .56) + .32 * pulse(click, .55, .69, .97));
    pose(pin, { cx: 12, cy: 22, x: -1.28 * near + .48 * x - .68 * hop - .55 * pop, y: -2.24 * hop - 1.05 * near + .39 * y + .89 * stamp,
      sx: 1 - .055 * near + .075 * plant + .05 * hold, sy: 1 - .041 * near - .18 * hold - .043 * plant + .025 * stamp,
      turn: 1.8 * x - 2.6 * hop });
    pose(edge, { cx: 4, cy: 10, sx: 1 + .055 * wide, sy: 1 });
    set(ring, { cx: 12 + .57 * x + .54 * wide, cy: 10 + .41 * y - .63 * tall,
      r: 3 + .39 * near + .87 * plant - .92 * hold + .47 * stamp });
    const cx = 19 + .49 * near + .46 * x + .55 * tall - .81 * hold;
    const cy = 18 - 1.09 * near + .36 * y + 1.06 * tall + 2.13 * hold + .71 * pop;
    const vertical = 3 + .27 * near + .66 * tall - .38 * hold + .74 * pop;
    const horizontal = 3 + .32 * near + .72 * wide - .37 * hold + .84 * pop;
    set(upright, { d: `M${cx} ${cy - vertical}v${2 * vertical}` });
    set(across, { d: `M${cx - horizontal} ${cy}h${2 * horizontal}` });
  };
};

export const MapPinX: Drawing = root => {
  const { pin, ring } = openPin(root, "M19.752 11.901A7.8 7.8 0 0 0 20 10", "l.09-.077");
  const arms = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = play(over, hold, click);
    const fold = run * wave(t, 1.6, .16);
    const other = run * wave(t, 1.6, .02);
    const recoil = run * wave(t, 1.6, -.16);
    const fling = (1 - hold) * (pulse(click, 0, .18, .47) + .35 * pulse(click, .48, .61, .9));
    const wobble = (1 - hold) * (pulse(click, .02, .23, .46) - .62 * pulse(click, .4, .58, .8) + .21 * pulse(click, .74, .86, 1));
    pose(pin, { cx: 12, cy: 22, x: -1.21 * near + .54 * x - .65 * recoil, y: -.5 * near + .45 * y - .9 * other,
      turn: -4.2 * near + 2.2 * x - 4.7 * recoil + 4.2 * hold - 9 * wobble,
      sx: 1 - .084 * near - .096 * recoil - .06 * hold, sy: 1 - .058 * near - .064 * recoil + .063 * hold });
    pose(ring, { cx: 12, cy: 10, x: .53 * x - .88 * fold - .54 * hold, y: .4 * y + .57 * other,
      sx: 1 - .11 * near - .15 * fold - .1 * hold + .33 * fling, sy: 1 + .085 * near + .1 * other });
    const cx = 19 + .4 * x - .08 * near - .7 * other;
    const cy = 18 + .53 * y - .26 * near + .68 * recoil + 1.23 * hold - .75 * fling;
    const a = 2.5 + .08 * near - .45 * fold - .33 * hold + .72 * fling;
    const b = 2.5 + .08 * near - .45 * other - .33 * hold + .72 * fling;
    const rise = 2.5 + .19 * near + .31 * other - .34 * hold + .31 * fling;
    set(arms, { d: `M${cx - a} ${cy - rise}l${2 * a} ${2 * rise}M${cx + b} ${cy - rise}l${-2 * b} ${2 * rise}` });
  };
};
