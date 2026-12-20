import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const WifiZero: Drawing = root => {
  const cricket = path(root, "M12 20h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click) * (1 - hold), u = t / 1.85 % 1;
    const hop = h * (4.6 * pulse(u, .035, .16, .29) + 6.1 * pulse(u, .67, .81, .95));
    const listen = h * pulse(u, .31, .48, .64);
    const jump = (1 - hold) ** 2 * pulse(click, 0, .24, .56);
    const squat = h * (pulse(u, .26, .305, .37) + pulse(u, .55, .65, .73) + pulse(u, .91, .96, 1))
      + (1 - hold) ** 2 * pulse(click, .48, .57, .8);
    const tip = (1 - hold) * (1 - squat);
    // The foot stays planted through the listening stretch.
    const height = 1 + tip * (.53 * near + .78 * listen + .48 * jump) - .31 * squat - .24 * hold;
    pose(cricket, {
      cx: 12, cy: 20, sx: 1 + .24 * near + .79 * squat + 1.34 * hold, sy: height,
      x: 1.48 * x + tip * (1.22 * h * wave(t, 1.85, -.19) + .7 * jump),
      y: 1 - height - tip * (1.26 * near - .75 * y) - hop - 8.3 * jump,
      turn: tip * (19 * x + 26 * listen * wave(t, 1.85, -.4) - 16 * jump),
    });
  };
};

export const ArchiveArrowDown: Drawing = root => {
  const lid = part(root, "rect", { x: 2, y: 3, width: 20, height: 5, rx: 1 });
  const walls = path(root, ""), arrow = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 2.15 % 1;
    const lift = h * pulse(u, 0, .26, .54);
    const fall = h * pulse(u, .27, .45, .75) + (1 - hold) * pulse(click, 0, .21, .5);
    const thump = h * pulse(u, .41, .56, .86) + (1 - hold) * pulse(click, .13, .31, .6);
    const echo = h * wave(t, 2.15, .03) + (1 - hold) * pulse(click, .45, .64, .91);
    const tilt = .53 * x - 1.27 * lift + .65 * echo;
    const top = 8 - .8 * near + .44 * y - .68 * lift + 1.94 * hold + 1.32 * thump - .8 * echo;
    const floor = 21 - near + .32 * y - 1.5 * thump - .67 * hold;
    const spread = .83 * near + .55 * fall;
    const bulge = .62 * near + 2.65 * thump - 1.86 * hold + .69 * echo;
    pose(lid, { cy: 8, y: top - 8, turn: Math.asin(tilt / 8) * 180 / Math.PI });
    set(walls, { d: `M4 ${top - tilt}Q${4 - bulge} 15 ${4 - spread} ${floor - 2}a2 2 0 0 0 2 2h.343M20 ${top + tilt}Q${20 + bulge} 15 ${20 + spread} ${floor - 2}a2 2 0 0 1-2 2h-.343` });
    const recoil = h * pulse(u, .48, .73, 1);
    const tip = 21 + .6 * near + .35 * y - 3.35 * lift + 1.14 * fall - 2.75 * hold - 1.62 * echo - 4.24 * recoil;
    const mid = 12 + .51 * x;
    set(arrow, { d: `M${mid} ${top + 5 - 1.32 * fall}V${tip}m-3 -3 3 3 3-3` });
  };
};

export const ArrowBigUp: Drawing = root => {
  const body = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 1.96 % 1;
    const shoot = (1 - hold) * (pulse(click, 0, .18, .49) - .32 * pulse(click, .4, .6, .91));
    const rise = h * wave(t, 1.96, -.18) + 1.35 * shoot;
    const spread = h * wave(t, 1.96, -.27) + shoot;
    const tail = h * (wave(t, 1.96, -.33) + .85 * pulse(u, .51, .66, .88))
      + (1 - hold) * (1.6 * pulse(click, .12, .35, .65) - .4 * pulse(click, .55, .71, .94));
    const shoulder = 12 - 1.68 * near + .6 * y - 1.45 * rise + 3.91 * hold;
    const foot = 20 + .42 * y - 2.46 * tail - 1.81 * hold;
    const reach = 3.293 + .94 * near + 1.42 * spread - 1.5 * hold;
    const peak = 3.707 + .44 * y - 1.85 * rise + 5.1 * hold;
    const point = 12 + 1.54 * x;
    set(body, { d: `M9 ${foot - 1}a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V${shoulder + 1}a1 1 0 0 1 1-1h${reach}a.707 .707 0 0 0 .5-1.207L${point + .707} ${peak}a1 1 0 0 0-1.414 0L${7.5 - reach} ${shoulder - 1.207}a.707 .707 0 0 0 .5 1.207H8a1 1 0 0 1 1 1z` });
  };
};

function rosette(root: SVGGElement) {
  const edge = path(root, "");
  const ends = ["8.63 3.85", "15.37 3.85", "20.15 8.63", "20.15 15.37",
    "15.38 20.15", "8.63 20.15", "3.85 15.38", "3.85 8.62"];
  return (turn: number, size: number, ripple: number, phase: number) => {
    let d = "M3.85 8.62";
    for (let i = 0; i < ends.length; i++) {
      const r = 4 + ripple * wave(phase, 1, -i / 8);
      d += `A${r} ${r} 0 0 1 ${ends[i]}`;
    }
    set(edge, { d });
    pose(edge, { turn, sx: size });
  };
}

export const BadgeExclamationPoint: Drawing = root => {
  const frill = rosette(root), stick = path(root, "M12 8v4"), knob = path(root, "M12 16h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 1.8 % 1;
    const rap = h * (pulse(u, .08, .205, .35) + 1.22 * pulse(u, .38, .495, .62));
    const bounce = h * (pulse(u, .21, .285, .4) + pulse(u, .5, .59, .74) + .58 * pulse(u, .73, .81, .92));
    const flare = (1 - hold) * pulse(click, 0, .22, .49);
    const reply = (1 - hold) * pulse(click, .29, .46, .77);
    const cock = h * wave(t, 1.8, .39) - reply;
    frill(10 * near + 4 * x + 17 * cock - 8 * rap + 13 * flare, 1 - .078 * hold + .066 * flare + .04 * rap, .56 * h, 2 * u);
    const dx = 1.12 * x + .94 * cock;
    const dot = 16 - .99 * near + .43 * y + 1.36 * bounce + 1.43 * reply;
    const end = dot - 4 - .64 * bounce + .87 * rap + 1.13 * hold - 1.48 * flare - .37 * cock;
    pose(stick, { x: dx, y: end - 12, cy: 12, turn: 10 * x + 14 * cock, sy: 1 - .16 * hold });
    pose(knob, { cx: 12, cy: 16, x: dx, y: dot - 16, sx: 1 + .27 * near + .24 * hold, sy: 1 + .27 * near - .31 * hold });
  };
};

export const BadgeJapaneseYen: Drawing = root => {
  const frill = rosette(root), seal = part(root, "g");
  const fork = path(seal, ""), sashes = path(seal, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const salute = h * wave(t, 2.2, .04) + (1 - hold) * pulse(click, 0, .2, .49);
    const split = h * wave(t, 2.2, -.085) + (1 - hold) * pulse(click, .09, .3, .61);
    const bow = h * wave(t, 2.2, -.3) + (1 - hold) * pulse(click, .33, .53, .84);
    const shake = (1 - hold) * wave(click, .28) * pulse(click, 0, .27, .79);
    frill(-11 * near + 4 * y + 21 * split + 12 * shake, 1 - .025 * hold + .047 * near + .048 * salute, .38 * h, t / 1.1);
    pose(seal, { turn: 6 * x + 7 * bow, y: .27 * y + .35 * bow + .32 * near });
    const reach = 3 + .26 * near + 1.01 * salute - 1.03 * hold;
    const hands = 8 - .83 * near - .49 * salute + .53 * hold;
    const waist = 12 - .37 * split - .44 * near;
    const hem = 16 + .49 * split - .55 * near - .54 * hold;
    const joint = waist - 1 - .61 * near;
    set(fork, { d: `M${12 - reach} ${hands}L12 ${joint}V${hem + 2}M12 ${joint}L${12 + reach} ${hands}` });
    set(sashes, { d: `M${9 - .45 * split} ${waist}h${6 + .9 * split}M${9 + .36 * split} ${hem}h${6 - .72 * split}` });
  };
};

function calendar(root: SVGGElement, direction: number) {
  const page = part(root, "g", { transform: direction === 1 ? "translate(0 0)" : "translate(24 0) scale(-1 1)" });
  const paper = path(page, ""), binding = path(page, ""), leaves = path(page, "");
  return (front: number, back: number, curl: number, pull: number, tuck: number, x: number, y: number) => {
    const nose = 22 + front, next = 16 + back;
    const top = 9 + .56 * y - .65 * curl;
    const corner = 21 + 1.32 * curl - .8 * tuck;
    const lip = 11.5 + .5 * y - .43 * pull;
    const header = Math.min(top + .86 * pull, lip - 1.42);
    const end = Math.min(9 + 1.32 * curl - 1.3 * tuck, next - 6.45);
    const base = 21 - 1.46 * tuck + .56 * y;
    set(paper, { d: `M${corner} ${lip}V5q0 -2 -2 -2H5a2 2 0 0 0-2 2V${base - 2}a2 2 0 0 0 2 2Q${(5 + end) / 2} ${base + .78 * curl} ${end} ${base - 1.07 * curl}M3 ${top}L${corner} ${header}` });
    const ring = 1.35 * pull + .53 * x * direction;
    set(binding, { d: `M${8 + ring} ${2 - .6 * pull}L8 5M${16 + ring} ${2 - .6 * curl}L16 ${Math.min(5 + .61 * pull, header - 2.8)}` });
    const mid = 18 + .49 * y - .53 * tuck;
    const width = 3 - .46 * tuck;
    set(leaves, { d: `M${nose - width} ${mid - 3}l${width} 3 -${width} 3M${next - width} ${mid - 3}l${width} 3 -${width} 3` });
  };
}

export const CalendarChevronsLeft: Drawing = root => {
  const flip = calendar(root, -1);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 2.36 % 1;
    const dart = (1 - hold) * pulse(click, 0, .18, .43);
    const tug = (1 - hold) * (pulse(click, .11, .31, .51) - .54 * pulse(click, .46, .61, .84));
    const step = (delay: number) => h * (1.86 * pulse(u, delay, .13 + delay, .39 + delay)
      + 2.82 * pulse(u, .31 + delay, .48 + delay, .84 + delay) - 1.54);
    const lean = 1.24 * near - .47 * x - 1.8 * hold;
    const front = lean + step(0) + 1.54 * dart;
    const back = Math.min(front + .69, lean + step(.087) + 1.25 * dart + .53 * hold);
    const curl = .53 * near + 1.17 * h * wave(t, 1.18, -.09) + .72 * tug;
    const pull = .66 * near + h * wave(t, 1.18, -.39) + tug - 1.25 * hold;
    flip(front, back, curl, pull, hold, x, y);
  };
};

export const CalendarChevronsRight: Drawing = root => {
  const flip = calendar(root, 1);
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 1.64 % 1;
    const leap = (1 - hold) * pulse(click, 0, .17, .46);
    const chase = (1 - hold) * pulse(click, .04, .24, .5);
    const whip = (1 - hold) * (pulse(click, .14, .34, .56) - .42 * pulse(click, .5, .67, .88));
    const start = 1.13 * near + .51 * x - 3.84 * hold;
    const front = start + h * (3.75 * pulse(u, 0, .19, .8) - 2.42) + 1.58 * leap;
    const back = Math.min(front + .61, start + h * (3.6 * pulse(u, .17, .35, .94) - 2.17) + 1.32 * chase);
    const flick = h * pulse(u, .61, .82, .99);
    const edge = .47 * near + h * wave(t, 1.64, -.18) + 1.12 * whip + 1.83 * flick;
    const rings = .9 * near + h * wave(t, 1.64, .11) + .84 * chase - 1.84 * hold - .9 * flick;
    flip(front, back, edge, rings, hold, x, y);
  };
};

export const ChartNoAxesGantt: Drawing = root => {
  const bars = [path(root, "M6 5h12"), path(root, "M4 12h10"), path(root, "M12 19h8")];
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click), u = t / 2.25 % 1;
    bars.forEach((bar, i) => {
      const start = .144 * i;
      const run = h * (ramp(u, start, start + .19) - ramp(u, .53 + .105 * i, .778 + .105 * i));
      const handoff = h * wave(t, 2.25, .15 - start);
      const sprint = (1 - hold) * (pulse(click, .075 * i, .15 + .083 * i, .41 + .09 * i)
        - .25 * pulse(click, .4 + .09 * i, .55 + .08 * i, .78 + .08 * i));
      const ready = (i === 0 ? 2.34 : i === 1 ? 1.15 : -1.2) * near;
      const distance = i === 2 ? 6.4 : 5.45;
      pose(bar, {
        x: ready + .87 * x + distance * run - (i === 1 ? 2 : 3.56) * h
          - (i === 0 ? 6 : i === 1 ? 3.1 : 4.4) * hold + (i === 0 ? 2.17 : 4.15) * sprint,
        y: .83 * y + (i - 1) * (.61 * near - 1.86 * hold) - .73 * handoff - .69 * sprint,
        cy: 5 + 7 * i, turn: 3.7 * y - 4.42 * handoff - 5.4 * sprint,
      });
    });
  };
};

export const CircleChevronsRight: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const pair = part(root, "g");
  const runner = path(pair, "M14 9l3 3-3 3"), horse = path(pair, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const dash = (1 - hold) * pulse(click, 0, .18, .47);
    const catchUp = (1 - hold) * pulse(click, .07, .27, .55);
    const rock = (1 - hold) * pulse(click, .3, .53, .86);
    // Race across the top of the oval, then bank underneath to come home.
    const lap = t / 1.58 + .06 * wave(t, 1.58);
    const run = h * wave(lap, 1), bank = h * wave(lap, 1, -.25);
    const stretch = h * wave(lap, 1, -.07);
    const lead = .98 * near + .42 * x + 1.65 * run + 1.47 * dash - 3.84 * hold - .85 * rock;
    const rear = .37 * near + .42 * x + 1.56 * stretch + 1.74 * catchUp - 2.58 * hold - .54 * rock;
    const reach = 3 + .7 * stretch + .34 * catchUp - .45 * hold;
    pose(runner, { x: lead });
    set(horse, { d: `M${11 + rear - reach} 9l${reach} 3 -${reach} 3` });
    pose(pair, { y: .81 * y + 1.26 * bank, turn: 6 * y + 11 * run + 9 * catchUp - 12 * rock });
    const roll = .046 * near + .061 * run + .064 * dash - .107 * hold;
    pose(rim, { x: .41 * near + .31 * x + .85 * run + .73 * dash - 1.2 * hold, turn: 27 * bank - 22 * rock,
      sx: 1 + roll, sy: 1 - .74 * roll });
  };
};

export const CircleDollarSign: Drawing = root => {
  const coin = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const dancer = part(root, "g");
  const hips = path(dancer, ""), cane = path(dancer, "M12 18V6");
  return ({ near, x, y, over, t, hold, click }) => {
    const h = loop(over, hold, click);
    const twirl = (1 - hold) * pulse(click, 0, .22, .51);
    const kick = (1 - hold) * pulse(click, .23, .42, .76);
    const sway = h * wave(t, 2.04) + twirl - .55 * kick;
    const slide = h * wave(t, 1.02, -.12) + .86 * kick - .52 * twirl;
    const rock = h * wave(t, 2.04, -.1) + twirl - .82 * kick;
    const lean = 9 * near + 5 * x + 12 * sway - 17 * hold;
    pose(dancer, { turn: lean, x: .45 * x + .95 * rock, y: .48 * y + .59 * slide });
    pose(cane, { turn: 5 * near + 3 * x - 8 * sway - 5 * hold, y: .98 * slide, sy: 1 + .034 * near - .022 * hold });
    const bend = .63 * sway;
    const width = 4 + .17 * near - .61 * hold + .53 * twirl;
    set(hips, { d: `M${12 + width + bend} 8H${14 - width + bend}a2 2 0 1 0 0 4H${10 + width - bend}a2 2 0 1 1 0 4H${12 - width - bend}` });
    const edge = .057 * near - .039 * rock - .127 * hold;
    pose(coin, { x: .45 * x + 1.05 * rock, y: .48 * y + .96 * slide, turn: 29 * rock + 9 * y, sx: 1 - edge, sy: 1 + .55 * edge });
  };
};
