import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function looping(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

export const Shirt: Drawing = root => {
  const cloth = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const flap = (1 - hold) * (pulse(click, 0, .19, .49) + .38 * pulse(click, .48, .63, .93));
    const shrug = 1.65 * h * wave(t, 1.75) + .65 * x * (1 - hold);
    const sway = 1.85 * h * wave(t, 1.75, -.2) + .85 * x * (1 - hold);
    const neck = 2 - .8 * near + .35 * y + 2 * hold + h * (.55 + wave(t, .875, -.13));
    const dip = 4 - 1.35 * near + 1.2 * h * wave(t, .875, -.24) + 1.35 * flap;
    const shoulder = neck + 1.46 + .95 * near - .75 * hold - 1.15 * flap;
    const left = shoulder - shrug, right = shoulder + shrug;
    const sleeve = 3.47 - 1.3 * flap;
    const waist = 1.4 * hold;
    const tuck = 2.35 * hold - .55 * flap;
    const hem = 20 - near + .45 * y - 2.3 * hold + .65 * h * wave(t, .875);
    set(cloth, { d: `M${20.38-tuck} ${right} L16 ${neck} a4 ${dip} 0 0 1-8 0
      L${3.62+tuck} ${left} a2 2 0 0 0-1.34 2.23 l${.58-1.28*flap} ${sleeve}
      a1 1 0 0 0 .99 .84 H${6+waist} L${6+waist+sway} ${hem}
      c0 1.1 .9 2 2 2 h${8-2*waist} a2 2 0 0 0 2-2 L${18-waist} ${right+3.07+sleeve}
      H${20.15-tuck+1.28*flap} a1 1 0 0 0 .99-.84 L${21.72-tuck} ${right+2.23}
      a2 2 0 0 0-1.34-2.23` });
  };
};

export const Sigma: Drawing = root => {
  const ledger = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const fan = (1 - hold) * (pulse(click, 0, .2, .5) + .32 * pulse(click, .48, .64, .94));
    const fold = .75 * near + 1.25 * hold + h * (1.45 * wave(t, 1.6) - .45) - 2.1 * fan;
    const tip = 10.6 + 2.55 * near + .85 * x + 2.35 * h * wave(t, 1.6, -.13) - 1.75 * hold - 2.65 * fan;
    const high = 4 + fold + .6 * y;
    const low = 20 - fold + .6 * y;
    const middle = 12 + .8 * y + .8 * h * wave(t, 1.6, .2);
    const reach = 17 + 1.2 * near - 2.25 * hold + 1.55 * h * wave(t, 1.6, -.19) + 1.6 * fan;
    const hook = 2 - .65 * hold + .3 * h * wave(t, 1.6, .13);
    set(ledger, { d: `M${reach+1} ${high+1+hook} v${-hook} a1 1 0 0 0-1-1 H6.5
      a.5 .5 0 0 0-.4 .8 L${tip} ${middle-1.2} a2 2 0 0 1 0 2.4
      L6.1 ${low-.8} a.5 .5 0 0 0 .4 .8 H${reach} a1 1 0 0 0 1-1 v${-hook}` });
  };
};

export const Signal: Drawing = root => {
  const choir = [0, 1, 2, 3, 4].map(() => path(root, ""));
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    // Lift whole notes so the four measured lengths never change.
    choir.forEach((bar, i) => {
      const delay = i === 4 ? 0 : .055 * (i + 1);
      const jump = (1 - hold) * (pulse(click, delay, delay+.17, delay+(i === 4 ? .64 : .43)) + .28 * pulse(click, .62, .73, .98));
      const beat = wave(t, 1.95, .14 - .155 * i);
      const rise = i === 4 ? 1.35 * Math.tanh(2.7 * beat) : 1.8 * beat + .55 * wave(t, .65, -.1 * i);
      const foot = 20 - 1.55 * near + .5 * y + 2.85 * hold - h * rise - (i === 4 ? 1.8 : 2.85) * jump;
      const lean = .85 * x + h * (1.15 * wave(t, 1.95, -.12 * i) + .55 * wave(t, .65, -.12 * i + .16)) - 1.3 * hold;
      const start = 2 + i * 5 - .25 * x;
      set(bar, { d: i ? `M${start} ${foot} l${lean} ${-4*i}` : `M${start} ${foot}h.01` });
      if (!i) pose(bar, { cx: start, cy: foot, sx: 1 + .2 * near + .15 * h * wave(t, .65) - .17 * hold + .12 * jump });
    });
  };
};

export const Siren: Drawing = root => {
  const lamp = part(root, "g");
  path(lamp, "M7 18v-6a5 5 0 1 1 10 0v6");
  const wire = path(lamp, "");
  path(root, "M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z");
  const rays = [[3, 12, -1, 0], [5.636, 5.636, -.707, -.707], [12, 3, 0, -1],
    [18, 5, .5, -.5], [21, 12, 1, 0]].map(([cx, cy, dx, dy]) => ({ ray: path(root, ""), cx, cy, dx, dy }));
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const burst = (1 - hold) * (pulse(click, 0, .16, .48) + .4 * pulse(click, .42, .6, .92));
    const ring = (1 - hold) * (pulse(click, 0, .17, .37) - .7 * pulse(click, .32, .5, .72) + .26 * pulse(click, .68, .79, 1));
    const lean = 1.25 * near + 1.05 * x + 2.25 * h * wave(t, 1.7) - 1.25 * hold + 2 * ring;
    const drop = .8 * near + .6 * y + 2.65 * hold + .85 * h * wave(t, .85, -.2) - .8 * burst;
    set(lamp, { transform: `matrix(1 0 ${-lean/11} ${1-drop/11} ${18*lean/11} ${18*drop/11})` });
    set(wire, { d: `M12 18v${-6 + h * 1.9 * wave(t, .85) + hold - 1.5 * burst}` });
    rays.forEach(({ ray, cx, cy, dx, dy }, i) => {
      const flash = h * (.5 + .5 * wave(t, .85, -.18*i));
      const reach = .45 * near + 1.6 * flash + 1.8 * burst;
      const follow = lean * (dy ? .83 : .5);
      const inner = .38 * reach;
      set(ray, { d: `M${cx+follow-dx*inner} ${cy+drop-dy*inner} l${dx*(1+reach)} ${dy*(1+reach)}` });
    });
  };
};

export const Space: Drawing = root => {
  const span = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const kick = (1-hold) ** 2 * (pulse(click, 0, .18, .46) + .35 * pulse(click, .44, .61, .94));
    const rock = (1.15 * near - .85 * x) * (1 - hold) + 2.35 * h * wave(t, 2);
    const height = 19 - 1.35 * near + .7 * y - .055 * rock * rock - .9 * hold - 1.55 * kick;
    const left = height - rock, right = height + rock;
    const bow = 2.5 * near + 4 * hold + 4.5 * h * wave(t, 1, -.21) - 6.5 * kick;
    const swing = 2.6 * x + 4.5 * h * wave(t, 2, -.23);
    const tip = 2 + .55 * near + 1.25 * kick + .45 * hold;
    set(span, { d: `M22 ${right-tip} V${right-1} c0 .5-.5 1-1 1
      Q${12+swing} ${height+bow} 3 ${left} c-.5 0-1-.5-1-1 V${left-tip}` });
  };
};

export const Subscript: Drawing = root => {
  const beams = path(root, "m4 5 8 8M12 5l-8 8");
  const two = path(root, "M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const pop = (1-hold) * (pulse(click, 0, .2, .5) + .28 * pulse(click, .46, .62, .98));
    const flex = (1-hold) * pulse(click, .12, .33, .63);
    const scissor = h * wave(t, .925, -.15) + .55 * near - 1.45 * hold - 1.8 * flex;
    pose(beams, { cx: 8, cy: 9, x: -.8 * near + .6 * x, y: .55 * y + .7 * h * wave(t, 1.85),
      sx: 1 + .18 * scissor, sy: 1 - .19 * scissor, turn: -6 * near + 8 * h * wave(t, 1.85, -.18) });
    pose(two, { cx: 18, cy: 15.5, x: .65 * x + .5 * pop, y: 1.8 * near + .55 * y
      + 1.45 * h * wave(t, .925) + 1.1 * hold - 3.25 * pop,
      sx: 1 - .06 * near - .12 * hold + .1 * pop, turn: 9 * near + 13 * h * wave(t, 1.85) - 20 * pop });
  };
};

export const Summary: Drawing = root => {
  const lines = [8, 12, 7].map(width => ({ line: path(root, ""), width }));
  const arrow = path(root, "");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const jab = (1-hold) * (pulse(click, 0, .17, .44) + .38 * pulse(click, .43, .58, .89));
    const drain = h * (.5 + .5 * wave(t, 2.1, -.44));
    const end = 21 + .8 * near + .55 * x - 2.6 * hold + 1.4 * jab - 2.9 * drain;
    const corner = 19 + .6 * y - 1.3 * hold - .9 * h * wave(t, 2.1, -.14);
    const barb = 3 + 1.25 * near + .85 * jab - .85 * hold + .95 * h * wave(t, 1.05);
    set(arrow, { d: `M3 ${4+2*near+8*drain+3*hold} V${corner-2} a2 2 0 0 0 2 2 H${end}
      m${-barb} -3 l${barb} 3 l${-barb} 3` });
    lines.forEach(({ line, width }, i) => {
      const cut = h * (.5 + .5 * wave(t, 2.1, .15-.23*i));
      const grow = (1-hold) * pulse(click, .08+.1*i, .27+.1*i, .74+.1*i);
      const length = width - near - 3.65 * hold - (i === 1 ? 7 : 4.4) * cut + 3.5 * grow;
      const row = 4 + 5*i + (1-i)*1.25*hold - .75*near + .4*y - 1.25*cut;
      set(line, { d: `M7 ${row} h${length}` });
    });
  };
};

export const Sunset: Drawing = root => {
  const cord = path(root, "");
  const sun = path(root, "");
  const rays = ["M2 17h2", "M4.93 9.93l1.41 1.41", "M19.07 9.93l-1.41 1.41", "M20 17h2"]
    .map(d => path(root, d));
  path(root, "M22 21H2");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const flick = (1-hold) * (pulse(click, 0, .16, .44) + .28 * pulse(click, .42, .57, .85));
    const peek = (1-hold) * (pulse(click, .07, .29, .64) + .2 * pulse(click, .63, .77, 1));
    const sink = 1.4 * near + .45 * y + h * (1.45 * wave(t, 2.25, -.16) + .6 * wave(t, .75, -.14)) + 1.8 * hold - 3.35 * peek;
    const pull = 9 + sink + .12 * near + .92 * h * wave(t, .75) - .6 * flick;
    const mid = 12 + x + 1.27 * h * wave(t, 1.125, -.08);
    const base = 17 + .22 * sink;
    set(sun, { d: `M${16+.45*x} ${base} a4 ${4-.78*sink} 0 0 0-8 0` });
    set(cord, { d: `M${mid} ${3+.45*sink-flick+1.35*h*wave(t,.75,-.18)} V${pull} m-3 -3 l3 3 3-3` });
    rays.forEach((ray, i) => {
      const left = i < 2;
      const outside = i === 0 || i === 3;
      const droop = h * wave(t, 2.25, -.18*i);
      pose(ray, { cx: left ? 4 : 20, cy: outside ? 17 : 11,
        x: (left ? -.55 : .55) * near + .3*x,
        y: (outside ? .04 : .58)*sink + (outside ? .35 : 1.3)*droop - 1.5*flick,
        turn: (left ? -1 : 1)*((outside ? 8 : 19)*near + (outside ? 17 : 34)*droop - 53*flick) });
    });
  };
};

export const Superscript: Drawing = root => {
  const ladder = path(root, "m4 19 8-8M12 19l-8-8");
  const two = path(root, "M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const float = (1-hold) * (pulse(click, 0, .23, .72) + .24 * pulse(click, .68, .81, 1));
    const stretch = .5 * near + h * (.1 + 1.5 * wave(t, 2, -.14)) - 2.45 * hold - 1.9 * float;
    const step = h * (1.25 * wave(t, 2) + .7 * wave(t, 1, -.2));
    pose(ladder, { cx: 8, cy: 15, x: -1.12 * near + .5 * x, y: .4 * y + .25 * near + .55 * h * wave(t, 1) + .78 * hold + .75 * float,
      sy: 1 + .1 * stretch, sx: 1 - .075 * stretch, turn: 3 * near + 4 * h * wave(t, 2, -.32) - 9 * float });
    pose(two, { cx: 18, cy: 8.5, x: .4 * near + .55 * x + .68 * h * wave(t, 2, .22) - 1.5 * hold,
      y: -1.65 * near + .45 * y - step + 3.35 * hold - 1.65 * float,
      sx: 1 - .2 * hold, turn: -12 * near + 16 * h * wave(t, 1) + 21 * float + 8 * hold });
  };
};

export const Turntable: Drawing = root => {
  const deck = part(root, "g");
  part(deck, "rect", { x: 2, y: 4, width: 20, height: 16, rx: 2 });
  const record = part(deck, "g");
  part(record, "circle", { cx: 10, cy: 12, r: 4 });
  const spindle = path(record, "M10 12.01h.01");
  const arm = path(deck, "M18 8v4a8 8 0 0 1-1.07 4");
  return ({ near, x, y, t, over, hold, click }) => {
    const h = looping(over, hold, click);
    const lift = (1-hold) * (pulse(click, 0, .2, .52) + .26 * pulse(click, .51, .67, .92));
    const coast = (1-hold) * pulse(click, 0, .19, .96);
    const waltz = h * wave(t, 2.1);
    const spin = 2 * Math.PI * (t / 1.05);
    const turn = 2 * Math.PI * click;
    pose(deck, { turn: -4.8 * near + 3.4 * x + 6 * waltz + 9 * lift, y: .65*y + .6*h*wave(t, .7), sy: 1 - .12*hold });
    pose(record, { cx: 10, x: -.58*near - .15*waltz, y: .24*y + .43*h*wave(t, 1.05),
      sy: 1 - .14 * hold + .085*h*wave(t, .7) + .08*lift, sx: 1 + .065*hold });
    pose(spindle, { x: -.52*near*(1-hold-h)*(1-coast) + 1.02*(h*Math.cos(spin) + coast*Math.cos(turn)),
      y: 1.02*(h*Math.sin(spin) + coast*Math.sin(turn)) });
    pose(arm, { cx: 18, cy: 8, turn: 4*near + 1.1*x + 4.8*h*wave(t, .7, -.12) - 8*hold - 17*lift,
      sy: 1 - .13*near - .14*lift + .1*h*wave(t, .7, -.3),
      y: .42*near + .68*h*wave(t, 2.1, .24) - 1.52*lift });
  };
};
