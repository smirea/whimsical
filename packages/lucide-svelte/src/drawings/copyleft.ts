import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loopWeight(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

export const Copyleft: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const letter = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const rock = loop * wave(t, 1.68);
    const roll = loop * wave(t, 1.68, -.16);
    const swing = (1 - hold) * (pulse(click, 0, .19, .51) - .44 * pulse(click, .38, .61, .94));
    const gape = 18 * near * (1 - hold) + 16 * roll + 18 * swing - 17 * hold;
    const angle = (45 + gape) * Math.PI / 180;
    const r = 4 + .68 * near + .32 * rock - .65 * hold;
    const edge = 12 - r * Math.cos(angle), lip = r * Math.sin(angle);
    set(letter, { d: `M${edge} ${12 + lip}a${r} ${r} 0 1 0 0 ${-2 * lip}` });
    pose(letter, { x: .69 * x - .56 * rock - .71 * swing + .6 * roll, y: .7 * y - .4 * rock, turn: 31 * rock - 10 * y + 33 * swing });
    const squeeze = .055 * near + .052 * loop * wave(t, .84, -.12) + .035 * swing - .12 * hold;
    pose(ring, { x: .79 * roll, y: -.47 * rock, turn: -37 * roll - 22 * swing, sx: 1 - squeeze, sy: 1 + .48 * squeeze });
  };
};

export const Crop: Drawing = root => {
  const lower = path(root, "");
  const upper = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, .18, .49) - .46 * pulse(click, .36, .57, .94));
    const slide = 1.18 * near + 1.44 * hold - 2.16 * spring;
    const a = slide + 1.73 * loop * wave(t, 1.8);
    const b = slide + 1.73 * loop * wave(t, 1.8, -.17);
    const drag = 1.13 * loop * wave(t, 1.8, -.23) + .65 * spring;
    set(lower, { d: `M${6 + a} ${2 - drag}V${16 - a}a2 2 0 0 0 2 2H${22 + drag}` });
    set(upper, { d: `M${18 - b} ${22 + drag}V${8 + b}a2 2 0 0 0-2-2H${2 - drag}` });
    pose(root, { x: .72 * x, y: .72 * y, turn: 3 * (x + y) + 4 * (a - b) });
  };
};

export const Delete: Drawing = root => {
  const thumb = path(root, "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z");
  const cross = path(root, "M12 9l6 6m0-6-6 6");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const shove = loop * wave(t, 1.62);
    const trail = loop * wave(t, 1.62, -.14);
    const strike = loop * wave(t, .81, -.16);
    const jab = (1 - hold) * (pulse(click, 0, .15, .42) - .46 * pulse(click, .31, .52, .87));
    const spin = (1 - hold) * (pulse(click, .03, .25, .53) - .59 * pulse(click, .4, .64, .97));
    const tip = -1.23 * near + .38 * x - 1.43 * shove - 1.54 * jab + 3.04 * hold;
    const back = -.34 * near + .45 * x - 1.78 * trail - 1.72 * spin - 1.35 * hold;
    pose(root, { y: .85 * y, turn: -3 * near + 3 * y - 4 * trail + 5 * jab });
    pose(thumb, { cx: 2, x: tip, sx: 1 + (back - tip) / 20, sy: 1 - .1 * hold + .05 * shove });
    pose(cross, { cx: 15, x: .64 * back + .36 * tip - .84 * strike - .92 * jab - .86 * near - .56 * hold,
      turn: 15 * strike + 20 * spin, sx: 1 + .04 * hold - .09 * loop - .1 * spin, sy: 1 - .2 * hold - .08 * strike });
  };
};

export const Disc: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const hole = part(root, "circle", { cx: 12, cy: 12, r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const third = loop * pulse(t % 1.8, 1.07, 1.43, 1.8);
    const wobble = loop * wave(t, .6);
    const whirl = (1 - hold) * (pulse(click, 0, .19, .6) + .35 * pulse(click, .46, .69, .98));
    const warp = .082 * near + .064 * wobble + .058 * third + .12 * hold - .09 * whirl;
    pose(rim, { y: .73 * third, sx: 1 + .32 * warp, sy: 1 - warp,
      turn: 16 * x + 37 * loop * wave(t, 1.8) + 24 * third - 33 * whirl });
    const drift = 1 - .78 * loop - .8 * whirl - .86 * hold;
    set(hole, { cx: 12 + 1.75 * x * drift + 2.53 * loop * wave(t, 1.8, .25) + 2.97 * whirl * wave(click, .56),
      cy: 12 + 1.75 * y * drift + 2.53 * loop * wave(t, 1.8) + third - 2.97 * whirl * wave(click, .56, .25) });
  };
};

export const Divide: Drawing = root => {
  const top = part(root, "circle", { r: 1 });
  const bar = path(root, "M5 12H19");
  const bottom = part(root, "circle", { r: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const peek = loop * wave(t, 1.56);
    const tilt = loop * wave(t, 1.56, -.16);
    const first = (1 - hold) * (pulse(click, 0, .16, .43) - .57 * pulse(click, .3, .53, .85));
    const second = (1 - hold) * (pulse(click, .04, .28, .6) - .5 * pulse(click, .48, .69, .99));
    const lean = 1.22 * x + 1.44 * tilt;
    const turn = 6 * near - 4 * x + 12 * tilt - 9 * first + 9 * second;
    const slope = Math.tan(turn * Math.PI / 180);
    set(top, { cx: 12 + lean - first, cy: 6 + slope * (lean - first) + 1.05 * near + .51 * y + 1.12 * peek - 2.91 * hold + 1.1 * first });
    set(bottom, { cx: 12 - lean + second, cy: 18 + slope * (second - lean) - .36 * near + .51 * y + 1.62 * peek + 2.23 * hold - 1.74 * second });
    pose(bar, { y: .51 * y + .56 * peek + .54 * (first - second),
      turn, sx: 1 - .16 * hold + .12 * peek });
  };
};

export const Ear: Drawing = root => {
  const rim = path(root, "");
  const curl = path(root, "M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const cup = loop * wave(t, 1.74);
    const hook = loop * wave(t, 1.74, -.2);
    const twitch = loop * wave(t, .87, -.15);
    const flick = (1 - hold) * (pulse(click, 0, .16, .4) - .5 * pulse(click, .27, .51, .81));
    const perk = (1 - hold) * (pulse(click, .02, .24, .59) - .36 * pulse(click, .45, .67, .98));
    const reach = 1.15 * near + 1.42 * cup + 1.2 * perk - 2.05 * hold;
    const lobe = .92 * hook + .78 * perk;
    set(rim, { d: `M${6 - reach} 8.5a${6.5 + reach / 2} 6.5 0 1 1 ${13 + reach} 0c0 6 ${-6 + lobe} 6 ${-6 + lobe} 10a3.5 ${3.5 - .62 * hook} 0 1 1 -7 0` });
    pose(curl, { cx: 12.5, cy: 8.5, turn: 13 * twitch + 19 * flick, x: -.35 * reach, y: .51 * twitch - .54 * flick });
    pose(root, { x: .83 * x, y: .64 * y - .65 * perk, turn: -7 * near + 5 * x - 8 * cup + 6 * hook,
      sx: 1 + .08 * hold, sy: 1 - .2 * hold });
  };
};

export const Eclipse: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const shade = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const pass = loop * wave(t, 2);
    const lag = loop * wave(t, 2, -.17);
    const sweep = (1 - hold) * (pulse(click, 0, .22, .56) - .41 * pulse(click, .43, .66, .96));
    // Shift the middle of the semicircle along its normal, leaving both tips on the rim.
    const slide = 1.52 * near * (1 - hold) + 2.63 * pass - 3.1 * hold + 2.43 * sweep;
    const a = 2.7614 + .51 * slide, b = 2.7614 + .24 * slide, m = 12 - slide, n = 12 + slide;
    set(shade, { d: `M12 2C${12 - a} ${2 + a} ${m - b} ${n - b} ${m} ${n}S${22 - a} ${12 + a} 22 12` });
    pose(shade, { turn: 15 * near + 12 * x + 24 * lag - 32 * sweep });
    const tilt = .057 * near + .086 * lag - .055 * sweep;
    pose(root, { turn: 13 * y + 19 * pass, sx: 1 - tilt, sy: 1 + .36 * tilt });
  };
};

export const Eject: Drawing = root => {
  const lid = path(root, "M4 13a1 1 0 0 1-.72-1.695l7.257-7.668a2 2 0 0 1 2.926 0l7.256 7.668A1 1 0 0 1 20 13z");
  const bar = part(root, "rect", { x: 3, y: 17, width: 18, height: 4, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const spring = loop * wave(t, 1.6);
    const bob = loop * wave(t, .8, -.19);
    const launch = (1 - hold) * (pulse(click, 0, .185, .47) + .42 * pulse(click, .44, .66, .97));
    const kick = (1 - hold) * (pulse(click, .03, .28, .57) - .43 * pulse(click, .44, .67, .99));
    const lift = 1.25 * near * (1 - hold) + 1.52 * spring + .64 * bob + 2.05 * launch - .64 * hold;
    pose(lid, { cy: 13, x: .78 * x, y: -lift, turn: 3.7 * x + 2.5 * spring - 3 * launch,
      sx: 1 - .086 * spring + .1 * hold, sy: 1 - .36 * hold - .055 * lift + .043 * bob });
    const squash = loop * wave(t, 1.6, -.15);
    pose(bar, { cy: 19, y: .4 * near + .32 * y + .53 * squash + .8 * kick,
      sx: 1 + .11 * squash - .13 * kick, sy: 1 - .19 * squash + .13 * hold - .22 * kick });
  };
};

export const Engine: Drawing = root => {
  const valve = path(root, "");
  const crank = path(root, "");
  path(root, "M6 16a2 2 0 0 0 2 2h1a2 2 0 0 1 1.6.8l.3.4a2 2 0 0 0 1.6.8h2.264a2 2 0 0 0 1.789-1.106l1.67-3.341a1 1 0 0 1 .895-.553H21a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-3.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 7h-4a1 1 0 0 0-.8.4l-.9 1.2a1 1 0 0 1-.8.4H7a1 1 0 0 0-1 1z");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const pump = loop * wave(t, .86);
    const push = loop * wave(t, 1.72, -.14);
    const rattle = loop * wave(t, .43, -.16);
    const pop = (1 - hold) * (pulse(click, 0, .17, .42) - .48 * pulse(click, .32, .52, .86));
    const jerk = (1 - hold) * (pulse(click, .03, .255, .51) - .47 * pulse(click, .39, .61, .97));
    const cap = 3 - 1.02 * near * (1 - hold) - 1.36 * pump + .42 * hold - 1.24 * pop;
    const side = 2 - .57 * loop + 1.17 * push - 1.56 * jerk + .56 * hold;
    set(valve, { d: `M10 ${cap}h6m-3 0V7` });
    set(crank, { d: `M${side} 10v6m0-3H6` });
    pose(root, { x: .71 * x - .64 * push + .32 * rattle + .67 * jerk, y: .62 * y + .54 * pump + .55 * pop,
      turn: 4 * near + 3 * x + 4.6 * rattle - 6 * jerk, sy: 1 - .06 * hold - .044 * rattle });
  };
};

export const Equal: Drawing = root => {
  const upper = path(root, "M5 9H19");
  const lower = path(root, "M5 15H19");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = loopWeight(over, hold, click);
    const tip = loop * wave(t, 1.84) ** 3;
    const copy = loop * wave(t, 1.84, -.115) ** 3;
    const balance = loop * wave(t, .92, -.18);
    const parting = (1 - hold) * (pulse(click, 0, .2, .49) - .29 * pulse(click, .39, .57, .76) + .23 * pulse(click, .69, .81, 1));
    const gap = .69 * near * (1 - hold) + .71 * balance + 2.21 * parting - 1.03 * hold;
    const angle = (9 * near + 5 * x) * (1 - hold) * (1 - over) * (1 - parting);
    pose(upper, { cy: 9, y: -gap + .68 * y, x: .54 * x + .74 * tip, turn: angle + 15 * tip, sx: 1 + .09 * balance });
    pose(lower, { cy: 15, y: gap + .68 * y, x: .54 * x + .74 * copy, turn: .24 * angle + 15 * copy, sx: 1 - .09 * balance });
  };
};
