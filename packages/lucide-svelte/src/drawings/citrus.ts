import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";
import { weightedLine } from "../runtime/pen.js";

export const Citrus: Drawing = root => {
  const pulp = part(root, "g");
  path(pulp, "M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z");
  const pith = path(pulp, "");
  const ribs = ["M14 10H6.15", "M14 10l-5.5 5.5", "M14 10v7.85"].map(d => path(pulp, d));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const fan = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const flick = free * (pulse(click, 0, .19, .48) - .36 * pulse(click, .42, .62, .93));
    const rock = fan * wave(t, 1.85);
    pose(root, { turn: 11 * near + 4 * x - 3 * y + 13 * rock - 22 * flick - 9 * hold, x: .55 * x, y: .55 * y });
    // Squeeze across the cut face, keeping the spokes pinned to its midpoint.
    const depth = 1 - .21 * hold + .1 * flick + .073 * fan * wave(t, .925, .25);
    set(pulp, { transform: `translate(14 10) rotate(45) scale(1 ${depth}) rotate(-45) translate(-14 -10)` });
    const slide = fan * wave(t, 1.85, -.19) * .65 + .4 * flick;
    set(pith, { d: `M${19.65 + slide} ${15.66 + slide}A8 8 0 0 1 ${8.35 + slide} ${4.34 + slide}` });
    ribs.forEach((rib, i) => {
      const deal = 10.5 * fan * wave(t, 1.85, -.13 * i);
      pose(rib, { cx: 14, cy: 10, turn: deal + (1 - i) * (10.5 * flick - 5 * hold) });
    });
  };
};

export const Cloudy: Drawing = root => {
  const back = path(root, "M21.832 9A3 3 0 0 0 19 7h-2.207a5.5 5.5 0 0 0-10.72.61");
  const front = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const walk = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const tug = walk * wave(t, 2.25);
    const sigh = walk * wave(t, 2.25, -.18);
    const bob = free * (pulse(click, 0, .2, .48) - .35 * pulse(click, .45, .63, 1));
    const follow = free * pulse(click, .08, .32, .7);
    const dx = .62 * x + .8 * sigh;
    const dy = .54 * y + .6 * near + 2.65 * hold - .9 * follow;
    const height = 1 - .27 * hold + .1 * sigh + .08 * follow;
    const reach = 17.5 + 1.28 * walk * wave(t, 2.25, -.32) + .65 * hold;
    set(front, { d: `M${reach} 12a4.5 4.5 0 0 1 0 9H9.006a7 7 0 1 1 6.702-9z` });
    pose(front, { x: dx, y: dy, cy: 7.61, sx: 1, sy: height });
    pose(back, { cx: 6.073, cy: 7.61, x: dx, y: dy, turn: -6 * near + 2 * y - 6 * tug - 9 * bob + 1.8 * hold,
      sx: 1 + .1 * tug + .032 * x, sy: 1 - .24 * hold + .11 * tug + .12 * bob });
  };
};

export const Clover: Drawing = root => {
  const leaves = path(root, "");
  const veins = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const count = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const open = free * (pulse(click, 0, .19, .48) - .4 * pulse(click, .42, .6, .86));
    const sway = count * wave(t, 2.32);
    pose(root, { turn: -9 * near + 3 * x + 2 * y + 10 * sway + 14 * open, x: .65 * x + .65 * count * wave(t, 1.16, -.12), y: .64 * y + .67 * count * wave(t, 1.16, .13) });
    // Each pair of scallops shares a moving cleft with the tip of its vein.
    let outline = "";
    let ribs = "";
    for (let i = 0; i < 4; i++) {
      const fold = count * ((1 + wave(t, 2.32, .25 - i / 4)) / 2) ** 4;
      const side = i === 0 || i === 3 ? -1 : 1;
      const end = i < 2 ? -1 : 1;
      const inset = 4.17 - 1.9 * fold - 1.4 * hold + .8 * open;
      const tip = `${12 + side * inset} ${12 + end * inset}`;
      const span = 7.98 - 1.5 * hold + .73 * open - 1.25 * fold;
      const joint = [`12 ${12 - span}`, `${12 + span} 12`, `12 ${12 + span}`, `${12 - span} 12`][i];
      const radius = 2.827 - .43 * hold + .23 * open - .33 * fold;
      const arc = `A${radius} ${radius} 0 1 1 `;
      outline += arc + tip + (i === 3 ? "A1 1 0 1 1 " : arc) + joint;
      if (i === 3) {
        set(leaves, { d: `M${joint}${outline}Z` });
        ribs += `M12 12L${tip}Q${6 + .85 * near + .76 * sway} 18 ${2 + 2.45 * near + 1.6 * sway - 2 * open} 22`;
      } else ribs += `M12 12L${tip}`;
    }
    set(veins, { d: ribs });
  };
};

export const Club: Drawing = root => {
  const shoulders = path(root, "");
  const foot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const jazz = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const puff = free * (pulse(click, 0, .17, .45) - .37 * pulse(click, .4, .57, .84));
    const kick = free * (pulse(click, .07, .3, .55) - .45 * pulse(click, .51, .72, 1));
    const lean = jazz * wave(t, 1.76);
    const roll = (offset: number) => jazz * ((1 + wave(t, 1.76, offset)) / 2) ** 2;
    const top = 5.5 + .39 * near + .42 * roll(.25) - 1.32 * hold + .46 * puff;
    const width = 5.28 - 1.18 * hold + .47 * puff;
    const left = 5.5 + .73 * roll(-.08) - .96 * hold + .38 * puff;
    const right = 5.5 + .73 * roll(-.42) - .96 * hold + .38 * puff;
    const neck = 17.66 - 1.75 * hold + .62 * puff;
    set(shoulders, { d: `M${12 + width} 9.05A${top} ${top} 0 1 0 ${12 - width} 9.05A${left} ${left} 0 1 0 12 ${neck}A${right} ${right} 0 1 0 ${12 + width} 9.05Z` });
    const tap = jazz * (1 + wave(t, .88, -.16));
    pose(shoulders, { cy: neck, sx: 1, sy: 1 - .054 * near - .035 * roll(.25) - .025 * puff, y: -.6 * kick - .58 * tap });
    set(foot, { d: `M12 ${neck - .6 * kick - .58 * tap}Q12 ${21 - tap} ${12 + 4.3 * kick + 1.6 * tap} ${22 - .42 * tap + .68 * kick - hold}` });
    pose(root, { turn: 6 * x + 9 * lean - 8 * puff, x: .5 * x, y: -.38 * near + .42 * y + 1.5 * hold });
  };
};

export const Combine: Drawing = root => {
  const from = part(root, "rect", { x: 3, y: 3, width: 7, height: 7, rx: 1 });
  const brackets = [14, 19].map(a => path(root, `M${a} 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1`));
  const arrow = path(root, "");
  const to = part(root, "rect", { x: 14, y: 14, width: 7, height: 7, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const shuffle = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const dart = free * (pulse(click, 0, .16, .45) - .33 * pulse(click, .4, .61, .86));
    const hop = free * pulse(click, .1, .29, .61);
    const slide = shuffle * wave(t, 2.1);
    const scoot = shuffle * wave(t, 2.1, -.16);
    const tip = 10 + .88 * near + .46 * x + 1.31 * slide + 1.82 * dart - .9 * hold;
    const level = 18 + .62 * y - .08 * near + .7 * scoot + .55 * hold;
    const tilt = .44 * y - .38 * near - .22 * hop;
    set(arrow, { d: `M3 14V${level - 2}q0 2 2 2L${tip} ${level}l${-3 + tilt} ${-3 - tilt}M${tip} ${level}l${-3 - tilt} ${3 - tilt}` });
    const squeeze = 1 - .18 * hold;
    pose(from, { cx: 6.5, cy: 6.5, x: .63 * near + .51 * shuffle * wave(t, 2.1, .22) + .52 * hold, y: -.6 * near + .45 * y + .92 * shuffle * wave(t, 1.05, .25), turn: 8 * slide, sx: squeeze });
    brackets.forEach((bracket, i) => {
      const step = shuffle * wave(t, 1.05, .12 - i * .17);
      pose(bracket, { x: .56 * near - .4 * step - i * hold, y: -.46 * near + .97 * step - 1.5 * hop, cy: 6.5, sx: 1, sy: squeeze });
    });
    pose(to, { cx: 17.5, cy: 17.5, x: 1.13 * near + .48 * x + 1.09 * scoot + 1.55 * dart - hold,
      y: .44 * y + .65 * near - 1.68 * hop - .62 * slide, turn: 10 * hop - 6 * scoot, sx: squeeze });
  };
};

export const Component: Drawing = root => {
  // Each original diamond is a rounded square, measured across the flats.
  const kites = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => ({
    dx, dy, kite: part(root, "rect", { x: 9.32, y: 9.32, width: 5.36, height: 5.36, rx: 1 }),
  }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const wind = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const burst = free * (pulse(click, 0, .2, .5) - .46 * pulse(click, .42, .62, .94));
    const dip = wind * ((1 + wave(t, 2, -.32)) / 2) ** 4;
    pose(root, { x: x * .83, y: y * .77, turn: 6 * near + 9 * wind * wave(t, 2) - 16 * burst });
    kites.forEach(({ dx, dy, kite }, i) => {
      const pull = wind * ((1 + wave(t, 2, .25 - .25 * i)) / 2) ** 3;
      const length = 6.619 + (i === 0 ? 1.34 * near : 0) * (1 - dip - hold) + 1.55 * pull - 2.28 * dip - 2 * hold + 1.98 * burst;
      pose(kite, { x: dx * length, y: dy * length, turn: 45 + 20 * pull - 10 * dip + 14 * burst, sx: 1 - .11 * hold - .06 * burst });
    });
  };
};

export const Computer: Drawing = root => {
  const monitor = part(root, "g");
  const screen = part(monitor, "rect", { x: 4, width: 16, rx: 2 });
  const cursor = path(monitor, "");
  part(root, "rect", { x: 2, y: 14, width: 20, height: 8, rx: 2 });
  const slot = path(root, "");
  const light = path(root, "M6 18h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const hum = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const lift = free * (pulse(click, 0, .21, .47) - .48 * pulse(click, .38, .56, .74) + .21 * pulse(click, .68, .8, 1));
    const sway = hum * wave(t, 2.4);
    const nod = hum * wave(t, 1.2, -.025);
    const top = 1.87 * near + .66 * y + 2.43 * hold + 1.43 * nod - 3.5 * lift;
    // Shear leaves the bottom edge seated on the drive at every angle.
    const lean = .17 * x + .22 * sway - .1 * lift;
    set(screen, { y: 2 + top, height: 12 - top });
    set(monitor, { transform: `matrix(1 0 ${-lean} 1 ${14 * lean} 0)` });
    const blink = hum * ramp(wave(t, 1.2, .2), .31, .91);
    set(cursor, { d: `M8 ${6 + .81 * top}h${1 + 2.9 * hum + 3.2 * lift}`, opacity: (1 - blink) * free });
    const drive = 12 + 1.52 * hum * wave(t, 1.2, -.31) - 1.67 * lift + 1.26 * hold;
    set(slot, { d: `M${drive} 18h${6 - 2.52 * hold}` });
    pose(light, { cx: 6, cy: 18, sx: 1 + .48 * hum * wave(t, 1.2, -.1) + .46 * lift + .43 * hold });
    pose(root, { x: .4 * x + .49 * hum * wave(t, 1.2, -.25), y: .46 * y - .52 * lift });
  };
};

export const Construction: Drawing = root => {
  const board = root;
  part(board, "rect", { x: 2, y: 6, width: 20, height: 8, rx: 1 });
  const stripes = [2, 8, 14].map(start => ({ start, line: path(board, "") }));
  const posts = [-1, 1].map(side => ({ side, lamp: path(board, ""), leg: path(board, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const march = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const flash = free * pulse(click, 0, .17, .47);
    const rattle = free * wave(click, .31) * (1 - ramp(click, .11, .89));
    const step = march * wave(t, 1.6);
    const drop = 2.88 * hold - .72 * step + .65 * rattle + .59 * near;
    pose(board, { x: .77 * x + .76 * rattle, y: drop + .5 * y, turn: 4 * near + 2 * x + 4 * step + 6 * rattle });
    const shift = 2.18 * march * wave(t, 1.6, -.18) + 1.51 * rattle;
    stripes.forEach(({ start, line }) => {
      const left = start + shift;
      // Only the stripes crossing the rounded corners need an inset.
      const a = Math.max(0, 2 - left, 1.3 - left / 2);
      const b = Math.min(8, 22 - left, 14.7 - left / 2);
      set(line, { d: `M${left + a} ${6 + a}L${left + b} ${6 + b}` });
    });
    posts.forEach(({ side, lamp, leg }) => {
      const at = 12 + 5 * side;
      const blink = march * ramp(side * wave(t, .8), -.5, .77);
      const lift = march * Math.max(0, side * wave(t, 1.6, .17)) ** 2;
      weightedLine(lamp, at, 6, .83 * x + side * flash, -3 - 1.4 * near + 3 * blink + 1.44 * hold - .62 * flash,
        1 + .74 * flash + .23 * (march - blink));
      set(leg, { d: `M${at} 14l${side * (.76 * near + 1.58 * lift)} ${7 - drop - 2.38 * lift}` });
    });
  };
};

export const Contrast: Drawing = root => {
  const ring = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const half = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const read = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const turn = remainingTurn(hold) * (pulse(click, 0, .26, .78) - .15 * pulse(click, .73, .86, 1));
    const peek = read * wave(t, 2.16, -.18);
    const rock = read * wave(t, 2.16, -.34);
    const sweep = .34 * near + .15 * x - .55 * peek - .79 * turn - .58 * hold;
    const bow = 2.75 * read * wave(t, 1.08) - 1.6 * hold + 2.25 * turn;
    set(half, { d: `M12 18a${6 - 2.18 * hold} 6 0 0 0 0-12Q${12 + bow} 12 12 18Z` });
    pose(half, { turn: 15 * near + 11 * y + 49 * peek + 167 * turn, x: sweep });
    pose(ring, { sx: 1 - .03 * rock - .05 * hold, sy: 1 + .035 * rock + .052 * turn });
    pose(root, { x: .69 * x - .86 * near + .73 * rock, y: .77 * y + .34 * near - .7 * turn + .69 * read * wave(t, 1.08, .13), turn: 11 * rock });
  };
};

export const Croissant: Drawing = root => {
  const horns = [1, -1].map(side => {
    const layers = side < 0 ? part(root, "g", { transform: "matrix(0 1 1 0 0 0)" }) : root;
    return { side, seam: path(layers, ""), curl: path(layers, "") };
  });
  const crust = path(root, "M8.709 2.554a10 10 0 0 0-6.155 6.155 1.5 1.5 0 0 0 .676 1.626l9.807 5.42a2 2 0 0 0 2.718-2.718l-5.42-9.807a1.5 1.5 0 0 0-1.626-.676");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const show = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const fling = free * (pulse(click, 0, .18, .47) - .42 * pulse(click, .4, .57, .86));
    const flake = free * wave(click, .33) * pulse(click, .09, .31, 1);
    const arch = show * wave(t, .97, -.23);
    const flex = show * wave(t, 1.94);
    pose(root, { x: .65 * x + .52 * near - .76 * fling, y: .65 * y + .52 * near - .76 * fling, turn: 5 * near + 3 * x - 3 * y + 7 * flex });
    pose(crust, { cx: 10, cy: 10, turn: 3.8 * flake + 2.4 * flex, sx: 1 + .057 * arch - .06 * hold });
    horns.forEach(({ side, seam, curl }) => {
      const bend = 1.42 * near + side * 2.23 * flex + 1.82 * hold - 4.2 * fling;
      const fold = 18 + .86 * arch + .63 * flake - 1.03 * hold + .59 * fling;
      const edge = fold - .34 * bend;
      const tip = fold + 4 - .24 * bend;
      const high = 5 + .57 * bend;
      const low = 10 + bend;
      set(seam, { d: `M${edge} ${low + .2}L${fold} ${high - .226}a1.5 1.5 0 0 0-.97-1.352A${11 - 2 * arch} 11 0 0 0 10.544 3.554` });
      // The return curve stays pinned to the middle fold as the tip curls under.
      set(curl, { d: `M${fold} ${high}C${fold + 2.21} ${high} ${tip} ${low - 3.66} ${tip} ${low - 2}a2 2 0 0 1-2 2A10 10 0 0 0 14.861 11.42` });
    });
  };
};
