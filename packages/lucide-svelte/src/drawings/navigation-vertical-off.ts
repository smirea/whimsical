import { carryHover, part, path, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const NavigationVerticalOff: Drawing = root => {
  const point = path(root, "");
  const wings = path(root, "");
  const sash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const wind = over * (carryHover(hold, click) + free * ramp(click, .38, 1));
    const snap = free * (pulse(click, 0, .16, .37) - .62 * pulse(click, .32, .47, .69) + .26 * pulse(click, .6, .73, .96));
    const dip = free * pulse(click, .08, .35, .8);
    const slope = .09 * near + .04 * y - .19 * snap;
    const shift = .38 * x;
    // Both cut edges ride on the sash as it changes pitch.
    const onSash = (u: number) => u + (u - 12) * slope + shift;
    set(sash, { d: `M2 ${onSash(2)}L22 ${onSash(22)}` });
    const flutter = wind * (wave(t, .42) + .32 * wave(t, 1.68));
    const head = 12 + .68 * x + 1.06 * flutter + 1.42 * hold;
    const duck = Math.min(onSash(head - 1.74) - 6.98,
      2.62 + 1.91 * hold + .26 * near + .36 * y + .48 * wind * wave(t, .84));
    set(point, { d: `M${head - 1.74} ${duck + 1.98}l.81 -1.98a1 1 0 0 1 1.86 0L${16.18 + .52 * x + .52 * flutter + .85 * hold} ${10.52 + y * .58 + hold}` });
    const roll = 1.78 * wind * wave(t, 1.68, -.1);
    const tuck = .92 * hold - .8 * near + .4 * y + 1.32 * dip;
    const left = 4.07 + 1.45 * hold + roll + .52 * x;
    const end = 20 - 1.55 * hold + .38 * roll - .48 * near;
    const notch = 18.4 + tuck - .76 * wind * wave(t, .84, -.2);
    const heel = onSash(end) - .03;
    const sag = Math.max(.55, 20.9 + tuck - .57 * roll - heel);
    set(wings, { d: `M${end} ${heel}q0 ${sag + .66} -1.43 ${sag}L13.29 ${notch}a3 3 0 0 0-2.58 0L${left + 1.36} ${20.9 + tuck + .67 * roll}a1 1 0 0 1-1.36-1.28L8.61 ${onSash(8.61)}` });
  };
};

export const NepaliRupee: Drawing = root => {
  const blanket = path(root, "");
  const body = path(root, "");
  const hat = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const stride = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const kick = free * (pulse(click, 0, .19, .47) - .38 * pulse(click, .41, .59, .92));
    const tap = free * (pulse(click, .08, .29, .5) - .45 * pulse(click, .46, .64, .91));
    const roll = stride * wave(t, 1.8);
    const shoulder = stride * wave(t, 1.8, -.12);
    const nod = stride * wave(t, .9, -.21);
    const brim = 4 + .32 * y - .62 * near + .64 * nod + 1.03 * hold - 1.28 * tap;
    const tilt = .064 * near + .042 * x + .092 * shoulder - .16 * tap;
    set(hat, { d: `M6 ${brim - 4 * tilt}l12 ${12 * tilt}` });
    const waist = 12 - .48 * near + .43 * y + .97 * shoulder + .64 * hold;
    const bend = 14 + .75 * near + .62 * x + 1.26 * shoulder - 1.65 * hold;
    const joint = (brim + waist) / 2;
    const knee = 6 + .52 * x + .81 * shoulder + .88 * hold;
    const elbow = 10 + (bend - 10) * 4 / 3;
    set(body, { d: `M${14 + .55 * x + 1.54 * nod + 3.3 * kick - 2.1 * hold} ${20 + .5 * y - 1.22 * shoulder - 1.7 * kick}L${knee} ${waist}H10C${elbow} ${waist} ${elbow} ${brim} 10 ${brim}` });
    const reach = 2.88 + .9 * near + 1.23 * roll - 1.19 * hold;
    const tail = 14.88 - 1.65 * near + 1.92 * roll + .65 * y + .94 * kick;
    set(blanket, { d: `M${bend} ${joint}c${4.078 + roll} ${-.94 * near + .75 * nod} ${reach + 2.158} ${tail - joint - 2.202} ${reach} ${tail - joint}` });
  };
};

export const NigerianNaira: Drawing = root => {
  const posts = path(root, "");
  const top = path(root, "");
  const bottom = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const train = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spring = free * (pulse(click, 0, .18, .39) - .61 * pulse(click, .33, .52, .82));
    const salute = free * (pulse(click, .06, .28, .56) - .42 * pulse(click, .49, .65, .95));
    const slide = .82 * near * free + 1.49 * train * wave(t, .96) + 1.33 * spring;
    const lift = .53 * y * free + .57 * train * wave(t, .96, -.25);
    // The trailing end gives less ground so both rails still cross both posts.
    const upper = slide + .48 * x * free;
    const lower = -.83 * slide + .4 * x * free;
    set(top, { d: `M${4 + Math.min(upper, .39 * upper)} ${10 + lift - .65 * near * free - .81 * spring}H${20 + Math.max(upper, .39 * upper)}` });
    set(bottom, { d: `M${4 + Math.min(lower, .39 * lower)} ${14 + lift + .44 * near * free + .76 * spring}H${20 + Math.max(lower, .39 * lower)}` });
    const lean = .75 * near + .58 * x + 1.32 * train * wave(t, 1.92, -.14) - 1.08 * hold + 1.26 * salute;
    const flex = 2.45 * train * wave(t, .96, -.09) + 2 * spring;
    const h = 8 - 1.38 * hold + .65 * train * wave(t, .96, -.35);
    set(posts, { d: `M6 ${12 + h}V${12 - h + .25}a.25.25 0 0 1 .455-.143Q${12 + flex} 12 17.545 ${12 + h - .107}a.25.25 0 0 0 .455-.144V${12 - h}`, transform: `matrix(1 0 ${-lean / 8} 1 ${1.5 * lean} 0)` });
  };
};

export const Package2: Drawing = root => {
  const box = path(root, "");
  const tape = path(root, "");
  const seam = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const flap = over * (carryHover(hold, click) + free * ramp(click, .42, 1));
    const snap = free * (pulse(click, 0, .16, .38) - .54 * pulse(click, .28, .47, .72));
    const hop = free * (pulse(click, .045, .26, .52) - .37 * pulse(click, .45, .62, .93));
    const tip = .46 * x + 1.52 * flap * wave(t, 1.72) - .69 * snap;
    const up = Math.max(1.15 + Math.abs(tip),
      3 - .76 * near + .34 * y + 2.32 * hold - 1.13 * hop + .7 * flap * wave(t, .86));
    const rim = Math.max(up + Math.abs(tip) + 3.9,
      9.013 - 1.12 * near + .38 * y + 1.13 * flap * wave(t, .86, -.16) - 1.65 * hop + .54 * hold);
    const bow = 1.56 * flap * wave(t, .86, -.3) + 1.38 * snap;
    const base = 21 - .65 * hop + .49 * flap * wave(t, .86, -.31);
    set(box, { d: `M16.76 ${up + tip}a2 2 0 0 1 1.8 1.1L20.79 ${rim - .434}a2 2 0 0 1 .21 .891V${base - 2}a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V${rim + .459}a2 2 0 0 1 .211-.894L5.45 ${up - tip + 1.1}A2 2 0 0 1 7.24 ${up - tip}Z` });
    set(seam, { d: `M3.054 ${rim}Q12 ${rim + bow} 20.947 ${rim}` });
    const curl = 2.93 * near + .89 * x + 3.39 * flap * wave(t, 1.72, -.19) - 2.82 * hold - 6.91 * snap;
    set(tape, { d: `M12 ${up}Q${12 + curl} ${(up + rim) / 2} 12 ${rim + bow / 2 - .013}` });
  };
};

// Keep the two end caps planted on the frame. Only the inner pair can travel.
function stitch(index: number, level: number, travel: number, stretch = 0, upright = false) {
  const start = index === 0 ? 3 : index === 3 ? 19 - stretch : 4 + 5 * index + travel - stretch / 2;
  const length = (index === 0 || index === 3 ? 2 : 1) + stretch;
  return upright ? `M${level} ${start}v${length}` : `M${start} ${level}h${length}`;
}

function panel(root: SVGGElement) {
  const frame = part(root, "rect", { rx: 2 });
  return (left: number, top: number, right: number, bottom: number) =>
    set(frame, { x: left, y: top, width: right - left, height: bottom - top });
}

// Let the loop and the release take over the leading dash without
// flashing its approach pose as carryHover fades out.
function leadStep(near: number, over: number, free: number, click: number) {
  return near * (1 - over) * free * (1 - pulse(click, 0, .09, 1));
}

export const PanelBottomDashed: Drawing = root => {
  const frame = panel(root);
  const row = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const approach = leadStep(near, over, free, click);
    const march = over * (carryHover(hold, click) + free * ramp(click, .43, 1));
    const scatter = free * (pulse(click, 0, .2, .49) - .32 * pulse(click, .41, .58, .85));
    const floor = march * (wave(t, .88, -.28) + .32 * wave(t, 1.76));
    const press = 1.1 * hold;
    const top = 3 + .73 * near + .43 * y + press + .48 * march * wave(t, .88) - .9 * scatter;
    const bottom = 21 - .43 * near + .42 * y + 1.15 * floor - press + scatter;
    frame(3, top, 21, bottom);
    let d = "";
    for (let i = 0; i < 4; i++) {
      const lag = i === 3 ? .56 : .15 * i;
      const lift = march * wave(t, .88, -lag);
      const step = march * wave(t, .88, -lag - .25);
      const jump = free * pulse(click, i * .034, .16 + i * .046, .52 + i * .06);
      const stepUp = (i === 0 ? 1.29 : .36) * approach;
      const height = (top + 2 * bottom) / 3 + .15 * x * (i - 1.5) * free
        - stepUp - 1.24 * lift + (i % 2 ? 1.58 : -1.42) * jump;
      d += stitch(i, height, .6 * step + (i === 1 ? 1 : -1) * (.24 * hold - .75 * scatter), .15 * hold);
    }
    set(row, { d });
  };
};

export const PanelLeftDashed: Drawing = root => {
  const edge = path(root, "");
  const beads = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const approach = leadStep(near, over, free, click);
    const swing = over * (carryHover(hold, click) + free * ramp(click, .46, 1));
    const clack = free * (pulse(click, 0, .21, .43) - .48 * pulse(click, .36, .53, .79));
    const lean = swing * wave(t, 1.56, -.21) - .74 * clack;
    const left = 3 + .67 * near + .52 * x + 1.25 * lean - .9 * hold;
    const foot = 3 + .47 * x - 1.06 * lean - .66 * hold;
    const right = 21 - .72 * near + .52 * x + .96 * swing * wave(t, .78, -.2) - hold + clack;
    set(edge, { d: `M${left + 2} 3H${right - 2}a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H${foot + 2}a2 2 0 0 1-2-2L${left} 5a2 2 0 0 1 2-2Z` });
    let d = "";
    for (let i = 0; i < 4; i++) {
      const sway = swing * (wave(t, 1.56, -.134 * i) + .33 * wave(t, .78, -.16 * i));
      const delay = i * .052;
      const knock = free * (pulse(click, delay, .14 + delay, .34 + delay) - .52 * pulse(click, .29 + delay, .44 + delay, .74 + delay));
      const post = left + (foot - left) * i / 3;
      const reach = (1.18 - .38 * i) * approach;
      const side = post + (right - post) / 3 + reach + .13 * y * (i - 1.5) * free
        + (1.06 + .08 * i) * sway - (2.02 - .19 * i) * hold + (1.47 - .12 * i) * knock;
      d += stitch(i, side, .32 * sway + .24 * y, 0, true);
    }
    set(beads, { d });
  };
};

export const PanelRightDashed: Drawing = root => {
  const wall = path(root, "");
  const zip = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const approach = leadStep(near, over, free, click);
    const chatter = over * (carryHover(hold, click) + free * ramp(click, .39, 1));
    const settle = free * (pulse(click, .03, .31, .52) - .54 * pulse(click, .46, .61, .95));
    const stretch = chatter * wave(t, .82, -.21);
    const left = 3 + .74 * near + .5 * x + .64 * stretch + hold - settle;
    const right = 21 - .69 * near + .43 * x + .54 * chatter * wave(t, 1.64) - .79 * hold;
    const bulge = 1.68 * near + 2.63 * stretch + 2.14 * settle - 2.35 * hold;
    set(wall, { d: `M${left + 2} 3H${right - 2}a2 2 0 0 1 2 2q${bulge} 7 0 14a2 2 0 0 1-2 2H${left + 2}a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z` });
    let d = "";
    for (let i = 0; i < 4; i++) {
      const up = 3 - i;
      const tooth = chatter * (wave(t, .82, -.16 * up) + .38 * wave(t, .41, -.28 * up));
      const delay = .059 * up;
      const tug = free * (pulse(click, delay, .135 + delay, .33 + delay) - .45 * pulse(click, .28 + delay, .43 + delay, .69 + delay));
      const canvas = right + (i === 1 || i === 2 ? .44 * bulge : 0);
      const flick = (i === 3 ? 1.28 : .32) * approach;
      const side = canvas - (canvas - left) / 3 - flick + .1 * y * (up - 1.5) * free
        - 1.03 * tooth - .51 * hold + 1.72 * tug;
      d += stitch(i, side, .37 * tooth + .18 * y * free - .62 * tug, .33 * hold, true);
    }
    set(zip, { d });
  };
};

export const PanelTopBottomDashed: Drawing = root => {
  const frame = panel(root);
  const birds = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hop = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const spread = free * (pulse(click, 0, .19, .42) - .45 * pulse(click, .37, .54, .85));
    const breath = hop * wave(t, .94, -.19);
    const inset = -.24 * near + 1.32 * hold - 1.12 * spread;
    frame(3, 3 + inset + .44 * y - .82 * breath, 21, 21 - inset + .44 * y + .78 * hop * wave(t, .94, .35));
    let d = "";
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const order = dir < 0 ? i : 3 - i;
        const phase = -.125 * order - (dir > 0 ? .39 : 0);
        const jump = hop * (wave(t, .94, phase) + .18 * wave(t, 1.88, phase));
        const flight = hop * wave(t, .94, phase - .25);
        const jitter = free * pulse(click, .16, .34, .73) * wave(click, .23, phase);
        const line = 12 + .42 * y + .22 * x * (i - 1.5) + dir * (3 + (dir < 0 ? 1.21 : .26) * near * free
          + 1.04 * jump + 1.22 * spread + .58 * jitter - .88 * hold);
        d += stitch(i, line, -dir * (.68 * flight + .35 * x + .52 * jitter));
      }
    }
    set(birds, { d });
  };
};

export const PanelTopClose: Drawing = root => {
  const frame = panel(root);
  const divider = path(root, "");
  const grip = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const tug = over * (carryHover(hold, click) + free * ramp(click, .41, 1));
    const pull = tug * (wave(t, .84) + .35 * wave(t, 1.68));
    const follow = tug * wave(t, .84, -.14);
    const spring = free * (pulse(click, 0, .16, .36) - .54 * pulse(click, .3, .47, .71));
    const drop = free * (pulse(click, .08, .35, .57) - .36 * pulse(click, .49, .66, .98));
    const base = .42 * y - .65 * near;
    const rail = 9 + base - 1.1 * follow - 1.82 * hold - .98 * spring + 1.66 * drop;
    frame(3, 3 + base + .56 * follow - .78 * hold + .42 * drop,
      21, 21 + base - 1.43 * pull - 1.76 * hold + .78 * drop);
    set(divider, { d: `M3 ${rail}H21` });
    const peak = rail + 4 - .42 * near + .34 * hold - .49 * pull - .41 * spring;
    const half = 3 + .55 * near + .73 * tug * wave(t, .84, .22) + .68 * spring - 1.27 * hold;
    const rise = 3 + .62 * pull + .83 * spring + .62 * hold;
    set(grip, { d: `M${12 + 1.22 * x - half} ${peak + rise}l${half} ${-rise} ${half} ${rise}` });
  };
};

export const PanelTopOpen: Drawing = root => {
  const frame = panel(root);
  const blind = path(root, "");
  const cord = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const yawn = over * (carryHover(hold, click) + free * ramp(click, .42, 1));
    const pull = yawn * (wave(t, 2) + .38 * wave(t, 1, -.08));
    const sag = yawn * wave(t, 2, -.12);
    const bounce = free * (pulse(click, 0, .18, .41) - .48 * pulse(click, .36, .55, .81));
    const rebound = free * (pulse(click, .052, .27, .52) - .38 * pulse(click, .45, .63, .93));
    const base = .72 * near + .46 * y;
    const rail = 9 + base + 1.23 * sag + 2.26 * hold - 1.74 * rebound;
    const bow = 1.2 * near + 1.75 * sag - 1.33 * rebound;
    const tip = 17 + base + 1.46 * pull + 1.46 * hold - 2.66 * bounce;
    const length = 3 + .61 * pull - .56 * hold + .5 * rebound;
    const half = 3 + .48 * near + 1.02 * yawn * wave(t, 1, -.21) + .53 * bounce;
    frame(3, 3 + base + .86 * yawn * wave(t, 1, -.26) + .97 * hold - .68 * rebound,
      21, tip + 4 + .54 * sag - .64 * hold + 1.22 * bounce);
    set(blind, { d: `M3 ${rail}q9 ${bow} 18 0` });
    set(cord, { d: `M${12 + 1.3 * x - half} ${tip - length}l${half} ${length} ${half} ${-length}` });
  };
};
