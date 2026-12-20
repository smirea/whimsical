import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js";

function timing({ t, hold, over, click, near }: Pose, period: number) {
  const free = 1 - hold;
  return {
    u: (t / period) % 1,
    n: near * free,
    loop: over * (carryHover(hold, click) + free * ramp(click, .4, 1)),
    hit: free * pulse(click, 0, .19, .5),
    echo: free * pulse(click, .29, .53, .88),
  };
}

export const ClipboardPenLine: Drawing = root => {
  const clip = part(root, "rect", { width: 8, height: 4, x: 8, y: 2, rx: 1 });
  path(root, "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5M16 4h2a2 2 0 0 1 1.73 1");
  const mark = path(root, "");
  const nib = path(root, "M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return state => {
    const { x, y, hold } = state;
    const { u, n, loop, hit, echo } = timing(state, 2);
    const dip = loop * pulse(u, .02, .29, .52);
    const draw = loop * pulse(u, .27, .52, .97);
    const lift = loop * pulse(u, .43, .63, .89);
    const nod = loop * pulse(u, .59, .78, 1);
    const sway = loop * wave(u, 1, -.03);
    pose(root, { x: .62*x - .82*sway + .46*hit, y: .62*y + .52*hold - .78*lift + .64*dip + .74*nod,
      turn: -3*n + 5*sway + 3*hold + 2*echo });
    pose(clip, { cy: 4, turn: 7*n - 15*nod - 7*hold - 11*echo, y: .68*nod - .42*hit });
    set(mark, { d: `M8 18h${1 + .55*n + 2.85*draw + 2.25*hold + 3*hit + 1.03*echo}` });
    pose(nib, {
      cx: 13, cy: 18,
      x: -1.65*n - 1.72*dip + 2*draw - 1.5*hold + 1.75*hit + 1.12*echo,
      y: -1.85*n + 1.99*dip - 1.3*lift + .18*hold - 1.2*hit + .26*echo,
      turn: 8*n - 6*dip + 8*lift - 7*hold + 9*hit - 4*echo,
    });
  };
};

// Both hands are one open path through the spindle. A bend moves only the
// control point, so even the deepest beckon keeps its elbow on the pin.
function dial(root: SVGGElement) {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const hands = path(root, "");
  return ({ x, y }: Pose, dx: number, dy: number, stretch: number,
    minuteX: number, height: number, hourX = 0, hourY = 0, { bend = 0, steam = 0, curl = 0 } = {}) => {
    pose(root, { x: .68*x + dx, y: .68*y + dy });
    set(rim, { rx: 10 - stretch, ry: 10 + stretch });
    const long = `M${12 + minuteX} ${12 - height}Q${12 + minuteX/2 + steam} ${12 - height/2} 12 12`;
    const short = hourX || hourY ? `q${hourX/2 + bend} ${hourY/2 + curl} ${hourX} ${hourY}` : "";
    set(hands, { d: long + short });
  };
}

export const Clock1: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 2.1);
    const pour = loop * wave(u, 1, -.12);
    const steam = loop * wave(u, .5, -.18) + echo*wave(state.click, .32);
    const rise = loop * wave(u, .5, .08);
    paint(state, 1.02*pour + .82*hit, .55*rise + .69*hold - .4*echo, .55*rise - .8*hold,
      -.38*n + .13*x + .24*steam - .36*hold - .14*hit, 6 + .4*n + .37*rise - 1.05*hold + .75*hit,
      2 + .3*n + .12*loop + .37*pour - .1*hold + .47*hit, -4 - .14*n - .1*pour + .65*hold - .08*hit,
      { steam: -.65*steam });
  };
};

export const Clock10: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 1.8);
    const offer = loop * wave(u, 1, -.09);
    const keys = loop * pulse(u, .08, .33, .61) * wave(u, .2);
    const snap = loop * wave(u, .5, -.16);
    const salute = (1 - hold) * pulse(state.click, .12, .34, .72);
    paint(state, -.87*offer - .61*hit + .4*echo, -.65*snap + .32*keys + .54*hold, .58*snap - .6*hold,
      .31*x + .58*n - .67*offer - .87*hold + .87*salute, 6 + .4*n + .43*snap - 1.08*hold + .34*salute,
      -4 - .88*n - .96*offer + .68*hold - 1.14*hit, -2 - .61*n + .82*keys - .52*hold - .74*echo);
  };
};

export const Clock11: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 2.3);
    const lean = loop * wave(u, 1, -.11);
    const peer = loop * wave(u, .5, .01);
    const tap = loop * (pulse(u, .44, .58, .72) + pulse(u, .73, .82, .98));
    paint(state, -1.07*lean - .74*hit, .68*peer + .6*hold - .38*echo, .66*tap - .52*peer - .62*hold,
      .74*n + .26*x + .41*peer + .57*hold, 6 + .1*n + .93*tap - 1.49*hold + .76*(hit + .88*echo),
      -2 - .97*n - .8*lean - .07*hold - 1.09*hit, -4 - .32*n - .57*lean + .46*peer + .64*hold - .72*hit);
  };
};

export const Clock12: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 1.6);
    const stamp = loop * wave(u, .5, -.14);
    const roll = loop * wave(u, 1, -.2);
    const notch = loop * (pulse(u, .16, .24, .38) - pulse(u, .66, .74, .88));
    const ring = echo * wave(state.click, .31);
    paint(state, .8*roll + .37*notch + .52*ring, -.79*stamp + .7*hold - .86*hit,
      .68*stamp - .52*hold + .78*hit + .6*ring,
      .57*x + .75*notch, 6 + .69*n + .84*stamp - 1.08*hold + .85*hit + .45*ring);
  };
};

export const Clock2: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 1.9);
    const call = loop * wave(u, .5, .11);
    const sniff = loop * wave(u, 1, -.16);
    const perk = loop * wave(u, .5, -.14);
    paint(state, .67*call + .68*hit, -.8*sniff + .51*hold - .45*echo, .58*perk - .75*hold + .28*echo,
      .39*n + .26*x + .79*sniff - .53*hold - .7*echo, 6 + .47*n + .51*perk + .42*call - 1.1*hold + .8*echo + .54*hit,
      4 + .36*n + .94*call - 1.05*hold + 1.02*hit, -2 - .45*n - .11*call + .31*hold - .54*echo,
      { curl: .1*n - .92*call - .16*hold - .76*hit });
  };
};

export const Clock4: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 1.7);
    const prod = loop * (pulse(u, 0, .17, .49) + .74*pulse(u, .49, .63, 1));
    const drag = loop * wave(u, 1, .17);
    const heat = loop * wave(3*u, 1);
    paint(state, .77*drag + .48*hit, 1.34*prod - .62*loop + .67*hold + .64*hit - .54*echo,
      .62*loop - 1.33*prod - .68*hold + .16*hit,
      -.5*n + .32*x + .83*heat - .67*hold + 1.2*echo, 6 + .38*n - .42*prod - .56*hold + .48*echo + .45*hit,
      4 + 1.06*n - 1.03*loop + 1.24*prod + .59*hold + .57*hit, 2 + .71*n + 1.47*prod - .57*loop + 1.47*hold + 1.08*hit,
      { steam: -.68*heat });
  };
};

export const Clock5: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 2.2);
    const brush = loop * wave(3*u, 1, -.18);
    const lift = loop * wave(u, 1, -.04);
    const stand = loop * wave(u, .5, -.12);
    paint(state, .82*brush + .67*hit, -.87*lift + .76*hold - .62*hit, .48*lift - .36*brush - .9*hold,
      -.23*n + .18*x + .72*stand - .29*hold - .34*hit + .48*echo, 6 + .34*n - .58*hold + .68*echo + .48*hit,
      2 + .42*n + .42*loop + .62*brush + .38*hold + .92*hit, 4 + .24*n + .24*brush + .29*hold - .22*hit,
      { bend: .18*(loop - stand) - .12*brush - .35*hit });
  };
};

export const Clock6: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 1.55);
    const shove = loop * wave(u, 1, -.1);
    const spring = loop * wave(u, .5, -.17);
    const rattle = loop * wave(4*u, 1) * pulse(u, .19, .53, .94);
    paint(state, .47*rattle + .48*spring, .86*shove + .42*spring + .54*hold - .6*hit + .39*echo,
      .58*n + .8*spring - .5*hold + .76*hit - .65*echo,
      .48*x + 1.07*rattle + .66*echo, 6 + .6*n + .81*spring - 1.13*hold + 1.21*hit - .68*echo,
      -.32*x, 4 + 1.59*n + 1.24*shove + .52*spring - .47*hold + 1.4*hit - 1.06*echo);
  };
};

export const Clock7: Drawing = root => {
  const paint = dial(root);
  return state => {
    const { hold, x } = state;
    const { u, n, loop, hit, echo } = timing(state, 2.05);
    const reach = loop * wave(u, 1, -.17);
    const miss = loop * wave(u, .5, -.04);
    const hook = loop * pulse(u, .44, .62, .87);
    const shrug = loop * pulse(u, .58, .81, 1);
    paint(state, -.84*reach - .62*hit, .7*miss - .55*shrug + .84*hold + .5*hit - .66*echo,
      -.58*miss + .38*shrug - .64*hold + .45*echo,
      .53*n + .27*x + .58*reach - 1.52*shrug + .14*hold + .68*echo,
      6 - .48*reach + .75*shrug - .48*hold + .86*echo + .54*hit,
      -2 - .95*n - .66*reach + 1.13*hook - .58*hold - .46*hit + .71*echo,
      4 + .97*n + .88*miss - 1.29*hook + 1.72*hold + .74*hit - .87*echo,
      { bend: -2.53*hook - 1.81*hit });
  };
};
