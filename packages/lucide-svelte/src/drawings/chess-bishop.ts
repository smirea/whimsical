import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function pedestal(root: SVGGElement, wide = false) {
  path(root, wide
    ? "M4 20a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"
    : "M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z");
}

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, .94));
}

export const ChessBishop: Drawing = root => {
  pedestal(root);
  const mitre = part(root, "path");
  const slit = part(root, "path");
  const cap = path(root, "M9 2h6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const stride = h * wave(t, 1.84);
    const snap = (1 - hold) * (pulse(click, 0, .18, .46) - .42 * pulse(click, .35, .54, .86));
    const reach = 2.1 * x + 4.4 * stride - 3.4 * hold + 3 * snap;
    const dip = 1.45 * y * (1 - .65 * snap) + 1.65 * stride + 3.6 * hold - 1.6 * snap;
    pose(root, { x: .75 * x + .7 * stride, y: .5 * y });
    // Shear the control points, leaving the round pen and both heels intact.
    const point = (u: number, v: number) => {
      const height = (18 - v) / 16;
      return `${u + reach * height} ${v + dip * height}`;
    };
    set(mitre, { d: `M15 18C${point(16.5, 17.385)} ${point(18, 15.539)} ${point(18, 13.077)}
      C${point(18, 8.769)} ${point(14.5, 4.462)} ${point(12, 2)}
      C${point(9.5, 4.462)} ${point(6, 8.77)} ${point(6, 13.077)}
      C${point(6, 15.539)} ${point(7.5, 17.385)} 9 18` });
    pose(cap, { x: reach, y: dip, cx: 12, cy: 2, turn: 10 * x + 24 * h * wave(t, 1.84, -.11) - 22 * hold + 20 * snap });
    const wink = near - .6 * h * wave(t, .92, .1) + .45 * hold;
    set(slit, { d: `M${point(16, 7)}L${point(13.5 - .95 * snap, 9.5 - 1.72 * wink + 2.5 * snap)}` });
  };
};

export const ChessKing: Drawing = root => {
  pedestal(root, true);
  const crown = part(root, "path");
  const cross = part(root, "g");
  const sign = part(cross, "path");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const step = h * wave(t, 2.08);
    const spring = (1 - hold) * (pulse(click, 0, .16, .41) - .43 * pulse(click, .32, .53, .83));
    pose(root, { x: .97 * x + 1.42 * step, y: .78 * y - .57 * h * wave(t, 1.04, -.2) });
    const dip = .7 * y + 3.05 * hold - 1.55 * spring;
    const turn = (12 * x + 8 * near) * (1 - .76 * h) + 18 * step - 14 * hold - 23 * spring;
    const puff = -1.38 * h * wave(t, 2.08, -.085) - .045 * (turn - 18 * step);
    const left = 7 + dip + puff, right = 7 + dip - puff;
    const joint = 8.818 + dip;
    const width = 1.15 * hold + .48 * near;
    set(crown, { d: `M6.7 18l-1-1C${4.35 - width} ${15.682 + dip * .2} ${3 - width} ${14.09 + dip * .4} ${3 - width} ${12 + dip * .55}
      A${4.95 + width} ${12 + dip * .55 - left} 0 0 1 7.95 ${left}
      C9.534 ${left} 10.65 ${joint - 1.363} 12 ${joint}
      C13.35 ${joint - 1.363} 14.466 ${right} 16.05 ${right}
      A${4.95 + width} ${12 + dip * .55 - right} 0 0 1 ${21 + width} ${12 + dip * .55}
      C${21 + width} ${14.082 + dip * .4} ${19.641 + width} ${15.673 + dip * .2} 18.3 17l-1 1` });
    // Lift the bar clear of the rising lobe as it passes over the centre.
    const lift = .98 * h + .0014 * turn * turn + .65 * spring;
    set(sign, { d: `M10 ${4 - lift}h4M12 ${2 - lift}V8.818` });
    pose(cross, { cy: 8.818, y: dip, turn });
  };
};

export const ChessKnight: Drawing = root => {
  pedestal(root);
  const back = part(root, "path");
  const head = part(root, "g");
  path(head, "M19 9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456");
  const crest = path(head, "M15 5L16.425 3.575");
  const mane = path(head, "M17 8L18.53 6.47");
  const neck = part(root, "path");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const leap = (1 - hold) * pulse(click, 0, .17, .48);
    const land = (1 - hold) * pulse(click, .28, .47, .84);
    const hop = h * wave(t, 1.72, -.2);
    const nod = h * wave(t, .86);
    const dx = 1.4 * x - 1.55 * hop + .85 * hold - 1.7 * leap;
    const dy = .52 * y - .75 * hop - .47 * hold - 1.2 * leap + .58 * land;
    const turn = -4 * y - 9 * nod - 16 * hold + 12 * leap - 6 * land;
    pose(root, { x: .76 * x - .8 * h * wave(t, 1.72, -.34), y: .62 * y });
    pose(head, { x: dx, y: dy, turn, cy: 9 });
    // Carry the two ends of the moving head into the stationary shoulders.
    const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const bx = 12 + dx + 7 * c, by = 9 + dy + 7 * s;
    set(back, { d: `M16.5 18C17.5 16 ${bx} ${by + 4} ${bx} ${by}` });
    const jawX = 12 + dx - 3.5 * c - 5.784 * s, jawY = 9 + dy - 3.5 * s + 5.784 * c;
    const hoof = 7 + 1.55 * h * wave(t, .86, -.21) - 1.65 * leap + 1.15 * hold;
    set(neck, { d: `M${jawX + 1.213 * c + 2.599 * s} ${jawY + 1.213 * s - 2.599 * c}L${jawX} ${jawY}L${hoof} 18` });
    const toss = 1.35 * near + 2.9 * leap - .72 * hold;
    set(crest, { d: `M15 5L${16.425 + toss + h * wave(t, .86, -.1)} ${3.575 - .66 * toss}` });
    set(mane, { d: `M17 8L${18.53 + .85 * toss + 1.3 * h * wave(t, .86, -.26) + 1.45 * land} ${6.47 - .26 * toss + land}` });
  };
};

export const ChessPawn: Drawing = root => {
  pedestal(root);
  const legs = part(root, "path");
  const collar = path(root, "M7 10h10");
  const head = part(root, "circle", { r: 4 });
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const step = h * wave(t, 1.96);
    const bob = h * wave(t, .98, -.08);
    const jump = (1 - hold) * (pulse(click, 0, .17, .38) - .54 * pulse(click, .3, .48, .71) + .25 * pulse(click, .6, .75, .96));
    pose(root, { x: .65 * x, y: .74 * y - .75 * step });
    const dx = 1.64 * x + 1.12 * step;
    const dy = .74 * y - 1.2 * near + h * (1.12 - 1.57 * bob) + 3.95 * hold - 1.65 * jump;
    const tilt = 9 * x + 16 * h * wave(t, 1.96, -.15) - 10 * hold + 23 * jump;
    const s = Math.sin(tilt * Math.PI / 180), c = Math.cos(tilt * Math.PI / 180);
    pose(collar, { cy: 10, x: dx, y: dy, turn: tilt });
    set(head, { cx: 12 + dx + 1.7 * s, cy: 6 + dy });
    const spread = .98 * hold + .5 * bob;
    set(legs, { d: `M${8 - spread} 18L${12 + dx - 2.5 * c} ${10 + dy - 2.5 * s}M${16 + spread} 18L${12 + dx + 2.5 * c} ${10 + dy + 2.5 * s}` });
  };
};

export const ChessQueen: Drawing = root => {
  pedestal(root, true);
  const orb = part(root, "circle");
  const points = [-1, 1].map(side => ({
    side, jewel: part(root, "circle", { r: 2 }), arm: part(root, "path"),
  }));
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const burst = (1 - hold) * pulse(click, 0, .19, .48);
    const echo = (1 - hold) * pulse(click, .34, .53, .88);
    pose(root, { x: .77 * x + 1.09 * h * wave(t, 1.86, -.18), y: .83 * y + .55 * h * wave(t, .93, .11) });
    const sway = h * wave(t, 1.86);
    const middle = 12 + .78 * x + .86 * sway;
    const up = h * wave(t, .93, -.14);
    const top = 4 + .63 * y - 1.48 * up + 1.88 * hold - 1.85 * burst + echo;
    const r = 2 + .32 * (h + up) + .34 * burst;
    set(orb, { cx: middle, cy: top, r });
    for (const { side, jewel, arm } of points) {
      const flick = h * wave(t, 1.86, side * .19);
      const span = 8 + 1.12 * near + .97 * flick - 2.13 * hold + 1.44 * burst - 1.28 * echo;
      const jx = 12 + .8 * x + side * span;
      const jy = 7 + .52 * y - 2.25 * flick + 2.36 * hold - 1.52 * burst + .56 * echo;
      set(jewel, { cx: jx, cy: jy });
      const valley = 10.481 + 1.94 * hold - .74 * burst - .67 * flick + .4 * y;
      const vx = 12 + side * (2.316 + .34 * flick - .42 * hold) + .64 * x;
      set(arm, { d: `M${middle + side * .66 * r} ${top + .75 * r}L${vx} ${valley}
        a.65 .65 0 0 ${side > 0 ? 0 : 1} ${side * 1.131} .295L${jx - side * 1.885} ${jy + .663}
        M${jx + side * .428} ${jy + 1.952}L${12 + side * 5.5} 18` });
    }
  };
};

export const ChessRook: Drawing = root => {
  pedestal(root);
  const walls = part(root, "path");
  const parapet = part(root, "path");
  const band = part(root, "path");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const pop = (1 - hold) * (pulse(click, 0, .17, .43) - .38 * pulse(click, .33, .55, .87));
    const slide = wave(t, 2.12);
    pose(root, { x: 1.55 * x + 3.5 * h * slide + 1.7 * pop, y: .75 * y * (1 - pop) });
    const level = 9 + 1.1 * y + 3.65 * hold - 1.65 * pop;
    const rail = 4 + 1.1 * y * (1 - .75 * pop) + 4.45 * hold - .94 * pop + 1.15 * h * wave(t, 1.06, -.11);
    const wide = .65 * near + 1.14 * hold;
    set(walls, { d: `M7 18L${8 - wide} ${level}M17 18L${16 + wide} ${level}` });
    set(band, { d: `M${6 - wide} ${rail}h${12 + 2 * wide}` });
    const tip = (i: number) => rail - 2 - .98 * near * (1 - pop) + .94 * hold - 1.85 * pop
      + 1.98 * h * wave(t, 1.06, .42 * i);
    set(parapet, { d: `M${6 - wide} ${tip(0)}V${level - 2}a2 2 0 0 0 2 2h${8 + 2 * wide}a2 2 0 0 0 2-2V${tip(3)}
      M${10 - wide / 3} ${tip(1)}V${rail}M${14 + wide / 3} ${tip(2)}V${rail}` });
  };
};

// Work across the dashed line in local y. Positive local x follows the dashes.
function fence(root: SVGGElement, vertical: boolean) {
  const frame = part(root, "g");
  if (vertical) pose(frame, { turn: 90 });
  const pair = [part(frame, "path"), part(frame, "path")];
  const marks = Array.from({ length: 4 }, () => part(frame, "path"));
  return {
    arrow(side: number, offset: number, tip: number, heel: number, width: number) {
      const mid = 12 + offset, ends = 12 + side * heel;
      set(pair[side < 0 ? 0 : 1], { d: `M${mid - width} ${ends}L${mid} ${12 + side * tip}L${mid + width} ${ends}` });
    },
    dash(i: number, drift: number, lift: number, length = 2) {
      set(marks[i], { d: `M${3 + i * 6 + drift - length / 2} ${12 + lift}h${length}` });
    },
  };
}

export const ChevronsFromAxisDashedHorizontal: Drawing = root => {
  const { arrow, dash } = fence(root, false);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const kick = (1 - hold) * (pulse(click, 0, .16, .43) - .44 * pulse(click, .34, .55, .85));
    pose(root, { x: .68 * x, y: 1.18 * y });
    for (const side of [-1, 1]) {
      const stomp = h * wave(t, 1.66, side * .25);
      const travel = .62 * near + 1.78 * stomp - 2.36 * hold + 2.46 * kick;
      arrow(side, .83 * x + side * (.8 * near + 1.05 * h * wave(t, 1.66) - 1.26 * hold),
        9 + travel + .66 * stomp, 5 + travel, 4 + .65 * near + .86 * hold - .78 * kick);
    }
    for (let i = 0; i < 4; i++) {
      dash(i, 1.48 * h * wave(t, .83) + kick, .51 * h * wave(t, .83, -i * .25), 2 + .58 * hold);
    }
  };
};

export const ChevronsFromAxisDashedVertical: Drawing = root => {
  const { arrow, dash } = fence(root, true);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const fling = (1 - hold) * pulse(click, 0, .2, .52);
    const drape = (1 - hold) * pulse(click, .35, .56, .87);
    pose(root, { x: 1.05 * x, y: .82 * y });
    for (const side of [-1, 1]) {
      const open = h * wave(t, 2.02, .046 * side);
      const sweep = h * wave(t, 2.02, -.22 + .046 * side);
      const travel = .47 * near + 1.56 * open - 1.74 * hold + 2.73 * fling - drape;
      arrow(side, 1.22 * y + 1.54 * sweep + 1.13 * hold - 1.4 * fling,
        9 + travel, 5 + travel + .43 * sweep, 4 + .84 * near + .95 * open - 1.42 * hold + 1.35 * fling);
    }
    const room = 1 - .54 * hold - .61 * ramp(-h * wave(t, 2.02), .07, .82) - .35 * drape;
    for (let i = 0; i < 4; i++) {
      const ripple = h * wave(t, 1.01, -.21 * i) + (1 - hold) * pulse(click, .07 * i, .2 + .07 * i, .55 + .07 * i);
      dash(i, .57 * ripple, room * ((i % 2 ? .69 : -.69) * near + .84 * ripple - .43 * x), 2 + .64 * ripple);
    }
  };
};

export const ChevronsToAxisDashedHorizontal: Drawing = root => {
  const { arrow, dash } = fence(root, false);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const shy = (1 - hold) * pulse(click, 0, .19, .5);
    const peek = (1 - hold) * pulse(click, .38, .57, .88);
    pose(root, { x: .88 * x, y: 1.04 * y });
    for (const side of [-1, 1]) {
      const dip = h * wave(t, 2.18, side * -.18);
      const blush = h * wave(t, 2.18, side * -.18 - .22);
      const lean = (side < 0 ? .98 : .38) * near;
      const travel = lean + 1.2 * dip + (2.24 - lean) * hold - 2.98 * shy + .84 * peek;
      arrow(side, (1 - hold) * (.87 * x + side * .78 * near) + 1.38 * blush - side * 1.47 * shy,
        5 - travel, 9 - travel + .63 * blush, 4 - .64 * dip + 1.45 * hold + 1.32 * shy);
    }
    for (let i = 0; i < 4; i++) {
      const flush = h * wave(t, 1.09, i === 1 || i === 2 ? 0 : -.21);
      dash(i, (i < 2 ? -1 : 1) * (.72 * hold + .68 * flush), 0, 2 + .96 * flush + .74 * shy);
    }
  };
};

export const ChevronsToAxisDashedVertical: Drawing = root => {
  const { arrow, dash } = fence(root, true);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const rebound = (1 - hold) * (pulse(click, 0, .18, .41) - .4 * pulse(click, .34, .54, .88));
    const clamp = h * (.92 * wave(t, .94) + .48 * wave(t, 1.88, .17));
    pose(root, { x: 1.28 * x, y: .89 * y });
    const grip = .77 * near + clamp + (2.02 - .77 * near) * hold - 1.82 * rebound;
    for (const side of [-1, 1]) {
      arrow(side, .94 * y + .73 * h * wave(t, 1.88, -.17),
        5 - grip, 9 - .67 * grip + 1.12 * hold, 4 + .93 * near + .82 * clamp + 1.57 * hold - rebound);
    }
    const squeeze = .39 * near + .48 * h * wave(t, .94, -.13) + .77 * hold - 1.9 * rebound;
    for (let i = 0; i < 4; i++) {
      dash(i, (1.5 - i) * squeeze, 0, 2 - .46 * squeeze);
    }
  };
};
