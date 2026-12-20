import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Keep the approaching pose and the loop on the same side of a release.
function weights(over: number, hold: number, click: number) {
  const free = 1 - hold;
  const live = carryHover(hold, click) + free * ramp(click, .4, 1);
  return {
    glance: live * (1 - .84 * over),
    loop: live * over,
    pop: free * pulse(click, 0, .21, .52),
    echo: free * pulse(click, .34, .56, .94),
  };
}

function plus(root: SVGGElement) {
  const bar = path(root, "");
  const stem = path(root, "");
  return (x: number, y: number, w: number, h: number) => {
    set(bar, { d: `M${x-w} ${y}h${2*w}` });
    set(stem, { d: `M${x} ${y-h}v${2*h}` });
  };
}

export const ListFilterPlus: Drawing = root => {
  const shelves = [path(root, ""), path(root, ""), path(root, "")];
  const pinch = plus(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const reach = near * glance;
    const drop = wave(t, 1.8, -.12);
    const bounce = wave(t, .9, -.26);
    const px = 19 + .85*x*glance - .35*loop*drop + .45*hold;
    const py = 5 - 1.5*reach + .42*y*glance + loop*(.9 + 1.8*drop + .72*bounce) + 3.1*hold - 1.65*pop + 1.4*echo;
    const height = 3 - .6*hold + .38*echo;
    pinch(px, py, 3 + .4*reach + .5*pop, height);
    shelves.forEach((shelf, i) => {
      const ripple = loop * wave(t, 1.8, -.21 - i*.15);
      const widen = (1-hold)*pulse(click, .05*i, .2 + .08*i, .6 + .09*i);
      const width = [5,6,3][i] - (1.25 - .15*i)*reach - (1.65 - .35*i)*(ripple + .33*loop)
        - hold + (i === 0 ? .7 : 1.7)*widen;
      const shake = i === 2 ? loop*wave(t, .45) : 0;
      const cx = (i === 0 ? 7 : 12) + .8*x*glance + shake;
      const cy = 5 + i*7 + .7*y*glance + 1.05*ripple + .55*shake + (1-i)*1.5*hold - .58*widen;
      // Leave room for the lower arm as the pinch lands.
      const limit = i === 0 ? px - 6.5 : px - 3.9*ramp(py + height - cy, -4.4, -1);
      const right = i === 2 ? cx+width : Math.min(cx+width, limit);
      set(shelf, { d: `M${cx-width} ${cy}H${right}` });
    });
  };
};

export const MapPinPen: Drawing = root => {
  const pin = part(root, "g");
  const edge = path(pin, "");
  const ring = part(pin, "circle", { r: 3 });
  const pen = path(root, "M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const aim = near*glance;
    const scrawl = loop * wave(t, .64);
    const sweep = loop * wave(t, 1.92);
    const flutter = loop * wave(t, .64, -.15);
    const turn = 4*aim + 5*sweep + 3*flutter + 7*hold - 8*pop + 5*echo;
    pose(pin, { cx: 10, cy: 10, turn, x: -1.05*aim - 1.22*loop - 1.46*hold - 1.28*pop, y: .55*sweep + .7*hold });
    // Withdraw the open end of the arc ahead of the pencil cap.
    const angle = .08712 + .4*aim + .48*loop - .14*flutter + .43*hold + .53*pop;
    set(edge, { d: `M${10+8*Math.cos(angle)} ${10-8*Math.sin(angle)}A8 8 0 0 0 2 10c0 4.69 4.887 9.562 7.022 11.468` });
    set(ring, { cx: 10 + 1.35*x*glance + 1.16*scrawl + .59*hold, cy: 10 + (near + y)*glance + 1.2*loop + .55*sweep + 1.7*hold - 1.6*pop + echo });
    pose(pen, { cx: 13.02, cy: 21.36,
      turn: -18*aim + 3*x*glance - 9*loop + 9*flutter - 19*hold - 25*pop + 6*echo,
      x: .52*x*glance + .36*aim + 1.32*scrawl + .68*sweep + .6*loop - .25*hold + 1.72*pop,
      y: .5*y*glance - .55*aim - .7*loop + .92*scrawl + .54*hold - 2.6*pop - .65*echo });
  };
};

export const MapPinSearch: Drawing = root => {
  const pin = part(root, "g");
  path(pin, "M12.248 21.969a1 1 0 0 1-.849-.17C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0q-.001.63-.112 1.262");
  const eye = part(pin, "circle", { r: 3 });
  const glass = part(root, "g");
  path(glass, "m22 22-1.88-1.88");
  part(glass, "circle", { cx: 18, cy: 18, r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const sniff = near*glance;
    const across = loop*wave(t, 1.68, -.2);
    const down = loop*wave(t, 1.68, .05);
    const bob = loop*wave(t, .84, -.15);
    pose(pin, { cx: 12, cy: 10, turn: 10*sniff + 8*loop - 7*across + 3.5*down + 13*hold - 4*pop + 6*echo,
      x: -1.05*sniff - 1.65*loop - 1.89*hold - .8*echo, y: -.55*sniff + .59*bob - .53*loop + .27*hold - .85*pop,
      sx: 1, sy: 1 - .08*sniff - .07*loop - .17*hold });
    set(eye, { cx: 12 + x*glance + .8*sniff + 1.4*across + .95*hold + 1.3*pop,
      cy: 10 + 1.45*sniff + y*glance + 1.15*loop + 1.15*down + 1.35*hold - pop + .7*echo });
    pose(glass, { cx: 18, cy: 18, x: -2.1*sniff + .6*x*glance - 1.02*loop + 1.94*across - 1.41*hold + 1.2*pop - 1.3*echo,
      y: 1.15*sniff + .48*y*glance + 1.08*loop + 1.21*down + .83*hold - 2.1*pop + .65*echo,
      turn: -26*sniff - 14*loop + 32*loop*wave(t, 1.68, -.33) - 18*hold + 31*pop - 20*echo });
  };
};

// Move the rounded tip independently, leaving both roots on the circle.
function balloon(root: SVGGElement, cut = false) {
  const skin = path(root, "");
  const start = cut ? "M4.93 4.929a10 10 0 0 0-1.938 11.412" : "M2.992 16.342";
  const finish = cut ? "A10 10 0 0 0 19.071 19.072" : "A10 10 0 1 0 2.992 16.342";
  return (dx: number, dy: number) => {
    set(skin, { d: `${start}a2 2 0 0 1 .094 1.167L${2.021+dx} ${20.799+dy}a1 1 0 0 0 1.236 1.168L6.67 20.969a2 2 0 0 1 1.099.092${finish}` });
  };
}

export const MessageCircleExclamationPoint: Drawing = root => {
  const tail = balloon(root);
  const arm = path(root, "");
  const dot = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const call = near*glance;
    const rock = loop*wave(t, 1.64);
    const shout = loop*wave(t, .82, -.12);
    const swing = loop*wave(t, .82, -.34);
    const rise = .85*call + .76*loop + .89*shout - 1.45*hold + 1.06*pop - .48*echo;
    pose(root, { x: .64*x*glance + 1.2*rock, y: -.78*rise,
      turn: 4*x*glance + 8*rock - 5*hold + 7*pop - 4*echo,
      sx: 1 - .052*rise, sy: 1 + .073*rise });
    tail(-.44*rock + .85*hold + .75*pop, .64*rise + 1.25*echo);
    const cx = 12 + x*glance + .63*rock;
    const end = 12 - .74*call + .48*y*glance - .4*shout + .5*hold - .45*pop;
    set(arm, { d: `M${cx} ${end}V${8 - 1.94*call + .48*y*glance - 1.18*loop - 1.33*shout + 1.76*hold - 2.7*pop + .74*echo}` });
    set(dot, { d: `M${cx + 2.55*swing - .7*x*glance - 1.8*pop + 1.35*echo} ${end+4.18+.52*shout-.18*(1-call-loop-pop)}h.01` });
  };
};

export const MessageCircleOff: Drawing = root => {
  const slash = path(root, "m2 2 20 20");
  const bottom = part(root, "g");
  const curl = balloon(bottom, true);
  const top = path(root, "M8.35 2.69A10 10 0 0 1 21.3 15.65");
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const hush = near*glance;
    const sway = loop*wave(t, 2.32);
    const pull = loop*wave(t, 2.32, .25);
    const apart = .82*hush + 1.04*(loop + pull) + 1.82*pop;
    pose(root, { x: .71*x*glance - .62*sway, y: .71*y*glance - .62*sway,
      turn: 3*(x-y)*glance - 4*hush - 7*sway - 4*hold + 4*pop - 2*echo });
    pose(slash, { sx: 1 + .062*hush + .035*loop - .08*hold - .04*echo });
    pose(top, { x: .86*apart + 1.85*sway - .77*hold - .39*echo,
      y: -.86*apart + 1.85*sway + .77*hold + .39*echo,
      turn: 2.6*hush + 4*sway + 3*pop, sx: 1 - .077*hold });
    // The taped edge can slide along the slash but never leave it.
    const slide = -.77*sway + .69*pull + .56*echo;
    pose(bottom, { x: slide, y: slide, sx: 1 - .13*hold - .085*sway + .077*pop });
    curl(.82*hush + .5*loop + 1.18*sway - .45*pull + 1.14*hold + .63*echo,
      .48*hush + .2*loop + .98*sway - .89*pull + .61*hold + .56*echo);
  };
};

export const MessageCirclePlus: Drawing = root => {
  const tap = balloon(root);
  const add = plus(root);
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const lean = near*glance;
    const puff = loop*wave(t, 2.04, -.11);
    const gossip = loop*wave(t, 2.04, .17);
    const beat = loop*wave(t, 1.02, -.15);
    pose(root, { x: .8*x*glance + 1.3*gossip + .77*hold + .68*pop,
      y: .8*y*glance - .74*puff + .7*hold - .81*pop,
      turn: 4.7*lean + 7*gossip + 6*hold - 7*pop + 3*echo,
      sx: 1 + .066*lean + .095*puff - .075*hold + .068*pop, sy: 1 + .08*puff - .045*hold - .043*echo });
    tap(.55*lean + .42*gossip + .68*beat + .85*hold - 1.2*pop + .59*echo,
      .38*lean + 1.38*beat + .25*hold - 1.33*pop + 1.03*echo);
    add(12 + .94*x*glance + 1.08*gossip, 12 + .9*y*glance + .88*beat,
      4 + 1.22*lean + 1.79*loop*wave(t, 2.04, -.21) - 1.47*hold + 2.42*pop - .58*echo,
      4 + 1.33*lean + 1.86*loop*wave(t, 2.04) - 1.47*hold + 1.28*pop + .86*echo);
  };
};

export const MessageCircleText: Drawing = root => {
  const swish = balloon(root);
  const lines = [path(root, ""), path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const listen = near*glance;
    const nod = loop*wave(t, .72, -.15);
    const push = loop*wave(t, 2.16, -.21);
    pose(root, { x: .76*listen + .51*x*glance + 1.22*push + .42*nod - 1.24*hold + .95*pop,
      y: .76*y*glance + .68*nod + .72*hold - .79*pop + .92*echo,
      turn: -4*listen + 4.1*nod + 3*push - 6*hold - 4*pop + 6*echo,
      sx: 1, sy: 1 + .056*listen - .06*hold + .048*pop });
    swish(1.75*loop*wave(t, 2.16, -.42) + .86*listen + 1.35*hold + 1.55*echo, -.56*nod - .95*pop);
    lines.forEach((line, i) => {
      const type = loop*wave(t, 2.16, .02 - i*.22);
      const roll = (1-hold)*pulse(click, .074*i, .18 + .074*i, .55 + .075*i);
      const left = 8 + .66*x*glance - .78*hold + .36*type;
      const right = [15,17,13][i] + [2.29,.74,-.82][i]*listen + .45*x*glance
        + [2.42,2.1,2.05][i]*type - [1,1.08,0][i]*loop - [3.35,4.39,2.38][i]*hold + [2.43,1.74,2.62][i]*roll;
      const row = 8 + 4*i + .58*y*glance + (i === 2 ? .45*nod + .5*echo : 0);
      set(line, { d: `M${left} ${row}H${right}` });
    });
  };
};

export const MessageCircleX: Drawing = root => {
  const flutter = balloon(root);
  const mouth = part(root, "g");
  const up = path(mouth, "");
  const down = path(mouth, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const purse = near*glance;
    const cheeks = loop*wave(t, 1.56, .14);
    const burst = loop*ramp(wave(t, 1.56, -.19), -.65, .65);
    const shake = wave(t, .39)*(loop*.46 + .54*burst);
    const splutter = (1-hold)*wave(click, .29)*pulse(click, 0, .27, .79);
    pose(root, { x: .79*x*glance + .93*shake - .95*pop + .65*echo,
      y: .65*y*glance + .65*cheeks + .84*hold - .64*pop + .73*echo,
      sx: 1 + .092*purse + .115*cheeks + .08*hold - .077*pop + .064*echo,
      sy: 1 - .047*purse - .083*cheeks - .135*hold + .059*pop,
      turn: -5*purse + 5*shake + 4*cheeks - 7*hold + 5*splutter });
    flutter(.63*purse + 1.33*shake + .98*hold + 1.42*splutter,
      .38*purse - .56*cheeks + 1.09*shake + .49*hold + 1.23*splutter + .73*echo);
    pose(mouth, { x: x*glance + 1.03*shake + 1.22*splutter, y: .85*y*glance - .63*cheeks, turn: 7*shake + 8*splutter });
    const r = 3 - .72*purse - .58*loop + 1.88*burst - .67*hold + 1.32*pop - .59*echo;
    set(up, { d: `M${12+r} ${12-r}l${-2*r} ${2*r}` });
    set(down, { d: `M${12-r} ${12-r}l${2*r} ${2*r}` });
  };
};

export const MessageSquareDiff: Drawing = root => {
  const note = path(root, "");
  const add = plus(root);
  const remove = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const lift = near*glance;
    const balance = loop*wave(t, 2.12);
    const weigh = loop*wave(t, 2.12, -.18);
    const rock = 5*lift + 3*x*glance + 9*weigh - 6*hold + 3*echo;
    pose(root, { cx: 12, cy: 11, turn: rock, x: .65*x*glance + .82*weigh,
      y: .48*y*glance + .66*balance + 1.13*hold - .95*pop + .54*echo,
      sx: 1 - .065*hold, sy: 1 + .049*lift - .095*hold + .06*pop });
    const tip = 21.788 + .085*rock - .12*hold;
    set(note, { d: `M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586L3.212 ${tip}A.71.71 0 0 1 2 ${tip-.502}V5A2 2 0 0 1 4 3H20A2 2 0 0 1 22 5Z` });
    const spread = 1.44*lift + 3.15*balance + 1.76*pop - .75*echo;
    add(12-spread + x*glance, 9 - .88*lift + .36*y*glance - .44*loop + .83*weigh + .42*hold - 1.12*pop + .44*echo,
      2 + .58*lift + .55*(loop + weigh) + .35*hold + .82*pop, 2 + .17*lift + .33*weigh + .22*pop);
    const half = 2 + .54*lift + .83*(loop-weigh) + .35*hold + .95*pop;
    set(remove, { d: `M${12+spread+x*glance-half} ${15+.74*lift+.36*y*glance-.72*weigh-.31*hold+.7*pop-.37*echo}h${2*half}` });
  };
};

export const MessageSquareLock: Drawing = root => {
  const paper = path(root, "");
  const lock = part(root, "g");
  const shackle = path(lock, "");
  part(lock, "rect", { x: 14, y: 15, width: 8, height: 5, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const { glance, loop, pop, echo } = weights(over, hold, click);
    const nest = near*glance;
    const rock = loop*wave(t, 1.88);
    const tug = loop*ramp(wave(t, .94, -.18), -.87, .72);
    const jolt = echo*wave(click, .24);
    const reach = .9*nest + .72*loop + 1.05*rock + 1.7*hold + .86*pop;
    const hem = 19 - .7*nest - 1.18*rock - 1.52*hold + .97*echo;
    set(paper, { d: `M${22-.48*reach} ${8.5-.78*reach-1.18*tug-1.46*echo}Q22 7 22 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v16.286a.71.71 0 0 0 1.212.502l2.202-2.202A2 2 0 0 1 6.828 19Q8.5 19 ${10-reach} ${hem}` });
    pose(paper, { x: .76*x*glance - .81*loop*wave(t, 1.88, .087) + .68*jolt, y: .72*y*glance + .87*loop*wave(t, 1.88, .31) + .85*hold,
      turn: -4*nest - 4.6*rock - 4*hold + 3*pop + 4*jolt, sx: 1 - .1*hold, sy: 1 - .12*hold });
    pose(lock, { cx: 18, cy: 18, turn: 8*nest + 5*x*glance + 16*rock - 9*hold - 12*pop + 6*echo,
      x: -.64*nest + .58*x*glance - .95*rock - 1.68*hold + .41*pop,
      y: .92*nest + .67*y*glance + 1.1*rock - 1.23*tug - 1.15*hold + 1.65*pop - .54*echo });
    const rise = 2 - .51*nest + 1.9*tug - .42*loop - .5*hold - .58*pop + .57*echo;
    set(shackle, { d: `M20 15v${-rise}a2 2 0 0 0-4 0v${rise}` });
  };
};
