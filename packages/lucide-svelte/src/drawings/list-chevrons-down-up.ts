import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function rows(root: SVGGElement, left: number, right: number) {
  return [5, 12, 19].map(y => path(root, `M${left} ${y}H${right}`));
}

export const ListChevronsDownUp: Drawing = root => {
  const notes = rows(root, 3, 11);
  const folds = [path(root, "m15 5 3 3 3-3"), path(root, "m15 19 3-3 3 3")];
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const snap = (1 - hold) * (pulse(click, 0, .17, .45) - .42 * pulse(click, .39, .56, .95));
    const squeeze = (delay: number) => {
      const beat = wave(t - delay, .85);
      return play * (1.32 * beat + .38 * beat * beat + .3 * wave(t - delay, 1.7));
    };
    const pinch = Math.min(2.15, 1.45 * near + squeeze(0) + 2.25 * hold - 3.25 * snap);
    pose(root, { x: .55 * x, y: .65 * y });
    for (const [j, fold] of folds.entries()) {
      const side = j ? 1 : -1;
      pose(fold, { y: -side * pinch, turn: side * (6 * x + 5 * play * wave(t, .85, .25)), cx: 18, cy: 12 + side * 4 });
    }
    const crowd = Math.min(3.25, .95 * near + 1.18 * squeeze(.15) + 3 * hold - 2.7 * (1 - hold) * pulse(click, .06, .29, .61));
    for (const [j, row] of notes.entries()) {
      const side = j - 1;
      pose(row, { y: -side * crowd, x: .7 * play * wave(t, .85, -.14 * j) - .5 * hold, turn: -side * (3 * near + 6 * snap), cx: 7, cy: 12 + side * 7 });
    }
  };
};

export const ListChevronsUpDown: Drawing = root => {
  const shelves = rows(root, 3, 11);
  const paws = [path(root, "m15 8 3-3 3 3"), path(root, "m15 16 3 3 3-3")];
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, .18, .46) - .32 * pulse(click, .4, .57, .9));
    pose(root, { x: .55 * x, y: .5 * y });
    for (const [j, paw] of paws.entries()) {
      const side = j ? 1 : -1;
      const reach = 1.25 * near + play * (1.58 * wave(t, 2, -.12 * j) - .6) + 1.22 * hold - (2.14 + 1.14 * near) * spring;
      pose(paw, { y: side * reach, turn: side * (8 * x + 13 * play * wave(t, 2, .25 - .12 * j) + 8 * hold), cx: 18, cy: 12 + side * 7 });
      const stretch = .82 * near + 1.43 * play * wave(t, 2, -.14 - .12 * j) + 1.5 * hold;
      const wobble = (1 - hold) * (pulse(click, .04, .24, .48) - .52 * pulse(click, .41, .57, .88));
      pose(shelves[2 * j], { y: side * (stretch - 2.6 * wobble), turn: side * (6 * near + 10 * play * wave(t, 1, -.22 * j) - 17 * wobble), cx: 7, cy: 12 + side * 7 });
    }
    pose(shelves[1], { x: -.6 * near + play * wave(t, 1), turn: 7 * y + 12 * play * wave(t, .5) + 15 * spring, cx: 7 });
  };
};

export const ListIndentDecrease: Drawing = root => {
  const seats = rows(root, 11, 21);
  const fan = path(root, "m7 8-4 4 4 4");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const flick = (1 - hold) * (pulse(click, 0, .15, .41) - .55 * pulse(click, .34, .49, .79));
    const sweep = play * wave(t, .8);
    pose(root, { x: .45 * x, y: .8 * y });
    pose(fan, { x: -.98 * near - .94 * sweep - .75 * hold - 1.26 * flick, turn: 8 * y + 15 * play * wave(t, .8, .22) - 16 * flick, sy: 1 + .24 * sweep + .27 * hold, cx: 3 });
    for (const [j, seat] of seats.entries()) {
      const step = play * (1.4 * wave(t - .12 * j, 1.6) + .52 * wave(t - .12 * j, .8));
      const back = (1 - hold) * pulse(click, .04 + .09 * j, .28 + .09 * j, .63 + .09 * j);
      const slide = -.72 * near - .74 * step - 1.15 * hold + 2 * back;
      pose(seat, { x: slide, y: (1 - j) * (.7 * near + 1.85 * hold + .55 * step), turn: 4 * step - 7 * back, cx: 16, cy: 5 + 7 * j });
    }
  };
};

export const ListIndentIncrease: Drawing = root => {
  const beds = rows(root, 11, 21);
  const spade = path(root, "m3 8 4 4-4 4");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const kick = (1 - hold) * (pulse(click, 0, .16, .43) - .42 * pulse(click, .33, .54, .88));
    const poke = play * wave(t, .6);
    const aim = 1.85 * play * wave(t, 1.8, -.22);
    pose(root, { x: .52 * x, y: .65 * y });
    pose(spade, { x: 1.4 * near + 1.32 * poke + 1.3 * hold - 2.25 * kick, y: aim + .64 * y, turn: 5 * aim + 9 * y + 16 * hold - 18 * kick, cx: 7 });
    for (const [j, bed] of beds.entries()) {
      const push = play * (1.28 * wave(t - .6 * j, 1.8, .1) + .56 * wave(t - .6 * j, .6, -.13));
      const ripple = (1 - hold) * (pulse(click, .06 * j, .2 + .06 * j, .44 + .06 * j) - .52 * pulse(click, .38 + .06 * j, .54 + .06 * j, .83 + .06 * j));
      const left = 11 + 1.85 * near + .82 * push + 2.15 * hold + .62 * poke + 1.8 * ripple;
      const right = 21 + .5 * near + .38 * push - .92 * hold;
      const level = 5 + 7 * j + .56 * push - 1.7 * ripple + (1 - j) * (.58 * near + hold);
      set(bed, { d: `M${left} ${level}l${right - left} ${-.65 * push + 2.1 * ripple}` });
    }
  };
};

export const LockKeyholeOpen: Drawing = root => {
  const eye = part(root, "circle", { cx: 12, cy: 16, r: 1 });
  const casework = part(root, "rect", { width: 18, height: 12, x: 3, y: 10, rx: 2 });
  const hat = path(root, "M7 10V7a5 5 0 0 1 9.33-2.5");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const bounce = (1 - hold) * (pulse(click, 0, .18, .43) - .56 * pulse(click, .36, .55, .87));
    const rock = play * wave(t, 1.85, -.17);
    const tip = -13 * near + 5 * x + play * (16 * wave(t, 1.85, .1) + 6 * wave(t, .925)) - 16 * hold + (10 + 10 * near) * bounce;
    const squash = 1.26 * near + 1.86 * hold - 1.45 * bounce + .86 * play * wave(t, .925, .26);
    pose(root, { x: .54 * x, y: .34 * y - .45 * near, turn: 4.5 * x + 8 * rock - 6 * bounce, cy: 16 });
    // The hinge rides on the lid as the case takes the weight.
    pose(hat, { turn: tip, cx: 7, cy: 10, y: squash });
    set(casework, { y: 10 + squash, height: 12 - squash });
    pose(eye, { x: 1.92 * x + 2.6 * play * wave(t, 1.85, .2) - 2 * bounce, y: squash / 2 + .68 * y + .53 * rock,
      sy: 1 - .76 * (1 - hold) * pulse(click, .12, .26, .41), cy: 16 });
  };
};

export const MapPinCheck: Drawing = root => {
  const lamp = path(root, "");
  const shell = "a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .813-.728";
  const ring = part(root, "circle", { cx: 12, cy: 10, r: 3 });
  const tick = path(root, "m16 18 2 2 4-4");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const leap = (1 - hold) * (pulse(click, 0, .16, .39) - .35 * pulse(click, .33, .51, .83));
    const hop = (1 - hold) * (pulse(click, .05, .26, .5) + .32 * pulse(click, .49, .66, .94));
    const wink = play * wave(t, .82);
    const rock = -3.8 * near + 3 * x + 7 * play * wave(t, 1.64, -.12);
    pose(root, { x: .49 * x, y: .57 * y });
    const drift = -1.33 * near + .55 * play * wave(t, 1.64, .25);
    // Draw the rim back as the tick flicks up through the opening.
    const rim = (1 - .74 * near) * (1 - .7 * Math.max(0, leap));
    set(lamp, { d: `M${20 - .57 * rim} ${10 + 2.935 * rim}C${20 - .213 * rim} ${10 + 1.968 * rim} 20 ${10 + .98 * rim} 20 10${shell}` });
    pose(lamp, { x: drift, turn: rock, y: .95 * hold - 2 * hop, sy: 1 - .11 * hold, cy: 10 });
    pose(ring, { x: drift + .5 * x + .38 * play * wave(t, 1.64), y: .95 * hold - 2 * hop + .55 * y,
      sx: 1 + .08 * near + .23 * wink - .41 * hold + .17 * hop, sy: 1 + .17 * wink - .14 * hold, cy: 10 });
    const write = play * wave(t, .82, .19);
    set(tick, { d: `M16 18l2 2 ${4 + .68 * write - .52 * near} ${-4 - .98 * write - .48 * near + .29 * hold}` });
    pose(tick, { x: .54 * near + .42 * leap, y: -.4 * near - 1.58 * leap - .42 * write + 1.25 * hold, turn: -3 * near - 6 * write + 6 * leap, cx: 18, cy: 20 });
  };
};

// Let the head move independently of the point embedded in the ground.
function marker(root: SVGGElement) {
  const outline = path(root, "");
  return (dx: number, dy: number, wide: number, tall: number, footX: number, footY: number) => {
    const cx = 12 + dx, cy = 10 + dy, rx = 8 + wide, ry = 8 + tall;
    const px = 12 + footX, py = 21.799 + footY;
    const bend = (py - cy) * (4.993 / 11.799);
    set(outline, {
      d: `M${cx + rx} ${cy}C${cx + rx} ${cy + bend} ${px + 2.461} ${py - 1.606} ${px + .601} ${py}
          a1 1 0 0 1-1.202 0C${px - 2.461} ${py - 1.606} ${cx - rx} ${cy + bend} ${cx - rx} ${cy}
          a${rx} ${ry} 0 0 1 ${2 * rx} 0`,
    });
  };
}

export const MapPinMinusInside: Drawing = root => {
  const balloon = marker(root);
  const mouth = path(root, "M9 10h6");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const sigh = play * wave(t, 2.05);
    const sink = play * wave(t, 2.05, -.12);
    const stretch = (1 - hold) * (pulse(click, 0, .16, .44) - .5 * pulse(click, .35, .52, .81));
    const puff = (1 - hold) * (pulse(click, .04, .24, .52) + .32 * pulse(click, .49, .65, .93));
    const dx = 1.12 * x + 1.58 * play * wave(t, 2.05, .14);
    const dy = .87 * near + .64 * y + 1.42 * sink + 2 * hold - 2.25 * puff;
    balloon(dx, dy, -.76 * near - .95 * sink + 1.82 * hold + 1.92 * puff, -.81 * sink - 1.8 * hold + .47 * puff,
      .36 * x + 1.4 * play * wave(t, 2.05, -.07), -.57 * near + .88 * play * wave(t, 2.05, -.25) - .18 * hold - 1.5 * puff);
    pose(mouth, { x: dx, y: dy + .6 * sigh, sx: 1 - .23 * near - .24 * sigh + .39 * hold + .53 * stretch, sy: 1 - .22 * hold, cy: 10 });
  };
};

export const MapPinPlusInside: Drawing = root => {
  const peg = marker(root);
  const kit = part(root, "g");
  path(kit, "M12 7v6");
  path(kit, "M9 10h6");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const beat = (delay: number) => play * (.84 * wave(t - delay, .76) + .35 * wave(t - delay, 1.52, .1));
    const pop = (1 - hold) * (pulse(click, 0, .14, .39) - .35 * pulse(click, .34, .49, .76));
    const bounce = (1 - hold) * (pulse(click, .04, .22, .47) + .44 * pulse(click, .47, .62, .94));
    const thump = beat(.13);
    const dx = .98 * x + .93 * play * wave(t, 1.52);
    const dy = .67 * y + 1.32 * thump + 2.85 * hold - 1.94 * bounce;
    peg(dx, dy, .88 * near + .86 * thump + .95 * hold, -.55 * thump - 1.33 * hold, .27 * x, -1.06 * near + .84 * beat(.23) + 1.36 * hold - 1.9 * bounce);
    pose(kit, { x: dx, y: dy + .21 * thump, sx: 1 + .15 * near + .15 * beat(0) - .13 * hold + .21 * pop, cy: 10 });
  };
};

export const MapPinXInside: Drawing = root => {
  const head = marker(root);
  const arms = part(root, "g");
  path(arms, "m14.5 7.5-5 5");
  path(arms, "m9.5 7.5 5 5");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const shake = play * (1.88 * wave(t, .88) + .69 * wave(t, 1.76));
    const snap = (1 - hold) * (pulse(click, 0, .15, .39) - .45 * pulse(click, .34, .5, .82));
    const wobble = (1 - hold) * (pulse(click, 0, .2, .41) - .69 * pulse(click, .34, .54, .76) + .24 * pulse(click, .68, .8, 1));
    const dx = 1.22 * x + shake - 2.43 * wobble;
    const dy = .76 * y + .69 * play * wave(t, .88, .22) + 1.88 * hold - 1.3 * snap;
    head(dx, dy, -.45 * near + 1.31 * hold + .82 * snap, .53 * near - 1.24 * hold, -.08 * x + .86 * play * wave(t, .88, -.21) + 1.32 * wobble,
      -.73 * near + 1.2 * play * wave(t, 1.76, -.17) - 1.53 * hold);
    const close = .1 * near + .15 * play * wave(t, .88, .18) + .09 * hold - .23 * snap;
    pose(arms, { x: dx, y: dy - .46 * near - .31 * hold, sx: 1 - close, sy: 1 + .4 * close - .1 * hold, turn: -3 * shake + 7 * wobble, cy: 10 });
  };
};

export const MicAudioLines: Drawing = root => {
  const singers = ["M2 10v3", "M6 6v11", "M10 3v2.341", "M14 5v.341", "M18 5v13", "M22 10v3"].map(d => path(root, d));
  const mic = part(root, "g");
  part(mic, "rect", { width: 4, height: 8, x: 10, y: 9, rx: 2 });
  path(mic, "M12 17v4");
  path(mic, "M9 21h6");
  return ({ near, x, y, over, hold, click, t }) => {
    const play = loop(over, hold, click);
    const bob = (1 - hold) * (pulse(click, .04, .23, .48) - .5 * pulse(click, .4, .58, .93));
    const cue = .95 * near + .46 * y + 1.22 * hold - 1.33 * bob;
    const sway = play * wave(t, 1.65, -.1);
    pose(root, { x: .58 * x, turn: 3 * x + 4.4 * sway + 3 * bob });
    pose(mic, { y: cue + .86 * play * wave(t, .825, .12), turn: 4 * x + 4 * sway - 3 * bob, cy: 13 });
    // Each singer travels intact. Changing lengths would suggest a live meter.
    for (const [j, singer] of singers.entries()) {
      const side = j < 3 ? -1 : 1;
      const high = j === 2 || j === 3;
      const lift = play * wave(t, .825, -.11 * j);
      const jump = (1 - hold) * pulse(click, .023 * j, .15 + .023 * j, .53 + .023 * j);
      pose(singer, {
        x: side * (.45 * near + .51 * jump + .3 * hold),
        y: high ? .64 * cue - .6 * lift - .85 * jump : .56 * y - .7 * near - 1.82 * lift + 2.46 * hold - 2.4 * jump,
      });
    }
  };
};
