import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1));
}

export const VibrateOff: Drawing = root => {
  const phone = path(root, "M10.657 5H14a2 2 0 0 1 2 2v3.343M16 16v1a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8");
  const left = path(root, "");
  const right = path(root, "");
  path(root, "M2 2L22 22");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const sway = wave(t, 1.6);
    const shake = (1 - hold) * wave(click, .32) * (1 - ramp(click, .14, .91));
    // Slide along the slash so the corners stay on it even as the case rattles.
    const slip = .32 * near - .97 * hold + 1.26 * shake;
    pose(phone, { x: slip, y: slip });
    pose(root, { x: .95 * x, y: .95 * y, turn: -5 * near + 3.5 * x + 5 * hold + 6 * shake });
    function buzz(node: SVGPathElement, side: number, phase: number) {
      const twitch = live * wave(t, .32, phase);
      const hush = live * (.5 - .5 * side * sway) ** 2;
      const width = Math.max(.9, 1.64 + (.36 + .78 * near) * (1 - hold) - 2.18 * hush + .42 * twitch);
      const distance = 9 + .56 * near - 1.43 * hold + .62 * twitch - .68 * hush;
      const center = 12 + side * Math.max(distance, 7.52 + width / 2 + side * slip);
      const step = 1.54 + (.46 + .46 * near) * (1 - hold) + .43 * live * wave(t, .8, phase);
      const offset = .32 * near - 1.21 * hush + side * (.69 * twitch + .96 * shake);
      const mid = 12 + side * Math.min(offset, side * (center - 12) - 2 * step - 4.53);
      const dx = side * width;
      set(node, { d: `M${center + dx / 2} ${mid - 2 * step}l${-dx} ${step} ${dx} ${step} ${-dx} ${step} ${dx} ${step}` });
    }
    buzz(left, -1, 0);
    buzz(right, 1, -.23);
  };
};

export const WarehouseWaves: Drawing = root => {
  const roof = path(root, "M2 11V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8v3");
  const door = path(root, "");
  const upper = path(root, "");
  const lower = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const splash = (1 - hold) * (pulse(click, 0, .16, .42) - .55 * pulse(click, .3, .51, .76) + .24 * pulse(click, .64, .79, 1));
    const bob = live * wave(t, 1.92, -.16);
    const dip = live * wave(t, .96, -.23);
    const rise = -.68 * near + .96 * bob + 2 * hold - 1.31 * splash;
    pose(root, { x: .91 * x, y: .85 * y, turn: 3.6 * x - 3 * bob });
    pose(roof, { y: rise, turn: 3.8 * dip - 4.1 * splash, cy: 8 });
    set(door, { d: `M6 11v-1a1 1 0 0 1 1-1Q12 ${9 + 1.72 * dip + 1.43 * hold} 17 9a1 1 0 0 1 1 1v1` });
    pose(door, { y: rise + .48 * dip, turn: 3.8 * dip - 4.1 * splash, cy: 8 });

    const phase = 2 * Math.PI * (t / 1.92);
    const roll = 1.4 * near + .6 * x + 2.6 * splash;
    const drag = (1 - hold) * pulse(click, .07, .29, .61);
    // Mix the travelling wave as two coordinates so a partial hover also loops.
    function rollWave(node: SVGPathElement, level: number, start: number, spin: number, height: number) {
      const a = height * ((1 - live) * Math.sin(start) + live * Math.sin(start + spin));
      const b = 4 / 3 * height * ((1 - live) * Math.cos(start) + live * Math.cos(start + spin));
      const end = b - 2 * a;
      set(node, { d: `M2 ${level + a}c1.6667 ${b} 3.3333 ${end} 5 ${-2 * a}s3.3333 ${-end} 5 ${2 * a} 3.3333 ${end} 5 ${-2 * a} 3.3333 ${-end} 5 ${2 * a}` });
    }
    rollWave(upper, 16 - .46 * near + .56 * bob + 1.04 * hold - .79 * splash - .47 * drag, roll, phase, 1 + .27 * near - .43 * hold);
    rollWave(lower, 21 + .34 * bob + .57 * hold - .58 * drag, -.45 * near - 3 * drag, -2 * phase, 1 + .18 * near - .32 * hold);
  };
};

export const WebhookOff: Drawing = root => {
  const coil = path(root, "M17 17h-5c-1.09-.02-1.94.92-2.5 1.9A3 3 0 1 1 2.57 15");
  const cap = path(root, "M9 3.4a4 4 0 0 1 6.52.66");
  const arm = path(root, "M6 17l3.1-5.8a2.5 2.5 0 0 0 .057-2.05");
  const foot = path(root, "M20.3 20.3a4 4 0 0 1-2.3.7");
  const ear = path(root, "M18.6 13a4 4 0 0 1 3.357 3.414");
  const pin = path(root, "M12 6l.6 1");
  const slash = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const reach = live * wave(t, 1.68);
    const flinch = live * wave(t, .84, -.23);
    const thrum = (1 - hold) * wave(click, .41) * (1 - ramp(click, .13, .95));
    const lift = .96 * near + 1.69 * reach - 2.66 * hold + 1.5 * thrum;
    const pull = 1.12 * near + 1.52 * flinch - 2.68 * hold - 1.26 * thrum;
    pose(root, { x: 1.08 * x + .93 * live * wave(t, 1.68, -.25), y: 1.06 * y - .48 * flinch, turn: -5 * near + 4 * x + 3.8 * reach + 6 * hold });
    pose(coil, { cx: 17, cy: 17, turn: -3.28 * lift });
    pose(arm, { cx: 9.157, cy: 9.15, turn: -2.52 * lift });
    pose(cap, { cx: 12, cy: 6, turn: 10.4 * pull, y: -.45 * reach, x: .54 * near + .38 * flinch });
    pose(pin, { cx: 12, cy: 6, turn: -8 * lift, x: .54 * near + .38 * flinch, y: -.45 * reach });
    pose(ear, { cx: 18, cy: 17, turn: -7.5 * pull, x: .48 * near, y: -.52 * near });
    pose(foot, { cx: 20.3, cy: 20.3, turn: -10 * lift });
    // Let the taut section vibrate between the two contact points.
    const bow = 1.52 * thrum;
    set(slash, { d: `M${2 + bow} ${2 - bow}L9.15 9.15Q${13.075 - bow} ${13.075 + bow} 17 17L22 22` });
  };
};

export const WholeWord: Drawing = root => {
  const a = part(root, "circle", { r: 3 });
  const b = part(root, "circle", { r: 3 });
  const short = path(root, "");
  const tall = path(root, "");
  const bracket = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const hug = live * wave(t, 1.84);
    const skip = live * wave(t, .92, -.2);
    const tap = live * wave(t, .46);
    const jump = (1 - hold) * (pulse(click, 0, .18, .48) - .21 * pulse(click, .42, .58, .91));
    const echo = (1 - hold) * pulse(click, .16, .39, .75);
    const gap = 2 - .29 * near - .17 * hug + 1.02 * jump + .34 * hold;
    const lift = -1.32 * near - 1.15 * hug - 2.04 * hold - 2.72 * jump;
    const l = 12 - gap, r = 12 + gap;
    const ay = 12 + lift + .8 * skip, by = 12 + lift - .8 * skip - 1.6 * echo;
    set(a, { cx: l - 3, cy: ay });
    set(b, { cx: r + 3, cy: by });
    set(short, { d: `M${l} ${ay - 3 - .16 * near - .36 * tap}V${ay + 3 + .56 * tap}` });
    set(tall, { d: `M${r} ${by - 5 - 1.17 * near + .78 * tap}V${by + 3 - .56 * tap}` });
    const base = 19 - .68 * near - 1.07 * hug + .34 * skip - .73 * jump;
    const width = 10 - .21 * near + .29 * skip + .93 * jump + 1.22 * hold;
    const depth = 2 + .68 * near + .56 * hug + 1.93 * hold;
    set(bracket, { d: `M${12 + width} ${base - depth}V${base - 1}c0 .5-.5 1-1 1Q12 ${base + 2.3 * hold + 1.52 * echo} ${13 - width} ${base}c-.5 0-1-.5-1-1V${base - depth}` });
    pose(root, { x: 1.28 * x + .84 * skip, y: .91 * y + .76 * hold, turn: 5 * x + 3.7 * skip - 6 * jump });
  };
};

export const ZodiacGemini: Drawing = root => {
  const top = path(root, "");
  const base = path(root, "");
  const twins = path(root, "");
  return ({ near, x, y, over, hold, t, click }) => {
    const live = play(over, hold, click);
    const boast = live * wave(t, 1.6);
    const back = live * wave(t, 1.6, -.16);
    const stretch = live * wave(t, .8, -.18);
    const leap = (1 - hold) * (pulse(click, 0, .16, .39) - .52 * pulse(click, .31, .51, .73) + .24 * pulse(click, .65, .8, 1));
    const high = 3 - .82 * near - .81 * stretch + 3.45 * hold - 1.68 * leap;
    const low = 21 + .62 * near + .63 * stretch - 2.62 * hold + .86 * leap;
    const up = 1.36 * near + 2.58 * boast - 1.82 * hold - 1.3 * leap;
    const down = -.81 * near - 2.57 * back + 1.56 * hold + 1.54 * leap;
    const bend = 2 - .57 * near + .52 * stretch + .52 * hold - .72 * leap;
    const span = 4 + .83 * near + .77 * back + .54 * hold - 1.38 * leap;
    // Find the circle through each tilted beam so both posts meet it exactly.
    function beam(node: SVGPathElement, y: number, tilt: number, side: number) {
      const halfChord = Math.hypot(8, tilt);
      const radius = (halfChord ** 2 + bend ** 2) / (2 * bend);
      const offset = side * (radius - bend) / halfChord;
      set(node, { d: `M${12 + side * 8} ${y + side * tilt}a${radius} ${radius} 0 0 1 ${-side * 16} ${-side * 2 * tilt}` });
      return (x: number) => y - 8 * offset + side * Math.sqrt(radius ** 2 - (x - tilt * offset) ** 2);
    }
    const roof = beam(top, high, up, 1), floor = beam(base, low, down, -1);
    set(twins, { d: `M${12 - span} ${roof(-span)}V${floor(-span)}M${12 + span} ${roof(span)}V${floor(span)}` });
    pose(root, { x: 1.38 * x, y: 1.08 * y + .51 * boast, turn: 5.5 * x + 3.3 * stretch });
  };
};

function glass(root: SVGGElement) {
  const rim = part(root, "circle", { cx: 11, cy: 11 });
  const handle = path(root, "");
  return (radius: number, length: number, turn: number) => {
    set(rim, { r: radius });
    const start = 16.65 + (radius - 8) * Math.SQRT1_2;
    set(handle, { d: `M${start} ${start}l${length} ${length}` });
    pose(handle, { cx: 11, cy: 11, turn });
  };
}

export const ZoomIn: Drawing = root => {
  const lens = glass(root);
  const plus = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const loom = live * wave(t, 1.8);
    const nose = live * wave(t, 1.8, -.16);
    const push = live * wave(t, .9, -.27);
    const pop = (1 - hold) * (pulse(click, 0, .16, .39) - .39 * pulse(click, .31, .48, .7) + .21 * pulse(click, .58, .73, 1));
    const kick = (1 - hold) * pulse(click, .13, .3, .62);
    const radius = 8 + 1.08 * near + 1.26 * loom - 2.1 * hold + .69 * pop;
    lens(radius, 4.35 - .55 * near + .94 * push + 1.48 * hold - .91 * pop, 7 * x + 9 * push - 12 * hold + 9 * kick);
    const arm = 3 + .56 * near + .93 * nose - .89 * hold + 1.95 * pop;
    set(plus, { d: `M11 ${11 - arm}v${2 * arm}M${11 - arm} 11h${2 * arm}` });
    pose(plus, { cx: 11, cy: 11, x: .68 * x + .48 * nose, y: .68 * y + .62 * push - .54 * kick });
    pose(root, { x: 1.14 * x - .84 * push, y: 1.13 * y - .66 * loom + 1.03 * hold, turn: -4.8 * near + 4 * nose + 9 * hold - 6 * pop });
  };
};

export const ZoomOut: Drawing = root => {
  const lens = glass(root);
  const minus = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const tug = live * wave(t, 2);
    const retreat = live * wave(t, 2, -.14);
    const drift = live * wave(t, 1, -.27);
    const yank = (1 - hold) * (pulse(click, 0, .18, .43) - .48 * pulse(click, .34, .5, .73) + .23 * pulse(click, .66, .8, 1));
    const pull = .88 * near + 1.12 * retreat + 1.41 * hold + .68 * yank;
    const radius = 8 - pull;
    lens(radius, 4.35 + .64 * near + 1.38 * tug - 1.45 * hold + 3.15 * yank, -9 * near + 9 * drift + 6 * x + 19 * hold - 8 * yank);
    const weight = 1 - .13 * near - .13 * retreat + .15 * hold;
    const arm = (3 - .65 * near - .32 * retreat + .17 * drift - .24 * hold + .52 * yank) / weight;
    set(minus, { d: `M${11 - arm} 11h${2 * arm}` });
    pose(minus, { cx: 11, cy: 11, sx: weight, x: .49 * x + .61 * drift, y: .67 * y - .72 * tug });
    pose(root, { x: 1.2 * x + 1.35 * tug + 1.53 * hold - 1.14 * yank, y: 1.22 * y + .95 * drift + 1.56 * hold - 1.38 * yank, turn: 4 * near + 3 * drift });
  };
};

function windowFrame(root: SVGGElement) {
  const outline = path(root, "");
  const tabs = path(root, "");
  return (left: number, right: number, top: number, height: number, bottom: number,
    sill: number, jamb: number, slide: number, spread: number) => {
    const rail = top + height;
    set(outline, { d: `M${sill} ${bottom}H${left + 2}a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2H${right - 2}a2 2 0 0 1 2 2V${jamb}` });
    const tab = right - 4 - slide;
    set(tabs, { d: `M${left} ${rail}H${right}M${tab} ${top}v${height}M${tab - 4 - spread} ${top}v${height}` });
  };
}

export const AppWindowMinus: Drawing = root => {
  const window = windowFrame(root);
  const sign = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const duck = live * wave(t, 1.88);
    const drop = live * wave(t, 1.88, -.17);
    const blink = live * wave(t, .94, -.29);
    const slide = (1 - hold) * (pulse(click, 0, .18, .45) - .39 * pulse(click, .34, .54, .81));
    const settle = (1 - hold) * pulse(click, .17, .35, .7);
    const top = 4 + .76 * near + 1.51 * drop + 2.62 * hold - 1.95 * slide;
    const height = 4 + .66 * near + .86 * blink - .8 * hold;
    const mid = 19 + .65 * near + 1.58 * duck + 1.13 * hold - 2.51 * slide;
    const level = 17 + 1.11 * near + .86 * duck + 1.35 * hold - 1.66 * slide;
    const span = 3 - .44 * near - .47 * duck - .48 * hold + 1.23 * slide;
    window(2 + .87 * blink + .72 * hold, 22 - .54 * duck, top, height,
      20 + .87 * drop + 1.56 * hold + .83 * settle, Math.min(13.354 + 1.3 * duck, mid - span - 2.5),
      Math.min(13 + .92 * drop + 1.56 * hold, level - 3.66), 1.1 * near + 1.05 * blink + .67 * hold, .57 * near + .64 * blink);
    set(sign, { d: `M${mid - span} ${level}h${2 * span}` });
    pose(root, { x: 1.17 * x - .61 * duck, y: 1.04 * y - .72 * hold, turn: 4.6 * x + 3.5 * blink - 4 * settle });
  };
};

export const AppWindowPlus: Drawing = root => {
  const window = windowFrame(root);
  const sign = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const beat = t / 1.8;
    const tap = live * wave(beat, 1 / 3);
    const jump = live * wave(beat, 1 / 3, -.17);
    const widen = live * wave(beat, 1, -.12);
    const ring = (1 - hold) * wave(click, .46) * (1 - ramp(click, .17, .96));
    const strike = (1 - hold) * pulse(click, 0, .18, .46);
    const mid = 19 + .43 * near + .58 * widen + .76 * hold - .65 * strike;
    const level = 17 + .96 * near + 1.39 * tap - 2.27 * hold + 1.7 * strike;
    const span = 3 + .36 * near + .34 * tap - .41 * hold + .63 * strike;
    const top = 4 - .77 * near - .69 * jump + .26 * hold - .92 * ring;
    const right = 22 + .84 * widen + .8 * ring;
    window(2 - .65 * near - 1.26 * widen + 1.68 * hold - 1.58 * ring, right, top,
      4 + .42 * near + .52 * jump, 20 + .77 * jump - 1.42 * hold + 1.04 * ring,
      13 - .69 * near + .66 * jump - 1.01 * strike, Math.min(11 + .65 * tap, level - span - 2.78),
      1.34 * near + .97 * jump + 1.12 * hold, .71 * widen + .78 * near + 1.67 * ring + 1.5 * strike);
    set(sign, { d: `M${mid - span} ${level}h${2 * span}M${mid} ${level - span}v${2 * span}` });
    pose(sign, { cx: mid, cy: level, turn: -9 * hold + 4 * tap });
    pose(root, { x: 1.08 * x, y: 1.04 * y - .58 * tap, turn: 3.68 * x - 3.7 * widen + 4 * ring });
  };
};

export const AppWindowX: Drawing = root => {
  const window = windowFrame(root);
  const sign = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const live = play(over, hold, click);
    const first = live * wave(t, .96);
    const second = live * wave(t, .96, -.21);
    const shutter = live * wave(t, .96, -.35);
    const fuss = live * wave(t, 1.92);
    const scatter = (1 - hold) * (pulse(click, 0, .18, .43) - .22 * pulse(click, .34, .54, .76) + .18 * pulse(click, .63, .77, 1));
    const bounce = (1 - hold) * pulse(click, .12, .33, .67);
    const mid = 19 + .58 * near + .71 * fuss - .92 * hold + .78 * scatter;
    const level = 17 + .69 * near + .85 * second + .92 * hold - 1.1 * bounce;
    const a = 2.5 + .55 * near + .79 * first - 1.02 * hold + .26 * scatter;
    const b = 2.5 + .55 * near + .79 * second - 1.02 * hold + .26 * bounce;
    const top = 4 + 1.04 * near + 1.44 * shutter + 1.81 * hold - 2.04 * scatter;
    const height = 4 + .42 * first - .64 * hold + .56 * bounce;
    window(2 + .75 * near - .97 * fuss + 1.24 * hold, 22 - .58 * first - .82 * hold,
      top, height, 20 + .86 * shutter - .87 * hold + .87 * bounce,
      Math.min(12.5 + .8 * fuss, mid - b - 3.58), Math.min(10.5 + 1.34 * shutter + 1.12 * hold, level - b - 3.48),
      .94 * near + .81 * fuss + 1.76 * scatter, .81 * near + .84 * second + 4.24 * scatter);
    set(sign, { d: `M${mid - a} ${level - a}l${2 * a} ${2 * a}M${mid + b} ${level - b}l${-2 * b} ${2 * b}` });
    pose(root, { x: 1.14 * x, y: 1.05 * y - .47 * fuss, turn: 4 * x - 3.11 * second + 4 * bounce });
  };
};
