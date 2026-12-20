import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function loop(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function spring(hold: number, click: number, lag = 0) {
  return (1 - hold) * (pulse(click, lag, .18 + lag, .46 + lag)
    - .34 * pulse(click, .39 + lag, .55 + lag, .81 + lag));
}

export const Baby: Drawing = root => {
  const head = path(root, "");
  const eyes = [path(root, ""), path(root, "")];
  const smile = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const giggle = loop(over, hold, click);
    const hop = spring(hold, click);
    const bob = giggle * wave(t, .95);
    const tilt = giggle * wave(t, 1.9, -.1);
    const curl = 1.15 * near + 1.25 * bob + 1.65 * hop - 1.05 * hold;
    const lean = 1.3 * x + .8 * tilt;
    pose(root, { turn: 7 * x + 6 * tilt, y: .55 * y - .45 * bob + .6 * hold, sx: 1 + .05 * hold, sy: 1 - .12 * hold });
    set(head, {
      d: `M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3
      C14 ${3 - curl} ${15.5 + lean} ${4.1 - curl} ${15.5 + lean} ${5.5 - curl}
      c0 1.4 -.9 2.5 -2 2.5c-.8 0 -1.5 -.4 -1.5 -1` });
    const face = 1.1 * x + .55 * tilt;
    const level = .75 * y - .45 * bob + .4 * hold;
    eyes.forEach((eye, i) => {
      const shut = hold + giggle * ramp(wave(t, 1.9, -.13 * i), .82, 1);
      const cx = 9 + i * 6 + face;
      set(eye, { d: `M${cx - shut} ${12 + level}q${shut} ${-1.4 * shut} ${.01 + 2 * shut} 0` });
    });
    const laugh = giggle * (.5 + .5 * wave(t, .95, -.19)) + spring(hold, click, .09);
    const width = 2 + .55 * near + .9 * laugh - 1.55 * hold;
    const depth = .5 + 1.8 * laugh + .35 * near - .65 * hold;
    set(smile, { d: `M${12 + face - width} ${16 + level * .65 - laugh}q${width} ${2 * depth} ${2 * width} 0` });
  };
};

export const Backpack: Drawing = root => {
  const bag = part(root, "g");
  const handle = path(bag, "");
  path(bag, "M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z");
  const band = path(bag, "M8 10h8");
  const pocket = path(bag, "");
  const flap = path(bag, "M8 18h8");
  return ({ near, x, y, over, t, hold, click }) => {
    const run = loop(over, hold, click);
    const step = run * wave(t, .86);
    const sway = run * wave(t, 1.72, .08);
    const pop = spring(hold, click);
    const hitch = near - .55 * y * (1 - hold) + 1.05 * run * wave(t, .86, -.18) - .45 * hold;
    const reach = 2 * x + sway;
    pose(bag, {
      x: .55 * x, y: .7 * y + .55 * near - step + 1.25 * hold - .85 * pop,
      turn: 5 * x + 7 * sway, sx: 1 + .08 * hold, sy: 1 - .09 * near - .04 * hold
    });
    set(handle, { d: `M9 6L${9 + reach} ${4 - hitch}a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2L15 6` });
    const lift = .4 * near + 1.05 * run * wave(t, .86, -.28) - 1.1 * hold + 1.22 * pop;
    const span = 4 + .7 * hold - .36 * pop;
    set(pocket, { d: `M${12 - span} 22V${16 - lift}a2 2 0 0 1 2-2h${2 * span - 4}a2 2 0 0 1 2 2V22` });
    pose(flap, {
      y: -.52 * lift + .56 * run * wave(t, .86, -.45) - .55 * spring(hold, click, .1),
      turn: -8 * sway, cy: 18, sx: span / 4, sy: 1
    });
    pose(band, { x: .55 * x + .86 * sway, y: -.48 * lift, cy: 10, turn: -3 * x + 3 * step, sx: 1 - .16 * near, sy: 1 });
  };
};

export const Bacon: Drawing = root => {
  const rind = path(root, "");
  const stripe = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const heat = loop(over, hold, click);
    const snap = spring(hold, click);
    pose(root, {
      x: .6 * x, y: .6 * y, turn: 4 * (x + y) + 5 * heat * wave(t, 1.65),
      sx: 1 - .07 * near - .05 * snap
    });
    // A cross section of the strip has constant x - y. Move both edges together.
    const point = (a: number, b: number, side: number) => {
      const u = (a - b) / 14;
      const end = u * u;
      const curl = end * (.9 * near + u * (.36 * near + .55 * (x - y))) * (1 - hold);
      const ripple = heat * (1.38 + .46 * end) * wave(t, 1.65, -.69 * u - (side ? 0 : .054));
      const straighten = (23 + 7 * side - a - b) / 2;
      const bend = ripple + curl + .62 * hold * straighten - snap * (.95 * straighten + .8 * Math.cos(2 * Math.PI * u));
      return `${a + bend} ${b + bend}`;
    };
    const edge = (s: number) => {
      const p = (a: number, b: number) => s < 0 ? point(a, b, s) : point(24 - a, 24 - b, s);
      return `${p(2.795, 16.804)}C${p(2.006, 16.014)} ${p(1.705, 14.786)} ${p(2.353, 13.876)}
        C${p(4.286, 11.163)} ${p(6.767, 12.826)} ${p(8.498, 8.498)}
        C${p(10.366, 3.828)} ${p(13.106, 6.132)} ${p(15.09, 2.391)}
        C${p(15.308, 1.979)} ${p(15.87, 1.861)} ${p(16.2, 2.191)}`;
    };
    set(rind, { d: `M${edge(-1)}L${edge(1)}Z` });
    const p = (a: number, b: number) => point(a, b, 0);
    set(stripe, {
      d: `M${p(4.5, 18.5)}C${p(6.5, 13.5)} ${p(9.5, 16.5)} ${p(11.5, 11.5)}
      C${p(13.5, 6.5)} ${p(16.5, 9.5)} ${p(18.5, 4.5)}`
    });
  };
};

export const Balcony: Drawing = root => {
  const arch = path(root, "");
  const rail = path(root, "");
  const base = path(root, "");
  const bars = [8, 12, 16].map(foot => ({ foot, bar: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const song = loop(over, hold, click);
    const fan = song * wave(t, 2.1);
    const rise = spring(hold, click);
    const center = 12 + 1.45 * x + 1.65 * fan;
    const sill = 8 - 1.28 * near + .48 * y - 1.2 * song * wave(t, 1.05) + 3 * hold - 1.55 * rise;
    const span = 6 + 1.1 * near + 1.25 * song * wave(t, 1.05, -.19) + rise;
    const height = 6 - .5 * near - 1.35 * hold + .6 * fan;
    const tilt = .11 * x + .17 * song * wave(t, 2.1, -.18);
    const sag = 1.8 * hold - rise + .75 * song * wave(t, 1.05, -.32);
    const level = (a: number) => 15 + .65 * y + tilt * (a - 12) + sag * (1 - ((a - 12) / 9) ** 2);
    const left = center - span, right = center + span;
    set(arch, { d: `M6 ${level(6)}L${left} ${sill}A${span} ${height} 0 0 1 ${right} ${sill}L18 ${level(18)}M${left} ${sill}h${span * 2}` });
    set(rail, { d: `M3 ${level(3)}Q12 ${15 + .65 * y + 2 * sag} 21 ${level(21)}` });
    set(base, { d: `M4 ${level(4)}V20a2 2 0 0 0 2 2H18a2 2 0 0 0 2-2V${level(20)}` });
    bars.forEach(({ foot, bar }, i) => {
      const top = foot + .45 * x + song * wave(t, 1.05, -.14 * i) + 1.1 * spring(hold, click, .06 * i);
      const stem = i === 1 ? `M${center} ${sill}L` : "M";
      set(bar, { d: `${stem}${top} ${level(top)}L${foot} 22` });
    });
  };
};

export const Balloon: Drawing = root => {
  const rubber = part(root, "g");
  const skin = path(rubber, "");
  const shine = path(rubber, "M12 6a2 2 0 0 1 2 2");
  const string = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const drift = loop(over, hold, click);
    const lift = spring(hold, click);
    const sway = drift * wave(t, 2.4);
    const bob = drift * wave(t, 1.2, -.1);
    const knot = 12 + 2 * x + 2.2 * sway;
    const level = 16 + .95 * y - 1.35 * bob + 1.15 * hold - 2.25 * lift;
    const tail = 17 - 3.5 * near + .5 * x + 3.8 * drift * wave(t, 2.4, -.3) - 4.3 * spring(hold, click, .09);
    const bend = 2.1 * drift * wave(t, 1.2, -.22) + 2.7 * lift;
    const radius = 6 + 1.45 * hold - .65 * lift;
    const shoulder = 8 + .85 * near + .4 * bob + 1.05 * hold;
    const crown = 6 - .6 * near - .35 * hold;
    const taper = 2.5 + 1.7 * hold - .65 * lift;
    pose(rubber, { cy: 16, x: knot - 12, y: level - 16, turn: 8 * x + 9 * sway });
    set(skin, {
      d: `M${12 + radius} ${shoulder}C${12 + radius} ${8 + shoulder / 2} ${12 + taper} 16 12 16
      S${12 - radius} ${8 + shoulder / 2} ${12 - radius} ${shoulder}a${radius} ${crown} 0 0 1 ${2 * radius} 0`
    });
    pose(shine, { cy: 8, turn: 26 * drift * wave(t, 2.4, -.17) - 15 * x - 25 * lift, y: shoulder - 8 + .45 * bob });
    const mid = (level + 22) / 2;
    const segment = (22 - level) / 6;
    // Both curves share the middle tangent, which turns vertical as the tail crosses the knot.
    const center = (knot + tail) / 2 + bend;
    const pull = Math.max(near, drift, Math.abs(lift));
    const lead = segment * (1 - .65 * pull);
    const dx = (tail - knot) * (.1 - .035 * pull);
    const dy = .34 * segment * pull;
    set(string, {
      d: `M${knot} ${level}V${level + lead}
      C${knot} ${mid - .895 * segment - 2 * dy} ${center - 3.21 * dx} ${mid - 3.21 * dy} ${center - dx} ${mid - dy}
      L${center + dx} ${mid + dy}
      C${center + 3.21 * dx} ${mid + 3.21 * dy} ${tail} ${mid + .895 * segment + 2 * dy} ${tail} ${22 - lead}V22`
    });
  };
};

export const Ban: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const sash = path(root, "M4.929 4.929 19.07 19.071");
  return ({ near, x, y, over, t, hold, click }) => {
    const guard = loop(over, hold, click);
    const block = spring(hold, click);
    const arm = guard * Math.tanh(1.85 * wave(t, 1.8));
    const brace = guard * wave(t, .9, -.17);
    const jolt = spring(hold, click, .08);
    pose(root, {
      x: .8 * x + .48 * arm + .65 * jolt, y: .8 * y - .55 * brace,
      sx: 1 - .04 * near + .06 * hold - .055 * brace, sy: 1 - .04 * near - .14 * hold + .05 * brace - .09 * jolt
    });
    pose(sash, { turn: -5 * near + 5 * (y - x) * (1 - block) + 20 * arm - 11 * hold - 34 * block });
  };
};

export const Banana: Drawing = root => {
  const fruit = path(root, "");
  const peel = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = loop(over, hold, click);
    const rock = play * wave(t, 2);
    const slip = spring(hold, click);
    const nod = play * wave(t, 1, -.17);
    const tip = 13 - 2 * near + 2 * x - 2.6 * nod + 2 * hold - 2 * slip;
    const bow = .9 * near + 1.25 * rock - .95 * hold + 1.25 * slip;
    const tuck = 2.65 * hold - 1.1 * slip;
    pose(root, {
      x: .5 * x + rock + slip, y: .7 * y + .9 * hold - .75 * slip,
      turn: 5 * x + 11 * rock - 6 * slip, sx: 1 - .09 * near
    });
    set(fruit, {
      d: `M5.15 17.89C10.67 16.37 ${13.8 + bow} ${11 + .35 * tuck} ${12.15 + .45 * (tip - 13)} ${5.89 + .8 * tuck}
      C${tip - 1.45} ${4 + tuck} ${tip - 1.5} ${2 + tuck} ${tip} ${2 + tuck}
      C${tip + 3.22} ${2 + tuck} ${18 + bow} ${7.5 + .7 * tuck} ${18 + bow} ${10 + .55 * tuck}
      C${18 + bow} ${16.5 + .5 * tuck} 13.8 22 7.51 22C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11`
    });
    const flap = play * wave(t, 1, -.33);
    const flick = spring(hold, click, .095);
    const end = 20 - 2.65 * flap - 4.8 * flick + 1.1 * hold;
    set(peel, {
      d: `M4 ${13 - 2.5 * flap + 1.25 * y * (1 - hold - play) - 3 * flick - .65 * hold}C7.5 ${11 - flap} 12 11 14 15
      A5.5 5.5 0 0 1 22 ${end}`
    });
  };
};

export const Bandage: Drawing = root => {
  const pad = path(root, "M6 6H18V18H6Z");
  const ends = [path(root, ""), path(root, "")];
  const pores = [[10, 10], [14, 10], [14, 14], [10, 14]].map(([cx, cy]) => ({ cx, cy, dot: path(root, `M${cx} ${cy + .01}h.01`) }));
  return ({ near, x, y, over, t, hold, click }) => {
    const flex = loop(over, hold, click);
    const stretch = spring(hold, click);
    const arc = flex * wave(t, 2.2);
    const middle = .9 * y - .85 * near - 1.55 * arc + 1.8 * hold - 1.2 * stretch;
    pose(root, { turn: 5 * x + 4 * flex * wave(t, 2.2, -.25), sx: 1 - .05 * near + .1 * hold, sy: 1 - .23 * hold });
    pose(pad, { y: middle });
    ends.forEach((end, i) => {
      const side = 2 * i - 1;
      const seam = 12 + side * 6;
      const drop = 1.65 * near * (1 - hold) + .85 * side * x * (1 - hold) + 2 * arc
        + 2.1 * flex * wave(t, 1.1, .5 * i - .2) + 2 * spring(hold, click, .09 * i);
      set(end, {
        d: `M${seam} ${6 + middle}c${side} 0 ${side} ${drop} ${2 * side} ${drop}
        a2 2 0 0 ${i} ${2 * side} 2v8a2 2 0 0 ${i} ${-2 * side} 2c${-side} 0 ${-side} ${-drop} ${-2 * side} ${-drop}`
      });
    });
    pores.forEach(({ dot, cx, cy }, i) => {
      const breath = flex * wave(t, 2.2, -i * .25);
      const pop = spring(hold, click, .055 * i);
      const radius = 1 - .12 * near + .19 * flex + .24 * breath + .12 * hold + .47 * pop;
      pose(dot, { cx, cy, y: middle, sx: radius });
    });
  };
};

export const Barcode: Drawing = root => {
  const bars = [3, 8, 12, 17, 21].map(a => ({ a, line: path(root, "") }));
  return ({ near, x, y, over, t, hold, click }) => {
    const sweep = loop(over, hold, click);
    bars.forEach(({ a, line }, i) => {
      const side = (a - 12) / 9;
      const ripple = spring(hold, click, i * .045);
      const lean = (.95 * x + .8 * side * near) * (1 - hold - sweep) + 2.15 * sweep * wave(t, 1.7, -.062 * i);
      const center = a - 1.55 * side * hold + 1.35 * side * ripple + .55 * x + .65 * sweep * x;
      const dip = sweep * wave(t, 1.7, -.14 * i - .23);
      const top = 5 + 1.5 * near + 1.15 * y + 2.5 * dip - 2.95 * ripple - 2 * hold;
      const foot = 19 - .8 * near + 1.15 * y + 1.65 * sweep * wave(t, 1.7, -.14 * i - .42) + 1.7 * ripple + 1.3 * hold;
      set(line, { d: `M${center + lean * (12 - top) / 7} ${top}L${center - lean * (foot - 12) / 7} ${foot}` });
    });
  };
};

export const Barrel: Drawing = root => {
  const wall = path(root, "");
  const staves = path(root, "");
  const hoops = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const slosh = loop(over, hold, click);
    const swell = slosh * wave(t, 2);
    const knock = spring(hold, click);
    const width = 1 + .09 * near * (1 - hold) + .18 * swell + .12 * hold - .12 * knock;
    const height = 1 - .08 * near * (1 - hold) - .12 * hold - .08 * swell + .06 * knock;
    const curve = 1 + .08 * near + .4 * slosh * wave(t, 2, -.08) + .5 * hold;
    pose(root, {
      x: .55 * x, y: .65 * y + 1.2 * hold, turn: 5 * x + 7 * slosh * wave(t, 2, -.27) + 4 * knock
    });
    const top = 12 - 10 * height;
    const corner = `a${2 * width} ${2 * height} 0 0 0`;
    const sideArc = `a${19 * width} ${19 * height} 0 0 0 0`;
    set(wall, {
      d: `M${12 - 4 * width} ${top}${corner} ${-1.77 * width} ${1.06 * height}
      ${sideArc} ${17.88 * height}${corner} ${1.77 * width} ${1.06 * height}h${8 * width}
      ${corner} ${1.77 * width} ${-1.06 * height}${sideArc} ${-17.88 * height}
      ${corner} ${-1.77 * width} ${-1.06 * height}Z`
    });
    const staveArc = `a${34.5 * curve * width} ${34.5 * height} 0 0`;
    set(staves, {
      d: `M${12 - 1.5 * width} ${top}${staveArc} 0 0 ${20 * height}
      M${12 + 1.5 * width} ${top}${staveArc} 1 0 ${20 * height}`
    });
    hoops.forEach((hoop, i) => {
      const side = 2 * i - 1;
      const jostle = spring(hold, click, .13 * i);
      const offset = side * (5 - 1.35 * near + 1.63 * slosh * wave(t, 2, -.225) - 1.15 * hold + 2.12 * jostle) + .64 * y;
      // Meet the circular wall even as the hoop rides up the shoulder.
      const span = width * (Math.sqrt(19 ** 2 - offset ** 2) - 11);
      set(hoop, { d: `M${12 - span} ${12 + offset * height}h${2 * span}` });
    });
  };
};
