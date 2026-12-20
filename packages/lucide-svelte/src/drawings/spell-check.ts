import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loopWeight(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const SpellCheck: Drawing = root => {
  const letter = part(root, "g");
  path(letter, "m4 16 6-12 5.115 10.23");
  const bar = path(letter, "");
  const tick = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const flick = (1 - hold) * pulse(click, 0, .17, .51);
    const nod = (1 - hold) * (pulse(click, .1, .34, .65) - .4 * pulse(click, .48, .7, 1));
    const lean = h * wave(t, 1.9);
    const read = h * wave(t, .95, -.19);
    const u = t / 1.9 % 1;
    const mark = h * (pulse(u, .06, .54, .69) + pulse(u, .67, .86, 1));
    pose(letter, { x: .56 * x - .48 * near, y: .55 * y - 1.32 * near + .55 * nod - .58 * lean,
      turn: (4 * near + 5 * x) * (1 - hold) + 10 * lean + 4 * nod, cx: 10, cy: 11 });
    const level = 12 - 1.35 * hold + 1.25 * read;
    const half = (level - 4) / 2;
    set(bar, { d: `M${10 - half} ${level} Q10 ${level + 2 * h * wave(t, .475)} ${10 + half} ${level}` });
    const reach = 5.5 - 2.65 * h + 4.3 * mark + 1.55 * flick - 1.6 * hold;
    set(tick, { d: `M12 18l2.5 2.5 ${reach} ${-reach - 1.65 * flick - mark}` });
    pose(tick, { x: 1.4 * near + .63 * x - .65 * flick, y: -.32 * near + .5 * y + .45 * read + .8 * hold + .32 * nod });
  };
};

// Draw the opening along the bottom, including on the two sideways doors.
// The shaft and both wings always share the same moving point.
function doorway(root: SVGGElement, angle: number, entering: boolean) {
  const room = part(root, "g", { transform: `rotate(${angle} 12 12)` });
  const frame = path(room, "");
  const arrow = path(room, "");
  return (top: number, floor: number, gap: number, tip: number, tail: number, wing: number, offset: number) => {
    set(frame, { d: `M${12 - gap} ${floor}H5a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V${floor - 2}a2 2 0 0 1-2 2H${12 + gap}` });
    const mid = 12 + offset;
    const back = tip + (entering ? 4 : -4);
    set(arrow, { d: `M${mid} ${tail}V${tip}M${mid - wing} ${back}L${mid} ${tip}L${mid + wing} ${back}` });
  };
}

export const SquareArrowDownExit: Drawing = root => {
  const draw = doorway(root, 0, false);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t / 1.8 % 1;
    const plunge = (1 - hold) * pulse(click, 0, .18, .49);
    const bounce = (1 - hold) * pulse(click, .28, .5, .84);
    const drop = h * (pulse(u, .1, .32, .5) - 1.65 * pulse(u, .38, .59, .88));
    const listen = h * wave(t, 1.8, -.2);
    const dip = 1.55 * near + .45 * y + 1.85 * drop - 3.7 * hold + 2.55 * plunge - 2.5 * bounce;
    pose(root, { x: .6 * x, y: -.85 * near + .45 * y + .86 * listen - 1.3 * plunge,
      turn: -4 * x + 7 * listen + 3 * h * wave(t, .9) - 4 * bounce });
    draw(3 + 2.8 * hold + listen, 21 - 1.5 * hold + .7 * listen - .65 * plunge,
      5.67 + .78 * near + .5 * plunge, 21 + dip, 11 + .84 * dip - 1.4 * h * wave(t, 1.8, .09),
      4 - .5 * near - .6 * plunge + .4 * bounce, .45 * x);
  };
};

export const SquareArrowLeftEnter: Drawing = root => {
  const draw = doorway(root, -90, true);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t / 2 % 1;
    const dash = (1 - hold) * pulse(click, 0, .19, .58);
    const glance = (1 - hold) * pulse(click, .34, .56, .9);
    const step = h * (pulse(u, .04, .16, .37) + 1.4 * pulse(u, .25, .42, .59) - 2.15 * pulse(u, .53, .76, 1));
    const flinch = h * wave(t, 1, -.28);
    const peek = 1.8 * near - .46 * x + 1.35 * step - 3 * hold + 2.45 * dash - 1.3 * glance;
    pose(root, { x: .87 * near + .58 * x + .7 * flinch - dash, y: .69 * y,
      turn: 3.6 * y + 4.7 * h * wave(t, 2) - 3.6 * glance });
    draw(3 - .65 * dash, 21 + .58 * flinch - hold, 4 + .9 * near + 1.2 * flinch + dash - 1.25 * hold,
      11 - peek, 21 - .78 * peek - dash, 4 - hold + .55 * flinch,
      -.65 * y - .94 * h * wave(t, 1, .04) + .68 * glance);
  };
};

export const SquareArrowLeftExit: Drawing = root => {
  const draw = doorway(root, 90, false);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t / 1.65 % 1;
    const bolt = (1 - hold) * pulse(click, 0, .155, .49);
    const slam = (1 - hold) * (pulse(click, .12, .31, .54) - .5 * pulse(click, .42, .61, .91));
    const stride = h * (1.07 * pulse(u, .04, .2, .78) + .23 * pulse(u, .26, .37, .53));
    const shudder = h * wave(t, .55, -.09);
    const brace = 2 * near + .55 * x + 1.85 * hold - 4.2 * stride - 5.7 * bolt + .9 * slam;
    pose(root, { x: -.76 * near + .53 * x + .68 * shudder + 1.55 * bolt - .75 * slam, y: .58 * y,
      turn: -4 * near + 3.5 * y + 5.8 * shudder + 4 * stride - 6 * slam });
    draw(3 + 2.4 * hold + 1.4 * slam, 21 - 1.5 * hold - shudder + slam,
      5.67 + 1.22 * near + .11 * bolt - 1.6 * hold, 21 - brace, 11 - .82 * brace - 1.3 * stride + 2.1 * hold,
      4 - .87 * stride - .95 * bolt, .45 * y + .45 * h * wave(t, 1.65));
  };
};

export const SquareArrowUpEnter: Drawing = root => {
  const draw = doorway(root, 0, true);
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const u = t / 1.6 % 1;
    const pop = (1 - hold) * pulse(click, 0, .19, .61);
    const jolt = (1 - hold) * (pulse(click, .07, .28, .5) - .52 * pulse(click, .39, .59, .89));
    const rise = h * (ramp(u, .04, .22) - ramp(u, .34, .96));
    const hop = h * (pulse(u, .14, .31, .52) - .6 * pulse(u, .4, .53, .76));
    const crouch = 2.45 * near + .5 * y - 6.75 * rise + 2.25 * hold - 6.85 * pop;
    pose(root, { x: .66 * x, y: -.85 * near + .52 * y - 1.4 * hop - 1.08 * jolt,
      turn: 4 * x + 6.3 * h * wave(t, 1.6, .04) + 4 * jolt });
    draw(3 - hop - 1.1 * pop + 1.5 * hold, 21 + hop + .65 * hold, 4 + 1.5 * near + hop + pop + 1.35 * hold,
      11 + crouch, 21 + .28 * crouch - 1.7 * rise - 2 * pop, 4 + .36 * near - rise - pop - 1.1 * hold,
      .62 * x + .63 * h * wave(t, .8));
  };
};

export const SquareCheckBig: Drawing = root => {
  const box = path(root, "");
  const scarf = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const sweep = (1 - hold) * pulse(click, 0, .18, .48);
    const tug = (1 - hold) * (pulse(click, .1, .3, .54) - .5 * pulse(click, .4, .62, .88));
    const flutter = h * wave(t, .9);
    const lean = h * wave(t, 1.8, -.02);
    const lift = 1.85 * near - .7 * y + 2.6 * flutter - 4 * hold + 2.3 * sweep;
    const bend = 2 * h * wave(t, .9, -.21) + 2.6 * sweep - 1.3 * hold;
    pose(root, { x: -.88 * near + .49 * x, y: .65 * near + .52 * y + .78 * lean + .9 * sweep,
      turn: 3.8 * near + 3.6 * x + 6 * lean - 6 * tug });
    set(box, { d: `M21 ${10.656 + .9 * near + 1.8 * hold + .75 * lean}V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2H${17.344 - 2.45 * near - 1.25 * sweep}` });
    const heel = 14 + 2 * hold - 1.65 * tug + .97 * h * wave(t, 1.8, .19);
    set(scarf, { d: `M${9 - 1.65 * near + .62 * x} ${heel - 3 - near}L12 ${heel}Q${17 + bend} ${(heel + 4 - lift) / 2 + bend} ${22 + .7 * near + .6 * x + lean} ${4 - lift}` });
  };
};

export const SquareDashedBottomCode: Drawing = root => {
  const box = path(root, "");
  const hands = [path(root, ""), path(root, "")];
  const boards = [path(root, "M9 21h1"), path(root, "M14 21h1")];
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const fling = (1 - hold) * pulse(click, 0, .17, .46);
    const hush = (1 - hold) * pulse(click, .31, .51, .86);
    const rattle = h * wave(t, .85, -.16);
    pose(root, { x: .64 * x, y: .63 * y - .6 * near, turn: 3.5 * x + 3.85 * h * wave(t, 1.7) });
    const roof = 5 + 2.8 * hold - 1.1 * fling + .55 * hush + .53 * rattle;
    const floor = 21 + .96 * hold + .58 * fling - .45 * hush + .27 * rattle;
    set(box, { d: `M5 ${floor}a2 2 0 0 1-2-2V${roof}a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V${floor - 2}a2 2 0 0 1-2 2` });
    for (let i = 0; i < 2; i++) {
      const side = 2 * i - 1;
      const speak = h * wave(t, .85, .38 * i);
      const span = 4 + 1.16 * near + .92 * speak - 2.05 * hold + 1.02 * fling - hush;
      const height = 2.5 + 1.15 * near + .77 * speak - 1.1 * hold + 1.28 * fling;
      const tip = 12 + side * span;
      const edge = tip - side * (2 + .42 * near + .55 * speak - 1.12 * hold + .75 * fling);
      const mid = 12 + .56 * y + side * (1.04 * h * wave(t, 1.7, .14) + .8 * hush);
      set(hands[i], { d: `M${edge} ${mid - height}L${tip} ${mid}L${edge} ${mid + height}` });
      pose(boards[i], { x: .95 * rattle + .25 * x - side * .38 * hold,
        y: .21 * near + .86 * h * wave(t, .425, .27 * i) + .75 * hold + 1.25 * fling - .9 * hush });
    }
  };
};

export const SquareDashedMousePointer: Drawing = root => {
  const pointer = path(root, "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z");
  const rim = ["M9 21h2", "M5 21a2 2 0 0 1-2-2", "M3 14v1", "M3 9v1",
    "M5 3a2 2 0 0 0-2 2", "M9 3h1", "M14 3h1", "M19 3a2 2 0 0 1 2 2", "M21 9v2"]
    .map(d => path(root, d));
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const skip = (1 - hold) * pulse(click, 0, .17, .46);
    const snap = (1 - hold) * (pulse(click, .06, .26, .48) - .58 * pulse(click, .35, .55, .88));
    const chase = h * wave(t, 1.85);
    const loop = h * wave(t, 1.85, .25);
    pose(root, { x: .57 * x - .52 * near, y: .57 * y - .52 * near,
      turn: 3 * near + 4 * h * wave(t, 1.85, -.17) - 4 * snap });
    pose(pointer, { x: .33 * x + 1.58 * chase + .65 * hold - 1.7 * skip,
      y: .33 * y + 1.58 * loop + 1.72 * hold - 2.1 * skip + snap,
      turn: 8 * near + 5 * (y - x) + 14 * h * wave(t, .925, -.11) - 17 * hold + 9 * snap, cx: 17, cy: 17 });
    rim.forEach((dash, i) => {
      const a = (i - 1) * Math.PI / 6 - Math.PI / 4;
      const pull = 1.1 * h * wave(t, .925, -.12 * i) + 1.3 * snap - 1.05 * hold;
      const edge = Math.abs(i - 4) / 4;
      const tuck = edge * edge * (1.24 * near + 1.15 * skip);
      pose(dash, { x: edge * chase - Math.cos(a) * pull - (i < 4 ? tuck : 0),
        y: edge * loop - Math.sin(a) * pull - (i > 4 ? tuck : 0) });
    });
  };
};

export const SquareDashedTopSolid: Drawing = root => {
  const pole = path(root, "");
  const skirt = ["M3 9v1", "M3 14v1", "M5 21a2 2 0 0 1-2-2", "M9 21h1",
    "M14 21h1", "M21 19a2 2 0 0 1-2 2", "M21 14v1", "M21 9v1"].map(d => path(root, d));
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const spring = (1 - hold) * pulse(click, 0, .17, .5);
    const wind = h * wave(t, 1.8);
    const ridge = 3 - 1.48 * near + 3.5 * hold + .57 * wind - spring;
    pose(root, { x: .56 * x, y: .55 * y + .43 * near, turn: 3.9 * x + 2.8 * wind });
    set(pole, { d: `M3 ${ridge + 2}a2 2 0 0 1 2-2Q12 ${ridge - near + 2.1 * hold + 1.25 * h * wave(t, .9)} 19 ${ridge}a2 2 0 0 1 2 2` });
    skirt.forEach((dash, i) => {
      const side = i < 4 ? -1 : 1;
      const row = Math.min(i, 7 - i);
      const lag = i * .026;
      const flutter = (1 - hold) * (pulse(click, lag, .17 + lag, .38 + lag) - .75 * pulse(click, .28 + lag, .47 + lag, .73 + lag));
      const gust = 1.65 * h * wave(t, .9, -.15 * i) + 1.43 * flutter;
      pose(dash, { x: side * (row === 3 ? .45 * gust : .62 * near + gust - 1.25 * hold),
        y: row < 2 ? (1.6 - row) * hold - .56 * near + .55 * wind : .72 * gust - hold });
    });
  };
};

export const SquircleDashed: Drawing = root => {
  const beads = ["M13.77 3.043a34 34 0 0 0-3.54 0", "M20.18 6.259c-.51-1.148-1.291-1.929-2.44-2.438",
    "M20.957 10.23a33 33 0 0 1 0 3.54", "M20.18 17.74c-.51 1.15-1.29 1.93-2.439 2.44",
    "M13.771 20.956a33 33 0 0 1-3.541.001", "M6.26 20.179c-1.15-.508-1.93-1.29-2.44-2.438",
    "M3.043 10.23a34 34 0 0 0 .001 3.541", "M6.26 3.82c-1.149.51-1.93 1.291-2.44 2.44"].map(d => path(root, d));
  return ({ near, x, y, t, over, hold, click }) => {
    const h = loopWeight(over, hold, click);
    const breath = h * wave(t, .98);
    pose(root, { x: .74 * x, y: .74 * y, turn: 8 * near + 3 * x - 10 * hold + 4 * breath });
    beads.forEach((bead, i) => {
      const a = i * Math.PI / 4;
      const pass = h * wave(t, 1.96, -.125 * i);
      const lag = .027 * (i % 4);
      const scatter = (1 - hold) * (pulse(click, lag, .18 + lag, .46 + lag) - .54 * pulse(click, .33 + lag, .56 + lag, .87 + lag));
      const radius = .88 * breath + 1.12 * pass + (i % 2 ? -1.48 : -1.22) * hold + 2.36 * scatter;
      const distance = i % 2 ? 10 : 9;
      pose(bead, { x: Math.sin(a) * radius, y: -Math.cos(a) * radius,
        sx: 1 - .17 * hold + .082 * Math.min(0, radius) * (1 - hold), cx: 12 + distance * Math.sin(a), cy: 12 - distance * Math.cos(a),
        turn: 6 * pass + 4 * h * wave(t, 1.96, -.125 * i - .25) + 9 * scatter });
    });
  };
};
