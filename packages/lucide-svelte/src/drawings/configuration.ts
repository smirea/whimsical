import { carryHover, clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Give the first reply room to land, then let the ongoing gesture catch it.
function attention(hold: number, click: number) {
  return (1 - hold) * (1 - ramp(click, 0, .2) + ramp(click, .36, .94));
}

// As attention, but only the hover that was visible under pressure carries into
// the release. Pressure decays faster than attention's carry fades, which would
// uncover a loop beat the press had hidden.
function carried(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .36, .94);
}

// The stem nods from its foot. The rim is the last thing to wake up.
export const CirclePower: Drawing = root => {
  const rim = part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const switchBody = part(root, "g");
  const stem = path(switchBody, "M12 7v4");
  const arc = path(switchBody, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.5;
    const free = carried(hold, click);
    const play = over * free;
    const yawn = play * (pulse(beat, 0, .86, 1.34) + .62 * pulse(beat, 1.28, 1.82, 2.42));
    const nod = play * (pulse(beat, .23, 1, 1.21) - .32 * pulse(beat, 1.15, 1.3, 1.53)
      - .86 * pulse((beat + 1.02) % 2.5, 0, .65, 1.24));
    const blink = (1 - hold) * (pulse(click, 0, .19, .48) - .48 * pulse(click, .4, .56, .81));
    const sag = play * (pulse(beat, .5, 1.04, 1.57) + .94 * pulse(beat, 1.39, 1.71, 2.19)
      - .72 * pulse((beat + .33) % 2.5, 0, .38, .79) + .57 * pulse(beat, .13, .31, .54))
      + 1.18 * hold + (1 - hold) * (-pulse(click, .09, .32, .61) + .56 * pulse(click, .48, .69, 1));
    pose(rim, { y: .88 * sag + .35 * y * free * (1 - over), sx: 1 + .04 * sag, sy: 1 - .1 * sag - .02 * near * free * (1 - over) });
    // The gap turns to face a pointer at the side; one above opens it wider
    // and one below makes the whole switch duck toward it.
    pose(switchBody, { turn: 22 * x * free + 16 * play * wave(t, 2.5, .18), x: .6 * x * free, y: .8 * y * free + .67 * sag });
    pose(stem, { cy: 11, turn: 29 * nod + (12 - 5 * over) * x * free, y: 1.68 * hold + 1.15 * yawn - 1.25 * blink + .7 * y * free * (1 - over) });
    const widen = (.34 * near - .14 * y) * free * (1 - .7 * over) + .28 * yawn + .36 * blink;
    const angle = .6435 + .29 * hold - widen;
    const half = 5 * Math.cos(angle);
    const top = 12 - 5 * Math.sin(angle);
    set(arc, { d: angle === .6435 ? "M7.998 9.003a5 5 0 1 0 8-.005"
      : `M${12 - half} ${top}a5 5 0 1 0 ${2 * half} 0` });
  };
};

// One tooth pumps the large lobe. The little one trails in the wind.
export const CloudCog: Drawing = root => {
  const cloud = path(root, "");
  const gear = part(root, "g");
  path(gear, "m10.852 19.772-.383.924");
  path(gear, "m13.148 14.228.383-.923");
  path(gear, "M13.148 19.772a3 3 0 1 0-2.296-5.544l-.383-.923");
  path(gear, "m13.53 20.696-.382-.924a3 3 0 1 1-2.296-5.544");
  path(gear, "m14.772 15.852.923-.383");
  path(gear, "m14.772 18.148.923.383");
  path(gear, "m9.228 15.852-.923-.383");
  path(gear, "m9.228 18.148-.923.383");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.4;
    const free = attention(hold, click);
    const play = over * free;
    const wind = play * (ramp(beat, .04, 1.15) - ramp(beat, 1.4, 2.37));
    const float = play * (pulse(beat, 0, .96, 2.02) - .33 * pulse(beat, 1.94, 2.21, 2.4));
    const roll = (1 - hold) * (pulse(click, 0, .23, .8) - .16 * pulse(click, .69, .81, 1));
    const puff = play * (pulse(beat, .22, 1.22, 2.23) - .42 * pulse((beat + .22) % 2.4, 0, .26, .62))
      + (1 - hold) * (pulse(click, .1, .4, .72) - .33 * pulse(click, .63, .77, 1));
    const drift = play * wave(t, 2.4, -.13);
    const gust = play * (pulse(beat, .72, 1.04, 1.41) - .53 * pulse(beat, 1.29, 1.55, 1.91));
    pose(gear, { cx: 12, cy: 17, turn: -45 * wind - 22 * hold + 45 * roll,
      x: .81 * x * free - .42 * drift + .49 * gust, y: 1.06 * y * free - 2.04 * float + .96 * hold - 1.87 * roll,
      sx: 1 + .074 * near * free + .06 * puff });
    const swell = .72 * near * free + 1.24 * puff - 1.86 * hold;
    const tail = .79 * x * free + play * wave(t, 2.4, -.43) + .74 * roll;
    // Scale the arcs around their shared ledge, keeping the stroke continuous.
    const width = 1 + .041 * swell - .039 * x * free + .018 * near * free;
    const height = 1 + .084 * swell;
    const curl = 1 + .082 * tail + .047 * swell + .12 * free * near;
    const depth = 1 + .07 * tail;
    set(cloud, { d: `M${15.71 - 11.51 * width} ${8 + 7.1 * height}a${7 * width} ${7 * height} 0 1 1 ${9.93 * width} ${-9.858 * height}`
      + `A${7 * width} ${7 * height} 0 0 1 15.71 8h${1.79 * curl}a${4.5 * curl} ${4.5 * depth} 0 0 1 ${2.5 * curl} ${8.2 * depth}` });
    pose(cloud, { x: .38 * drift + .92 * gust, y: 1.18 * hold - .93 * puff + .47 * gust, sy: 1 + .044 * swell, cy: 14, turn: 4.5 * tail + 3.72 * gust });
  };
};

// The ends stay pinned to the cut edge while the crease lifts.
function dogEar(page: SVGGElement) {
  const fold = path(page, "");
  return (lift: number) => {
    const corner = `M14 2L${14 - lift} ${7 - lift}q0 1 1 1L20 8`;
    set(fold, { d: lift === 0 ? "M14 2v5a1 1 0 0 0 1 1h5" : corner });
  };
}

// A cautious combination dial. The paper listens, then flips its corner.
export const FileCog: Drawing = root => {
  const page = part(root, "g");
  const corner = path(page, "");
  path(page, "M20 8v12a2 2 0 0 1-2 2h-4.182");
  path(page, "M4 10.592V4a2 2 0 0 1 2-2h8");
  const gear = part(root, "g");
  path(gear, "m3.305 19.53.923-.382");
  path(gear, "m4.228 16.852-.924-.383");
  path(gear, "m5.852 15.228-.383-.923");
  path(gear, "m5.852 20.772-.383.924");
  path(gear, "m8.148 15.228.383-.923");
  path(gear, "m8.53 21.696-.382-.924");
  path(gear, "m9.773 16.852.922-.383");
  path(gear, "m9.773 19.148.922.383");
  part(gear, "circle", { cx: 7, cy: 18, r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2;
    const free = attention(hold, click);
    const play = over * free;
    const dial = play * (-ramp(beat, 0, .4) + 2 * ramp(beat, .46, 1) - ramp(beat, 1.67, 2));
    const clickStop = (1 - hold) * (pulse(click, 0, .21, .79) - .11 * pulse(click, .71, .83, 1));
    const peek = play * (pulse(beat, 1.04, 1.39, 1.74) - .24 * pulse(beat, 1.7, 1.83, 2))
      + (1 - hold) * (pulse(click, .1, .35, .66) - .32 * pulse(click, .55, .73, 1));
    const lean = play * (pulse(beat, .04, .47, .94) - pulse(beat, .82, 1.21, 1.61)
      + .79 * pulse((beat + .58) % 2, 0, .32, .73));
    pose(gear, { cx: 7, cy: 18, x: 1.04 * hold + .39 * x * free - .52 * lean,
      y: -1.12 * hold + .39 * y * free - .82 * clickStop - .43 * dial,
      turn: 45 * dial + 21 * hold + 45 * clickStop + (17 * x + 10 * y) * free, sx: 1 + .1 * free * near });
    pose(page, { turn: (3 * x - 3.2 * near) * free + 5.7 * lean - 3.46 * peek + 3.8 * clickStop - 1.3 * hold,
      cx: 7, cy: 18, y: .31 * y * free + .23 * peek, sy: 1 - .042 * hold });
    const lift = 1.08 * near * free + 1.92 * peek - .65 * hold;
    set(corner, { d: `M${15 - lift} ${8 - lift}a1 1 0 0 1-1-1L14 2a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8z` });
  };
};

function documentPage(root: SVGGElement) {
  path(root, "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z");
  return dogEar(root);
}

// A knob always rides the curve of its own rail, including mid-press.
function slider(root: SVGGElement, y: number) {
  const rail = path(root, "");
  const knob = path(root, "");
  return (offset: number, bow: number) => {
    set(rail, { d: `M8 ${y}q4 ${2 * bow} 8 0` });
    const middle = y + bow * (1 - offset * offset / 16);
    set(knob, { d: `M${12 + offset} ${middle - 1}v2` });
  };
}

export const FileSliders: Drawing = root => {
  const fold = documentPage(root);
  const upper = slider(root, 12);
  const lower = slider(root, 17);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.7;
    const free = carried(hold, click);
    const play = over * free;
    const look = free - .85 * play;
    const right = play * (5.42 * pulse(beat, 0, .32, 1.43) - .96 * pulse(beat, 1.24, 1.43, 1.7));
    const left = play * (5.35 * pulse(beat, .14, .54, 1.61) - .83 * pulse((beat + .32) % 1.7, 0, .2, .41));
    const flick = play * (pulse(beat, .34, .48, .7) + pulse(beat, .63, .78, 1.06)
      + pulse((beat + .35) % 1.7, 0, .27, .52));
    const first = (1 - hold) * (pulse(click, 0, .16, .43) - .62 * pulse(click, .34, .53, .81));
    const second = (1 - hold) * (pulse(click, .07, .29, .55) - .55 * pulse(click, .48, .68, 1));
    // The knob that holds back braces against the pull and its rail flexes,
    // so a pointer level with the page still moves both sliders.
    upper(-2 * (1 - hold) + (1.52 * near + 1.6 * x) * (.86 - .3 * y) * look + right - 1.4 * first,
      .91 * hold - .72 * first + .15 * right + .9 * clamp(-x) * look);
    lower(2 * (1 - hold) + (-1.52 * near + 1.6 * x) * (.86 + .3 * y) * look - left + 1.4 * second,
      .91 * hold - .68 * second + .13 * left - .9 * clamp(x) * look);
    fold(.67 * near * free + 1.66 * flick + 1.16 * second);
    pose(root, { turn: (1.2 * x + 3.77 * near) * free + 1.86 * (left - right) - 5.12 * play * pulse(beat, .97, 1.34, 1.65) - 3.3 * second,
      sy: 1 - .056 * hold, y: .39 * y * free + 1.19 * flick });
  };
};

// Keep both feet of the shoulder arc on the baseline as the collar rises.
function portrait(root: SVGGElement, cx: number) {
  const shoulders = path(root, "");
  const head = part(root, "circle", { cx, cy: 15, r: 3 });
  return (step: number, lean: number, lift: number, shrug: number, size = 1) => {
    const height = 4 + shrug;
    set(shoulders, { d: `M${cx + step + 4} 22a4 ${height} 0 0 0-8 0` });
    set(head, { cx: cx + step + lean, cy: 15 - lift, r: 3 * size });
  };
}

// Too tall for the picture. The shutter startles the sitter back down.
export const FileUser: Drawing = root => {
  const fold = documentPage(root);
  const sitter = portrait(root, 12);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.1;
    const free = attention(hold, click);
    const play = over * free;
    const look = free - .75 * play;
    const tall = play * (pulse(beat, 0, .49, 1.42) - .3 * pulse(beat, 1.27, 1.61, 2.05));
    const tip = play * (-pulse(beat, .22, .85, 1.32) + .56 * pulse(beat, 1.28, 1.67, 2.1));
    const shutter = play * (pulse(beat, 1.04, 1.22, 1.43) - .42 * pulse(beat, 1.36, 1.51, 1.76)
      + .52 * pulse((beat + .39) % 2.1, 0, .28, .54));
    const up = (1 - hold) * (pulse(click, 0, .18, .49) - .31 * pulse(click, .42, .58, .85));
    const drop = (1 - hold) * (pulse(click, .09, .32, .62) - .37 * pulse(click, .54, .73, 1));
    const hunch = play * pulse(beat, .93, 1.43, 1.98);
    sitter(0, 1.51 * x * look + 1.74 * tip, (1.05 * near - .47 * y) * look + 2.04 * tall - .8 * hold + 2.13 * up,
      .38 * hunch + .54 * tall - .49 * hold - .52 * drop, 1 - .12 * hold - .108 * hunch);
    fold(1.08 * near * free + 1.46 * shutter - .53 * hold + 1.74 * drop);
    pose(root, { turn: 2.7 * x * free + 4.6 * tip - 3.56 * shutter - 3.21 * play * pulse(beat, .54, .83, 1.17), cy: 22,
      sy: 1 + .04 * near * free + .04 * tall - .1 * hold + .056 * drop, y: .62 * shutter });
  };
};

function folder(root: SVGGElement, foot: number) {
  const cover = path(root, "");
  return (tab: number, edge: number, inset: number) => {
    set(cover, { d: `M${foot} 20H4a2 2 0 0 1-2-2V${5 - tab}a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 ${1.2 + tab + edge}a2 2 0 0 0 1.67.9H${20 - inset}a2 2 0 0 1 2 2v1.255` });
  };
}

// The feet slide over first. A second look up at the tab gives him away.
export const FolderUser: Drawing = root => {
  const cover = folder(root, 10.254);
  const owner = portrait(root, 18);
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2;
    const free = attention(hold, click);
    const play = over * free;
    const step = play * (ramp(beat, 0, .53) - ramp(beat, 1.15, 1.87));
    const glance = play * pulse(beat, .43, .93, 1.4);
    const heel = play * (pulse(beat, .12, .38, .71) + pulse(beat, 1.24, 1.52, 1.8)
      - .7 * pulse((beat + .27) % 2, 0, .26, .58));
    const out = (1 - hold) * (pulse(click, 0, .23, .62) - .42 * pulse(click, .52, .69, .96));
    const flip = (1 - hold) * (pulse(click, .09, .38, .68) - .36 * pulse(click, .6, .76, 1));
    const lean = free * x;
    owner(-1.37 * step - 1.24 * hold + .81 * out, 1.25 * lean - 1.79 * glance + .68 * heel,
      -.67 * y * free + .97 * glance + .59 * heel - 1.26 * hold + 1.22 * out,
      .64 * heel - .98 * hold + .69 * out, 1 - .1 * hold);
    cover(1.22 * near * free + 1.05 * glance + 2.23 * flip - .92 * hold,
      -.66 * step - .72 * glance + .63 * hold - .83 * flip, 1.66 * hold + .77 * glance);
    pose(root, { turn: 2.72 * lean - 3.22 * heel + 2.55 * flip + 4.16 * play * pulse(beat, .71, 1.14, 1.57), x: -.51 * step, y: .38 * y * free });
  };
};

// The watcher peeks over a planted shoulder, then retreats at the first rustle.
export const FolderUsers: Drawing = root => {
  const cover = folder(root, 5.254);
  const front = portrait(root, 13);
  const watcher = path(root, "M22 22a4 4 0 0 0-1.76-3.314 1 1 0 0 1-.14-1.543 3 3 0 0 0-.6-4.741");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.2;
    const free = attention(hold, click);
    const play = over * free;
    const peek = play * (ramp(beat, 0, .51) - ramp(beat, 1.17, 1.51));
    const shuffle = play * (ramp(beat, .37, .95) - ramp(beat, 1.48, 2.2));
    const lift = play * pulse((beat + .17) % 2.2, 0, .36, .66);
    const rustle = lift + play * (pulse(beat, .84, 1.24, 1.62) - .68 * pulse(beat, 1.49, 1.82, 2.15));
    const spring = (1 - hold) * (pulse(click, 0, .2, .58) - .29 * pulse(click, .48, .68, .92));
    const nod = (1 - hold) * (pulse(click, .11, .36, .64) - .59 * pulse(click, .52, .74, 1));
    const bend = free * (.72 * near + .68 * x - .36 * y) * (1 - .7 * over) + .94 * peek + 1.38 * spring;
    // Stretch into the peek from a planted foot so both clerks share the baseline.
    pose(watcher, { cx: 22, cy: 22, turn: 3.25 * bend - 4 * hold, x: -.45 * hold,
      sx: 1 + .04 * bend, sy: 1 - .05 * hold - .04 * y * free + .045 * peek + .04 * spring });
    front(-1.26 * shuffle - .16 * spring, -.65 * peek + .39 * rustle, .88 * shuffle - .88 * hold - .94 * nod,
      .52 * shuffle - .73 * hold - .51 * nod, 1 - .08 * hold);
    const tab = .48 * near * free + .77 * rustle - .83 * hold + .76 * spring;
    const edge = 1.04 * hold - .73 * rustle - 1.1 * spring - .74 * peek - .58 * near * free;
    cover(tab, Math.max(-.5 - tab, edge), .62 * near * free + 1.24 * rustle + 1.07 * hold);
    pose(root, { turn: -2.92 * near * free + 2.8 * lift + 3.63 * shuffle - 2.12 * nod + 4.29 * play * pulse(beat, .7, 1.13, 1.49), x: .27 * x * free - .51 * peek });
  };
};

// The stamp is rigid. The meridian gives way first and the globe rocks after it.
export const GlobeBan: Drawing = root => {
  const globe = part(root, "g");
  const west = path(globe, "");
  path(globe, "M15.86 14a14.5 14.5 0 0 1-3.859 8 10 10 0 0 0 9.949-9");
  path(globe, "M2 12h10.5");
  const stamp = part(root, "g");
  path(stamp, "m15.172 3.172 5.656 5.656");
  part(stamp, "circle", { cx: 18, cy: 6, r: 4 });
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.9;
    const free = attention(hold, click);
    const play = over * free;
    const raise = play * (ramp(beat, 0, .52) - ramp(beat, .76, .97));
    const thump = play * (pulse(beat, .8, .99, 1.26) - .42 * pulse(beat, 1.17, 1.38, 1.64));
    const recoil = play * (pulse(beat, .96, 1.27, 1.62) - .46 * pulse(beat, 1.49, 1.7, 1.9));
    const hop = (1 - hold) * (pulse(click, 0, .21, .52) - .43 * pulse(click, .43, .61, .88));
    const ring = (1 - hold) * (pulse(click, .08, .34, .64) - .42 * pulse(click, .53, .73, 1));
    const crush = hold + .83 * thump - .4 * ring;
    const brace = play * (pulse(beat, .12, .54, .91) - .72 * pulse((beat + .4) % 1.9, 0, .2, .66));
    const bow = 7.992 - (1.11 * x + .67 * near) * free - 1.77 * thump + 1.37 * recoil + 1.06 * brace + 1.54 * ring - 1.4 * hold;
    set(west, { d: bow === 7.992 ? "M12 22a14.48 14.48 0 0 1-4.008-10C7.993 9.136 9 5.258 11 2.05A10 10 0 0 0 12 22"
      : `M12 22C${bow + 1.43} 19.31 ${bow} 15.73 ${bow} 12C${bow} 9.136 9 5.258 11 2.05A10 10 0 0 0 12 22` });
    pose(stamp, { cx: 18, cy: 6, x: .54 * x * free + .36 * raise - .25 * crush + .65 * brace,
      y: (.45 * y - .6 * near) * free - 1.48 * raise + 1.56 * crush - 1.71 * hop,
      turn: (12 * x + 6 * y) * free - 11 * raise + 13 * play * pulse(beat, .44, .72, .99) + 8 * recoil + 15 * hop,
      sx: 1 + .073 * free * near + .065 * raise });
    pose(globe, { cy: 22, sy: 1 - .127 * crush, sx: 1 + .035 * crush,
      turn: -4.4 * recoil - 3.73 * brace + 2.61 * ring, x: -.74 * crush - .86 * free * near + .38 * brace, y: .89 * brace + .44 * recoil });
  };
};

// The short hand steals an hour before the world can turn to match.
export const GlobeClock: Drawing = root => {
  const globe = part(root, "g");
  path(globe, "M15.5 15.758A14.5 14.5 0 0 1 12.001 22 10 10 0 0 1 9.5 2.316");
  const latitude = path(globe, "");
  const east = path(globe, "");
  const clock = part(root, "g");
  part(clock, "circle", { cx: 17, cy: 7, r: 5 });
  const hands = path(clock, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 2.3;
    const free = attention(hold, click);
    const play = over * free;
    const tick = play * (ramp(beat, .05, .23) - ramp(beat, .56, 1.49) - .37 * pulse(beat, 1.42, 1.69, 1.91));
    const turn = play * (pulse(beat, .19, 1.22, 2.08) - .54 * pulse((beat + .49) % 2.3, 0, .32, .67));
    const catchUp = play * (pulse(beat, .34, 1.39, 2.03) - .42 * pulse((beat + .37) % 2.3, 0, .32, .74));
    const past = (1 - hold) * (pulse(click, 0, .18, .41) - .42 * pulse(click, .33, .48, .74));
    const swing = (1 - hold) * (pulse(click, .08, .35, .7) - .52 * pulse(click, .58, .76, 1));
    const wind = play * (pulse(beat, .19, .79, 1.08) - .84 * pulse(beat, .89, 1.26, 1.66)
      + .65 * pulse(beat, 1.77, 2.02, 2.29));
    const coast = play * pulse(beat, 1.06, 1.52, 1.99);
    const advance = 2.13 * turn + 1.68 * hold - 1.84 * swing + (.98 * x - .45 * near) * free;
    const longitude = 7.992 + advance;
    set(east, { d: advance === 0 ? "M21.678 14.5a10 10 0 0 1-9.677 7.5 14.48 14.48 0 0 1-4.009-10 16 16 0 0 1 .307-3"
      : `M21.678 14.5a10 10 0 0 1-9.677 7.5C${longitude + 1.43} 19.31 ${longitude} 15.73 ${longitude} 12q0-1.5 ${.307 - Math.max(0, advance) * .66}-3` });
    set(latitude, { d: `M2 12H${9.5 + Math.max(0, advance) * .7}` });
    const long = (-10 * hold + 26 * past + 14 * tick + 17 * x * free) * Math.PI / 180;
    const short = (Math.atan2(1, -.625) + (31 * tick + 34 * past + (18 * x + 12 * y) * free) * Math.PI / 180) * (1 - hold) + .25 * hold;
    const length = mix(Math.hypot(1, .625), 1.98, near * free + .72 * past) + .34 * hold;
    const minute = 1.7 + .56 * near * free + .15 * hold;
    set(hands, { d: `M${17 + minute * Math.sin(long)} ${7.2 - minute * Math.cos(long)}L17 7.2l${length * Math.sin(short)} ${-length * Math.cos(short)}` });
    pose(clock, { cx: 17, cy: 7, y: -.85 * tick - .62 * near * free + .42 * y * free - .85 * past - .59 * hold - .32 * wind - .29 * turn,
      x: .35 * x * free + .79 * turn + .48 * wind + .35 * hold + .55 * coast, sx: 1 + .069 * tick + .05 * hold });
    pose(globe, { turn: -4.12 * catchUp + 3.38 * wind + 3.82 * swing, x: -.86 * near * free - .6 * turn - .73 * tick - .53 * swing - 1.11 * coast,
      y: .71 * catchUp + .86 * near * free + .93 * wind + .4 * turn, sy: 1 - .066 * hold - .065 * wind - .09 * coast });
  };
};

// Open from the elbows so both strokes retain their angle at the pinch.
export const GlobeCode: Drawing = root => {
  const globe = part(root, "g");
  const meridian = path(globe, "");
  const latitude = path(globe, "");
  const left = path(root, "M15.5 10 13 7.5 15.5 5");
  const right = path(root, "M19.5 5 22 7.5 19.5 10");
  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.8;
    const free = attention(hold, click);
    const play = over * free;
    const open = play * (ramp(beat, 0, .36) - ramp(beat, .87, 1.09) - .56 * pulse(beat, 1.01, 1.14, 1.33));
    const late = play * (ramp(beat, .12, .51) - ramp(beat, 1.04, 1.28) - .55 * pulse(beat, 1.23, 1.36, 1.57));
    const listen = play * (pulse(beat, .33, .95, 1.38) - .79 * pulse(beat, 1.31, 1.56, 1.8));
    const flick = (1 - hold) * (pulse(click, 0, .2, .48) - .4 * pulse(click, .38, .54, .76));
    const sway = (1 - hold) * (pulse(click, .09, .34, .7) - .48 * pulse(click, .58, .76, 1));
    const look = free - .83 * play;
    const spreadLeft = (.69 * near - .62 * x) * look + 1.18 * open + 1.24 * flick - .74 * hold;
    const spreadRight = (.69 * near + .62 * x) * look + 1.12 * late + 1.17 * flick - .74 * hold;
    pose(left, { cx: 13, cy: 7.5, x: -spreadLeft, y: .58 * y * free - .57 * open - .74 * listen, sx: 1, sy: 1 + .18 * spreadLeft });
    pose(right, { cx: 22, cy: 7.5, x: spreadRight, y: .58 * y * free + .38 * late - .94 * listen, sx: 1, sy: 1 + .18 * spreadRight });
    const bend = 1.21 * listen + 1.21 * sway + (1.01 * x - .67 * near) * free + 1.56 * hold;
    const mid = 7.992 + bend;
    set(meridian, { d: bend === 0 ? "M15.861 14A14.5 14.5 0 0 1 12 22a14.48 14.48 0 0 1 0-20 10 10 0 1 0 9.888 11.5"
      : `M15.861 14A14.5 14.5 0 0 1 12 22C${mid + 1.43} 19.31 ${mid} 15.73 ${mid} 12S${mid + 1.43} 4.69 12 2a10 10 0 1 0 9.888 11.5` });
    set(latitude, { d: `M2 12H${10.5 + .59 * bend}` });
    pose(globe, { turn: -7.1 * listen + 2.54 * late - 3.14 * sway, x: -.59 * near * free - 1.04 * open - .79 * flick - .44 * listen,
      y: .98 * hold + .55 * near * free + .94 * late + 1.24 * listen + .49 * flick, sx: 1 - .09 * hold, sy: 1 - .08 * hold });
  };
};
