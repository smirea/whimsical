import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const FlashlightOff: Drawing = root => {
  path(root, "M11.652 6H18M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V6");
  path(root, "M7.649 2H17a1 1 0 0 1 1 1v4a3 3 0 0 1-.6 1.8l-.6.8a4 4 0 0 0-.55 1.007");
  const button = path(root, "");
  path(root, "M2 2l20 20");
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const peer = live * wave(t, 1.86);
    const tremor = live * wave(t, .31) * (.52 + .48 * wave(t, .93, -.18));
    const startle = (1 - hold) * (pulse(click, 0, .16, .4) - .4 * pulse(click, .32, .5, .86));
    const flick = (1 - hold) * (pulse(click, 0, .12, .31) + .74 * pulse(click, .32, .46, .72));
    const slide = live * (1 + wave(t, .93, -.15));
    const start = 13 + 2.91 * near + .58 * slide + .23 * y + .79 * hold + 1.14 * flick;
    set(button, { d: `M12 ${start}v${1 + .32 * near - .61 * hold - .73 * flick - .19 * slide}` });
    // Keep the diagonal through both cut edges, even during the shiver.
    pose(root, { x: .71 * x + .34 * tremor - 1.22 * hold, y: .82 * y + .56 * near + 1.92 * hold - 1.1 * startle,
      turn: 5 * x + 10 * peer + 1.9 * tremor - 8 * hold + 6 * startle,
      sx: 1 - .055 * near - .11 * hold, sy: 1 - .075 * near - .18 * hold + .046 * startle + .05 * live * wave(t, .93) });
  };
};

export const FlaskRound: Drawing = root => {
  path(root, "M10 2v6.292a7 7 0 1 0 4 0V2");
  const liquid = path(root, "");
  const rim = path(root, "M8.5 2h7");
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const swirl = live * wave(t, 2.04);
    const lap = live * wave(t, 1.02, -.17);
    const surge = (1 - hold) * (pulse(click, 0, .17, .42) - .52 * pulse(click, .31, .51, .73) + .22 * pulse(click, .62, .77, 1));
    const wobble = live * wave(t, 1.02, -.32) + (1 - hold) * pulse(click, .11, .31, .63);
    // A chord of the bulb stays wet at both ends through the entire slosh.
    const depth = .87 * y + 3.34 * hold - 3.9 * surge + 1.42 * lap;
    const half = Math.sqrt(49 - depth * depth);
    set(liquid, { d: `M${12 - half} ${15 + depth}h${2 * half}` });
    pose(liquid, { cy: 15, turn: 13 * near + 16 * x + 32 * swirl - 12 * hold - 26 * surge });
    pose(rim, { cy: 2, turn: 10 * wobble - 4 * x, sx: 1 + .2 * lap + .18 * surge, sy: 1 });
    pose(root, { cy: 15, turn: 7 * x - 5 * near - 10 * swirl + 6 * surge,
      y: .94 * y + .65 * near + .56 * lap + 1.53 * hold - .9 * surge, sy: 1 - .12 * hold });
  };
};

export const FootballHelmet: Drawing = root => {
  path(root, "M11 13a3 3 0 0 1 3-3h6.577c.632 0 1.107-.582.906-1.181A10 10 0 1 0 4.797 18.936 3.63 3.63 0 0 0 11 16.368z");
  const cage = path(root, "M11 14h9a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2 5 5 0 0 1-5-5v-3M22 18H10.7");
  const ear = path(root, "M7 14h.01");
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const nod = live * wave(t, 1.58);
    const rattle = live * wave(t, .395, -.15);
    const thump = live * wave(t, .79, -.23);
    const bounce = (1 - hold) * (pulse(click, 0, .18, .4) - .47 * pulse(click, .31, .47, .63) + .28 * pulse(click, .58, .72, .96));
    const drop = .96 * near + .49 * y + .81 * rattle + .72 * hold - (.51 + .46 * near) * bounce;
    set(cage, { transform: `matrix(1 ${drop / 11} 0 1 0 ${-drop})` });
    pose(ear, { cx: 7, cy: 14, x: -.08 * near, sx: 1 + .04 * near + .2 * thump + .19 * bounce });
    pose(root, { x: 1.03 * x + 1.99 * hold - 1.1 * bounce + .65 * nod, y: .65 * y - .6 * near + .55 * nod + .65 * hold,
      turn: 4.6 * near + 3 * y + 9 * nod + 8 * hold - 10 * bounce,
      sx: 1 - .025 * near - .045 * hold, sy: 1 - .035 * near - .055 * hold - .032 * rattle });
  };
};

export const GalleryHorizontal: Drawing = root => {
  const rails = [path(root, "M2 3v18"), path(root, "M22 3v18")];
  const portrait = part(root, "rect", { rx: 2 });
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const shuffle = live * (2.21 * wave(t, 1.76) + .49 * wave(t, .88, .14));
    const sway = (1 - hold) * (pulse(click, 0, .18, .4) - .7 * pulse(click, .31, .52, .77) + .28 * pulse(click, .68, .82, 1));
    const drift = 1.19 * x + shuffle + .93 * sway;
    const width = 12 - 1.41 * near - 3.38 * hold + 1.13 * sway;
    const height = 18 + 1.13 * hold - 1.31 * live * wave(t, .88, -.12);
    set(portrait, { x: 12 + drift - width / 2, y: 12 + 1.34 * y - height / 2, width, height });
    for (const [i, rail] of rails.entries()) {
      const side = 2 * i - 1;
      const step = ramp(side * shuffle, 0, 2);
      pose(rail, { cx: 12 + side * 10, x: .54 * drift + side * (.81 * near + .52 * step - 1.46 * hold + (1.22 - .76 * near) * Math.abs(sway)),
        y: -.66 * y + side * live * 1.69 * wave(t, 1.76, -.13) - 1.21 * side * sway,
        turn: side * (3 * y + 3.2 * step + 9 * sway), sy: 1 - .16 * step - .11 * hold });
    }
  };
};

export const GalleryThumbnails: Drawing = root => {
  const screen = part(root, "rect", { rx: 2, width: 18 });
  const slides = Array.from({ length: 4 }, (_, i) => path(root, `M${4 + i * 5} 21h1`));
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const nod = live * wave(t, 1.6, -.14);
    const kick = (1 - hold) * pulse(click, 0, .21, .94);
    const bottom = 17 - 2.12 * near + .43 * y - .36 * nod + 1.66 * hold - (2.82 - 1.36 * near) * kick;
    const top = 3 + .68 * y - .55 * near - .8 * live * wave(t, .8, -.1) + 3.43 * hold - .61 * kick;
    set(screen, { x: 3 + 1.07 * x + .83 * nod, y: top, height: bottom - top });
    pose(screen, { cy: bottom, turn: 1.85 * x + 3.92 * nod - 2.3 * kick });
    for (const [i, slide] of slides.entries()) {
      const beat = Math.max(0, wave(t, 1.6, .16 - .25 * i));
      const delay = .123 * i;
      const ripple = (1 - hold) * (pulse(click, delay, delay + .16, delay + .4) - .26 * pulse(click, delay + .33, delay + .46, delay + .63));
      const hop = live * beat * beat + 1.24 * ripple;
      const lead = i === 0 ? near * (1 - hold) * (1 - over) * (1 - kick) : 0;
      pose(slide, { cx: 4.5 + 5 * i, cy: 21, x: .83 * x + .42 * hop,
        y: .39 * y - 1.76 * lead - 2.06 * hop + 1.38 * hold, turn: 30 * hop - 16 * lead, sx: 1 + .21 * hop - .14 * hold });
    }
  };
};

export const GalleryVertical: Drawing = root => {
  const ceiling = path(root, "M3 2h18");
  const floor = path(root, "M3 22h18");
  const lift = part(root, "rect", { rx: 2 });
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const rise = live * (2.35 * wave(t, 2.32) - .69 * wave(t, 2.32 / 3));
    const follow = live * wave(t, 2.32, -.072);
    const clap = (1 - hold) * (pulse(click, 0, .16, .38) - .62 * pulse(click, .29, .46, .69) + .32 * pulse(click, .56, .72, 1));
    const travel = 1.13 * y - .62 * near - rise;
    const height = 12 - 1.78 * near - 3.21 * hold - 1.62 * clap + .87 * live * wave(t, 1.16, -.13);
    const width = 18 + 1.89 * hold - 1.37 * follow;
    set(lift, { x: 12 + 1.25 * x - width / 2, y: 12 + travel + 2.45 * hold - height / 2, width, height });
    const chase = .49 * travel - .72 * follow;
    pose(ceiling, { cy: 2, x: -.82 * x - 1.32 * follow, y: chase - 1.15 * near + 2.71 * hold + 2.32 * clap,
      sx: 1 - .17 * follow - .18 * clap, sy: 1 });
    pose(floor, { cy: 22, x: -.82 * x + 1.32 * follow, y: chase + .35 * near - 1.87 * clap,
      sx: 1 + .17 * follow - .18 * clap, sy: 1 });
  };
};

export const GermOff: Drawing = root => {
  path(root, "M13.424 7.768a2 2 0 1 1 2.808 2.808M16.988 16.988A12 12 0 0 1 9 20a5 5 0 0 1-2.759-9.171 8.8 8.8 0 0 0 2.307-2.28");
  path(root, "M2 2l20 20M19.526 13.87a12 12 0 0 0 1.376-3.786 6 6 0 0 0-10.313-5.151");
  const tips = [
    [11.925, 3.848, 11, 2], [18, 3.804, 19, 2], [20.196, 6, 22, 5], [19.526, 13.87, 22, 16],
    [15, 18.528, 16, 21], [9, 20, 9, 22], [4.746, 17.627, 2, 19], [5, 12, 3, 10],
  ].map(([cx, cy, endX, endY]) => ({ cx, cy, dx: endX - cx, dy: endY - cy, hair: path(root, "") }));
  const spot = path(root, "M9 16h.01");
  const speck = path(root, "M13 15h.01");
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const dart = live * wave(t, .96);
    const wriggle = live * wave(t, 1.92, -.14);
    const sneeze = (1 - hold) * (pulse(click, 0, .16, .4) - .47 * pulse(click, .31, .49, .77));
    for (const [i, { cx, cy, dx, dy, hair }] of tips.entries()) {
      const wag = live * wave(t, .96, -.125 * i);
      const flail = (1 - hold) * wave(click, .35, -.06 * i) * pulse(click, 0, .1, 1);
      // Keep the two whiskers alongside the slash sweeping away from it.
      const side = i === 3 ? -1 : 1;
      const border = i === 3 || i === 4;
      const turn = border
        ? side * (23 * near + 22 * wag + 23 * flail)
        : 7 * near + 8 * x + 31 * wag + 38 * flail - 23 * hold;
      const length = 1 + .31 * near + .19 * wag - .76 * hold + .28 * sneeze;
      set(hair, { d: `M${cx} ${cy}l${dx * length} ${dy * length}` });
      pose(hair, { cx, cy, turn });
    }
    pose(spot, { cx: 9, cy: 16, x: -.59 * near + .27 * x + .8 * dart, y: -.49 * near + .28 * y + .86 * wriggle, sx: 1 + .16 * sneeze });
    pose(speck, { cx: 13, cy: 15, x: -.84 * near + .34 * dart, y: .81 * near + .17 * wriggle });
    pose(root, { x: 1.02 * x - .41 * dart, y: 1.07 * y - .51 * wriggle, turn: 4 * x + 6 * wriggle - 9 * sneeze,
      sx: 1 - .025 * near - .055 * hold + .06 * sneeze, sy: 1 - .035 * near - .065 * hold + .05 * dart + .08 * sneeze });
  };
};

export const GlassWater: Drawing = root => {
  path(root, "M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z");
  const tide = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const roll = live * wave(t, 1.68);
    const crest = live * wave(t, 1.68, -.25);
    const ring = live * wave(t, .56, -.09);
    const splash = (1 - hold) * (pulse(click, 0, .16, .41) - .52 * pulse(click, .32, .48, .66) + .26 * pulse(click, .57, .74, 1));
    const lean = 1.41 * near + 1.58 * x + 1.85 * roll - 2.23 * splash;
    const level = 12 + 1.19 * y + 2.56 * hold - (2.19 + .76 * y) * splash + .73 * ring;
    const left = level - lean * (1 - hold), right = level + lean * (1 - hold);
    const mid = 12 + 1.93 * roll + 1.46 * splash;
    const height = (1 - hold) * (1.333 + .74 * near + 2.78 * crest + 2.6 * splash);
    // Slide both endpoints down the taper. Moving the crossing makes the crest travel.
    const l = 6 + .105 * (left - 12), r = 18 - .105 * (right - 12);
    set(tide, { d: `M${l} ${left}C${l + 1.78} ${left - height} ${mid - 1.78} ${level - height} ${mid} ${level}S${r - 1.78} ${right + height} ${r} ${right}` });
    pose(root, { cy: 18, x: .52 * x, y: .72 * y + .83 * ring - .79 * splash,
      turn: 5 * x - 6.1 * roll + 1.88 * ring + 7 * splash, sy: 1 - .068 * near - .145 * hold });
  };
};

export const GolfBall: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const dimples = part(root, "g");
  path(dimples, "M10 16h.01M13 13h.01M14 17h.01M16 10h.01M17 14h.01");
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    const roll = live * wave(t, 1.88, -.06);
    const rock = live * wave(t, 1.88, -.16);
    const bob = live * wave(t, .94, -.22);
    const jump = (1 - hold) * (pulse(click, 0, .21, .47) + .39 * pulse(click, .45, .61, .89));
    const spin = remainingTurn(hold) * (pulse(click, 0, .36, .85) - .09 * pulse(click, .74, .86, 1));
    // Bring the pivot inside the dimple cluster so the outermost dot clears the rim.
    pose(dimples, { cx: 13, cy: 13, x: .84 * x - near - 1.51 * roll, y: .84 * y - near - 1.21 * hold,
      turn: 24 * near + 19 * x + 47 * roll + 148 * spin });
    pose(root, { x: 1.05 * x + 1.88 * rock, y: 1.03 * y + .62 * bob + 1.88 * hold - 1.96 * jump,
      sx: 1 + .1 * hold - .058 * jump, sy: 1 - .29 * hold + .063 * bob + .06 * jump });
  };
};

export const GripHorizontal: Drawing = root => {
  const clerks = Array.from({ length: 6 }, (_, i) => {
    const cx = 5 + 7 * (i % 3), cy = i < 3 ? 9 : 15;
    return { cx, cy, dot: part(root, "circle", { cx, cy, r: 1 }) };
  });
  return ({ near, x, y, t, over, hold, click }) => {
    const live = play(over, hold, click);
    for (const [i, { cx, cy, dot }] of clerks.entries()) {
      const row = i < 3 ? -1 : 1;
      const order = i < 3 ? i : 8 - i;
      const beat = Math.max(0, wave(t, 2.1, .14 - order / 6));
      const nudge = live * beat ** 3;
      const delay = .057 * order;
      const laugh = (1 - hold) * (pulse(click, delay, delay + .13, delay + .32)
        + .58 * pulse(click, delay + .29, delay + .44, delay + .7));
      const lead = i === 0 ? near * (1 - hold) * (1 - .8 * over) : 0;
      pose(dot, { cx, cy, x: 1.28 * x + 1.47 * lead - 1.7 * row * nudge + .22 * (12 - cx) * hold
          + .33 * (cx - 12) * laugh,
        y: 1.31 * y - 1.47 * lead + row * (.61 * near + 1.8 * nudge + 2.06 * laugh - 1.13 * hold)
          + .58 * live * wave(t, .7, -order / 6),
        sx: 1 + .2 * nudge + .22 * laugh - .1 * hold, sy: 1 - .24 * hold + .32 * laugh });
    }
  };
};
