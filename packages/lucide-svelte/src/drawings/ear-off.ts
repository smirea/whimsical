import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function attention(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1);
}

export const EarOff: Drawing = root => {
  const ear = part(root, "g");
  const lobe = path(ear, "");
  path(ear, "M6 8.5c0-.75.13-1.47.36-2.14");
  path(ear, "M8.8 3.15A6.5 6.5 0 0 1 19 8.5c0 1.63-.44 2.81-1.09 3.76");
  path(ear, "M12.5 6A2.5 2.5 0 0 1 15 8.5M10 13a2 2 0 0 0 1.82-1.18");
  const slash = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const listen = over * free * wave(t, 2.1);
    const block = over * free * wave(t, 2.1, -.22);
    const ring = (1 - hold) * (pulse(click, 0, .14, .32) - .68 * pulse(click, .26, .4, .61) + .33 * pulse(click, .55, .69, .96));
    // Both cut ends ride the diagonal, even when the muff slides.
    const slide = .85 * block - .9 * hold + .32 * free * (x + y);
    const tuck = 3.4 * hold + 1.35 * listen - .9 * ring;
    pose(root, { turn: (7 * near + 5 * x - 3 * y) * free + 8 * listen - 9 * hold + 3 * ring, y: .7 * y * free });
    pose(ear, { x: slide, y: slide });
    set(lobe, { d: `M${6 + .45 * tuck} ${18.5 - tuck}a${3.5 - .225 * tuck} ${3.5 - .14 * tuck} 0 1 0 ${7 - .45 * tuck} 0C13 ${16.93 - .64 * tuck} 13.92 15.98 15.04 15.04` });
    const end = 10 + .7 * near * free - .8 * hold - .55 * listen;
    const bend = 2.3 * ring;
    set(slash, { d: `M${12 - end + bend} ${12 - end - bend}Q5 5 7 7L16 16Q19 19 ${12 + end - bend} ${12 + end + bend}` });
  };
};

export const EqualApproximately: Drawing = root => {
  const waves = [path(root, ""), path(root, "")];
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const tide = over * free;
    const split = .85 * tide * wave(t, 2.2, -.15);
    pose(root, { x: 1.15 * x * free, y: y * free, turn: free * (5 * near + 3 * y) + 6 * tide * wave(t, 2.2, .12) });
    waves.forEach((line, i) => {
      const phase = -.18 * i;
      const slosh = (1 - hold) * (pulse(click, .06 * i, .18 + .09 * i, .5 + .1 * i) - .52 * pulse(click, .42 + .1 * i, .64 + .1 * i, 1));
      const roll = tide * wave(t, 1.1, phase);
      const rise = tide * wave(t, 1.1, phase + .25);
      const half = 7 + near * free + 1.08 * hold + 1.4 * slosh;
      const level = 12 + (i ? 1 : -1) * (3 + split + .4 * near * free - .86 * hold + .85 * slosh);
      const crest = (i ? .65 : 1.65) * near * free + 1.35 * roll + 2.35 * slosh - .08 * hold;
      const heave = 1.26 * rise + .8 * slosh;
      const left = 12 - half, right = 12 + half;
      // Cubic handles follow the two circular lobes of the resting tilde.
      const reach = half * .304869;
      const bow = Math.max(1.18, 1.363699 + crest);
      set(line, { d: `M${left} ${level + heave}C${left + reach} ${level + heave - bow} ${12 - reach} ${level - heave - bow} 12 ${level - heave}S${right - reach} ${level + heave + bow} ${right} ${level + heave}` });
    });
  };
};

export const EqualNot: Drawing = root => {
  const top = path(root, "M5 9H19");
  const bottom = path(root, "M5 15H19");
  const slash = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const saw = wave(t, 1.72) * over * free;
    const drag = wave(t, 1.72, -.18) * over * free;
    const jolt = (1 - hold) * (pulse(click, 0, .16, .49) - .34 * pulse(click, .38, .6, .92));
    // Cushion the closing stroke even when the rebound catches a downward saw.
    const pull = 1.02 * drag + .48 * saw + 2.25 * jolt;
    const split = (pull < 0 ? .58 * pull : pull) - .78 * hold;
    const shove = .95 * near * free + 2.25 * drag + 1.6 * hold + .85 * jolt;
    pose(root, { x: 1.05 * x * free, y: 1.05 * y * free });
    pose(top, { x: shove, y: -split });
    pose(bottom, { x: -shove, y: split });
    const run = 7 - (1.65 * near + .55 * x) * free + 1.15 * drag - 3.05 * hold - 1.4 * jolt;
    const span = 7 + near * free + 1.55 * hold + 1.95 * jolt;
    const stroke = 2.65 * saw + 1.5 * hold - 1.2 * jolt;
    set(slash, { d: `M${12 + run - stroke * run / span} ${12 - span + stroke}l${-2 * run} ${2 * span}` });
  };
};

export const FastForward: Drawing = root => {
  const front = path(root, ""), rear = path(root, "");
  function runner(line: SVGPathElement, back: number, width: number, height: number, lift: number) {
    const top = 12 - height - lift, tip = back + width - .586;
    set(line, { d: `M${back} ${top}a2 2 0 0 1 3.414-1.414L${tip} ${10.586 - lift}a2 2 0 0 1 0 2.828L${back + 3.414} ${13.414 + height - lift}a2 2 0 0 1-3.414-1.414z` });
  }
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const lap = t / 1.65 % 1;
    const race = over * free;
    const sprint = race * pulse(lap, .02, .26, .89);
    const chase = race * pulse(lap, .28, .52, 1);
    const hop = race * wave(t, 1.65, -.25);
    const launch = (1 - hold) * (pulse(click, 0, .18, .58) + .32 * pulse(click, .54, .7, .97));
    const follow = (1 - hold) * pulse(click, .1, .34, .78);
    const ready = near * free;
    const lead = 12 + .82 * ready + 2.15 * sprint + .85 * chase - 1.4 * hold + 2.9 * launch;
    const back = 2 + 1.6 * ready - 1.9 * sprint + 1.35 * chase - 1.15 * hold + 2.25 * follow;
    pose(root, { turn: (5 * y - 4 * near) * free + 4 * hold, x: .9 * x * free, y: 1.12 * y * free + 1.8 * hold });
    runner(front, lead, 10 - ready - 1.05 * sprint - 1.2 * launch, 6 - 2.65 * hold + 1.4 * hop + 1.65 * launch, 1.85 * sprint + 1.65 * launch);
    runner(rear, back, Math.min(lead - back, 10 - 1.1 * ready - 1.35 * chase - 1.15 * follow), 6 - 2.15 * hold + 1.1 * ready - 1.05 * hop + follow, 1.8 * chase + 1.45 * follow);
  };
};

export const GapHorizontal: Drawing = root => {
  const left = path(root, ""), right = path(root, "");
  path(root, "M12 2v2M12 8v2M12 14v2M12 20v2");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const peek = near * free;
    pose(root, { x: .85 * x * free, y: .72 * y * free, turn: (5 * near + 3 * x) * free });
    function bookend(line: SVGPathElement, side: number, delay: number) {
      const breath = over * free * (.5 + .5 * wave(t, 2.35, -.18 - delay));
      const rock = over * free * wave(t, 2.35, .07 - delay);
      const leap = (1 - hold) * (pulse(click, 0, .17 + delay * .37, .51) + .35 * pulse(click, .54, .7, .98));
      const spine = 12 + side * (4 - .85 * peek + 3.6 * breath - 1.06 * hold + 3.3 * leap);
      const reach = 5 - 1.85 * breath - 1.7 * leap + 1.4 * hold;
      const mid = 12 + 1.3 * side * peek - 1.7 * rock + .85 * side * leap;
      const half = 9 - 1.6 * peek - 3.1 * hold + 1.45 * rock - 1.3 * leap;
      set(line, { d: `M${spine + side * reach} ${mid - half}H${spine + side * 2}a2 2 0 0 ${side < 0 ? 1 : 0} ${-2 * side} 2v${2 * half - 4}a2 2 0 0 ${side < 0 ? 1 : 0} ${2 * side} 2h${side * (reach - 2)}` });
    }
    bookend(left, -1, 0);
    bookend(right, 1, .21);
  };
};

export const GapVertical: Drawing = root => {
  const top = path(root, ""), base = path(root, "");
  const dashes = [2, 8, 14, 20].map(start => path(root, `M${start} 12h2`));
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const lift = near * free;
    const up = over * free * (.5 + .5 * wave(t, 1.95));
    const down = over * free * (.5 + .5 * wave(t, 1.95, -.26));
    const drop = (1 - hold) * (pulse(click, 0, .18, .47) + .48 * pulse(click, .41, .61, .9));
    const answer = (1 - hold) * pulse(click, .07, .3, .76);
    pose(root, { x: .9 * x * free, y: y * free, turn: -4 * x * free });
    const bridge = 8 - 1.5 * lift - 1.35 * up + 1.1 * hold - 2.1 * answer;
    const floor = 16 + 2.8 * down - 1.1 * hold + 3.55 * drop;
    const a = 3 + 1.45 * lift + 1.42 * over * free * wave(t, 1.95, .17) + 1.2 * hold;
    const b = 3 + 2.15 * down + 2.4 * hold - 1.1 * answer;
    set(top, { d: `M${a} ${bridge - 5 + 1.4 * lift - up + 1.1 * answer - 1.65 * hold}V${bridge - 2}a2 2 0 0 0 2 2H${22 - a}a2 2 0 0 0 2-2V${bridge - 5 + lift - down + answer - 1.65 * hold}` });
    set(base, { d: `M${b} ${floor + 5 - drop - 1.1 * down + 1.25 * hold}V${floor + 2}a2 2 0 0 1 2-2H${22 - b}a2 2 0 0 1 2 2V${floor + 5 - drop - up + 1.25 * hold}` });
    dashes.forEach((dash, i) => {
      const shake = over * free * wave(t, .65, -.18 * i) + drop * (i % 2 ? -1 : 1);
      pose(dash, { y: .81 * shake, turn: 23 * shake, cx: 3 + 6 * i });
    });
  };
};

// Shorten the folds themselves so that flattening paper never changes the pen.
function sheets(root: SVGGElement, plus: boolean) {
  const lid = path(root, "");
  const middle = path(root, plus
    ? "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 .825.178"
    : "M2.003 11.995a1 1 0 0 0 .597.915l8.58 3.91a2 2 0 0 0 .83.18M22.018 12.004a1 1 0 0 1-.598.916l-.177.08");
  const bottom = path(root, plus
    ? "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l2.116-.962"
    : "M2.003 16.995a1 1 0 0 0 .597.915l8.58 3.91a2 2 0 0 0 .83.18 2 2 0 0 0 .83-.18l2.11-.96");
  function fold(depth: number) {
    set(lid, { d: `M12.83 ${2.18 + depth}a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 ${3.91 - depth}a2 2 0 0 0 .83.18 2 2 0 0 0 .83-.18l8.58 ${-3.9 + depth}a1 1 0 0 0 0 ${plus ? -1.831 : -1.832}z` });
  }
  return { lid, middle, bottom, fold };
}

export const LayersMinus: Drawing = root => {
  const { lid, middle, bottom, fold } = sheets(root, false);
  const minus = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const reach = near * free;
    const drift = over * free * wave(t, 2.55, .25);
    const lift = over * free * (.5 + .5 * wave(t, 2.55));
    const sink = over * free * wave(t, 2.55, -.19);
    const trail = over * free * wave(t, 2.55, -.34);
    const float = (1 - hold) * (pulse(click, 0, .2, .75) + .28 * pulse(click, .64, .8, 1));
    const rock = (1 - hold) * (pulse(click, .04, .21, .46) - .68 * pulse(click, .39, .64, .91));
    pose(root, { turn: (-5 * near + 3 * x) * free, x: .77 * x * free, y: .85 * y * free });
    fold(2.45 * hold + 1.1 * lift + 1.4 * float);
    pose(lid, { x: -1.1 * reach + 1.4 * drift - 1.25 * rock, y: -2.38 * lift + 1.94 * hold - 3.45 * float, turn: 4.8 * drift - 7.5 * rock, cy: 7 });
    pose(middle, { x: -.35 * reach - .64 * sink, y: .8 * sink + .97 * hold + .8 * rock });
    pose(bottom, { x: -.28 * trail, y: 1.1 * trail - .4 * hold - .45 * rock });
    const start = 16 + 1.6 * reach - .38 * hold + .9 * sink + 1.55 * float;
    set(minus, { d: `M${start} ${17 + .75 * sink + 1.1 * hold + .83 * rock}h${6 - .4 * reach - .55 * float}` });
  };
};

export const LayersPlus: Drawing = root => {
  const { lid, middle, bottom, fold } = sheets(root, true);
  const plus = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const flip = near * free;
    const beat = t / 1.8 % 1;
    const heat = over * free;
    const pan = heat * wave(t, 1.8, .2);
    const catchUp = heat * wave(t, 1.8, .07);
    const toss = heat * pulse(beat, .12, .46, .93);
    const pop = (1 - hold) * (pulse(click, 0, .16, .47) + .4 * pulse(click, .42, .61, .94));
    const clap = (1 - hold) * pulse(click, .08, .31, .73);
    pose(root, { turn: (5.2 * near + 3.5 * y) * free, x: .92 * x * free, y: .72 * y * free });
    fold(1.7 * hold + 1.25 * toss + .92 * clap);
    pose(bottom, { y: -1.08 * pan - 1.28 * hold + .55 * pop, x: -.95 * pan - .65 * flip });
    pose(middle, { y: -.92 * catchUp - .6 * hold - .7 * clap, x: -.62 * catchUp - .85 * flip });
    pose(lid, { x: 1.12 * heat * wave(t, 1.8, -.15) - .75 * flip - .8 * clap, y: -2.85 * toss + .92 * hold - 1.5 * clap, turn: -5 * catchUp + 4 * toss - 5 * clap, cy: 7 });
    const spin = heat * wave(t, .9, -.14);
    const arm = 3 + .54 * flip + .42 * spin - .45 * hold + 1.05 * pop;
    set(plus, { d: `M${19 - arm} 17h${2 * arm}M19 ${17 - arm}v${2 * arm}` });
    pose(plus, { x: .6 * flip + .7 * spin + .92 * pop, y: .75 * pan - 1.8 * pop - .35 * hold, turn: -21 * flip + 15 * heat + 16 * spin + 13 * pop, cx: 19, cy: 17 });
  };
};

export const LetterC: Drawing = root => {
  const crescent = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const look = near * free;
    const roll = over * free * wave(t, 2.4);
    const curl = over * free * wave(t, 2.4, -.22);
    const fling = (1 - hold) * (pulse(click, 0, .17, .51) - .32 * pulse(click, .42, .63, .9));
    const echo = (1 - hold) * (pulse(click, .07, .25, .6) - .22 * pulse(click, .57, .74, 1));
    const radius = 8 + .8 * look - 2.05 * hold + 1.65 * fling + .65 * curl;
    const upper = .72273 - .31 * look + .19 * curl - .305 * hold + .56 * fling;
    const lower = .72273 + .09 * look - .32 * curl - .305 * hold + .55 * echo;
    // The longer upper hook already tilts the opening down. Bank back into it.
    const bank = -8 * look + 4 * y * free + 14 * roll + 6 * curl;
    pose(crescent, { x: 1.38 * x * free + 1.65 * roll - hold, y: 1.22 * y * free - 1.18 * curl, turn: bank - 9 * fling + 12 * echo, cx: 13 });
    set(crescent, { d: `M${13 + radius * Math.cos(upper)} ${12 - radius * Math.sin(upper)}A${radius} ${radius} 0 1 0 ${13 + radius * Math.cos(lower)} ${12 + radius * Math.sin(lower)}` });
  };
};

export const LetterD: Drawing = root => {
  const doorstop = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = attention(hold, click);
    const brace = near * free;
    const lean = over * free * wave(t, 2.25, .05);
    const swell = over * free * (.5 + .5 * wave(t, 2.25, -.18));
    const gust = (1 - hold) * (pulse(click, 0, .13, .38) - .38 * pulse(click, .33, .51, .83));
    const bounce = (1 - hold) * (pulse(click, .035, .22, .53) - .47 * pulse(click, .46, .63, .94));
    const high = 4 - .85 * brace + 1.45 * lean + 5.25 * hold - 1.35 * gust;
    const low = 20 - 1.1 * lean + 2 * swell + 1.55 * hold + 1.15 * bounce;
    const joint = 11 + 1.35 * lean + 1.75 * swell + .65 * hold;
    const belly = 19 + 2 * brace + 3.2 * swell - .75 * hold + 3.45 * bounce;
    const waist = (high + low) / 2 + 1.65 * swell - 1.35 * gust;
    const handle = .552285 * (belly - joint);
    pose(doorstop, { x: 1.25 * x * free - 1.88 * swell - .9 * bounce, y: 1.25 * y * free - 1.3 * swell, turn: (6 * near + 4 * x) * free + 12 * lean + 12 * hold - 6 * gust });
    set(doorstop, { d: `M${joint} ${high}C${joint + handle} ${high} ${belly} ${waist - .552285 * (waist - high)} ${belly} ${waist}S${joint + handle} ${low} ${joint} ${low}H6.406a.406.406 0 0 1-.406-.406V${high + .406}a.406.406 0 0 1 .406-.406z` });
  };
};
