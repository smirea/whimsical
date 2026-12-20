import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function face(root: SVGGElement) {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  return { left: path(root, ""), right: path(root, ""), mouth: path(root, "") };
}

function eye(node: SVGPathElement, x: number, y: number, height: number, squint = 0) {
  set(node, { d: `M${x - squint} ${y + height / 2}l${2 * squint} ${-height}` });
}

// Set the sag separately from the width so even the smallest pout still turns down.
function frown(node: SVGPathElement, x: number, y: number, half: number, sag: number) {
  const radius = (half * half + sag * sag) / (2 * sag);
  set(node, { d: `M${x - half} ${y}a${radius} ${radius} 0 0 1 ${2 * half} 0` });
}

// Two laughs get out before the punchline. The second catches the head on its way back.
export const FaceGrinning: Drawing = root => {
  const { left, right, mouth } = face(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const at = t % 1.6;
    const burst = (1 - hold) * pulse(click, 0, .18, .62);
    const free = 1 - hold - burst, play = free * over;
    const gaze = free * (1 - .5 * over);
    const laugh = (lag: number) => play * (pulse(at, .02 + lag, .35 + lag, .72 + lag)
      + .9 * pulse(at, .67 + lag, .86 + lag, 1.36 + lag));
    const jaw = laugh(0) + burst;
    const squeeze = laugh(.12) + (1 - hold) * pulse(click, .06, .26, .66);
    const shake = wave(t, .32) * laugh(.18) + (1 - hold) * wave(click, .36) * pulse(click, .1, .32, 1);
    const inhale = play * wave(t, 1.6, .42);
    pose(root, { x: .62 * shake + .64 * x * gaze, y: .52 * y * gaze + 1.01 * inhale - .67 * jaw + .35 * hold,
      turn: 4 * shake + 3 * inhale - 5 * x * gaze, sx: 1 + .033 * shake, sy: 1 - .04 * shake });
    const blink = Math.min(1, squeeze);
    const look = 1.64 * x * gaze;
    const level = 9.5 + 1.36 * y * gaze - .42 * near * free - .45 * jaw + .32 * shake;
    const height = 1 + 1.68 * hold - blink;
    eye(left, 9 + look, level, height, .94 * blink);
    eye(right, 15 + look, level, height, .94 * blink);
    const middle = 12 + .72 * x * gaze;
    const half = 4.9165 + .86 * near * gaze + .96 * jaw - .62 * hold;
    const lip = 14 + .62 * y * gaze - .9 * jaw + .35 * hold + .32 * inhale;
    const depth = 5.12 + 2.28 * jaw - 2.58 * hold - .72 * inhale;
    // Press the upper lip against the curved lower lip to keep the smile when the laugh is stifled.
    set(mouth, { d: `M${middle - half} ${lip + .302}a${half * 5.12 / 4.9165} ${depth} 0 0 0 ${2 * half} 0a.24.24 0 0 0-.235-.302Q${middle} ${lip + 3.84 * hold} ${middle - half + .235} ${lip}a.24.24 0 0 0-.235.302` });
  };
};

// A hopeful little lift, then the eyes find the floor before the corners give way.
export const FaceSlightlyFrowning: Drawing = root => {
  const { left, right, mouth } = face(root);
  return ({ near, x, y, over, hold, t, click }) => {
    const at = t % 2.6;
    const lift = (1 - hold) * pulse(click, 0, .21, .72);
    const free = 1 - hold - lift, play = free * over;
    const gaze = free * (1 - .65 * over);
    const hope = play * pulse(at, 0, .49, 1.22) + lift;
    const sink = play * pulse(at, .66, 1.34, 2.3);
    const settle = .42 * pulse(click, .45, .7, 1);
    const droop = play * pulse(at, 1, 1.76, 2.6) * (1 - settle) + (1 - hold) * settle;
    const sigh = play * wave(t, 2.6, .22);
    pose(root, { turn: -8 * droop + 6 * hope + 4 * x * gaze,
      y: .68 * y * gaze + 1.21 * droop - .91 * hope - .74 * sigh + .58 * hold,
      x: -.86 * sink + .54 * x * gaze, sy: 1 - .046 * droop });
    const level = 9.5 + 1.56 * y * gaze - .51 * near * gaze - .78 * hope + 2.03 * sink + 1.66 * hold;
    const look = 1.6 * x * gaze - 1.21 * droop + .83 * play * wave(t, 2.6, -.08);
    const height = 1 + .62 * lift + .58 * hope - .65 * sink - .9 * hold;
    eye(left, 9 + look, level, height);
    eye(right, 15 + look, level, height);
    frown(mouth, 12 + .65 * x * gaze - .48 * sink, 16 - 1.3 * hope + 1.46 * droop + .55 * hold + .62 * y * gaze,
      3 + .64 * hope - 1.26 * hold + .58 * droop, 1 - .18 * near * gaze * (1 - hope) - .12 * hope + .28 * lift + .64 * droop + .24 * hold);
  };
};

// Counting a move. The eyes check the line in succession, never tipping it.
export const FaceNeutral: Drawing = root => {
  const { left, right, mouth } = face(root);
  return ({ x, y, near, over, hold, t, click }) => {
    const at = t % 2.4;
    const stretch = (1 - hold) * pulse(click, 0, .18, .56);
    const free = 1 - hold - stretch, play = free * over;
    const gaze = free * (1 - .7 * over);
    const count = (lag: number) => play * (pulse(at, lag, .42 + lag, 1.16 + lag)
      - .85 * pulse(at, 1.08 + lag, 1.47 + lag, 2.02 + lag));
    const check = (node: SVGPathElement, cx: number, lag: number) => {
      const glance = count(lag);
      const blink = (1 - hold) * pulse(click, lag - .14, lag + .06, lag + .42);
      eye(node, cx + 1.83 * x * gaze + 1.91 * glance, 9.5 + 1.76 * y * gaze - .55 * near * gaze + .6 * glance,
        1 - .97 * hold + 2.02 * blink - .72 * play * pulse(at, .81 + lag, .96 + lag, 1.14 + lag));
    };
    check(left, 9, .14);
    check(right, 15, .37);
    const think = play * pulse(at, .71, 1.19, 1.85);
    const settle = (1 - hold) * pulse(click, .38, .61, 1);
    const half = 4 + 1.72 * stretch - 2.54 * hold - 1.84 * think - .77 * settle;
    const center = 12 + 2.05 * count(0) + .34 * x * gaze - .86 * settle;
    set(mouth, { d: `M${center - half} ${16 + .57 * y * gaze - .6 * think}h${2 * half}` });
    pose(root, { x: .59 * count(.26) + .38 * x * gaze, y: .46 * y * gaze + .42 * near * gaze + .58 * hold
      - .55 * stretch + .4 * settle + .66 * play * wave(t, 1.2, .01) });
  };
};

// The eyebrows bear down on the pupils. The effort travels out through the jaw.
export const FaceAngry: Drawing = root => {
  const { left, right, mouth } = face(root);
  const brows = [path(root, ""), path(root, "")];
  return ({ x, y, near, over, t, hold, click }) => {
    const at = t % 1.8;
    const huff = (1 - hold) * pulse(click, 0, .2, .61);
    const free = 1 - hold - huff, play = free * over;
    const gaze = free * (1 - .52 * over);
    const clamp = play * pulse(at, 0, .52, 1.52) + hold;
    const grit = play * pulse(at, .28, .89, 1.76) + hold;
    const shake = play * pulse(at, .48, 1.05, 1.58) * wave(t, .225)
      + (1 - hold) * wave(click, .52, -.29) * pulse(click, .06, .33, 1);
    const breath = play * wave(t, 1.8, .01);
    pose(root, { x: .69 * shake + .35 * x * gaze, y: 1.05 * clamp + .91 * breath - .54 * huff + .38 * y * gaze,
      turn: 3.9 * shake, sx: 1 + .038 * grit, sy: 1 - .052 * grit });
    for (const side of [-1, 1]) {
      const center = 12 + 1.36 * x * gaze + side * (3 - .46 * clamp + .5 * huff);
      const drop = (.58 * near + .69 * side * x + .94 * y) * gaze;
      const inner = 11 + drop + 1.27 * clamp - 2.15 * huff;
      const slope = 1 + .63 * near * gaze + 1.36 * clamp + .42 * huff;
      set(brows[side < 0 ? 0 : 1], { d: `M${center - side} ${inner}q${1.34 * side} ${-slope} ${side * (3 + .58 * grit + .46 * huff)} ${-slope}` });
      const height = 1.584 - .76 * grit + .72 * huff;
      eye(side < 0 ? left : right, center, inner - .584 + height / 2, height);
    }
    frown(mouth, 12 + .59 * x * gaze, 17 + .76 * y * gaze + .54 * grit + .28 * breath,
      3 - 1.16 * grit + 1.54 * huff + .51 * near * gaze, 1 + .45 * grit + .52 * huff + .25 * near * gaze);
  };
};

// Lucide's two verdicts share a fist. Keep its cuff pinned to the hem while
// the tip changes the angle at the knuckle independently of the wrist.
function fist(root: SVGGElement, inverted = false) {
  const hand = part(root, "g", inverted ? { transform: "rotate(180 12 12)" } : {});
  const outline = path(hand, "");
  const seam = path(hand, "");
  return (lean: number, reach: number, fold: number, cuff: number, bend: number) => {
    const tip = 12 + lean, top = 2 - reach + 2.59 * fold;
    const knuckle = 15 + .51 * lean + bend + .55 * fold;
    const joint = top + 3.88 - .46 * fold;
    set(outline, { d: `M${knuckle} ${joint}L${14 + .37 * bend} 10h${5.83 - .37 * bend}`
      + `a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11`
      + `L${tip} ${top}A3.13 3.13 0 0 1 ${knuckle} ${joint}` });
    set(seam, { d: `M${7 + .55 * cuff} 10L${7 + cuff} 22` });
  };
}

// The clerk volunteers an answer before the rest of the hand is ready.
export const ThumbsUp: Drawing = root => {
  const draw = fist(root);
  return ({ near, x, y, over, open, hold, click, t }) => {
    const at = t % 1.7;
    const shoot = (1 - hold) * pulse(click, 0, .16, .48);
    const free = 1 - hold - shoot, play = free * over;
    const gaze = free * (1 - .68 * over);
    const stretch = play * pulse(at, 0, .32, .87);
    const crook = play * pulse(at, .46, .76, 1.14);
    const bounce = play * (pulse(at, .18, .51, .97) + .6 * pulse(at, .94, 1.19, 1.62))
      + (1 - hold) * (pulse(click, .07, .27, .51) - .47 * pulse(click, .46, .62, .93));
    const wiggle = (1 - hold) * wave(click, .41, -.12) * pulse(click, 0, .25, .85);
    const pride = open * free;
    const cuff = play * wave(t, 1.7, -.14) + (1 - hold) * wave(click, .66, -.36) * pulse(click, .12, .42, 1);
    draw(2.24 * x * gaze + 1.95 * crook + 1.26 * wiggle + 1.36 * hold - .65 * stretch,
      (.61 * near - 1.78 * y) * gaze + 1.45 * stretch - 1.65 * crook + 1.99 * shoot + .79 * pride,
      hold, 1.24 * cuff - 1.41 * hold, 1.03 * crook - .47 * wiggle);
    pose(root, { y: -1.69 * bounce + .64 * hold + 1.12 * play * wave(t, 1.7, .03),
      turn: -7.4 * bounce + 4.8 * cuff - 5 * pride + 4 * hold, cy: 16,
      sx: 1 - .035 * hold, sy: 1 + .075 * near * gaze - .099 * hold - .06 * stretch });
  };
};

// Half a verdict, a reluctant second drop, then a tiny apology.
export const ThumbsDown: Drawing = root => {
  const draw = fist(root, true);
  return ({ near, x, y, over, open, hold, click, t }) => {
    const at = t % 2.4;
    const drop = (1 - hold) * pulse(click, 0, .19, .49);
    const free = 1 - hold - drop, play = free * over;
    const gaze = free * (1 - .6 * over);
    const lower = (lag: number) => play * (ramp(at, lag, .39 + lag) + ramp(at, .73 + lag, 1.08 + lag)
      - 2 * ramp(at, 1.49 + lag, 2.16 + lag));
    const sag = lower(.21) + (1 - hold) * (1.8 * pulse(click, .07, .29, .56) - .8 * pulse(click, .51, .67, .94));
    const sorry = play * pulse(at, 1.04, 1.41, 1.91) * wave(t, .56, -.1);
    const cuff = play * wave(t, 2.4, -.39) + (1 - hold) * wave(click, .71, -.34) * pulse(click, .06, .38, 1);
    const retreat = (1 - hold) * pulse(click, .34, .49, .8);
    draw(-2.13 * x * gaze + 1.66 * sorry + 1.15 * hold + .58 * cuff,
      (.66 * near + 1.53 * y) * gaze + 1.66 * lower(0) - 1.96 * play + 2.16 * drop - 1.19 * retreat + .72 * open * free,
      hold, (.89 * x - .93 * near) * gaze - 1.32 * cuff - 1.09 * hold, .64 * sorry - .72 * retreat);
    pose(root, { y: .97 * sag - .84 * play + .74 * play * wave(t, 1.2, -.08) - .77 * hold + .57 * open * free, cy: 8,
      turn: 7.31 * play * wave(t, 2.4, .24) - 3.31 * sag - 4 * open * free + 3.52 * sorry + 2.64 * cuff,
      sx: 1 - .11 * hold, sy: 1 - .13 * hold - .062 * sag + .056 * near * gaze });
  };
};

// Each finger owns its arch. The shared seams run from the taller arch to
// the palm so the shorter one can drum without ever coming loose.
export const Hand: Drawing = root => {
  const third = path(root, "");
  const second = path(root, "");
  const first = path(root, "");
  const palm = path(root, "");
  return ({ near, x, y, over, t, hold, open, click }) => {
    const at = t % 2;
    const fan = (1 - hold) * pulse(click, 0, .19, .69);
    const grip = hold + open * (1 - hold - fan);
    const free = 1 - grip - fan, play = free * over;
    const gaze = free * (1 - .56 * over);
    const dip = (start: number, lag: number, curl: number) => {
      const drum = play * (3.52 * pulse(at, start, start + .23, start + .57)
        - .76 * pulse(at, start + .46, start + .61, start + .87));
      const flick = (1 - hold) * pulse(click, lag, .16 + lag, .53 + lag);
      return curl * grip + drum - 1.67 * flick;
    };
    const little = 8 + dip(0, .16, 3.41), ring = 6 + dip(.22, .07, 4.62);
    const tall = 4 + dip(.46, 0, 6.19), index = 6 + dip(.7, .1, 4.29);
    const reach = play * pulse(at, .96, 1.39, 1.9) + (1 - hold) * pulse(click, .12, .34, .72);
    const spread = .74 * fan - .18 * grip + .28 * reach;
    set(third, { d: `M18 ${Math.max(little + .96, 11 + 2.64 * grip)}V${ring}a2 2 0 0 0-2-2 2 2 0 0 0-2 2V${Math.max(ring, tall)}` });
    set(second, { d: `M14 ${Math.max(10 + 3 * grip, ring + .94)}V${tall}a2 2 0 0 0-2-2 2 2 0 0 0-2 2V${Math.max(tall, index)}` });
    set(first, { d: `M10 ${Math.max(10.5 + 2.7 * grip, index + .94)}V${index}a${2 + spread / 2} 2 0 0 0 ${-2 - spread / 2} -2a${2 + spread / 2} 2 0 0 0 ${-2 - spread / 2} 2V14` });
    const thumb = 2.41 - 1.65 * near * gaze - 1.9 * reach + 1.47 * grip;
    const base = 16.06 + .93 * y * gaze - .62 * reach + .68 * grip;
    set(palm, { d: `M18 ${little}a${2 + spread / 2} 2 0 1 1 ${4 + spread} 0V14`
      + `a${8 + spread} 8 0 0 1 ${-8 - spread} 8h-2c-2.8 0-4.5-.86-5.99-2.34`
      + `L${thumb} ${base}a2 2 0 0 1 2.83-2.82L${7 + 2.16 * grip} ${15 + .42 * grip}` });
    const recoil = (1 - hold) * wave(click, .69, -.12) * pulse(click, .04, .33, 1);
    pose(root, { turn: 8 * x * gaze + 8.4 * play * wave(t, 2, .21) - 9 * recoil, cy: 16,
      y: .93 * y * gaze + .76 * play * wave(t, 1, -.18) + .87 * recoil - .71 * grip, sx: 1 - .064 * grip });
  };
};

// The heart and the fingertips share an edge at rest. Pass that edge to
// the fingers as the heart floats clear, keeping the palm closed beneath it.
export const HandHeart: Drawing = root => {
  const heart = path(root, "");
  const hand = part(root, "g");
  const thumb = path(hand, "");
  const fingers = path(hand, "");
  const wrist = path(hand, "m2 15 6 6");
  return ({ near, x, y, over, hold, click, t }) => {
    const at = t % 2.5;
    const toss = (1 - hold) * pulse(click, 0, .23, .78);
    const free = 1 - hold - toss, play = free * over;
    const gaze = free * (1 - .68 * over);
    const step = (lag: number) => play * (pulse(at, lag, .47 + lag, 1.09 + lag)
      + .76 * pulse(at, 1.05 + lag, 1.45 + lag, 2.08 + lag));
    const float = step(0) + toss;
    const cup = step(.2) + hold;
    const cushion = step(.37) + (1 - hold) * wave(click, .76, -.08) * pulse(click, .06, .36, 1);
    const roll = play * wave(t, 2.5, .11);
    const catchUp = play * pulse(at, 1.83, 2.18, 2.5);
    const drift = 1.91 * x * gaze + 1.26 * roll;
    const lift = (1.63 * near - 1.37 * y) * gaze + 3.21 * float + .78 * toss;
    const split = ramp(lift + 1.2 * hold, 0, 1.54);
    set(heart, { d: `M${mix(14.45, 16, split)} ${mix(13.39, 11.95, split)}`
      + `L19.5 8.696C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0`
      + `A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95` });
    pose(heart, { cx: 16, cy: 8, x: drift - .81 * float, y: -lift - .31 * hold, turn: 7 * roll + 6 * x * gaze - 5 * toss,
      sx: 1 + .16 * float - .24 * hold, sy: 1 + .085 * float - .23 * hold });
    const slide = .75 * drift + .63 * near * gaze;
    const flatten = 1.58 * split + .83 * toss - 1.1 * cup + .34 * float;
    const tip = 13 + slide + .87 * toss;
    const pad = 14 + .35 * flatten + .35 * hold;
    set(thumb, { d: `M${tip - 2} ${pad}h2a2 2 0 0 0 0-4H${10 + slide}c-.6 0-1.1.2-1.4.6L3 16` });
    const end = 21.4 + .49 * slide - .18 * hold;
    const high = 12.4 + flatten;
    set(fingers, { d: `M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2L${end} ${high}a1 1 0 0 0-2.75-2.91`
      + `L${mix(end - 2.75, tip + 1.44, split)} ${mix(high - 2.91, pad - .62, split)}` });
    pose(hand, { cy: 16, turn: -4.4 * cup + 4.5 * cushion - 3.4 * x * gaze + 4.2 * catchUp, y: .84 * near * gaze + .63 * float + .82 * cushion + .62 * hold - .92 * catchUp });
    pose(wrist, { cx: 5, cy: 18, turn: 6 * cushion - 4 * roll });
  };
};

// Alternate strikes travel up to the shoulders. The clapper swings on
// its own short pivot below the lip, missing the beat by a fraction.
export const BellRing: Drawing = root => {
  const bell = part(root, "g");
  path(bell, "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326");
  const clapper = path(bell, "M10.268 21a2 2 0 0 0 3.464 0");
  const left = path(root, "M4 2C2.8 3.7 2 5.7 2 8");
  const right = path(root, "M22 8c0-2.3-.8-4.3-2-6");
  return ({ near, x, y, over, hold, click, t }) => {
    const at = t % 1.5;
    const strike = (1 - hold) * pulse(click, 0, .14, .38);
    const answer = (1 - hold) * pulse(click, .3, .46, .69);
    const free = 1 - hold - strike - answer, play = free * over;
    const gaze = free * (1 - .78 * over);
    const peal = (lag: number) => play * (pulse(at, lag, .23 + lag, .53 + lag)
      - pulse(at, .41 + lag, .67 + lag, .94 + lag) + .38 * pulse(at, .89 + lag, 1.06 + lag, 1.32 + lag));
    const echo = (1 - hold) * pulse(click, .6, .73, 1);
    const swing = (11 * x + 6 * y) * gaze + 21 * peal(0) - 17 * hold + 27 * strike - 21 * answer + 7 * echo;
    const sway = play * wave(t, 1.5, .29);
    pose(bell, { cy: 9, turn: swing, y: -.89 * near * gaze + .72 * sway + .48 * hold - .6 * strike });
    pose(clapper, { cy: 17, turn: -1.18 * swing + 28 * peal(.15) + 12 * sway
      + 34 * (1 - hold) * wave(click, .47, -.24) * pulse(click, .05, .31, 1), x: -.8 * x * gaze });
    const ring = (mark: SVGPathElement, side: number, lag: number) => {
      const flare = play * pulse(at, .12 + lag, .33 + lag, .91 + lag)
        + (1 - hold) * pulse(click, .04 + lag * .52, .22 + lag * .52, .69 + lag * .52);
      const widen = (.55 * near + .49 * side * x) * gaze;
      pose(mark, { cx: 12 + 9 * side, cy: 5, x: .015 * swing + side * (.96 * flare + .55 * widen - .29 * hold - .2 * sway + .00115 * swing * swing),
        y: .94 * y * gaze + .52 * side * sway + .59 * hold - .28 * flare + side * .094 * swing,
        turn: .74 * swing + side * (6 * flare - 5 * hold), sx: 1 + .49 * widen + .18 * flare, sy: 1 - .34 * hold + .32 * flare + .16 * sway });
    };
    ring(left, -1, 0);
    ring(right, 1, .44);
  };
};

// The cone gets the first kick. A kink runs out along the ribbon, then
// the loose paper keeps drifting as the stripes vibrate back into place.
export const PartyPopper: Drawing = root => {
  const cone = part(root, "g");
  path(cone, "M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z");
  const low = path(cone, "");
  const high = path(cone, "");
  const curl = path(root, "");
  const top = path(root, "M10 2.015a3 3 0 0 1 .836 3.216");
  const side = path(root, "M22 11.764a3 3 0 0 0-4.246.247");
  const dots = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const at = t % 1.45;
    const fire = (1 - hold) * pulse(click, 0, .17, .61);
    const free = 1 - hold - fire, play = free * over;
    const gaze = free * (1 - .72 * over);
    const kick = play * pulse(at, 0, .16, .51) + fire;
    const lashOut = pulse(click, .04, .24, .68), scatter = pulse(click, .09, .36, 1);
    const whip = play * pulse(at, .07, .28, .74) * (1 - lashOut) + (1 - hold) * lashOut;
    const spray = play * pulse(at, .16, .48, 1.23) * (1 - scatter) + (1 - hold) * scatter;
    const reload = play * pulse(at, .66, 1.12, 1.45);
    const pull = .54 * near * gaze + .82 * hold + .52 * reload;
    const shiver = play * wave(t, .29) * pulse(at, .27, .57, 1.27)
      + (1 - hold) * wave(click, .31) * pulse(click, .14, .38, 1);
    const aim = (8.6 * x + 7.8 * y) * gaze + 6.5 * play * wave(t, 1.45, .16);
    pose(cone, { cx: 7, cy: 17, turn: aim - 8 * kick + 4.6 * shiver - 5 * hold,
      x: -.87 * pull - 1.24 * kick, y: .91 * pull + 1.49 * kick, sx: 1 - .19 * hold - .084 * kick });
    // Both ends of each stripe track the slopes of the cone.
    const twitch = .81 * shiver - .42 * kick + .58 * hold;
    set(low, { d: `M${3.828 + .19 * twitch} ${15.828 - .51 * twitch}L${8.13 + .51 * twitch} ${20.13 - .19 * twitch}` });
    set(high, { d: `M${5.46 - .38 * twitch} ${11.462 + twitch}L${12.461 - twitch} ${18.462 + .38 * twitch}` });
    const lash = whip - pull;
    const kink = 1.23 * shiver + 1.22 * pull;
    const end = 22 + 1.23 * whip - 2.89 * pull;
    const height = 2 - 1.17 * whip + 2.86 * pull;
    set(curl, { d: `M${14.53 - .76 * lash - 1.46 * pull} ${8.849 + .7 * whip + 1.47 * pull}`
      + `c0 ${-.798 - kink} .37 ${-1.596 - .42 * kink} ${1.755 + .35 * kink} ${-1.596 - .42 * kink}`
      + `c1.126 0 1.855-.515 1.855-1.684C${18.153 + .94 * lash} ${height + .948 + .63 * pull} ${end - 1.4} ${height} ${end} ${height}` });
    pose(top, { cx: 10, cy: 4, turn: 32 * pull - 29 * whip + 12 * shiver, x: -.57 * whip + .86 * pull + .66 * x * gaze,
      y: 1.86 * pull - .47 * whip + .55 * y * gaze, sy: 1 + .39 * whip - .24 * pull });
    pose(side, { cx: 20, cy: 12, turn: -37 * pull + 32 * whip - 9 * shiver, x: -1.47 * pull + .32 * whip + .53 * x * gaze,
      y: -.44 * pull + 1.45 * whip + .45 * y * gaze, sx: 1 + .26 * whip - .17 * pull, sy: 1 });
    const drift = play * wave(t, 1.45, -.37) + (1 - hold) * wave(click, .84) * pulse(click, .27, .64, 1);
    set(dots, { d: `M${15 - .88 * pull + 1.31 * spray} ${2 + 1.12 * pull - .89 * spray + .46 * drift}h.01`
      + `M${21 - 2.23 * pull + 1.33 * spray} ${16 - .67 * pull + 2.54 * spray + .72 * drift}h.01`
      + `M${22 - .52 * pull + .82 * spray} ${7 + .63 * pull + .62 * drift}h.01`
      + `M${6 + 1.22 * pull - 2.82 * spray + .37 * drift} ${3 + 1.38 * pull - .91 * spray - .67 * drift}h.01` });
  };
};
