import { carryHover, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const TentTree: Drawing = root => {
  const star = part(root, "circle", { cx: 4, cy: 4, r: 2 });
  const pine = path(root, "");
  const tent = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .35, .93));
    const fling = free * (pulse(click, 0, .15, .42) + .45 * pulse(click, .4, .55, .85));
    const whip = free * (pulse(click, .03, .24, .48) - .5 * pulse(click, .44, .61, .91));
    const wind = h * wave(t, 2.2);
    const flutter = h * wave(t, 1.1, -.14);
    pose(root, { x: .74 * x, y: .58 * y });
    const ridge = 14 + 1.9 * hold - 1.35 * fling + .83 * h * wave(t, 2.2, -.14) + .4 * y;
    const peak = 17 + 2.45 * x + 3.15 * wind - 2.6 * whip;
    const top = 2 + 2.8 * hold + .67 * y + .82 * flutter + .8 * whip;
    const mid = 17 + 1.1 * x + 1.95 * h * wave(t, 2.2, -.13) - 1.6 * whip;
    const tier = (top + ridge) / 2 - 1;
    set(pine, { d: `M17 ${ridge} L${mid} ${tier} ${peak} ${top} m-3 ${3 + flutter} 3 ${-3 - flutter} 3 ${3 - flutter} M${mid - 3} ${tier + 3 - wind} L${mid} ${tier} l3 ${3 + wind}` });
    const lift = 2.65 * near * free + 2.1 * flutter + 3.75 * fling - 1.25 * hold;
    set(tent, { d: `M17 ${ridge} H7 L2 22 H22 Z M8 ${ridge} V22 M9 ${ridge} Q${11.5 + lift * .37} ${(22 + ridge) / 2 - .64 * lift} ${14 + .29 * lift} ${22 - .86 * Math.max(0, lift)}` });
    pose(star, { cx: 4, cy: 4, x: .8 * x + .65 * wind - .83 * whip, y: near + .8 * flutter, sx: 1 + .31 * h * wave(t, 1.1, .13) + .38 * whip - .22 * hold });
  };
};

function vial(root: SVGGElement, cx: number) {
  const glass = part(root, "g");
  const tube = path(glass, "");
  const line = path(glass, "");
  return (turn: number, drop: number, level: number, slope: number) => {
    pose(glass, { x: cx - 12, turn, cx: 12, cy: 19.5 });
    const rim = 2 + drop;
    set(tube, { d: `M14.5 ${rim} V19.5 a2.5 2.5 0 0 1 -5 0 V${rim} M8.5 ${rim} h7` });
    set(line, { d: `M9.5 ${level + slope} L14.5 ${level - slope}` });
  };
}

export const TestTube: Drawing = root => {
  const glass = vial(root, 12);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .39, .96));
    const surge = free * (pulse(click, 0, .15, .37) - .78 * pulse(click, .29, .46, .66) + .35 * pulse(click, .59, .73, .96));
    const roll = h * wave(t, 1.8);
    const swirl = h * wave(t, 1.8, .25);
    pose(root, { x: .72 * x - 1.8 * roll, y: 1.1 * y + 1.35 * swirl - 1.25 * surge });
    glass((11 * x + 4 * near) * free + 16 * roll - 19 * surge, 3.6 * hold + .8 * roll,
      16 - free * (1.15 * near - 1.05 * y) - 2.1 * swirl - 4.25 * Math.abs(surge),
      free * (1.4 * near + .7 * x) - 2.15 * roll + 2.25 * surge);
  };
};

export const TestTubes: Drawing = root => {
  const left = vial(root, 6.5);
  const right = vial(root, 17.5);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .4, .94));
    const clink = free * (pulse(click, 0, .16, .34) - .68 * pulse(click, .31, .45, .69));
    const splash = free * (pulse(click, .08, .26, .49) + .5 * pulse(click, .46, .6, .86));
    const gossip = t % 2.1;
    const tell = h * wave(t, 2.1);
    const reply = h * (pulse(gossip, .15, .58, .98) + .84 * pulse(gossip, 1.13, 1.45, 1.89));
    const rock = h * wave(t, 1.05, -.2);
    const lean = near * free * (1 - Math.abs(clink)) * (1 - .65 * h);
    pose(root, { x: .94 * x, y: .92 * y + .45 * rock, turn: 4 * x * free + 3.8 * tell });
    left(3.82 * lean + 3.1 * tell + 5.52 * clink, 2.6 * hold + 1.2 * rock,
      16 - lean - 1.85 * rock - 2.65 * splash, 1.45 * tell + 1.8 * splash);
    right(-.44 * lean - 7.85 * reply - 5.52 * clink, 2.6 * hold - 1.36 * reply + .75 * tell,
      16 + 1.75 * h * wave(t, 1.05, -.37) - 3.25 * splash, -1.6 * rock - 2 * splash);
  };
};

function thermometer(root: SVGGElement) {
  const glass = path(root, "");
  return (top: number, radius: number, rise: number, lean: number) => {
    const neck = 18 - rise - Math.sqrt(radius * radius - 4);
    set(glass, { d: `M20 ${neck} a${radius} ${radius} 0 1 1 -4 0 V${top} a2 2 0 0 1 4 0 Z` });
    pose(glass, { cx: 18, cy: 18 - rise, turn: lean });
  };
}

export const ThermometerSnowflake: Drawing = root => {
  const ice = part(root, "g");
  path(ice, "M2 12h6.5L10 9 M7 21l3-6-1.5-3 M7 3l3 6h2 M10 15h.585");
  const upper = path(ice, "M10 4 8.75 6.5 6 6");
  const lower = path(ice, "M10 20 8.75 17.5 6 18");
  const tip = path(ice, "M4 10 5.5 12 4 14");
  const glass = thermometer(root);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .37, .94));
    const shine = free * (pulse(click, 0, .16, .4) + .58 * pulse(click, .37, .54, .8));
    const twist = free * (pulse(click, 0, .18, .39) - .54 * pulse(click, .35, .51, .83));
    const chill = h * wave(t, 1.9);
    const shake = h * wave(t, .95, .1);
    pose(root, { x: .8 * x, y: .78 * y });
    const turn = 9 * near + 8 * x + 8 * y + 12 * shake - 12 * hold + 14 * twist;
    pose(ice, { cx: 8.5, x: -.9 * near - .06 * Math.abs(turn) - .67 * shine - .75 * Math.max(0, -shake), y: .65 * y + .75 * chill,
      turn,
      sx: 1 - .14 * hold + .075 * shine });
    pose(upper, { cx: 8.75, cy: 6.5, sx: 1 + .3 * shake + .43 * shine, turn: 15 * chill });
    pose(tip, { cx: 5.5, sx: 1 + .36 * h * wave(t, .95, -.1) + .55 * shine, turn: 18 * shake });
    pose(lower, { cx: 8.75, cy: 17.5, sx: 1 - .32 * shake + .35 * shine, turn: -18 * chill });
    glass(4 + 1.8 * near + 2.3 * chill + 3.3 * hold - 3.7 * shine + y,
      4 - .4 * hold + .36 * chill, 1.9 * hold - .65 * shake, 4.5 * x + 4 * chill + 4 * twist);
  };
};

export const ThermometerSun: Drawing = root => {
  const sun = part(root, "g");
  path(sun, "M12 8a4 4 0 0 0-1.645 7.647");
  const rays = [0, 1, 2, 3].map(() => path(sun, ""));
  const glass = thermometer(root);
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .4, 1));
    const leap = free * (pulse(click, 0, .13, .36) + .45 * pulse(click, .32, .48, .77));
    const bask = h * wave(t, 2);
    const stretch = h * wave(t, 2, .23);
    pose(root, { x: .78 * x, y: .7 * y });
    pose(sun, { x: -1.23 * near - .74 * bask, y: .68 * y + 1.08 * stretch, turn: 5 * x + 6 * bask - 9 * leap });
    rays.forEach((ray, i) => {
      const flicker = h * wave(t, 1, -.19 * i);
      const flash = free * pulse(click, .065 * i, .16 + .065 * i, .45 + .07 * i);
      const inner = 8 - .96 * hold + .45 * flicker;
      const outer = 10 + 1.62 * flicker + 2.3 * flash - 2.1 * hold + .48 * near;
      set(ray, { d: `M12 ${12 - inner} V${12 - outer}` });
      pose(ray, { turn: -45 * i });
    });
    glass(4 - (1.6 * near - y) * (1 - .83 * leap) + 2.25 * stretch + 5.9 * hold - 3.03 * leap,
      4 + .78 * bask + .56 * hold + .7 * leap, .5 * bask + .75 * hold, 4.3 * x - 3.4 * bask + 4.5 * leap);
  };
};

function stub(root: SVGGElement) {
  const edge = path(root, "");
  return (w: number, h: number, left: number, right: number) => {
    const side = h - 5;
    set(edge, { d: `M${12 - w} 9 a${left} 3 0 0 1 0 6 v${side} a2 2 0 0 0 2 2 h${2 * w - 4} a2 2 0 0 0 2 -2 v${-side} a${right} 3 0 0 1 0 -6 v${-side} a2 2 0 0 0 -2 -2 h${4 - 2 * w} a2 2 0 0 0 -2 2 Z` });
  };
}

export const TicketCheck: Drawing = root => {
  const ticket = stub(root);
  const check = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .39, .94));
    const flourish = free * (pulse(click, 0, .16, .39) + .52 * pulse(click, .37, .54, .78));
    const rock = free * (pulse(click, .05, .21, .43) - .54 * pulse(click, .37, .56, .87));
    const lift = h * wave(t, 2);
    const wiggle = h * wave(t, 1, -.12);
    const sign = near * free + .96 * wiggle + 1.42 * flourish;
    pose(root, { x: .9 * x, y: y - .83 * wiggle - .85 * rock, turn: 6 * x - 5 * near * free - 10 * lift - 13 * rock });
    ticket(10 + 1.25 * hold + .65 * lift + .61 * near, 7 + .84 * sign - 1.05 * hold,
      3 + .58 * wiggle - .85 * flourish, 3 - .74 * wiggle - .7 * flourish);
    set(check, { d: `M${9 - .22 * sign} ${12 - .45 * lift} L11 ${14 + .62 * sign - .6 * hold} L${15 + sign - .8 * hold} ${10 - 1.2 * sign + .5 * hold}` });
  };
};

export const TicketPercent: Drawing = root => {
  const ticket = stub(root);
  const penny = path(root, "M9 9h.01");
  const slash = path(root, "");
  const change = path(root, "M15 15h.01");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .41, .96));
    const first = free * (pulse(click, 0, .14, .38) + .48 * pulse(click, .4, .56, .82));
    const last = free * (pulse(click, .09, .27, .54) + .42 * pulse(click, .55, .71, .96));
    const haggle = h * wave(t, 1.7);
    const toss = h * wave(t, .85, -.23);
    const seesaw = .45 * x + 1.17 * haggle + 1.32 * (first - last);
    pose(root, { x, y: .95 * y + .67 * toss, turn: 4.5 * x + 5.5 * haggle - 7 * first + 6 * last });
    ticket(10 + .85 * near + .54 * toss, 7 + .96 * near + 1.24 * first + 1.06 * last - .62 * hold,
      3 + .48 * haggle - first, 3 - .48 * haggle - last);
    const dx = 3 + .6 * seesaw + 1.4 * hold;
    const dy = 3 - .87 * seesaw - 1.2 * hold;
    set(slash, { d: `M${12 + dx} ${12 - dy} L${12 - dx} ${12 + dy}` });
    pose(penny, { cx: 9, cy: 9, x: -.74 * toss - 1.42 * first, y: -.65 * near + .77 * haggle - 1.3 * first + .52 * hold,
      sx: 1 + .28 * near + .37 * toss + .31 * first });
    pose(change, { cx: 15, cy: 15, x: -.92 * toss + 1.6 * last, y: .63 * near + .7 * haggle + 1.2 * last - .56 * hold,
      sx: 1 + .09 * near - .32 * toss + .61 * last });
  };
};

export const TicketsPlane: Drawing = root => {
  const back = path(root, "");
  const front = part(root, "g");
  part(front, "rect", { x: 2, y: 8, width: 20, height: 13, rx: 2 });
  path(front, "M6 10V8 M6 14v1 M6 19v2");
  const plane = path(front, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .4, .94));
    const soar = free * (pulse(click, 0, .16, .4) + .47 * pulse(click, .36, .51, .81));
    const bank = free * (pulse(click, .04, .24, .52) - .32 * pulse(click, .47, .64, .95));
    const glide = h * wave(t, 2.4);
    const peek = h * wave(t, 2.4, -.2);
    const run = h * wave(t, 1.2, .13);
    pose(root, { x: .79 * x + .94 * peek, y: .94 * y, turn: 4.2 * x });
    // Both ends of the exposed pass ride on the front one's upper edge.
    const rise = 1.42 * glide + 1.8 * bank + .62 * near - 1.55 * hold;
    const turn = -7 * glide - 8 * bank - 3 * near * free;
    const angle = turn * Math.PI / 180;
    const edge = (u: number) => 8 - rise + (u - 12) * Math.tan(angle);
    const shoulder = 18.56 + 1.26 * peek;
    const crown = 3.18 - 1.29 * peek + .7 * hold - .94 * rise;
    set(back, { d: `M3.173 ${edge(3.173) + .18} L${shoulder - 4.387} ${crown} a2 2 0 0 1 2.647 .993 L${shoulder} ${edge(shoulder)}` });
    pose(front, { y: -rise, turn, cy: 8 });
    const taxi = .77 * near + .68 * x + .98 * run - .96 * hold;
    const tail = 17 - .52 * glide + .62 * hold - .9 * soar;
    const nose = 12 + .42 * y - .73 * run + 1.85 * hold - .87 * soar;
    const tip = 18 + .53 * taxi + .8 * soar;
    const joint = 13.072 + taxi;
    set(plane, { d: `M${10.5 + taxi} ${tail} h1.227 a2 2 0 0 0 1.345 -.52 L${tip} ${nose} M${12 + taxi} ${tail - 3.5 + .7 * hold} L${mix(joint, tip, .5527)} ${mix(tail - .52, nose, .5527)}` });
  };
};

// Blend the two complete performances. A second swap reverses the same
// journey, including the tilt of the track and the shape of the knob.
function switchTrack(root: SVGGElement, on: boolean): ReturnType<Drawing> {
  const track = part(root, "rect");
  const knob = part(root, "ellipse");
  return ({ near, x, y, t, over, hold, click, swap }) => {
    const right = ramp(on ? 1 - swap : swap, .05, .95);
    const blend = (night: number, dawn: number) => mix(night, dawn, right);
    const free = 1 - hold;
    const h = over * (carryHover(hold, click) + free * ramp(click, .38, .93));
    const nudge = free * (pulse(click, 0, .18, .45) + .4 * pulse(click, .4, .58, .85));
    const peck = free * (pulse(click, 0, .13, .28) - .65 * pulse(click, .23, .36, .51) + .58 * pulse(click, .44, .57, .77));
    const roll = h * wave(t, 2.5);
    const sink = h * wave(t, 2.5, -.25);
    const beat = t % 1.6;
    const peek = h * pulse(beat, 0, .48, .72);
    const bob = h * (pulse(beat, .55, .79, 1) + .82 * pulse(beat, 1, 1.2, 1.49));
    const call = h * wave(t, .8, -.12);

    const w = 10 + blend(1.04 * near + .72 * roll - .54 * hold + .7 * nudge, 1.9 * hold + .59 * call - .45 * peck + .96 * near);
    const r = 7 + blend(.26 * near + .21 * sink - .97 * hold + .1 * nudge,
      .22 * near - .9 * hold + .3 * peek + .22 * Math.abs(peck));
    // The knob starts farther out to give its roll room on its own side.
    const offset = blend(-3 - .5 * near + .91 * roll + .88 * nudge - .7 * hold,
      3 + .72 * near - 1.14 * peek + 2.05 * hold - .85 * peck);
    const dip = blend(.5 * sink + .18 * hold - .63 * nudge,
      -.68 * near + 1.6 * bob + 1.65 * peck + .94 * hold);
    const rx = 3 + blend(-.31 * near + .58 * roll + .38 * hold + .52 * nudge,
      .31 * peek - .34 * call - .5 * hold + .47 * peck);
    const ry = 3 + blend(.54 * near - .39 * roll - 1.24 * hold - .53 * nudge,
      -.24 * near + .62 * peek - .55 * bob - .45 * hold - .3 * peck);
    pose(root, { x: .96 * x, y: y + blend(1.02 * sink, -.79 * call + .85 * peck),
      turn: 6 * x + blend(6.2 * roll - 4 * sink - 8 * nudge, 7 * peek - 5 * call + 8 * peck) });
    set(track, { x: 12 - w, y: 12 - r, width: 2 * w, height: 2 * r, rx: r });
    set(knob, { cx: 12 + offset + .28 * x * free, cy: 12 + dip + .2 * y * free, rx, ry });
  };
}

export const ToggleLeft: Drawing = root => switchTrack(root, false);
export const ToggleRight: Drawing = root => switchTrack(root, true);
