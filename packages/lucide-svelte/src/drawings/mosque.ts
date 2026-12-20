import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function hover(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const Mosque: Drawing = root => {
  const moon = path(root, "M12.268 2a2 2 0 0 0 3.465 2");
  const pole = path(root, "");
  const door = path(root, "");
  const dome = path(root, "M21 13c-.662-1.497-1.666-2.753-2.9-3.63C16.825 8.47 15.422 8 14 8s-2.826.47-4.1 1.37C8.668 10.248 7.663 11.504 7 13z");
  const ledge = path(root, "");
  const tower = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const lift = (1 - hold) * pulse(click, 0, .2, .52);
    const nod = (1 - hold) * pulse(click, .16, .44, .9);
    const eaves = 13 - .89 * near + .31 * y - .95 * h * wave(t, 2, -.35) + 1.42 * hold - .66 * lift;
    const swell = .91 * near - .19 * y + h * (1.27 * wave(t, 2, -.14) - .65) - 1.55 * hold + .76 * lift;
    const lean = 1.04 * x + 1.35 * h * wave(t, 2, .08) + .68 * lift;
    const perch = 5 - .46 * swell + .78 * hold - .5 * lift + .42 * nod;
    pose(moon, { cx: 14, cy: 5, x: lean, y: perch - 5, turn: -37 * near + 13 * x + 38 * h * wave(t, 2, .43) + 69 * hold - 34 * lift });
    set(pole, { d: `M${14 + lean} ${perch}L14 ${8 - swell}` });
    pose(dome, { cy: 13, y: eaves - 13, sx: 1, sy: (eaves - 8 + swell) / 5 });
    const arch = 19 - .51 * near - 1.12 * h * wave(t, 2, -.46) - lift + 1.18 * nod + 1.2 * hold;
    const opening = 2 + .42 * near + .38 * h * wave(t, 1, -.15) - .48 * hold + .42 * lift;
    set(door, { d: `M${14 + opening} 22V${arch}a${opening} 2 0 0 0${-2 * opening} 0V22` });
    const reach = 1.05 * near + .32 * y + 1.82 * h * wave(t, 2, -.37) + 1.13 * hold - .92 * nod;
    const tip = 5 + .78 * x + .88 * h * wave(t, 2, -.27);
    const wall = 3 - .7 * near + .64 * h * wave(t, 2, -.52) + .8 * hold;
    set(ledge, { d: `M${wall} ${9 + .77 * reach}H7` });
    set(tower, { d: `M7 22V${6 + reach}q0-2.5 ${tip - 7}-4Q${wall} ${3.5 + reach} ${wall} ${6 + reach}V20a2 2 0 0 0 2 2H19a2 2 0 0 0 2-2V${eaves}` });
  };
};

export const Mouse: Drawing = root => {
  const shell = path(root, "");
  const wheel = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const flick = (1 - hold) * pulse(click, 0, .17, .46);
    const perk = (1 - hold) * (pulse(click, .04, .29, .57) - .43 * pulse(click, .51, .68, 1));
    const sniff = h * wave(t, .87, -.31);
    const roll = h * wave(t, 1.74, .02);
    const back = h * wave(t, 1.74, -.14);
    const nose = 12 + 1.25 * x + .93 * sniff - .95 * perk;
    const top = 2 + .65 * near + .45 * y + .95 * back + .45 * sniff + 1.95 * hold - 1.42 * perk;
    const width = 7 + .7 * near + .87 * back - .42 * hold - 1.24 * perk;
    const l = 12 - width, r = 12 + width;
    set(shell, { d: `M${nose} ${top}C${nose + 3.87} ${top} ${r} ${top + 3.13} ${r} ${top + 7}V15C${r} 18.87 15.87 22 12 22S${l} 18.87 ${l} 15V${top + 7}C${l} ${top + 3.13} ${nose - 3.87} ${top} ${nose} ${top}Z` });
    const start = top + 4 + (2.45 * near + .61 * y) * (1 - hold) + 2.32 * roll - (.87 + 1.99 * near) * flick;
    set(wheel, { d: `M${nose} ${start}l${-.64 * x + .58 * sniff + 1.3 * flick} ${4 - 1.05 * hold + .86 * roll + 1.6 * flick}` });
  };
};

export const Mouth: Drawing = root => {
  const lips = path(root, "");
  const seam = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const parting = (1 - hold) * pulse(click, 0, .19, .53);
    const curl = (1 - hold) * pulse(click, .09, .35, .79);
    const bow = 7.516 - 1.58 * near + .52 * y - 1.51 * h * wave(t, 1.8) + 2.92 * hold - 1.94 * parting;
    const chin = 18 + .7 * near + 1.86 * h * wave(t, 1.8, -.21) - 3.18 * hold + 2.45 * parting;
    const tilt = .8 * x + .81 * h * wave(t, .9);
    const left = 12 + tilt - 1.95 * curl, right = 12 - tilt - 1.95 * curl;
    const peak = 12 + 1.28 * x + 1.3 * h * wave(t, 1.8, .27);
    const tuck = 1.05 * hold + .46 * parting;
    pose(root, { sx: 1 - .1 * tuck, sy: 1 });
    set(lips, { d: `M2.15 ${left + .528}C6.65 ${chin + 1.83} 17.35 ${chin + 1.83} 21.85 ${right + .528}a1 1 0 0 0-.308-1.368L${peak + 4.063} ${bow}a2.6 2.6 0 0 0-3.373.208a1 1 0 0 1-1.38 0a2.62 2.62 0 0 0-3.373-.208L2.457 ${left - .841}a1 1 0 0 0-.307 1.369Z` });
    const ripple = 1.85 * h * wave(t, 1.8, -.39) + 1.2 * curl;
    const mid = 13.333 + .3 * y - .91 * hold + .58 * parting;
    set(seam, { d: `M2 ${left}C8.6 ${mid + ripple} 15.4 ${mid - ripple} 22 ${right}a1 1 0 0 0-1-1` });
  };
};

export const Newspaper: Drawing = root => {
  const page = path(root, "");
  const headline = part(root, "rect", { rx: 1, height: 4 });
  const first = path(root, "");
  const last = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const spring = (1 - hold) * (pulse(click, 0, .2, .48) - .38 * pulse(click, .43, .61, .94));
    const bump = (1 - hold) * pulse(click, .12, .37, .82);
    const curl = 1.48 * near + .4 * x + 1.69 * h * wave(t, 2) - 1.8 * hold + 1.95 * spring;
    const lip = 9 - 1.7 * near + .82 * y - 2.34 * h * wave(t, 2, .09) + 6 * hold - 3.02 * spring;
    const spine = 6 + .52 * curl;
    const side = 2 + .48 * curl;
    const corner = 2 - .51 * near - .81 * h * wave(t, 2, -.1) + .51 * hold - .62 * bump;
    set(page, { d: `M4 22H20a2 2 0 0 0 2-2V${corner + 2}a2 2 0 0 0-2-2L${spine + 2} ${corner}a2 2 0 0 0-2 2V20C${spine} 22.67 2 22.67 2 20Q2 ${lip + 4} ${side} ${lip + 2}q0-2 2-2H${spine}` });
    const rise = .35 * near + 1.04 * h * wave(t, 2, -.16) + 1.08 * bump;
    const inset = 10 + .52 * curl;
    set(headline, { x: inset, y: 6 - rise, width: 18 - inset + .42 * x + .57 * hold + .57 * bump });
    const print = h * wave(t, 2, -.3);
    const trail = h * wave(t, 2, -.46);
    set(first, { d: `M${inset} ${14 - .48 * rise}L${18 + 1.53 * print + hold} ${14 - .62 * print}` });
    set(last, { d: `M${inset} 18L${15 + 1.12 * near + 2.53 * trail + 2 * hold + 2.47 * bump} ${18 - .79 * trail}` });
  };
};

export const Nfc: Drawing = root => {
  const rings = [[6, 3.68, 7.43], [9.46, 5.79, 11.76], [12.91, 7.9, 15.91], [16.37, 10, 20.16]]
    .map(([start, half, radius]) => ({ arc: path(root, ""), start, half, radius }));
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    rings.forEach(({ arc, start, half, radius }, i) => {
      const delay = .054 * i;
      const fan = (1 - hold) * (pulse(click, delay, .16 + delay, .51 + delay) - .3 * pulse(click, .48 + delay, .67 + delay, 1));
      const ripple = h * wave(t, 1.6, .09 - .144 * i);
      const fade = h * (.5 - .5 * wave(t, 1.6, -.04 - .144 * i));
      const offset = .84 * x + (.53 - .08 * i) * near + .86 * ripple + (1.02 - .64 * i) * hold + (1.07 * i - 1.32) * fan;
      const length = half + (1.78 - .66 * i) * near + (1.11 - .16 * i) * ripple - (1.15 + .39 * i) * hold + (1.81 - .46 * i) * fan;
      const center = 12 + (.92 - .21 * i) * y;
      set(arc, { d: `M${start + offset} ${center - length}a${radius} ${radius * length / half} 0 0 1 0 ${2 * length}`, opacity: 1 - .53 * fade });
    });
  };
};

export const Omega: Drawing = root => {
  const shoe = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const swing = (1 - hold) * (pulse(click, 0, .21, .49) - .62 * pulse(click, .41, .63, .95));
    const clack = (1 - hold) * pulse(click, .13, .36, .68);
    const rock = wave(t, 1.72);
    const tap = h * wave(t, .86, -.04);
    const angle = (7.7 * near + 3.2 * x) * (1 - hold) + h * (10.8 * rock - 6.8) - 18 * swing;
    pose(shoe, { turn: angle, cx: 12, cy: 8, y: .66 * y - .64 * tap - 1.08 * near + 1.54 * hold - .83 * clack });
    const left = 2.72 * h * Math.max(0, wave(t, 1.72, -.11)) + 2.16 * clack;
    const right = 2.72 * h * Math.max(0, -wave(t, 1.72, -.11)) + 1.75 * clack;
    const flat = 1.07 * hold;
    set(shoe, { d: `M${3 - flat} ${20 + left}L7.5 20a.5.5 0 0 0 .5-.5v-.282a.52.52 0 0 0-.247-.437A8 ${8 - 1.64 * hold} 0 1 1 16.247 18.78a.52.52 0 0 0-.247.438v.282a.5.5 0 0 0 .5.5L${21 + flat} ${20 + right}` });
  };
};

export const Opacity: Drawing = root => {
  const edge = path(root, "");
  const holes = [[3,6],[6,3],[3,12],[6,9],[9,6],[12,3],[3,18],[6,15],[9,12],[12,9],[15,6],[18,3]]
    .map(([u,v]) => ({ dot: path(root, `M${u} ${v}h.01`), u, v }));
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const snap = (1 - hold) * pulse(click, .1, .34, .8);
    const tug = .6 * near + .9 * h * wave(t, 1.86, -.36) - 2.17 * hold + .64 * snap;
    const billow = .87 * h * wave(t, 1.86, -.58) - .74 * hold;
    const weight = 1 + .215 * tug + .245 * hold;
    const r = 2 / weight;
    const hemEnd = (6 - tug) / weight;
    const edgeX = (21 + billow) / weight;
    set(edge, { d: `M${(21 + .46 * x) / weight} ${hemEnd}L${edgeX} ${edgeX - r}a${r} ${r} 0 0 1 ${-r} ${r}L${hemEnd} ${(21 + .46 * y) / weight}` });
    pose(edge, { cx: 0, cy: 0, sx: weight });
    for (const { dot, u, v } of holes) {
      const row = (u + v - 9) / 6;
      const delay = row * .074 + .003 * u;
      const pop = (1 - hold) * (pulse(click, delay, .16 + delay, .51 + delay) - .23 * pulse(click, .5 + delay, .66 + delay, 1));
      const breeze = wave(t, 1.86, .06 - row * .22 - u * .009);
      const fade = (.56 - .24 * row) * (near - h) + h * (.29 + .29 * breeze);
      const drift = (.72 - .36 * row) * near + .87 * h * wave(t, 1.86, .09 - row * .055) - .64 * pop - .56 * hold;
      // Keep the two end dots clear of the hem as the fabric billows.
      const hem = .5 * (near + h) + .5 * snap;
      pose(dot, { cx: u, cy: v, sx: 1 + .425 * pop - .29 * fade * (1 - hold) - .125 * hold,
        x: drift + .68 * x - (u === 18 ? hem : 0), y: drift + .68 * y - (v === 18 ? hem : 0) });
      set(dot, { opacity: (1 - .24 * hold) * (1 - fade * (1 - Math.max(0, pop)) * (1 - hold)) });
    }
  };
};

export const Parentheses: Drawing = root => {
  const doors = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    doors.forEach((door, i) => {
      const side = i ? 1 : -1;
      const delay = .053 * i;
      const clap = (1 - hold) * (pulse(click, delay, .22 + delay, .48 + delay) - .44 * pulse(click, .43 + delay, .61 + delay, .94 + delay));
      const phase = t / 2.14 - .136 * i;
      const flap = h * (1.96 * wave(phase, .5) + 1.05 * wave(phase, 1, -.04));
      const tail = h * wave(phase, .5, -.14);
      const swing = (i ? .58 : 1.78) * near + flap - 2.62 * hold + 3.29 * clap;
      const outer = 12 + side * (8 - .68 * swing + .53 * tail) + .73 * x;
      const inner = 12 + side * (4 - .48 * swing) + .43 * x;
      const top = 3 + .71 * y + .43 * swing - .47 * tail;
      const low = 21 + .71 * y - .32 * swing + .89 * tail;
      const lintel = inner + side * .66 * tail;
      const foot = inner - side * .68 * tail;
      const bow = side * (.61 * near + .57 * tail + .95 * hold);
      set(door, { d: `M${lintel} ${top}C${lintel + bow} ${top} ${outer} 6 ${outer} 12S${foot + bow} ${low} ${foot} ${low}` });
    });
  };
};

export const Phi: Drawing = root => {
  const stem = path(root, "M12 2v20");
  const ring = part(root, "ellipse", { cx: 12, cy: 12 });
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const whirl = (1 - hold) * (pulse(click, 0, .2, .47) - .3 * pulse(click, .41, .56, .75) + .38 * pulse(click, .69, .81, 1));
    const wobble = (1 - hold) * (pulse(click, .06, .26, .54) - .7 * pulse(click, .46, .68, 1));
    const spin = wave(t, .94);
    const width = 7 - 2.48 * near + h * (1.94 * spin + .7) - (3.68 - 2.48 * near) * hold + (1.42 + 2.48 * near) * whirl;
    const axis = 7.2 * x + 5.68 * near + h * (10.8 * wave(t, 1.88, -.1) - 5) - 16 * wobble;
    pose(stem, { turn: axis });
    set(ring, { rx: width, ry: 7 + .87 * h * wave(t, .94, -.23) - 1.37 * hold + .87 * wobble });
    pose(ring, { turn: axis + 6 * h * wave(t, .94, .17), y: .78 * y + .67 * h * wave(t, 1.88, .19) });
  };
};

export const Pickaxe: Drawing = root => {
  const handle = path(root, "");
  const left = path(root, "M15.973 4.027A13 13 0 0 0 5.902 2.373c-1.398.342-1.092 2.158.277 2.601a19.9 19.9 0 0 1 5.822 3.024");
  const right = path(root, "M16.001 11.999a19.9 19.9 0 0 1 3.024 5.824c.444 1.369 2.26 1.676 2.603.278A13 13 0 0 0 20 8.069");
  path(root, "M18.352 3.352a1.205 1.205 0 0 0-1.704 0l-5.296 5.296a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l5.296-5.296a1.205 1.205 0 0 0 0-1.704z");
  return ({ near, x, y, over, hold, t, click }) => {
    const h = hover(over, hold, click);
    const rebound = (1 - hold) * (pulse(click, 0, .21, .49) - .46 * pulse(click, .41, .61, .91));
    const shake = (1 - hold) * pulse(click, .09, .35, 1) * wave(click, .27);
    const beat = t / 1.83;
    const strike = h * (.62 + .78 * wave(beat, 1, -.21) - .29 * wave(beat, .5, -.05));
    const follow = h * wave(beat, 1, -.32);
    const ring = h * wave(beat, .25, .17) * (.61 + .39 * wave(beat, 1, -.29)) + shake;
    const turn = -10 * near + 3.8 * x + 15 * strike + (13 + 10 * near) * hold - 12.8 * rebound;
    pose(root, { turn, x: .33 * x + .083 * Math.min(turn, 0), y: .47 * y + .1 * Math.max(turn, 0) + .57 * strike - .64 * rebound });
    const whip = 1.62 * (follow - strike + .63 * h) + 1.14 * shake - .92 * hold;
    set(handle, { d: `M14 13Q10 17 ${5.619 + whip} ${21.38 + whip}a1 1 0 0 1-3.001-3Q7 14 11 9.999` });
    pose(left, { cx: 14, cy: 6, turn: -7.45 * ring });
    pose(right, { cx: 18, cy: 10, turn: 7.45 * ring });
  };
};
