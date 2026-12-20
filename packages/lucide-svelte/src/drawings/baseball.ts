import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function playing(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .4, 1));
}

function spring(click: number, hold: number, delay = 0) {
  const t = click - delay;
  return (1 - hold) * (pulse(t, 0, .18, .43) - .34 * pulse(t, .36, .54, .85));
}

export const Baseball: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const leather = part(root, "g");
  const seams = [0, 180].map(turn => {
    const half = part(leather, "g");
    pose(half, { turn });
    return { arc: path(half, ""), thread: part(half, "g") };
  });
  for (const { thread } of seams) path(thread, "M11.5 8.5l-2-2M8.5 11.5l-2-2");

  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const snap = spring(click, hold);
    const roll = play * wave(t, 2);
    pose(root, { x: .57 * x, y: .57 * y - .45 * play * wave(t, 1, -.1) });
    pose(leather, { turn: 16 * near + 5 * x - 4 * y + 34 * roll + 11 * spring(click, hold, .08) });
    seams.forEach(({ arc, thread }, i) => {
      // Both circles have radius ten. Their two intersection points anchor the seam.
      const shift = .92 * hold - .85 * snap + (i ? 1 : -1) * .81 * play * wave(t, 2, .21);
      const center = 2 + shift;
      const span = Math.sqrt(50 - (12 - center) ** 2 / 4);
      const mid = (center + 12) / 2;
      set(arc, { d: `M${mid - span} ${mid + span}A10 10 0 0 0 ${mid + span} ${mid - span}` });
      // Foreshorten the march as the stitches roll toward the rim.
      const march = 5 * near + 7 * play * wave(t, 1, .4 * i) - 9 * snap;
      pose(thread, { cx: 2, cy: 2, x: shift, y: shift, turn: march * (1 + .9 * Math.min(0, shift)) });
    });
  };
};

export const Basketball: Drawing = root => {
  const spin = part(root, "g");
  const cross = path(spin, "");
  const ribs = path(spin, "");
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  return ({ near, x, y, t, over, hold, click }) => {
    const play = playing(over, hold, click);
    const twang = spring(click, hold);
    const wobble = play * wave(t, .85, -.1);
    const balance = play * wave(t, 1.7);
    const bow = 1.67 * near + .45 * y + .97 * wobble - 1.7 * hold - 3.4 * twang;
    const radius = 10 - 2.15 * hold + 5 * twang;
    const flex = 2.15 * play * wave(t, 1.7, .22);
    const squeeze = .042 * wobble + .103 * hold - .053 * twang;
    pose(root, { x: .55 * x + .65 * balance, y: .55 * y + .86 * hold, sx: 1 + .45 * squeeze, sy: 1 - squeeze });
    pose(spin, { turn: 13 * near + 6 * x + 68 * over * wave(t, 1.7) + 21 * spring(click, hold, .055) });
    set(cross, { d: `M19 4.9Q${12 + bow} ${12 + bow} 5 19.1M5 4.9Q${12 - bow} ${12 + bow} 19 19.1` });
    set(ribs, { d: `M2 12A${radius + flex} ${radius + flex} 0 0 0 12 2M22 12A${radius - flex} ${radius - flex} 0 0 0 12 22` });
  };
};

export const Bath: Drawing = root => {
  const tub = path(root, "");
  const tap = part(root, "g");
  path(tap, "M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v7M10 4 8 6");
  const rim = path(root, "");
  const feet = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const flick = spring(click, hold);
    const roll = play * wave(t, 1.8);
    const dip = 1.5 * hold - .93 * spring(click, hold, .09) + .42 * play * wave(t, .9);
    const tilt = .8 * near + .43 * x + 2 * roll - .8 * hold - 1.45 * flick;
    const level = 12 + dip + .42 * y;
    const base = 19 + .84 * dip;
    const tapY = level - .8 * tilt;
    pose(root, { x: .55 * x, y: .32 * y });
    pose(tap, { cx: 4, cy: 12, y: tapY - 12, turn: 15 * near + 4 * x + 5 * y + 11 * play * wave(t, .6, -.12) - 24 * flick });
    set(tub, { d: `M4 ${tapY}V${base - 2}a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V${level + .8 * tilt}` });
    set(rim, { d: `M2 ${level - tilt}L22 ${level + tilt}` });
    const step = play * wave(t, 1.8, -.12);
    set(feet, { d: `M7 ${base}l${-step} ${2 - Math.max(0, step)}M17 ${base}l${-step} ${2 + Math.min(0, step)}` });
  };
};

export const Beaker: Drawing = root => {
  const glass = path(root, "");
  const tea = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const leap = spring(click, hold);
    const swirl = play * wave(t, 1.65);
    const tilt = 2.35 * near + .82 * x + 4.15 * swirl - 2.24 * play - 2 * hold - 3.6 * leap;
    const level = 14 + .58 * y + 2.35 * hold - 5 * leap + .72 * play * wave(t, .825);
    const rock = .72 * near + .42 * x + 1.4 * play * wave(t, 1.65, -.11) - 1.52 * spring(click, hold, .1);
    const bulge = 1.46 * hold + .75 * play * wave(t, .825, -.14) - .66 * leap;
    const left = 6 - bulge, right = 18 + bulge;
    const low = Math.min(18, level - tilt), high = Math.min(18, level + tilt);
    pose(root, { x: .66 * x, y: .51 * y });
    set(glass, { d: `M4.5 ${3 + 1.25 * rock}L19.5 ${3 - 1.25 * rock}
      M6 ${3 + rock}Q${left} ${(low + 3) / 2} ${left} ${low}V19a2 2 0 0 0 2 2H${right - 2}a2 2 0 0 0 2-2
      V${high}Q${right} ${(high + 3) / 2} 18 ${3 - rock}` });
    set(tea, { d: `M${left} ${low}Q12 ${level + 3.6 * play * wave(t, 1.65, .25) - 3 * leap} ${right} ${high}` });
  };
};

export const Bean: Drawing = root => {
  const shell = path(root, "");
  const curl = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const pop = spring(click, hold);
    const beat = t / 2.1 % 1;
    const kick = (lag: number) => play * (pulse(beat, .04 + lag, .14 + lag, .34 + lag)
      + .66 * pulse(beat, .35 + lag, .42 + lag, .53 + lag) + pulse(beat, .6 + lag, .7 + lag, .88 + lag));
    const push = kick(0);
    const bulge = kick(.052) + spring(click, hold, .07) - .83 * hold;
    const wag = 1.6 * play * wave(t, .7, -.2) - 1.8 * hold + 1.45 * pop;
    const radius = 4 + .57 * near + .18 * x + .82 * push + .68 * hold - .33 * near * pop;
    pose(root, { x: .69 * x, y: .66 * y - 1.2 * push, turn: -9 * near + 4 * y + 8 * play * wave(t, 2.1) + 18 * hold - 11 * pop });
    set(curl, { d: `M5.341 10.62A${radius} ${radius} 0 1 0 10.62 5.34` });
    set(shell, { d: `M10.165 6.598C9.954 7.478 9.64 8.36 9 9s-1.521.954-2.402 1.165
      Q5.9 10.32 5.341 10.62C${-.4 - wag} ${13.5 - wag} ${1.8 - wag} 22 ${8 - wag} 22
      C${15.732 + 3 * bulge} ${22 + bulge} ${22 + bulge} ${15.732 + 3 * bulge} 22 8a6 6 0 0 0-11.835-1.402` });
  };
};

export const Bed: Drawing = root => {
  const head = path(root, "");
  const mattress = path(root, "");
  const pillow = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const bounce = spring(click, hold);
    const sigh = play * wave(t, 2.35, -.17);
    const nod = 1.65 * near + .6 * y + 1.92 * play * wave(t, 2.35) + .6 * hold - 1.3 * bounce;
    const dip = 1.2 * near + .55 * y + 1.48 * play * wave(t, 2.35, -.075) + hold - 3.8 * spring(click, hold, .1);
    const sag = 5.7 * sigh + 8 * hold - 6 * bounce;
    const slide = 6 + .53 * x + 1.23 * play * (1 + wave(t, 2.35, -.28)) + 1.4 * hold;
    const foot = .64 * x + 1.85 * play * wave(t, 2.35, -.4) - .74 * near - .9 * spring(click, hold, .12);
    const bottom = 17 + 1.36 * sigh + 1.7 * hold - 1.3 * bounce;
    const end = 22 + foot * (20 - bottom) / 10;
    pose(root, { x: .49 * x, y: .5 * y + .83 * play * wave(t, 1.175, .24) });
    set(head, { d: `M${2 + .87 * nod} ${4 + nod - 2.8 * spring(click, hold, .1)}L2 ${8 + dip}V20` });
    set(pillow, { d: `M${slide} ${8 + dip}V17` });
    set(mattress, { d: `M2 ${8 + dip}Q${(2 + slide) / 2} ${8 + dip - 1.6 * spring(click, hold, .1)} ${slide} ${8 + dip}
      Q14 ${8 + sag} ${20 + foot} 8q2 0 2 2L22 20M2 17H${slide}Q14 ${2 * bottom - 17} ${end} ${bottom}` });
  };
};

export const Beef: Drawing = root => {
  const cut = path(root, "");
  const edge = path(root, "");
  const bone = part(root, "circle", { r: 2.5 });
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const rebound = spring(click, hold);
    const roll = play * wave(t, 1.95);
    const stretch = play * wave(t, 1.95, -.12);
    const ripple = play * wave(t, .975, -.21) + spring(click, hold, .105);
    const flex = .11 * stretch - .19 * hold + .106 * rebound;
    pose(root, { x: .58 * x, y: .54 * y + 1.67 * hold - .79 * play * wave(t, .975, .06), turn: 8 * near + 4 * x + 10 * roll - 8 * rebound,
      sx: 1 - .57 * flex, sy: 1 + flex });
    const ride = (near - play) * (1 - Math.abs(rebound));
    set(bone, { cx: 12.5 + .66 * ride + .95 * roll + .16 * x - .82 * spring(click, hold, .09),
      cy: 8.5 - .55 * ride + .95 * play * wave(t, 1.95, .25) + .16 * y + .62 * rebound });
    set(cut, { d: `M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18
      C9 ${18 + stretch} 13.4 ${16.2 - .8 * stretch} 16.4 13.7` });
    set(edge, { d: `M18.5 6l1.754 3.5a6.48 6.48 0 0 1-1.854 8.2
      C15.4 ${20.2 + 1.4 * ripple} 11 ${22 - 1.45 * ripple} 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5` });
  };
};

export const Beer: Drawing = root => {
  const elbow = path(root, "");
  const glass = path(root, "");
  const bubbles = path(root, "");
  const foam = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const leap = spring(click, hold);
    const froth = (phase: number) => play * wave(t, 1.7, phase);
    const swell = 1.05 * near - .47 * y - 2.65 * hold + 1.9 * leap;
    const rim = 8 + .74 * near + .85 * hold - 1.1 * leap + .81 * froth(-.35);
    const left = rim - 5 - swell - 1.13 * froth(0);
    const right = rim - 5 - swell - 1.13 * froth(-.32);
    const top = rim - 6 - swell - 1.38 * froth(-.16);
    const swing = .65 * near + .37 * x + 1.12 * froth(-.44) - hold + 1.42 * spring(click, hold, .11);
    pose(root, { x: .53 * x, y: .45 * y - .77 * play * wave(t, .85, -.08), turn: 4 * near + 3 * x + 8 * froth(-.27) - 5 * leap });
    set(foam, { d: `M14 ${rim - .5}c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5
      A${2.5 + .48 * near} ${(rim - left) / 2} 0 0 1 5.5 ${left}c.78 0 1.57.5 2.5.5
      C9 ${left + .5} 9.44 ${top} 11 ${top}S13 ${right + .5} 14 ${right + .5}c1 0 1.72-.5 2.5-.5
      A${2.5 + .48 * near} ${(rim - right) / 2} 0 0 1 16.5 ${rim}c-.78 0-1.5-.5-2.5-.5` });
    set(glass, { d: `M5 ${rim}V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V${rim}` });
    set(bubbles, { d: `M9 ${rim + 4 - .8 * froth(-.08)}V${18 - 1.35 * froth(-.18) - leap}
      M13 ${rim + 4 - .8 * froth(-.36)}V${18 - 1.35 * froth(-.46) - 1.55 * leap}` });
    set(elbow, { d: `M17 ${11 + near}h1C${22 + 1.52 * swing} ${11 + near - swing} ${22 + .88 * swing} ${17 + .5 * near - swing} 18 ${17 + .5 * near}h-1` });
  };
};

export const Biohazard: Drawing = root => {
  const core = part(root, "circle", { cx: 12, cy: 11.9 });
  const claws = [0, 120, 240].map(turn => {
    const arm = part(root, "g");
    pose(arm, { turn, cy: 11.9 });
    return { tips: path(arm, ""), arc: path(arm, turn ? "M13.46 5.3c-.94-.22-1.98-.22-2.92 0" : "M13.5 5.4q-1.5-.3-3 0") };
  });
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const open = spring(click, hold);
    const throb = play * wave(t, .72, -.18);
    const r = 2 + .5 * near + .39 * throb - .5 * hold + .36 * spring(click, hold, .1);
    pose(root, { x: .55 * x, y: .55 * y, turn: 9 * near + 3 * x - 3 * y + 7 * play * wave(t, 2.16) - 9 * open });
    set(core, { r });
    claws.forEach(({ tips, arc }, i) => {
      const curl = play * wave(t, 2.16, -i / 3) + 1.12 * hold - open;
      const spread = (i ? 4.725 : 4.7) - .43 * curl;
      const reach = (i ? 20.73 : 20.8) - 1.35 * curl;
      const joint = 15.5 + .47 * (r - 2);
      set(tips, { d: `M12 ${11.9 + r}V${joint}M${12 + spread} ${reach}
        C${12 + spread - 2.6} ${reach - (i ? .47 : .4)} ${i ? 12.22 : 12.1} ${joint + (i ? 2.63 : 2.7)} 12 ${joint}
        C11.8 ${joint + (i ? 2.65 : 2.6)} ${12 - spread + 2.6} ${reach - (i ? .45 : .5)} ${12 - spread} ${reach - (i ? 0 : .1)}` });
      pose(arc, { y: .43 * play * wave(t, 2.16, -i / 3 - .09) - .24 * near + .34 * hold - .73 * open });
    });
  };
};

export const Bird: Drawing = root => {
  const body = path(root, "");
  const head = part(root, "g");
  path(head, "M20 7a4 4 0 0 0-7.28-2.3M16 7h.01");
  const beak = path(head, "");
  const wing = path(root, "");
  const legs = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const play = playing(over, hold, click);
    const chirp = spring(click, hold);
    const phase = t / 2.2 % 1;
    const peck = play * (pulse(phase, .01, .15, .33) + .74 * pulse(phase, .34, .41, .55));
    const flick = play * (pulse(phase, .48, .59, .75) + .85 * pulse(phase, .71, .8, .98));
    const cock = -21 * near + 6 * y + 40 * peck + 8 * play * wave(t, 2.2, -.22) + 24 * hold - 9 * chirp;
    const tuck = 2.05 * hold - 1.22 * spring(click, hold, .055);
    const dx = 1.05 * x + .83 * peck - .8 * hold;
    const dy = 1.02 * y - .46 * near + 3.1 * peck + 1.32 * tuck;
    pose(head, { cx: 16, cy: 7, x: dx, y: dy, turn: cock });
    const angle = cock * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const backX = 16 + dx - 3.28 * c + 2.3 * s, backY = 7 + dy - 3.28 * s - 2.3 * c;
    const jawX = 16 + dx + 4 * c, jawY = 7 + dy + 4 * s;
    const tail = 20 - 4.15 * flick - .72 * near + .52 * tuck + .43 * y;
    const belly = 18 + .72 * tuck + .63 * play * wave(t, 1.1, -.12);
    const tip = 2 + .67 * x + .75 * hold;
    const gap = 2 * Math.max(0, chirp) + .48 * peck;
    set(beak, { d: `M20 7l${2 + .57 * gap} ${.5 - gap}M20 8l${2 + .57 * gap} ${gap - .5}` });
    set(body, { d: `M${tip} ${tail}L${backX} ${backY}
      M${tip + .13 * (backX - tip)} ${tail + .13 * (backY - tail)}L7 ${belly}H12
      C16.42 ${belly} ${jawX - 3 * s} ${belly - 3.58} ${jawX - 3 * s} ${jawY + 3 * c}L${jawX} ${jawY}` });
    const ruffle = play * wave(t, 1.1, -.26) - .65 * (near - play);
    set(wing, { d: `M7 ${belly}C${12.6 + 2 * ruffle - 1.35 * peck} ${belly} ${15.14 + ruffle - 1.2 * peck} ${backY + 6.32}
      ${backX + .176 * (tip - backX)} ${backY + .176 * (tail - backY)}` });
    const step = play * wave(t, 2.2, -.05) + .66 * near;
    set(legs, { d: `M10 ${belly}L${10 + step} ${21 - .76 * Math.max(0, step)}M14 ${belly - .25}L${14 + step} ${21 + Math.min(0, step)}` });
  };
};
