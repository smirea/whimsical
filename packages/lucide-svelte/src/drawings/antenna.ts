import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function listening(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function rebound(click: number, hold: number, lag = 0) {
  const t = click - lag;
  return (1 - hold) * (pulse(t, 0, .17, .38) - .35 * pulse(t, .32, .46, .62) + .16 * pulse(t, .57, .69, .84));
}

export const Antenna: Drawing = root => {
  const rake = part(root, "g");
  const teeth = [-1.5, -.5, .5, 1.5].map(() => path(rake, ""));
  const bar = path(rake, "");
  const mast = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const spring = rebound(click, hold);
    const comb = h * wave(t, 1.65);
    const rock = h * wave(t, 1.65, -.17);
    const span = 5 - 1.35 * hold + .9 * spring;
    const drift = 1.15 * x + 1.2 * rock + 1.8 * rebound(click, hold, .09);
    pose(rake, { cy: 7, x: drift, y: .6 * y + hold - .5 * rock, turn: 5 * x + 9 * rock - 7 * spring });
    set(bar, { d: `M${12 - 1.5 * span} 7h${3 * span}` });
    teeth.forEach((tooth, i) => {
      const u = i - 1.5;
      const mid = 12 + u * span;
      const tilt = 2.5 - 1.95 * near + x + 2.25 * comb + .6 * h * wave(t, .825, -.08 * i) + spring * u;
      const rise = 5 - hold + .5 * spring + .45 * h * wave(t, .825, -.12 * i);
      set(tooth, { d: `M${mid - tilt} ${7 + rise}L${mid + tilt} ${7 - rise}` });
    });
    const bend = 1.4 * x + 1.8 * comb + 3 * rebound(click, hold, .14);
    set(mast, { d: `M${12 + bend} ${16 + .65 * y + hold}Q${12 - bend * .45} 19 12 22` });
  };
};

export const Anvil: Drawing = root => {
  const iron = part(root, "g");
  const horn = path(iron, "");
  path(iron, "M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z");
  const legs = path(root, "");
  path(root, "M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const kick = rebound(click, hold);
    const strike = h * (1.28 * wave(t, .9) + .36 * wave(t, .45, .06));
    const drop = .23 * y * (1 - hold) + strike - .18 * Math.max(0, strike) + 1.22 * hold - 2.4 * kick;
    const shift = x + 1.3 * h * wave(t, 1.8, -.09);
    const turn = (-7.5 * near + .8 * x) * (1 - .65 * hold) + 5 * h * wave(t, 1.8) + 5 * kick;
    const dip = 1.65 * near + .32 * y + 1.55 * h * wave(t, .6, -.1) - 2.7 * rebound(click, hold, .07);
    pose(iron, { x: shift, y: drop, turn, sy: 1 - .12 * hold + .06 * kick });
    set(horn, {
      d: `M7 10L6 ${10 + .2 * dip}C3.79 ${10 + .64 * dip} 2 ${8.21 + dip} 2 ${6 + dip}
      C2 ${5.45 + dip} 2.45 ${5 + .91 * dip} 3 ${5 + .8 * dip}L7 5`
    });
    let d = "";
    for (const side of [-1, 1]) {
      const top = 12 + side * 3 + shift;
      const height = 12 + drop + side * 3 * Math.sin(turn * Math.PI / 180);
      d += `M${top} ${height}Q${top + side * (drop + 1.2 * hold)} 15 ${12 + side * 3} 17`;
    }
    set(legs, { d });
  };
};

export const Aperture: Drawing = root => {
  const rim = part(root, "g");
  part(rim, "circle", { cx: 12, cy: 12, r: 10 });
  const iris = part(rim, "g");
  const blades = Array.from({ length: 6 }, (_, i) => path(iris, "", { transform: `rotate(${60 * i} 12 12)` }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const flash = rebound(click, hold);
    const close = h * wave(t, 1.8, -.09);
    const twist = 15 * near + 4 * x - 3 * y + 24 * h * wave(t, 1.8) + 22 * hold - 46 * flash;
    const cant = -13 * h * wave(t, 1.8, -.24) + 7 * flash;
    pose(rim, { x: .75 * x, y: .75 * y, turn: cant, sx: 1 + .05 * close, sy: 1 - .09 * close - .09 * hold });
    pose(iris, { turn: twist - cant });
    // Each blade begins on its neighbour and ends exactly on the ring.
    const radius = 4 - .55 * near - 1.32 * close - 1.38 * hold + 2.5 * flash;
    const d = `M${12 - radius / Math.sqrt(3)} ${12 - radius}H${12 + Math.sqrt(100 - radius * radius)}`;
    for (const blade of blades) set(blade, { d });
  };
};

export const Apple: Drawing = root => {
  const stalk = path(root, "M12 6.528V3a1 1 0 0 1 1-1");
  const fruit = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const whip = rebound(click, hold);
    const roll = h * wave(t, 1.85, -.14);
    const plump = 1.65 * h * wave(t, 1.85, -.22) + 1.4 * rebound(click, hold, .1);
    const squash = .19 * hold - .08 * whip + .068 * h * wave(t, .925, -.17);
    pose(root, { cy: 15, x: .55 * x + .95 * roll, y: .55 * y + 1.25 * hold, turn: 5 * near + 6 * x + 11 * roll, sx: 1 + squash * .55, sy: 1 - squash });
    pose(stalk, { cy: 6.528, turn: 11 * near + 10 * x + 24 * h * wave(t, 1.85) - 32 * hold - 43 * whip, sx: 1, sy: 1 + .25 * near - .28 * hold });
    set(fruit, { d: `M18.237 21A15 15 0 0 0 22 11C22 ${5.82 - plump} 15.9 ${3.04 - plump} 12 6.528C8.1 ${3.04 + plump} 2 ${5.82 + plump} 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21` });
  };
};

export const Armchair: Drawing = root => {
  const back = path(root, "");
  const seat = path(root, "");
  const feet = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const bounce = rebound(click, hold);
    const lean = 1.85 * x + 1.9 * h * wave(t, 2, -.17);
    const top = 4 + .75 * y + 1.35 * hold - .8 * bounce - .6 * h * wave(t, 1);
    const spread = 1.45 * near - .65 * hold + 1.25 * rebound(click, hold, .11);
    const sway = .55 * x + 1.3 * h * wave(t, 2);
    const left = 5 - spread + sway;
    const right = 19 + spread + sway;
    const cushion = 2.6 * hold - 3.35 * bounce - 2.6 * h * wave(t, 1, -.09);
    const arm = .6 * y + hold + .85 * h * wave(t, 2, .18) - 1.35 * bounce + rebound(click, hold, .11);
    const other = .6 * y + hold - .85 * h * wave(t, 2, .18) - 1.35 * bounce + rebound(click, hold, .15);
    set(back, { d: `M${left} ${9 + arm}L${5 + lean} ${top + 2}q0 -2 2 -2h10q2 0 2 2L${right} ${9 + other}` });
    const edge = 13 + cushion * .34;
    const start = 7 + .58 * (left - 5);
    const end = 17 + .58 * (right - 19);
    set(seat, {
      d: `M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2Q${right + 2} 13.5 ${right + 2} ${11 + other}a2 2 0 0 0-4 0`
        + `Q${right - 2} ${edge} ${end - .5} ${edge}Q12 ${13 + cushion} ${start + .5} ${edge}`
        + `Q${left + 2} ${edge} ${left + 2} ${11 + arm}a2 2 0 0 0-4 0Q${left - 2} 13.5 3 16Z`,
    });
    const shuffle = 1.25 * h * wave(t, 2, -.29);
    set(feet, { d: `M5 18l${shuffle - hold} 2M19 18l${shuffle + hold} 2` });
  };
};

export const Asterism: Drawing = root => {
  const sparks = [[12, 6], [18, 17], [6, 17]].map(([cx, cy]) => ({ cx, cy, ink: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    sparks.forEach(({ cx, cy, ink }, i) => {
      const beat = h * wave(t, 1.65, .16 - i / 3);
      const flick = h * wave(t, 1.65, -.04 - i / 3);
      const burst = rebound(1.12 * click, hold, .13 * i);
      const flare = (i ? -.09 : .21) * near * (1 - hold - h);
      const length = 1 + flare + .08 * h + .21 * beat - .14 * hold + .29 * burst;
      const upright = 4 * length + .58 * flick;
      const width = 3.5 * length;
      const depth = 2 * length;
      const dx = (cx - 12) * (.07 * near - .25 * hold + .12 * burst);
      const dy = (cy - 12) * (.04 * near - .24 * hold + .14 * burst);
      pose(ink, { cx: 0, cy: 0, x: cx + dx + x + .58 * flick, y: cy + dy + y - .52 * beat, turn: 12 * near + 6 * x + 22 * flick + 26 * burst });
      set(ink, { d: `M0 ${-upright}V${upright}M${-width} ${-depth}L${width} ${depth}M${-width} ${depth}L${width} ${-depth}` });
    });
  };
};

export const Astroid: Drawing = root => {
  const rose = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const pop = rebound(click, hold);
    const points = [1.65 * near - y, x - .85 * near, y - near, -x - .85 * near];
    const reach = points.map((pull, i) => 9.186 + pull - 2.85 * hold + 1.85 * pop + 2.25 * h * wave(t, 1.75, .16 - i / 4));
    pose(rose, { x: .38 * x, y: .38 * y + .55 * near, turn: 6 * near + 4 * x + 7 * h * wave(t, .875) - 11 * pop });
    // Describe each quadrant in its own frame, sharing the rounded ends.
    let d = `M11.017 ${12 - reach[0]}`;
    for (let i = 0; i < 4; i++) {
      const north = reach[i], east = reach[(i + 1) % 4];
      const pinch = .514 + .12 * h * wave(t, 1.75, -.25 * i) + .19 * rebound(click, hold, .11) - .12 * hold;
      const a = north - (north - 1) * pinch;
      const b = east - (east - 1) * pinch;
      const u = 1.69, v = .983;
      if (i === 0) d += `a1 1 0 0 1 1.966 0C${12 + u} ${12 - a} ${12 + b} ${12 - u} ${12 + east} ${12 - v}`;
      if (i === 1) d += `a1 1 0 0 1 0 1.966C${12 + a} ${12 + u} ${12 + u} ${12 + b} ${12 + v} ${12 + east}`;
      if (i === 2) d += `a1 1 0 0 1 -1.966 0C${12 - u} ${12 + a} ${12 - b} ${12 + u} ${12 - east} ${12 + v}`;
      if (i === 3) d += `a1 1 0 0 1 0 -1.966C${12 - a} ${12 - u} ${12 - u} ${12 - b} ${12 - v} ${12 - east}`;
    }
    set(rose, { d });
  };
};

export const Atom: Drawing = root => {
  const nucleus = part(root, "circle", { cx: 12, cy: 12, r: 1 });
  const first = part(root, "ellipse");
  const second = part(root, "ellipse");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const fling = rebound(click, hold);
    const roll = 9 * near + 4 * x + h * (14 * wave(t, 1.65) + 4 * wave(t, .825)) - 17 * fling;
    const split = 5 * near + 3 * y + 11 * h * wave(t, 1.65, .27) - 6 * hold;
    const radius = 11.6 - 2.05 * hold + .85 * fling;
    const flex = .68 * h * wave(t, .825, -.11);
    pose(root, { x: .65 * x, y: .65 * y });
    set(first, { cx: 12, cy: 12, rx: radius + flex, ry: 5.23 - .82 * hold + .68 * fling, transform: `rotate(${45 + roll + split} 12 12)` });
    set(second, { cx: 12, cy: 12, rx: radius - flex, ry: 5.23 - .82 * hold + .68 * fling, transform: `rotate(${-45 + roll - split} 12 12)` });
    pose(nucleus, { x: .34 * h * wave(t, 1.65), y: .85 * h * wave(t, .825), sx: 1 + .36 * rebound(click, hold, .09) });
  };
};

export const Avocado: Drawing = root => {
  const skin = path(root, "M13.465 3.464a5 5 0 0 1 7.07 0 5 5 0 0 1 0 7.072c-1.204 1.203-2.38 2.89-2.614 4.577A8 8 0 1 1 8.886 6.08c1.687-.235 3.375-1.41 4.579-2.615");
  const pit = part(root, "circle", { r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const hop = rebound(click, hold);
    const nod = 7 * near + 5 * x + 4 * y + 12 * h * wave(t, 1.95, -.12) + 8 * hold - 19 * rebound(click, hold, .11);
    const billow = .055 * h * wave(t, .975, .1);
    // Make room for the orbit by handing off the gaze offset to the travelling pit.
    const free = (1 - hold) * (1 - .9 * pulse(click, 0, .17, .44)) - .87 * h;
    pose(root, { x: .55 * x, y: .55 * y });
    pose(skin, { cx: 10, cy: 14, turn: nod, sx: 1 + billow - .16 * hold, sy: 1 - billow - .085 * hold + .065 * hop });
    set(pit, {
      cx: 10 + 1.65 * x * free + 1.42 * h * wave(t, 1.95),
      cy: 14 + 1.65 * y * free + 1.42 * h * wave(t, 1.95, -.25) - 2.05 * hop,
    });
  };
};

export const Axe: Drawing = root => {
  const handle = path(root, "");
  const head = path(root, "M15 15.5a.5.5 0 0 0 .5.5A6.5 6.5 0 0 0 22 9.5a.5.5 0 0 0-.5-.5h-1.672a2 2 0 0 1-1.414-.586l-5.062-5.062a1.205 1.205 0 0 0-1.704 0L9.352 5.648a1.205 1.205 0 0 0 0 1.704l5.062 5.062A2 2 0 0 1 15 13.828z");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = listening(over, hold, click);
    const lift = rebound(click, hold);
    const swing = h * (wave(t, 1.65, -.17) + .32 * wave(t, .825, .16));
    const trail = h * wave(t, 1.65, -.27);
    const flex = 2.1 * trail + 1.5 * hold - 2.45 * rebound(click, hold, .09);
    const butt = -1.55 * trail + .8 * x - 1.25 * hold + 2 * lift;
    pose(root, { cx: 10, cy: 14, x: .65 * x, y: .65 * y, turn: -11 * near + 4 * x + 4 * y + 16 * swing + 29 * hold - 18 * lift });
    const tilt = 7 * swing + 8 * hold - 12 * lift;
    pose(head, { cx: 12.5, cy: 10.5, turn: tilt });
    const angle = tilt * Math.PI / 180;
    const dx = 1.5 * (Math.cos(angle) - Math.sin(angle));
    const dy = 1.5 * (Math.cos(angle) + Math.sin(angle));
    set(handle, { d: `M${12.5 + dx} ${10.5 + dy}Q${9.81 + flex} ${16.19 + flex} ${5.619 + butt} ${20.38 + butt}a1 1 0 0 1-3.001-3Q${6.81 + flex} ${13.19 + flex} ${12.5 - dx} ${10.5 - dy}` });
  };
};
