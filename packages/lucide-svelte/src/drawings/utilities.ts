import { mix, part, path, pose, pulse, set, wave, type Drawing } from "../runtime/art.js";

// The catches drum against a springy rail. The lintel takes the load last.
export const AppWindow: Drawing = root => {
  const frame = part(root, "rect", { x: 2, width: 20, rx: 2 });
  const rail = path(root, "");
  const catches = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, snap = up * pulse(click, 0, .18, .63);
    const free = up - snap, play = free * over, beat = t % 1.7;
    const right = play * pulse(beat, 0, .21, .43);
    const left = play * pulse(beat, .22, .47, .71);
    const bounce = play * (pulse(beat, .38, .66, .89) - .58 * pulse(beat, .89, 1.02, 1.28));
    const breath = play * pulse(beat, .77, 1.23, 1.7);
    const hop = up * (pulse(click, .09, .36, .62) - .38 * pulse(click, .62, .76, 1));
    const top = Math.max(1.35, 4 + 2.16 * hold + .85 * (left + right) - 2.35 * breath - 2.3 * hop);
    const tilt = 1.14 * free * x + .7 * (left - right) + .52 * play * wave(t, 1.7, .08);
    const level = Math.max(top + 3.8 + Math.abs(tilt), 8 + free * (1.55 * near + .66 * y)
      + 2.12 * hold + 2.7 * bounce - 1.1 * snap + 1.3 * hop - 1.1 * breath);
    const a = 14 - 1.35 * left - 1.22 * free * near;
    const b = 18 - 1.5 * right;
    const lean = Math.max(b - 18.65, 1.25 * free * x + .87 * play * wave(t, .85));
    // Each catch retracts from the top and unfolds against the moving rail.
    const first = up * pulse(click, 0, .12, .32), second = up * pulse(click, .04, .23, .48);
    set(frame, { y: top, height: 20 - top + .72 * play * wave(t, 1.7) - .85 * hop });
    set(rail, { d: `M2 ${level - tilt}L22 ${level + tilt}` });
    set(catches, { d: `M${a - lean} ${top + 1.35 * left + 1.9 * second + 1.1 * hold}L${a} ${level + tilt * (a - 12) / 10}
      M${b - lean} ${top + 1.35 * right + 1.9 * first + 1.1 * hold}L${b} ${level + tilt * (b - 12) / 10}` });
  };
};

// Budget the reach of each open end in page coordinates so even a turned
// half leaves daylight across both cuts.
export const LinkHorizontalBroken: Drawing = root => {
  const halves = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, fling = up * pulse(click, 0, .2, .47);
    const recoil = up * pulse(click, .26, .48, .73);
    const sag = up * pulse(click, .45, .68, 1);
    const free = up - fling, play = free * over, beat = t % 2.5;
    const reach = play * pulse(beat, 0, .71, 1.28);
    const turn = play * pulse(beat, .66, 1.36, 2.28);
    const droop = play * pulse(beat, 1.29, 1.88, 2.5);
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      const look = free * (near + side * x) * .5 * (1 - .7 * over);
      const lift = play * wave(t, 2.5, i ? -.08 : .03);
      const angle = (i ? -16 * droop - 11 * sag : -28 * turn + 13 * recoil)
        + side * (5 * lift - 5 * y * free);
      const inward = .34 * look + .68 * reach + .51 * fling - .8 * hold - .65 * recoil;
      const center = 12 + side * 5;
      const dy = .84 * free * y + (i ? 2.9 * droop + 2.1 * sag : -1.55 * turn)
        - 1.57 * lift + side * (.65 * free * near - .65 * reach + .97 * recoil);
      const curl = 1.85 * hold + .76 * recoil;
      const length = Math.min(2 + .93 * look + 1.4 * reach + 1.25 * fling - .6 * hold - .75 * recoil,
        3.16 - inward - 5 * Math.abs(Math.sin(angle * Math.PI / 180)));
      const end = center - side * length;
      set(halves[i], { d: `M${end} ${7 + curl}Q${end} 7 ${center} 7a5 5 0 0 ${i} 0 10Q${end} 17 ${end} ${17 - curl}` });
      pose(halves[i], { cx: center, turn: angle, x: -side * inward, y: dy });
    }
  };
};

// The hook scouts ahead of its dot. The shield's point keeps its own count.
export const ShieldQuestionMark: Drawing = root => {
  const shield = path(root, "");
  const hook = path(root, "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5");
  const dot = path(root, "M12 17h.01");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, spring = up * pulse(click, 0, .19, .54);
    const rock = up * pulse(click, .24, .45, .77);
    const free = up - spring, play = free * over, beat = t % 2.4;
    const consider = play * wave(t, 2.4, -.08);
    const crane = play * wave(t, 2.4, -.16);
    const follow = play * wave(t, 2.4, -.3);
    const tap = play * (pulse(beat, .45, .79, 1.06) + pulse(beat, 1.64, 1.98, 2.37));
    const settle = up * pulse(click, .49, .75, 1);
    const point = 21.95 + 1.55 * tap - .87 * play - 1.16 * hold - 1.23 * spring + .8 * settle;
    const shoulder = 5 - 1.7 * hold + .76 * follow + .61 * free * y;
    set(shield, { d: `M20 13C20 18 16.5 ${point - 1.45} 12.34 ${point}a1 1 0 0 1-.67-.01
      C7.5 ${point - 1.45} 4 18 4 13V${shoulder + 1}a1 1 0 0 1 1-1
      C7 ${shoulder} 9.5 3.8 11.24 2.28a1.17 1.17 0 0 1 1.52 0
      C14.51 3.81 17 ${shoulder} 19 ${shoulder}a1 1 0 0 1 1 1z` });
    pose(root, { turn: 11 * free * x + 17 * consider - 13 * spring + 8 * rock,
      y: free * (.9 * y - .6 * near) + .66 * tap - .65 * spring });
    const rise = .44 * free * y - .16 * free * near - .13 * crane;
    pose(hook, { cy: 10, x: .78 * free * x + 1.02 * crane, y: rise + .43 * hold - .63 * spring,
      turn: 8 * crane + 5 * free * x - 17 * hold, sx: 1 - .21 * hold, sy: 1 - .28 * hold + .23 * spring - .08 * play });
    pose(dot, { x: 1.48 * follow + .4 * free * x,
      y: Math.min(.64, rise + .41 * (crane - follow)) - .58 * hold - .5 * rock + .23 * settle - .27 * play });
  };
};

// Opposite ends take turns steering. Both long edges share the barrel's bow.
export const Pen: Drawing = root => {
  const pen = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, flick = up * pulse(click, 0, .18, .52);
    const free = up - flick, play = free * over, beat = t % 1.8;
    const write = play * pulse(beat, 0, .45, 1.28);
    const hook = play * pulse(beat, .45, .91, 1.38);
    const back = play * pulse(beat, .65, 1.11, 1.71);
    const wag = up * (pulse(click, .06, .26, .45) - .78 * pulse(click, .45, .6, .77)
      + .38 * pulse(click, .77, .87, 1));
    const look = free * (1 - .58 * over);
    const nibX = 1.12 * look * near + play * (1.28 + 1.14 * wave(t, 1.8, .05)) - 1.28 * hook + .88 * hold - .72 * flick;
    const nibY = .88 * look * near + .85 * write - 2.1 * hook + .62 * hold - 2.18 * flick
      - play * (1.24 - 1.24 * wave(t, 1.8, -.12));
    const capX = look * (1.57 * x - .9 * near) - 1.25 * write + .74 * back - 1.32 * hold + 1.52 * wag;
    const capY = look * (1.72 * y + .69 * near) + 1.42 * write - .83 * back + 1.53 * hold + 1.52 * wag;
    const bow = 3.17 * hold + 2.85 * write - 2.08 * back - 1.57 * flick + 1.16 * look * near + 1.48 * wag;
    const midX = (capX + nibX) / 2 + bow, midY = (capY + nibY) / 2 + bow;
    set(pen, { d: `M${21.174 + capX} ${6.812 + capY}a1 1 0 0 0-3.986-3.987
      Q${10.515 + midX} ${9.5 + midY} ${3.842 + nibX} ${16.174 + nibY}
      a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497
      Q${14.5 + midX} ${13.486 + midY} ${21.174 + capX} ${6.812 + capY}z` });
  };
};

// The wax holds the lower scallops down for a moment as the upper ones peel.
export const Badge: Drawing = root => {
  const seal = path(root, "");
  const corners = [[3.85, 8.62], [8.63, 3.85], [15.37, 3.85], [20.15, 8.63],
    [20.15, 15.37], [15.38, 20.15], [8.63, 20.15], [3.85, 15.38]] as const;
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, pop = up * pulse(click, 0, .19, .58);
    const recoil = up * pulse(click, .34, .56, .82);
    const release = up * pulse(click, .55, .76, 1);
    const free = up - pop, play = free * over * (1 - .68 * recoil - .42 * release), beat = t % 2.3;
    const stamp = play * pulse(beat, .03, .64, 1.48);
    const ooze = play * pulse(beat, .32, .86, 1.7);
    const peel = play * pulse(beat, .97, 1.55, 2.17);
    const lift = play * pulse(beat, 1.26, 1.87, 2.3);
    const width = Math.max(.89, 1 + .09 * ooze + .09 * hold - .11 * peel - .11 * pop + .06 * recoil - .04 * release);
    const top = 3.85 + 3.88 * stamp + 3.9 * hold - 1.37 * peel - 1.04 * pop + 1.85 * recoil - .98 * release;
    const bottom = 20.15 + .65 * ooze - 3.7 * lift + .58 * hold + .19 * pop - 1.42 * release;
    const height = Math.max(.77, Math.min(1.08, (bottom - top) / 16.3));
    const look = free * (1 - .58 * over);
    const lean = 1.2 * look * x + 1.02 * play * wave(t, 2.3, -.05);
    let d = "";
    for (let i = 0; i <= 8; i++) {
      const [a, b] = corners[i % 8];
      const u = a - 12, v = b - 12;
      const px = 12 + width * u + lean * (1 - v / 10) + look * x * u * u / 100;
      const py = top + (b - 3.85) * height + look * (y * (1 + v * v / 100) - near * .75);
      const side = Math.cos(i * Math.PI / 4);
      const puff = look * (x * -side - y * Math.sin(i * Math.PI / 4));
      const radius = 4 - .39 * puff - .26 * side * side * ooze - .36 * hold - .24 * stamp;
      d += i ? `A${radius * width} ${radius * height} 0 0 1 ${px} ${py}` : `M${px} ${py}`;
    }
    set(seal, { d });
  };
};

// The inspector carries the handle level. The straps and bottom corners
// take successively longer to change direction with each stride.
export const Briefcase: Drawing = root => {
  const bag = path(root, "");
  const straps = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, tug = up * pulse(click, 0, .16, .49);
    const swing = up * (pulse(click, .12, .4, .67) - .55 * pulse(click, .67, .81, 1));
    const free = (up - tug) * (1 - .82 * Math.abs(swing)), play = free * over, look = free * (1 - .58 * over);
    const stride = -play * wave(t, 1.9);
    const trail = -play * wave(t, 1.9, -.09);
    const flex = -play * wave(t, 1.9, -.17);
    const handleY = 2 + 3.52 * hold - 1.49 * tug + .55 * play * wave(t, .95);
    const top = 6 + 3 * hold - 1.6 * up * pulse(click, .05, .28, .57) + .8 * stride * stride;
    const bottom = 20 + 1.71 * hold - .42 * look * near + 2.17 * look * y
      - 2.68 * trail * trail - 1.75 * swing * swing + 1.45 * tug;
    const run = 1.22 * stride + .47 * look * x + .9 * swing;
    const heel = 3.38 * trail + 2.65 * look * x + 3.18 * swing;
    const tilt = 2.45 * stride + 1.74 * look * x + 2.08 * swing;
    const width = 10 - .7 * look * near + 1.05 * hold - .68 * tug - .67 * trail * trail;
    const left = 12 - width, right = 12 + width;
    set(bag, { d: `M${left + run + 2} ${top + .8 * tilt}L${right + run - 2} ${top - .8 * tilt}
      A2 2 0 0 1 ${right + run} ${top - tilt + 2}
      L${right + heel} ${bottom - tilt - 2}A2 2 0 0 1 ${right + heel - 2} ${bottom - .8 * tilt}
      L${left + heel + 2} ${bottom + .8 * tilt}A2 2 0 0 1 ${left + heel} ${bottom + tilt - 2}
      L${left + run} ${top + tilt + 2}A2 2 0 0 1 ${left + run + 2} ${top + .8 * tilt}z` });
    const bend = .5 * heel + 1.68 * flex - .94 * swing;
    const waist = (handleY + bottom) / 2;
    set(straps, { d: `M${16 + heel} ${bottom - .4 * tilt}Q${16 + bend} ${waist} 16 ${handleY + 2}
      a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2Q${8 + bend} ${waist} ${8 + heel} ${bottom + .4 * tilt}` });
  };
};

// A quick double dab. The wet tuft keeps quivering after the collar slides.
export const Brush: Drawing = root => {
  const tuft = path(root, "");
  const handle = path(root, "");
  const collar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, flick = up * pulse(click, 0, .19, .52);
    const free = up - flick, play = free * over, look = free * (1 - .56 * over);
    const beat = t % 1.6;
    const dab = play * (pulse(beat, .18, .42, .67) + pulse(beat, .66, .86, 1.19));
    const ripple = play * (pulse(beat, .38, .54, .77) + pulse(beat, .83, 1, 1.36));
    const jiggle = up * (pulse(click, .18, .33, .5) - .65 * pulse(click, .5, .62, .78));
    const lift = play * wave(t, 1.6, .11);
    const dx = look * (1.35 * x + .65 * near) + 1.45 * lift + .95 * ripple + .74 * hold + 1.72 * flick;
    const dy = 1.37 * look * y + 3.66 * dab - 2.04 * play + 1.89 * hold - 3.24 * flick;
    const rx = 3.5 + .83 * look * near + 1.25 * ripple + 1.34 * hold - .65 * jiggle;
    const ry = Math.max(2.55, 3.5 + .67 * look * near - 1.02 * dab - .95 * hold + .86 * jiggle + .8 * ripple);
    const cx = 6.5 + dx, cy = 17.5 + dy;
    set(tuft, { d: `M${cx} ${cy + ry}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}
      a2.62 ${2.62 * ry / 3.5} 0 0 1-.708 ${1.792 * ry / 3.5}A1 ${ry / 3.5} 0 0 0 ${cx - rx} ${cy + ry}z` });
    const capX = 19.877 - look * (1.56 * x + .84 * near) - 4.6 * hold - 2.93 * dab
      - 1.9 * play + 1.64 * lift + .55 * flick;
    const capY = 4.123 - look * (1.56 * y - .88 * near) + 4.35 * hold + 3.48 * dab
      + 1.78 * play - 1.99 * lift - .79 * flick;
    const footX = cx + 1.968 * rx / 3.5, footY = cy - 1.968 * ry / 3.5;
    // Both feet follow the tuft ellipse. Project their span across the shaft
    // so its walls stay parallel and the collar meets both at right angles.
    const baseX = 1.501 * rx / 3.5, baseY = 1.501 * ry / 3.5;
    const nx = footY - capY, ny = capX - footX;
    const span = (baseX * nx + baseY * ny) / (nx * nx + ny * ny);
    const acrossX = nx * span, acrossY = ny * span;
    set(handle, { d: `M${footX + baseX} ${footY + baseY}L${capX + acrossX} ${capY + acrossY}
      a1 1 0 0 0 ${-2 * acrossX} ${-2 * acrossY}L${footX - baseX} ${footY - baseY}` });
    const slide = 4.032 / 11.409 + .19 * ripple - .085 * lift + .24 * up * pulse(click, .26, .6, 1);
    const midX = mix(footX, capX, slide), midY = mix(footY, capY, slide);
    set(collar, { d: `M${midX - acrossX} ${midY - acrossY}l${2 * acrossX} ${2 * acrossY}` });
  };
};

// A whisper needs a big breath in the little box behind the horn.
export const Volume: Drawing = root => {
  const horn = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, flare = up * pulse(click, 0, .19, .5);
    const rock = up * (pulse(click, .16, .4, .68) - .5 * pulse(click, .68, .8, 1));
    const free = up - flare, play = free * over, beat = t % 2.2;
    const whisper = play * pulse(beat, 0, .83, 1.43);
    const puff = play * pulse(beat, .39, 1.14, 1.62);
    const cough = play * pulse(beat, 1.17, 1.37, 1.62);
    const retreat = play * pulse(beat, 1.4, 1.78, 2.2);
    const look = free * (1 - .61 * over);
    const back = 2 + look * (1.33 * near + .61 * x) + 1.85 * whisper - 1.33 * puff - .94 * hold
      + 1.52 * flare + 2.19 * cough + .9 * rock;
    const neck = 5.416 + look * (.62 * x + .7 * near) + 2.56 * whisper + 1.14 * puff + 1.41 * hold + 1.3 * rock;
    const box = 4 - 1.09 * look * near + .59 * puff - .61 * hold - 1.47 * flare - .92 * whisper;
    const mouth = 11 + look * (2.2 * near + 1.64 * x) + 5.36 * whisper + 3.94 * cough
      - 1.26 * retreat + 1.25 * hold + 2.54 * flare + 3.19 * rock;
    const lip = 7.298 - 1.2 * whisper + 2.03 * cough - 1.56 * hold + 2.56 * flare;
    const center = 12 + 2.39 * look * y - 1.1 * whisper + 1.13 * puff - 2.48 * cough + 1.8 * retreat - 1.82 * rock;
    const round = 1 + .92 * hold + .7 * puff;
    set(horn, { d: `M${mouth} ${center - lip}a.705.705 0 0 0-1.203-.498
      L${neck + .997} ${12 - box - .413}a1.4 1.4 0 0 1-.997.413H${back + round}
      a${round} ${round} 0 0 0 ${-round} ${round}V${12 + box - round}
      a${round} ${round} 0 0 0 ${round} ${round}H${neck}a1.4 1.4 0 0 1 .997.413
      L${mouth - 1.204} ${center + lip + .499}A.705.705 0 0 0 ${mouth} ${center + lip}z` });
    pose(horn, { cx: back, turn: 7 * look * x - 8 * whisper + 8 * retreat + 6 * play * wave(t, 2.2) + 11 * rock });
  };
};

// Each brace bends at its elbow. Leave a gap between the fingertips even
// as the dog-ear comes down over the parcel.
export const FileBraces: Drawing = root => {
  const page = path(root, "");
  const fold = path(root, "");
  const arms = [path(root, ""), path(root, "")];
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, fling = up * pulse(click, 0, .2, .55);
    const catchUp = up * pulse(click, .29, .51, .75);
    const free = up - fling, play = free * over, beat = t % 2.1;
    const look = free * (1 - .6 * over);
    const hug = play * pulse(beat, 0, .61, 1.53);
    const poke = play * pulse(beat, .22, .88, 1.78);
    const tuck = play * pulse(beat, .67, 1.29, 2.1);
    const swing = play * wave(t, 2.1, -.035);
    const unlatch = play * pulse(beat, 1.36, 1.8, 2.1);
    const corner = 1.25 * tuck + .6 * look * near + hold - 2.22 * up * pulse(click, .09, .32, .66)
      + up * pulse(click, .58, .76, 1);
    set(page, { d: `M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2H${14 - corner}a2.4 2.4 0 0 1 1.704.706
      l${3.588 + corner} ${3.588 + corner}A2.4 2.4 0 0 1 20 ${8 + corner}v${12 - corner}a2 2 0 0 1-2 2z` });
    set(fold, { d: `M${14 - corner} 2v${5 + corner}a1 1 0 0 0 1 1H20` });
    const center = 15 + .67 * look * y + .48 * tuck - .64 * fling;
    const size = 3 + .36 * hug - .6 * tuck - .39 * hold + .76 * fling - .36 * catchUp;
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      const reach = look * side * x + .47 * swing * side;
      const end = Math.max(1.64, 2 + reach + .62 * look * near - .65 * hug + 1.59 * fling - .33 * hold - .36 * catchUp);
      const wrist = Math.max(end + .7, 3 + .55 * reach + .33 * poke - .69 * hold + .71 * fling);
      const elbow = Math.max(wrist + .67, 4 + .68 * poke - .78 * hold + .62 * reach + 1.01 * fling);
      const finger = wrist - end;
      const joint = elbow - wrist;
      set(arms[i], { d: `M${12 + side * end} ${center - size}
        a${finger} 1 0 0 ${i} ${side * finger} 1V${center - 1}
        a${joint} 1 0 0 ${1 - i} ${side * joint} 1
        a${joint} 1 0 0 ${1 - i} ${-side * joint} 1V${center + size - 1}
        a${finger} 1 0 0 ${i} ${-side * finger} 1` });
    }
    pose(root, { turn: 5.6 * look * x + 8.24 * swing - 6 * fling + 3.3 * catchUp,
      y: .93 * look * y + 1.31 * hug - 1.45 * tuck + .68 * hold + .96 * unlatch,
      sx: 1 + .112 * poke - .095 * unlatch - .055 * hold + .055 * fling, sy: 1 });
  };
};

// The upright goes through first. The crossbar catches up with a bounce.
export const ListPlus: Drawing = root => {
  const rows = path(root, "");
  const upright = path(root, "");
  const bar = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const up = 1 - hold, leap = up * pulse(click, 0, .19, .5);
    const free = up - leap, play = free * over, beat = t % 1.8;
    const look = free * (1 - .64 * over);
    const shuffle = play * pulse(beat, 0, .37, 1.06);
    const parting = play * pulse(beat, .16, .64, 1.38);
    const sidle = play * pulse(beat, .4, .94, 1.74);
    const bounce = play * (pulse(beat, .78, 1.08, 1.33) - .57 * pulse(beat, 1.33, 1.5, 1.8));
    const stretch = up * pulse(click, .17, .44, .7);
    const close = up * pulse(click, .43, .66, 1);
    const settle = play * wave(t, .9, .04);
    const left = 3 - 1.63 * hold - .85 * shuffle + .75 * settle;
    const tilt = 1.06 * look * y + .76 * play * wave(t, 1.8);
    const px = 18 - 3.85 * sidle - look * (1.51 * near - .92 * x) - 1.35 * leap + 1.38 * stretch;
    const py = 12 + 1.55 * look * y + .77 * play * wave(t, .9, -.15) - .8 * leap + .55 * stretch;
    const size = 3 - .94 * hold + 1.04 * leap + .41 * bounce;
    const spread = Math.max(size + Math.abs(py - 12) + 3.33,
      7 + 2.23 * parting + .65 * look * near + 1.24 * leap - 1.18 * close + .95 * settle);
    const lag = .92 * sidle - 1.17 * bounce + .55 * stretch;
    const middle = Math.min(11 - 3.54 * shuffle - 2.57 * hold - 2.31 * look * near + 1.78 * stretch,
      px + lag - size - 3.78);
    const edge = 16 - 2.81 * hold + 1.72 * shuffle - 2.56 * sidle + 1.37 * close + .88 * look * x;
    set(rows, { d: `M${edge + tilt} ${12 - spread}L${left} ${12 - spread + .32 * tilt}M${middle} 12H${left}
      M${edge - tilt} ${12 + spread}L${left} ${12 + spread + .32 * tilt}` });
    set(upright, { d: `M${px} ${py - size}v${2 * size}` });
    set(bar, { d: `M${px + lag - size} ${py + .84 * bounce}h${2 * size}` });
  };
};
