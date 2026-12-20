import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function arrow(root: SVGGElement, down = false) {
  const stem = path(root, "");
  const head = path(root, "");
  return (x: number, tip: number, base: number, span: number, depth: number, lean = 0, bow = 0) => {
    const wing = down ? -depth : depth;
    set(stem, { d: `M${x} ${tip}Q${x + lean / 2 + bow} ${(tip + base) / 2} ${x + lean} ${base}` });
    set(head, { d: `M${x - span} ${tip + wing}L${x} ${tip}l${span} ${wing}` });
  };
}

function digits(root: SVGGElement, oneFirst = true) {
  const one = part(root, "g");
  const stem = path(one, "");
  const foot = path(one, "");
  const zero = part(root, "rect");
  const oneY = oneFirst ? 7 : 17, zeroY = 24 - oneY;
  return {
    one(x: number, y: number, turn: number, height = 6) {
      set(stem, { d: `M17 ${oneY + height / 2}v-${height}h-2` });
      set(foot, { d: `M15 ${oneY + height / 2}h4` });
      // A clockwise lean can turn the short top serif into the hook of a two.
      if (turn > 0) turn = 11 * Math.tanh(turn / 11);
      pose(one, { x, y, turn, cx: 17, cy: oneY });
    },
    zero(x: number, y: number, turn: number, width: number, height = 6) {
      set(zero, { x: 17 - width / 2, y: zeroY - height / 2, width, height, ry: width / 2 });
      pose(zero, { x, y, turn, cx: 17, cy: zeroY });
    },
  };
}

export const ArrowDown10: Drawing = root => {
  const drop = arrow(root, true), count = digits(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const sink = h * wave(t, 2.1, -.22);
    const tip = h * wave(t, 2.1, .09);
    const roll = h * wave(t, 2.1, -.09);
    const thud = free * (pulse(click, 0, .16, .43) - .44 * pulse(click, .3, .51, .85));
    const tumble = free * (pulse(click, .05, .24, .55) - .45 * pulse(click, .42, .62, .93));
    const land = free * pulse(click, .14, .34, .8);
    drop(7 + .65 * x, 20 + .9 * near + .55 * y + 1.9 * sink + hold + 2.6 * thud,
      4 + y + 2.4 * sink + 5 * hold + 2 * thud, 4 + .55 * hold, 4 - .45 * hold - .75 * thud, -.9 * x + tip);
    count.one(.7 * x + tip + 1.6 * tumble, -.55 * near + .6 * y + .64 * sink + hold - 1.85 * tumble,
      -10 * near + 7 * x + 16 * tip + 15 * hold + 21 * tumble);
    count.zero(.8 * x + .65 * near + 1.22 * roll - land, .6 * y + .85 * sink + 1.55 * hold + 1.4 * land,
      34 * roll - 36 * land, 4 + .55 * near + hold + .6 * land);
  };
};

export const ArrowUp01: Drawing = root => {
  const shoot = arrow(root), mark = digits(root, false);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const grow = h * wave(t, 1.92, -.16);
    const swell = h * wave(t, 1.92, -.33);
    const stand = h * wave(t, 1.92, -.5);
    const leap = free * (pulse(click, 0, .17, .53) - .45 * pulse(click, .39, .6, .88));
    const hop = free * pulse(click, .04, .24, .65);
    const skip = free * pulse(click, .14, .33, .71);
    shoot(7 + 1.1 * x + .95 * stand, 4 - 1.6 * near + .65 * y - 2.25 * grow + 7 * hold - 2.55 * leap,
      20 + .65 * y + .7 * near - 1.4 * leap, 4 - .55 * near * free + .25 * hold,
      4 + near * free + grow - .35 * hold + leap, -1.35 * x, 1.6 * hold + .8 * stand);
    mark.zero(.8 * x + .6 * near + .7 * swell, -.6 * near + .7 * y - 1.35 * swell + 3 * hold - 2.9 * hop,
      -11 * x, 4 + .8 * near + .77 * swell + .6 * hop, 6 + 1.6 * swell - 1.5 * hold);
    mark.one(.9 * x + .7 * stand, .68 * y - .8 * stand + 1.2 * hold - 2.4 * skip,
      8 * near - 10 * stand - 21 * hold - 20 * skip, 6 + 1.4 * stand - hold + skip);
  };
};

export const ArrowUp10: Drawing = root => {
  const surface = arrow(root), breath = digits(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const drift = h * wave(t, 2.28);
    const bob = h * wave(t, 1.14, .12);
    const bubble = h * wave(t, 2.28, -.32);
    const breach = free * (pulse(click, 0, .18, .48) - .5 * pulse(click, .35, .55, .91));
    const pop = free * pulse(click, .08, .29, .65);
    surface(7 + x + 1.55 * drift - hold, 4 - 1.15 * near + .8 * y - 1.65 * bob + 4.8 * hold - 3 * breach,
      20 + y - near + 1.55 * bubble + 3.3 * hold - 4 * breach, 4, 4 - .6 * bob + hold,
      -1.6 * x - 2.55 * drift + 2.4 * hold, -2 * bob - 2.6 * hold + 2 * breach);
    breath.one(.9 * x + .8 * near + 1.2 * drift + pop, .65 * y - .7 * near - .8 * bob + 1.6 * hold - 2.5 * pop,
      7 * x + 14 * drift - 15 * hold - 25 * pop);
    breath.zero(.75 * x + near - drift + pop, .65 * y + .7 * near - 1.85 * bubble + 1.3 * hold - 3 * pop,
      -17 * drift + 14 * x, 4 + .7 * near + .65 * bubble + 2.25 * pop, 6 - .7 * bubble + pop);
  };
};

function lane(root: SVGGElement) {
  return [2, 8, 14, 20].map(x => path(root, `M${x} 12h2`));
}

export const ArrowsFromAxisDashedHorizontal: Drawing = root => {
  const rope = lane(root), swimmers = [arrow(root), arrow(root, true)];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const glide = free * (pulse(click, 0, .21, .7) - .25 * pulse(click, .57, .75, 1));
    swimmers.forEach((swim, i) => {
      const side = i ? 1 : -1;
      const kick = h * wave(t, 1.82, i / 2);
      const toes = h * wave(t, 1.82, i / 2 - .19);
      const tuck = 1.25 * near + 1.25 * hold;
      swim(12 + 1.4 * x + side * (.85 * kick + .6 * hold), 12 + .65 * y + side * (10 - tuck + 2.25 * kick + 3.4 * glide),
        12 + .65 * y + side * (4 - .3 * near - 1.3 * hold + .64 * toes + 2.3 * free * pulse(click, .1, .35, .8)),
        3 + .45 * near + .15 * hold - .65 * kick - glide, 3 - .1 * near + .24 * kick + glide,
        -x - side * (1.05 * kick + .6 * hold), side * (1.25 * hold + toes));
    });
    rope.forEach((dash, i) => {
      const ripple = h * wave(t, 1.82, -.12 * Math.abs(i - 1.5) - .07);
      pose(dash, { y: .65 * y + -.96 * ripple + (Math.abs(i - 1.5)-1) * (.55 * hold + 2 * glide),
        turn: (i - 1.5) * (13 * ripple + 10 * glide), cx: 3 + 6 * i });
    });
  };
};

export const ArrowsToAxisDashedHorizontal: Drawing = root => {
  const wire = lane(root), birds = [part(root, "g"), part(root, "g")];
  const peckers = [arrow(birds[0], true), arrow(birds[1])];
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const spring = free * (pulse(click, 0, .18, .47) - .55 * pulse(click, .36, .54, .86));
    const beat = t / 1.64 % 1;
    const top = h * (pulse(beat, .01, .14, .36) + .73 * pulse(beat, .29, .38, .49));
    const bottom = h * pulse(beat, .52, .7, .99);
    peckers.forEach((peck, i) => {
      const side = i ? 1 : -1, tap = i ? bottom : top;
      const lift = h - tap;
      const tip = 12 + .55 * y + side * (4 - 1.1 * hold + 1.6 * lift - 2.1 * tap + 2.45 * spring);
      peck(12, tip, tip + side * (6 - 1.5 * lift + 1.1 * tap + hold - spring), 3 + .8 * hold, 3 + .6 * tap);
      pose(birds[i], { x: x + side * (.8 * near + .8 * lift), turn: side * 9 * x + 17 * near + 14 * lift - 27 * tap - 17 * hold - 30 * spring, cy: tip });
    });
    wire.forEach((dash, i) => {
      const distance = Math.abs(i - 1.5);
      const ring = h * wave(t, .41, -.12 * distance);
      pose(dash, { y: .55 * y + (top - bottom) * (1.45 - .6 * distance) + .45 * ring + (i - 1.5) * (.45 * x + spring),
        turn: (i - 1.5) * (15 * ring + 16 * hold), cx: 3 + 6 * i });
    });
  };
};

export const BookUp2: Drawing = root => {
  const book = part(root, "g"), cover = path(book, ""), spine = path(book, "");
  const pages = part(root, "g"), lift = arrow(pages), top = path(pages, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const rise = h * wave(t, 1.9);
    const sway = h * wave(t, 1.9, -.21);
    const flutter = h * wave(t, .95, -.18);
    const soar = free * (pulse(click, 0, .19, .59) - .35 * pulse(click, .44, .64, .96));
    const hop = free * pulse(click, .12, .34, .72);
    const edge = 2 + 1.2 * near + 1.6 * flutter + 4.8 * hold - 1.8 * hop;
    const back = 2 + .8 * near - 1.7 * sway + 3.1 * hold;
    const spread = .65 * near + .25 * hop;
    set(cover, { d: `M${18 + spread} ${edge}H19a1 1 0 0 1 1 1V21a1 1 0 0 1-1 1H6.5a2.5 2.5 0 0 1 0-5H20` });
    set(spine, { d: `M4 19.5Q${4 + 2 * sway - 2 * hold} 12 4 ${back + 2.5}a${2.5 - spread} 2.5 0 0 1 ${2.5 - spread} -2.5` });
    const billow = .88 * h * wave(t, .95, -.04);
    // Both chevrons travel in the binding's frame so the wings clear the swaying spine.
    const tilt = 3 * x + 6 * sway - 6 * hold + 6 * hop;
    pose(book, { x: .6 * x, y: .55 * y + hold - 2.45 * hop + billow, turn: tilt });
    pose(pages, { x: .6 * x, turn: tilt });
    const cx = 12 + .25 * x - .25 * sway, cy = 7 + .55 * y - 1.35 * near - 2 * rise + 4 * hold - 2.35 * soar;
    lift(cx, cy, 13 + .55 * y - rise + 2 * hold - 2.1 * soar + .8 * billow, 3, 3, -.6 * x);
    set(top, { d: `M${cx - 3} ${cy - 2 - .6 * flutter - .15 * soar}l3 -3 3 3` });
  };
};

export const CalendarCheck2: Drawing = root => {
  const headerLine = path(root, ""), right = path(root, ""), upperRight = path(root, "");
  const lowerLeft = path(root, ""), left = path(root, ""), upperLeft = path(root, "");
  const divider = path(root, ""), foot = path(root, "");
  const rings = [path(root, ""), path(root, "")];
  const tick = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const phase = t / 2.16 % 1;
    const dip = h * pulse(phase, .02, .19, .5);
    const stroke = h * pulse(phase, .15, .51, .96);
    const flip = h * wave(t, 2.16, .1);
    const swing = h * wave(t, 1.08, -.1);
    const snap = free * (pulse(click, 0, .17, .5) - .38 * pulse(click, .35, .57, .94));
    const nod = free * pulse(click, .12, .34, .77);
    const bottom = 21 - 1.9 * flip - 4.1 * hold - 2.7 * nod;
    const header = 3 + 1.8 * hold + .7 * flip;
    pose(root, { x: .8 * x + 1.15 * swing, y: .7 * y, turn: 3.5 * x + 5 * flip + 6 * nod });
    set(headerLine, { d: `M19 ${header}H5` });
    set(right, { d: `M21 ${13 - 1.75 * stroke - 1.8 * snap}V${header + 2}` });
    set(upperRight, { d: `M21 ${header + 2}a2 2 0 0 0-2-2` });
    set(lowerLeft, { d: `M3 ${bottom - 2}a2 2 0 0 0 2 2` });
    set(left, { d: `M3 ${header + 2}V${bottom - 2}` });
    set(upperLeft, { d: `M3 ${header + 2}a2 2 0 0 1 2-2` });
    set(divider, { d: `M3 ${header + 6}h18` });
    set(foot, { d: `M5 ${bottom}h${7.5 - 1.2 * near - 1.1 * dip - stroke - snap}` });
    rings.forEach((ring, i) => {
      const cx = 8 + i * 8;
      set(ring, { d: `M${cx} ${header - 1 - 1.15 * near}V${header + 2}` });
      pose(ring, { cx, cy: header, turn: (i ? 1 : -1) * (24 * near + 19 * nod) + 25 * swing + 10 * x });
    });
    const knee = 21 + dip + 1.6 * hold - 1.1 * stroke;
    set(tick, { d: `M${16 - .7 * near - dip} ${knee - 2 - dip - .8 * snap}L18 ${knee}l${4 - .65 * h + 1.65 * stroke + snap} ${-4 + .65 * h - 3.4 * stroke - 2.6 * snap}` });
  };
};

export const HardDriveUpload: Drawing = root => {
  const hull = part(root, "g"), drive = part(hull, "rect", { x: 2, width: 20, rx: 2 });
  path(hull, "M6 18h.01");
  const lamp = path(hull, "M10 18h.01");
  const haul = arrow(root);
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const beat = t / 2.2 % 1;
    const tug = h * (pulse(beat, 0, .15, .45) + 1.35 * pulse(beat, .29, .47, .93));
    const rock = h * wave(t, 2.2, -.11);
    const bob = h * wave(t, 1.1, -.2);
    const spring = free * (pulse(click, 0, .17, .56) - .34 * pulse(click, .42, .64, .94));
    const bounce = free * pulse(click, .1, .31, .7);
    pose(hull, { x: .65 * x, y: .65 * y + 1.7 * hold - 1.9 * bounce + .8 * bob, cy: 18,
      turn: -5 * near + 5 * x + 10 * rock + 10 * hold + 11 * bounce });
    set(drive, { y: 14 + hold, height: 8 - 2 * hold });
    pose(lamp, { cx: 10, cy: 18, sx: 1 + .5 * near * free + .51 * bob - .22 * hold + .52 * spring });
    haul(12 + 1.5 * x + 1.55 * rock, 2 + .65 * y + near - 2.75 * tug + 2 * hold - 3.5 * spring,
      10 + .65 * y - 2.1 * tug + 1.4 * hold - 3.8 * spring, 3 + .7 * near - .75 * tug + .1 * hold,
      3 + .65 * tug, -x - rock, -1.8 * rock);
  };
};

function memo(root: SVGGElement) {
  const paper = part(root, "g"), outline = path(paper, ""), flap = path(paper, "");
  return (left: number, top: number, size: number, rightEnd: number, bottomEnd: number, angle: number) => {
    const corner = 21 - size;
    const seam = top + size;
    // Keep the open edge below the crease, even at the deepest curl.
    rightEnd = Math.max(rightEnd, seam + .2);
    const slope = size - 2 * 1.706;
    set(outline, { d: `M21 ${rightEnd}V${seam}a2.4 2.4 0 0 0-.706-1.706l-${slope} -${slope}A2.4 2.4 0 0 0 ${corner} ${top}H${left + 2}a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2H${bottomEnd}` });
    set(flap, { d: `M${corner} ${top}v${size - 1}a1 1 0 0 0 1 1H21` });
    pose(paper, { turn: angle });
  };
}

export const StickyNoteMinus: Drawing = root => {
  const paper = memo(root), strip = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const slide = h * wave(t, 1.96);
    const curl = h * wave(t, .98, -.19);
    const shrink = h * wave(t, 1.96, -.18);
    const slip = free * (pulse(click, 0, .21, .6) - .38 * pulse(click, .46, .69, .96));
    const peel = free * pulse(click, .1, .32, .78);
    pose(root, { x: .65 * x, y: .7 * y });
    paper(3 + 1.45 * shrink - 1.7 * hold + 1.8 * peel, 3 + shrink + hold,
      6 + 1.65 * near * free + 1.85 * curl - 1.65 * hold + 1.9 * peel, 14 - slide - 1.6 * peel,
      12.35 + 1.65 * slide - 2 * hold - 1.4 * peel, 4 * x - 4 * near + 4 * shrink + 4 * hold);
    const start = 15 + .85 * near + 2 * slide - 1.65 * hold + 3.6 * slip;
    set(strip, { d: `M${start} ${18 + 1.6 * hold - 1.9 * slip}h${6 + 2.9 * hold - 1.25 * slip}` });
  };
};

export const StickyNotePlus: Drawing = root => {
  const paper = memo(root), sparkle = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const h = loop(over, hold, click), free = 1 - hold;
    const twirl = h * wave(t, 1.72);
    const shine = h * wave(t, .86, -.19);
    const pat = h * wave(t, .86, -.38);
    const pop = free * (pulse(click, 0, .17, .48) - .4 * pulse(click, .35, .55, .83));
    const flick = free * pulse(click, .09, .32, .76);
    pose(root, { x: .7 * x, y: .65 * y });
    paper(3 + .9 * twirl - hold, 3 - .9 * near + 4.7 * hold + .45 * pat,
      6 + 1.35 * pat - .65 * hold + 1.85 * flick, 12.356 - 2.25 * near - shine + 3.5 * hold - 1.3 * pop,
      12.355 - 1.5 * near - shine - 2 * pop, 2 * x + 1.5 * near + 5 * twirl - 2 * hold - 6 * flick);
    const r = 3 + .8 * near + .76 * shine - 1.1 * hold + 1.6 * pop;
    set(sparkle, { d: `M18 ${18 - r}v${2 * r}M${18 - r} 18h${2 * r}` });
    pose(sparkle, { cx: 18, cy: 18, x: .7 * near + .8 * twirl, y: 1.1 * near - .68 * shine + 1.4 * hold - .25 * pop,
      turn: -4 * near + 13 * twirl + 4 * hold + 16 * pop });
  };
};
