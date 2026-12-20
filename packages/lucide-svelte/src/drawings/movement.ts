import { path, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Fade the reply faster near full pressure so a re-tap can reset the clock quietly.
function releaseWeight(hold: number) {
  return (1 - hold) * (1 - hold * hold);
}

// The heels slide first. The corner plants square and each arm takes its own bounce.
export const ArrowDownRight: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.7;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .2) - ramp(click, .52, 1));
    const play = listen * over;
    const look = listen * (1 - .7 * over);
    const lean = play * pulse(beat, 0, .31, .61);
    const slide = play * pulse(beat, .31, .63, 1.22) + reply * pulse(click, 0, .18, .54);
    const land = play * pulse(beat, .43, .74, 1.26) + reply * pulse(click, .04, .26, .56);
    const hop = play * pulse(beat, .79, .99, 1.24) + reply * pulse(click, .29, .48, .74);
    const stamp = play * pulse(beat, 1.08, 1.29, 1.7) + reply * pulse(click, .52, .7, 1);
    const glance = play * wave(t, 1.7, .42);
    const run = 1.45 * near * look - 2.1 * lean + 3.9 * land - 1.4 * hop + 1.6 * stamp - 3.15 * hold;
    const px = 17 + run + .85 * x * look + .65 * glance;
    const py = 17 + run + .85 * y * look - .65 * glance;
    const heel = 7 + near * look - 3 * lean + 4.8 * slide - 2.45 * hold + stamp;
    const kick = 1.6 * lean + 1.4 * slide - 1.4 * hop + .75 * glance + (y - x) * look;
    set(shaft, { d: `M${heel + kick} ${heel - kick}Q${(heel + px) / 2 - .38 * kick} ${(heel + py) / 2 + .38 * kick} ${px} ${py}` });

    const spread = 1.75 * near * look - 1.8 * slide + 2.25 * land - 1.6 * hop + .85 * stamp - 2.2 * hold;
    const reach = 10 - 1.8 * lean + 1.3 * land - 1.65 * hold;
    const flap = play * pulse(beat, .68, .86, 1.1) + reply * pulse(click, .21, .35, .51);
    set(head, { d: `M${px + spread + 1.18 * flap} ${py - reach + glance}L${px} ${py}l${-reach - glance} ${spread + 1.65 * hop}` });
  };
};

// The tail fetches the parcel. Both arms cup it once the shaft has reeled it in.
export const ArrowDownLeft: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.2;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .16) - ramp(click, .53, 1));
    const play = over * listen;
    const look = listen * (1 - .72 * over);
    const fetch = play * pulse(beat, 0, .53, 1.02);
    const draw = play * pulse(beat, .55, 1.04, 1.88) + reply * pulse(click, .07, .33, .71);
    const tuck = play * pulse(beat, .7, 1.18, 2.2) + reply * pulse(click, 0, .19, .63);
    const hug = play * pulse(beat, 1.02, 1.43, 2.15) + reply * pulse(click, .1, .29, .55);
    const flick = play * wave(t, 1.1) + reply * (pulse(click, .26, .45, .68) - .68 * pulse(click, .57, .74, 1));
    const seat = 1.45 * near * look - 1.7 * fetch + 3.1 * tuck + 1.6 * hold;
    const px = 7 - seat + .9 * x * look;
    const py = 17 + seat + .9 * y * look;
    const tail = 2.6 * near * look + 4.3 * fetch - 3.5 * draw - 2.5 * hold;
    const toss = 1.3 * flick + (x + y) * look;
    const bend = 1.4 * draw - 1.4 * fetch - .35 * toss;
    set(shaft, { d: `M${17 + tail + toss} ${7 - tail + toss}Q${12 + bend} ${12 + bend} ${px} ${py}` });

    const curl = 1.5 * hold + 2.8 * hug - 1.45 * near * look - 1.5 * fetch;
    const length = 10 + 1.15 * fetch - .9 * hold - 1.25 * draw;
    const cup = 1.1 * (hold + hug);
    set(head, { d: `M${px + length} ${py - curl}Q${px + length / 2} ${py + cup} ${px} ${py}q${-cup} ${-length / 2} ${curl} ${-length}` });
  };
};

// Two knocks, then a shoulder against the drawer. The tail swings on the planted point.
export const ArrowUpLeft: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.9;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .16) - ramp(click, .53, 1));
    const play = over * listen;
    const look = listen * (1 - .67 * over);
    const knock = play * (pulse(beat, 0, .16, .34) + pulse(beat, .32, .46, .72));
    const shoulder = play * pulse(beat, .67, 1.13, 1.89);
    const jab = reply * pulse(click, 0, .16, .47);
    const recoil = reply * pulse(click, .26, .46, .66);
    const push = play * pulse(beat, .42, .88, 1.55) + reply * pulse(click, .06, .28, .62);
    const echo = play * pulse(beat, 1.36, 1.61, 1.9) + reply * pulse(click, .48, .68, 1);
    const point = 7 - 2.3 * near * look - 3.15 * knock - 3.25 * shoulder - 4.25 * jab + 1.6 * recoil - echo + 3.1 * hold;
    const px = point + 1.05 * x * look;
    const py = point + 1.05 * y * look;
    const lift = 2.5 * shoulder - 1.75 * echo + (y - x) * look;
    const reach = 10 - 2.35 * hold + 1.25 * knock + 1.6 * jab - recoil;
    const open = 2.2 * push + echo - 1.35 * knock - 1.6 * recoil;
    set(head, { d: `M${px - open} ${py + reach - lift}L${px} ${py}l${reach + lift} ${-open}` });
    const tail = 17 - 3.55 * push - 1.5 * shoulder + 2.75 * hold + 1.3 * recoil;
    const swing = 2.6 * shoulder - 2.2 * echo + 1.2 * knock + .85 * push;
    const bow = (x - y) * look + 1.6 * knock - 1.05 * shoulder + 1.35 * echo;
    set(shaft, { d: `M${px} ${py}Q${(px + tail) / 2 + bow} ${(py + tail) / 2 - bow} ${tail + swing} ${tail - swing}` });
  };
};

// The two porters pass shoulder to shoulder. Their points dip to set down the trays.
export const ArrowRightLeft: Drawing = root => {
  const lanes = [1, -1].map(dir => ({ dir, shaft: path(root, ""), head: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .18) - ramp(click, .51, 1));
    const look = listen * (1 - .68 * over);
    const play = over * listen;
    const dart = reply * pulse(click, 0, .2, .55);
    const flare = reply * pulse(click, .08, .31, .56);
    const parting = reply * pulse(click, .35, .57, .88);
    for (const { dir, shaft, head } of lanes) {
      const beat = (t + (dir === 1 ? 0 : 1.67)) % 2;
      const step = play * (pulse(beat, 0, .41, 1.18) - pulse(beat, 1, 1.57, 2));
      const nod = play * pulse(beat, .33, .61, .98) + reply * pulse(click, .16, .34, .55);
      const lift = play * pulse(beat, 1.18, 1.48, 1.93) + reply * pulse(click, .54, .74, 1);
      const favour = (.65 * x - 1.85 * y) * look;
      const advance = 2.15 * step - 2.6 * hold + 2.35 * dart - 1.1 * parting;
      const level = 12 - dir * (5 - .65 * look * near - 1.14 * hold - .12 * dart + .65 * parting);
      const tip = 12 + dir * (8 + advance) + favour;
      const tail = 12 + dir * (-8 + advance + 1.1 * nod + .8 * hold - 1.45 * dart) + favour;
      const dip = 1.15 * nod - 1.1 * lift + .65 * y * look;
      const py = level + dip;
      const span = 4 - .85 * hold + .85 * flare - .65 * lift;
      const lean = 1.65 * nod - 1.2 * lift + .65 * y * look;
      set(shaft, { d: `M${tail} ${level - .55 * dip}Q12 ${level - dip} ${tip} ${py}` });
      set(head, { d: `M${tip - dir * (4 - lean)} ${py - span}L${tip} ${py}l${-dir * (4 + lean)} ${span}` });
    }
  };
};

// The shelf yields under the point. Its ends kick up while the wings are still falling.
export const ArrowDownToLine: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");
  const shelf = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.8;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .2) - ramp(click, .5, 1));
    const play = over * listen;
    const look = listen * (1 - .7 * over);
    const lift = play * pulse(beat, 0, .36, .66);
    const drop = play * pulse(beat, .39, .66, .96) + reply * pulse(click, 0, .21, .45);
    const bend = play * pulse(beat, .54, .74, 1) + reply * pulse(click, .11, .26, .47);
    const bounce = play * pulse(beat, .73, 1, 1.31) + reply * pulse(click, .25, .46, .66);
    const flap = play * pulse(beat, .88, 1.15, 1.46) + reply * pulse(click, .34, .54, .77);
    const settle = play * pulse(beat, 1.1, 1.4, 1.8) + reply * pulse(click, .51, .69, 1);
    const ring = play * pulse(beat, 1.37, 1.61, 1.8) + reply * pulse(click, .71, .84, 1);
    const px = 12 + 1.85 * x * look;
    const sag = 1.2 * near * look + 3.55 * bend - 1.85 * bounce + 1.9 * settle - ring;
    const edge = 21 - 1.85 * bend - .9 * settle - .55 * lift;
    set(shelf, { d: `M5 ${edge}Q${px} ${edge + 2 * sag} 19 ${edge}` });
    const py = Math.min(edge + sag - 4, 17 + (1.5 * near + .6 * y) * look - 3.75 * lift
      + 3.1 * drop - 3.15 * bounce + 1.85 * settle - .7 * ring - 4 * hold);
    const wing = 6 - 1.95 * hold - 1.15 * lift + 1.45 * bend + 1.45 * flap - .9 * settle;
    const depth = 6 + .95 * lift - 1.12 * bend + 1.5 * bounce - 1.65 * flap + settle;
    const top = 3 - 1.1 * (hold + lift) + 3.7 * bend + 1.4 * settle + (near + .7 * y) * look;
    set(shaft, { d: `M${px} ${py}L${12 + .65 * x * look} ${top}` });
    set(head, { d: `M${px - wing} ${py - depth - x * look}L${px} ${py}l${wing} ${-depth + x * look}` });
  };
};

// A springboard fires the stem up through the wings, then twangs beneath it.
export const ArrowUpFromLine: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");
  const board = path(root, "");
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.6;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .15) - ramp(click, .49, 1));
    const play = over * listen;
    const look = listen * (1 - .73 * over);
    const load = play * pulse(beat, 0, .32, .54) + hold;
    const crouch = play * pulse(beat, .06, .4, .62) + hold;
    const launch = play * pulse(beat, .4, .62, 1.18) + reply * pulse(click, 0, .19, .57);
    const spread = play * pulse(beat, .53, .79, 1.13) + reply * pulse(click, .06, .26, .56);
    const twang = play * pulse(beat, .4, .55, .75) + reply * pulse(click, 0, .14, .35);
    const dip = play * pulse(beat, .62, .8, 1) + reply * pulse(click, .22, .38, .56);
    const fall = play * pulse(beat, .91, 1.22, 1.6) + reply * pulse(click, .34, .6, 1);
    const flutter = play * pulse(beat, 1.17, 1.39, 1.6) + reply * pulse(click, .6, .79, 1);
    const px = 12 + 2.05 * x * look;
    const py = 3 - (.85 * near - .45 * y) * look + 4.95 * crouch - 1.45 * launch + 2.35 * fall - .9 * flutter;
    const wing = 6 - 2.1 * crouch + 2.15 * spread - 1.65 * fall + 1.45 * flutter;
    const depth = 6 - .8 * crouch + 1.75 * launch - 3.1 * spread + 1.5 * fall - 2.15 * flutter;
    set(head, { d: `M${px + wing} ${py + depth - x * look}L${px} ${py}l${-wing} ${depth + x * look}` });
    const edge = 21 - 2.9 * load - 1.4 * near * look - 1.5 * dip + .45 * twang;
    const sag = 4 * load + 2.3 * near * look - 2.8 * twang + 2.35 * dip - .65 * fall;
    const foot = Math.min(edge + sag - 3.95, 17 + 1.9 * load - 5.1 * launch + .8 * fall - 1.65 * flutter);
    set(shaft, { d: `M${px} ${py}L12 ${foot}` });
    set(board, { d: `M5 ${edge}Q12 ${edge + 2 * sag} 19 ${edge}` });
  };
};

// Measure one wall at a time, keeping the crossing still as each arm extends.
export const Move: Drawing = root => {
  const axes = [path(root, ""), path(root, "")];
  const arms = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], i) =>
    ({ dx, dy, i, head: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .17) - ramp(click, .6, 1));
    const play = over * listen;
    const look = listen * (1 - .82 * over);
    const pop = reply * pulse(click, 0, .17, .43);
    let top = 0, right = 0;
    for (const { dx, dy, i, head } of arms) {
      const beat = (t + 2.4 - i * .6) % 2.4;
      const tryWall = play * pulse(beat, 0, .28, .66);
      const fan = play * pulse(beat, .17, .4, .73);
      const trail = play * pulse(beat, 1.49, 1.76, 2.1);
      const flick = reply * pulse(click, .19 + i * .1, .36 + i * .1, .62 + i * .1);
      const echo = reply * pulse(click, .46 + i * .08, .58 + i * .08, .76 + i * .08);
      const dot = (x * dx + y * dy) * look;
      const length = 10 - .6 * near * look + 1.46 * dot - 1.4 * play + 2.3 * tryWall
        - 1.88 * trail - 2.8 * hold + .8 * pop - 2.2 * flick + .55 * echo;
      const tipX = 12 + length * dx, tipY = 12 + length * dy;
      const span = 3 + .42 * near * look + .96 * dot + 1.65 * fan - .75 * trail - .95 * hold
        + 1.1 * pop - .7 * flick + .55 * echo;
      const depth = 3 + .3 * dot + 1.12 * tryWall - 1.28 * fan - .85 * trail - .72 * hold - .55 * pop + .4 * flick;
      const lean = 1.05 * tryWall - .92 * fan - .4 * trail + .42 * (x * dy - y * dx) * look;
      if (i === 0) top = tipY;
      else if (i === 1) right = tipX;
      else if (i === 2) set(axes[0], { d: `M12 ${top}V${tipY}` });
      else set(axes[1], { d: `M${tipX} 12H${right}` });
      set(head, { d: `M${tipX - dx * (depth + lean) - dy * span} ${tipY - dy * (depth + lean) + dx * span}L${tipX} ${tipY}l${-dx * (depth - lean) + dy * span} ${-dy * (depth - lean) - dx * span}` });
    }
  };
};

const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

// Trace from the horizontal end around the elbow. Reversing both legs faces it inward.
function bracket(px: number, py: number, dx: number, dy: number, width: number, height: number, r: number) {
  return `M${px - dx * width} ${py}H${px - dx * r}a${r} ${r} 0 0 ${dx === dy ? 0 : 1} ${dx * r} ${-dy * r}V${py - dy * height}`;
}

// Pin the first diagonal, pull the other taut, then strain to hold all four corners.
export const Maximize: Drawing = root => {
  const pins = corners.map(([dx, dy], i) => ({ dx, dy, delay: [0, .51, .23, .72][i], node: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.1;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .18) - ramp(click, .56, 1));
    const play = over * listen;
    const look = listen * (1 - .82 * over);
    const fling = reply * pulse(click, 0, .18, .53);
    const recoil = reply * pulse(click, .23, .42, .68);
    const tremble = reply * pulse(click, .31, .58, 1);
    for (const { dx, dy, delay, node } of pins) {
      const pull = play * (ramp(beat, delay, delay + .35) - ramp(beat, 1.44 + delay * .28, 2.1));
      const catchUp = play * pulse(beat, delay + .12, delay + .4, delay + .7);
      const effort = play * pulse(beat, 1, 1.4, 1.84);
      const shake = .56 * effort * wave(beat, .23, delay) + .85 * tremble * wave(click, .25, delay * .4);
      const aim = (dx * x + dy * y) * look;
      const radius = 9 + .58 * near * look + .69 * aim - 2.15 * play + 3.12 * pull
        - 2.75 * hold + 1.55 * fling - 1.6 * recoil + shake;
      const reach = 5 + 1.35 * near * look + .55 * aim - .85 * play + 1.75 * pull + .85 * catchUp
        - .9 * hold + 1.55 * fling - .75 * recoil;
      const stretch = .9 * catchUp + .6 * (dx * x - dy * y) * look - shake;
      set(node, { d: bracket(12 + dx * radius, 12 + dy * radius, dx, dy,
        reach + stretch, reach - stretch, 2 - .8 * pull - .88 * hold - .9 * fling) });
    }
  };
};

// Pinch the centre, then test the fit twice, diagonal by diagonal.
export const Minimize: Drawing = root => {
  const fingers = corners.map(([dx, dy], i) => ({ dx, dy, i, node: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 2.3;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .14) - ramp(click, .58, 1));
    const play = over * listen;
    const look = listen * (1 - .8 * over);
    const pinch = play * pulse(beat, 0, .4, .97) + reply * pulse(click, 0, .14, .36);
    const gather = play * (ramp(beat, .55, .88) - ramp(beat, 1.38, 2.3));
    for (const { dx, dy, i, node } of fingers) {
      const delay = i % 2 * .34;
      const squeeze = play * pulse(beat, .76 + delay, 1.03 + delay, 1.4 + delay);
      const relax = play * pulse(beat, 1.37 + delay, 1.86 + .55 * delay, 2.3);
      const spring = reply * pulse(click, .16, .37 + i * .055, .66 + i * .07);
      const settle = reply * pulse(click, .47 + i * .07, .65 + i * .065, .805 + i * .065);
      const aim = Math.max(0, dx * x + dy * y) * look;
      const radius = Math.max(1.93, 4 - .65 * near * look - .87 * aim - 1.95 * pinch - .75 * gather
        - 1.2 * squeeze + 1.18 * relax - 1.55 * hold + 1.75 * spring - .87 * settle);
      const reach = 5 + .75 * aim - 1.85 * hold - .65 * pinch - 1.35 * gather + 1.6 * squeeze
        + 1.1 * relax + .5 * spring - .95 * settle;
      const curl = .88 * (dx * x - dy * y) * look + (i % 2 ? -1 : 1) * (squeeze + .75 * relax);
      set(node, { d: bracket(12 + dx * radius, 12 + dy * radius, -dx, -dy,
        reach + curl, reach - curl, 2 - .8 * pinch - .85 * hold - .9 * squeeze + .6 * spring) });
    }
  };
};

// Snap the cloth from the middle. The four brackets catch, then shake in sequence.
export const Expand: Drawing = root => {
  const arms = corners.map(([dx, dy], i) => ({ dx, dy, i, shaft: path(root, ""), head: path(root, "") }));
  return ({ near, x, y, over, hold, click, t }) => {
    const beat = t % 1.9;
    const reply = releaseWeight(hold);
    const listen = 1 - hold - reply * (ramp(click, 0, .18) - ramp(click, .62, 1));
    const play = over * listen;
    const look = listen * (1 - .79 * over);
    const gather = play * pulse(beat, 0, .27, .51);
    const throwOut = play * pulse(beat, .25, .49, .85) + reply * pulse(click, 0, .15, .42);
    const catchUp = play * pulse(beat, .36, .62, 1.04) + reply * pulse(click, .07, .26, .51);
    const stretch = play * (ramp(beat, .54, .8) - ramp(beat, 1.49, 1.9));
    for (const { dx, dy, i, shaft, head } of arms) {
      const aim = (dx * x + dy * y) * look;
      const delay = i * .21;
      const shake = play * pulse(beat, .67 + delay, .85 + delay, 1.1 + delay)
        + reply * pulse(click, .25 + .035 * i, .39 + .035 * i, .59 + .035 * i);
      const tug = play * pulse(beat, .89 + delay, 1.1 + delay, 1.27 + delay)
        + reply * pulse(click, .42 + .04 * i, .61 + .04 * i, .88 + .04 * i);
      const radius = 9 + .38 * near * look + .92 * aim - 1.63 * gather - 1.7 * hold
        + 1.05 * throwOut + .9 * catchUp - 1.25 * shake + .94 * tug;
      const tipX = 12 + dx * radius, tipY = 12 + dy * radius;
      const start = Math.max(2.1, 3 - .66 * near * look - .43 * aim - .32 * gather - .55 * hold
        + 1.45 * throwOut - 1.45 * catchUp + .97 * stretch - .85 * shake + .35 * tug);
      const bend = 1.05 * throwOut - .9 * catchUp + .82 * shake - .8 * tug;
      const mid = (radius + start) / 2;
      set(shaft, { d: `M${12 + dx * start} ${12 + dy * start}Q${12 + dx * (mid + bend)} ${12 + dy * (mid - bend)} ${tipX} ${tipY}` });
      const reach = 5 + .75 * near * look + .56 * aim - .3 * gather - .25 * hold
        - .2 * throwOut + 1.65 * catchUp + .4 * stretch + .85 * tug;
      const flare = .55 * Math.max(0, aim) + .55 * gather + .6 * hold + 1.1 * catchUp + .85 * tug;
      // Lengthen the leg the shaft bows toward and keep neighbouring caps apart.
      const flutter = -.75 * bend;
      const width = Math.min(radius - 2.1, reach + flutter);
      const height = Math.min(radius - 2.1, reach - flutter);
      set(head, { d: `M${tipX - dx * width} ${tipY + dy * flare}L${tipX} ${tipY}l${dx * flare} ${-dy * height}` });
    }
  };
};
