import { mix, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Both sheets have the same rounded diagonal crease. Its two ends stay
// attached to the paper while the loose corner can curl independently.
function sheet(size: number, dx: number, dy: number, bow: number, lift: number) {
  const left = 20 - size, bottom = 2 + size;
  const x = left + dx, y = bottom + dy;
  const r = size / 6;
  // Small folds need room for a straight edge between the two rounded ends.
  const corner = Math.min(1, r);
  const radius = 2.4 * corner;
  return `M6 22a2 2 0 0 1-2-2Q${4 + bow} 12 4 4a2 2 0 0 1 2-2H${left}
    a${radius} ${radius} 0 0 1 ${1.704 * corner} ${.706 * corner}L${20 - .708 * corner} ${bottom - 1.706 * corner}A${radius} ${radius} 0 0 1 20 ${bottom}
    Q${20 + bow} ${10 + bottom / 2} 20 20a2 2 0 0 1-2 2Q12 ${22 - lift} 6 22Z
    M${left} 2C${left} ${2 + 3 * r} ${x} ${y - 3 * r} ${x} ${y - r}
    a${r} ${r} 0 0 0 ${r} ${r}C${x + 3 * r} ${y} ${20 - 3 * r} ${bottom} 20 ${bottom}`;
}

export const File: Drawing = root => {
  const page = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const turn = (1 - hold) * pulse(click, 0, .27, .54);
    const slap = (1 - hold) * pulse(click, .27, .52, .75);
    const flutter = (1 - hold) * pulse(click, .53, .7, .97);
    const free = (1 - hold) * (1 - pulse(click, 0, .27, .78));
    const look = free * (1 - .68 * over);
    const play = over * free;
    const beat = t % 2.4;
    // The corner puffs up, is pressed almost flat and held there,
    // trembling, until it springs up bigger than before. The page then
    // stands up straight as if that was the plan, and the corner twitches.
    const swell = play * pulse(beat, 0, .08, .16);
    const press = play * (.6 * ramp(beat, .12, .3) - .25 * pulse(beat, .3, .4, .52) + .4 * ramp(beat, .46, .64) - ramp(beat, 1.06, 1.12));
    const quiver = play * pulse(beat, .5, .66, 1.08) * Math.sin(2 * Math.PI * beat / .09);
    const strain = play * (ramp(beat, .45, 1.08) - ramp(beat, 1.08, 1.24));
    const slip = play * pulse(beat, .74, .82, .94);
    const spring = play * pulse(beat, 1.06, 1.18, 1.52);
    const settle = play * pulse(beat, 1.4, 1.58, 1.86);
    const proud = play * pulse(beat, 1.7, 1.98, 2.4);
    const twitch = play * (pulse(beat, 1.9, 1.98, 2.07) + .8 * pulse(beat, 2.08, 2.16, 2.27));
    const ripple = play * (1 - press) * wave(t, 1.2);
    const fold = free * (.25 * open + .75 * open * (1 - over) - 1.4 * near * (1 - over)) + .8 * swell - 2.2 * press + 2.6 * spring
      - .7 * settle + .25 * ripple + 1.2 * twitch + 1.6 * slip;

    // Pinch the edge, roll it deep across the page, then let the bottom
    // edge catch up and send one smaller ripple back to the corner.
    const size = 6 + fold - .85 * hold + 1.8 * turn - 1.18 * slap + .74 * flutter;
    const dx = 1.68 * x * look - .43 * fold - .65 * hold - 2.15 * turn + .32 * slap + .8 * quiver - .9 * spring - .75 * press;
    const dy = 1.56 * y * look + .42 * fold + .9 * hold + 3.48 * turn - .35 * slap + .8 * quiver + 1.2 * spring + .75 * press;
    const bow = 1.2 * x * look + ripple - 2.85 * hold + 1.02 * turn - 2 * slap + flutter + 1.4 * proud + .9 * spring - 2.8 * strain;
    const lift = .7 * near * free * (1 - over) - 1.84 * y * look + 3.65 * hold - 1.65 * turn + 2.35 * slap + .9 * press - 1.2 * spring - 2 * strain;
    pose(root, {
      x: .56 * x * look, y: 1.14 * y * look + .7 * hold - .8 * turn + .4 * press - .5 * proud,
      turn: 5 * x * look + 2 * ripple - 8 * hold + 8 * turn - 4 * slap + flutter + 1.5 * press + 5.5 * strain - 2 * slip - 5 * spring - 4 * proud + 1.5 * twitch,
    });
    set(page, { d: sheet(size, dx, dy, bow, lift) });
  };
};

export const FileText: Drawing = root => {
  const page = path(root, "");
  const lines = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const feed = (1 - hold) * pulse(click, 0, .24, .54);
    const stop = (1 - hold) * pulse(click, .28, .51, .8);
    const free = (1 - hold) * (1 - pulse(click, 0, .24, .9));
    const look = free * (1 - .7 * over);
    const play = over * free;
    const beat = t % 2.4;
    // The sign-off runs out to the margin and is cut back hard, then the
    // greeting quietly tries a longer word and loses its nerve.
    const signOff = play * (-pulse(beat, 0, .07, .15) + 5 / 3 * (ramp(beat, .15, .25) + ramp(beat, .3, .4) + ramp(beat, .45, .55)) - 7.5 * ramp(beat, .9, 1.04)
      + 1.25 * (ramp(beat, 1.14, 1.24) + ramp(beat, 1.32, 1.42)));
    const margin = play * (ramp(beat, .35, .55) - ramp(beat, .9, 1.04));
    const cut = play * pulse(beat, .9, .98, 1.18);
    const doubt = play * (pulse(beat, .6, .68, .78) + pulse(beat, 1.12, 1.28, 1.5));
    const creep = play * (.5 * ramp(beat, 1.52, 1.62) + .5 * ramp(beat, 1.76, 1.86) - ramp(beat, 2.06, 2.18));
    const jog = play * (pulse(beat, .15, .2, .27) + pulse(beat, .3, .35, .42) + pulse(beat, .45, .5, .57) + pulse(beat, 1.14, 1.19, 1.26)
      + pulse(beat, 1.32, 1.37, 1.44) + pulse(beat, 1.52, 1.57, 1.64) + pulse(beat, 1.76, 1.81, 1.88));
    const shy = play * pulse(beat, 2.06, 2.13, 2.36);
    const roll = play * wave(t, 1.2);
    const ready = free * mix(near, 1, .86 * open);
    // The fold gives up space for the greeting, then folds back over it.
    const fold = 6 - .4 * ready + .3 * open * (1 - over) * free - .15 * feed + .7 * hold + .28 * roll - 1.65 * creep - .8 * shy + .55 * doubt;
    pose(root, {
      x: .7 * x * look, y: y * look + 1.35 * hold - 1.35 * feed + .58 * stop + .9 * cut - .5 * margin - .6 * jog,
      turn: 5 * x * look - 4 * hold + 3 * feed + 2 * roll + 4 * margin - 5 * cut - 3 * shy + 1.5 * doubt + 1.5 * jog,
    });
    const dx = .58 * x * look + .4 * ready + .5 * feed;
    const dy = .93 * y * look + .4 * cut;
    set(page, { d: sheet(fold, dx, dy, 1.25 * x * look - 1.7 * hold + 1.3 * margin, 2.1 * hold - 1.3 * feed + .8 * cut) });

    // On release the three rows spring out of the left margin in order,
    // including on a keyboard tap.
    function row(i: number, length: number) {
      const strike = (1 - hold) * pulse(click - .105 * i, 0, .22, .62);
      const settle = (1 - hold) * pulse(click - .105 * i, .27, .48, .78);
      const start = 8 + .4 * x * look + .3 * roll + .72 * i * hold - .5 * strike;
      const height = 9 + 4 * i + .86 * y * look + .45 * (1 - i) * hold - .72 * strike + .2 * settle - .5 * (i - 1) * cut;
      const delay = (1 - hold) * pulse(click, 0, .08, .14 + .1 * i);
      const width = mix(length, 1.5 + .54 * i, hold + .41 * i * delay) + (i ? 1.16 : 1.86) * strike - .72 * settle;
      return `M${start} ${height}h${width}`;
    }
    set(lines, { d: row(0, 2 + 1.26 * ready + .8 * open * (1 - over) * free + .45 * x * look + 3.4 * creep)
      + row(1, 8 - .65 * ready + .82 * x * look + 1.6 * margin - .9 * cut + .5 * shy)
      + row(2, 8 - 2.57 * ready + 1.38 * x * look - 1.6 * open * free + signOff - 1.3 * play * pulse(beat, .6, .68, .78)) });
  };
};

export const CodeXml: Drawing = root => {
  const brackets = path(root, "");
  const slash = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const split = (1 - hold) * pulse(click, 0, .23, .5);
    const snap = (1 - hold) * pulse(click, .25, .48, .71);
    const echo = (1 - hold) * pulse(click, .48, .68, .98);
    const free = (1 - hold) * (1 - pulse(click, 0, .23, .81));
    const look = free * (1 - .72 * over);
    const play = over * free;
    const beat = t % 2.1;
    // Short, short, long. The closing bracket jumps a moment after each
    // knock, the slash rings, and the opening one leans in and nods.
    const key = (b: number) => pulse(b, .1, .15, .25) + pulse(b, .3, .35, .45) + ramp(b, .56, .63) - ramp(b, .94, 1.06);
    const knock = play * key(beat);
    const jump = play * key(beat - .06);
    const cock = play * (pulse(beat, 0, .06, .11) + pulse(beat, .47, .52, .57));
    const ring = play * pulse(beat, .98, 1.08, 1.5) * Math.sin(2 * Math.PI * beat / .085);
    const listen = play * (ramp(beat, 1.22, 1.42) - ramp(beat, 1.66, 1.86));
    const nod = play * (pulse(beat, 1.78, 1.85, 1.93) + pulse(beat, 1.93, 2, 2.08));
    const replay = play * (pulse(beat, 1.38, 1.43, 1.5) + pulse(beat, 1.5, 1.55, 1.62) + pulse(beat, 1.62, 1.66, 1.74));
    const scan = play * wave(t, 1.05);
    const ready = mix(near, 1, .7 * open) * free;
    const dx = x * look, dy = y * look;
    const cx = 12 + .8 * dx;
    pose(root, { x: .93 * dx, y: 1.24 * dy });

    // Rake the two inner tips with the slash to keep the counters open.
    function bracket(side: number) {
      const out = side > 0 ? 2.1 * jump : -1.5 * listen + .5 * replay;
      const apex = 10 + .81 * ready + .8 * open * free - 1.62 * hold + 1.26 * split - 1.14 * snap + .54 * echo + out;
      const inside = 6 + .8 * open * free - 1.18 * hold + .6 * split - .44 * snap + .34 * echo + out;
      const half = 4 + 1.28 * ready + .52 * open * free + 1.2 * hold - .84 * split - .3 * side * scan
        + (side > 0 ? .8 * jump : .7 * listen);
      const cy = 12 + .9 * side * dx - .94 * side * snap + (side > 0 ? -.7 * jump : 1.5 * nod - .8 * listen);
      const rake = .57 * ready + .5 * split + .21 * dy + .24 * scan + .25 * hold + (side > 0 ? -.4 * jump : 1.3 * listen + 1.15 * knock);
      const tip = cx + side * inside;
      return `M${tip + rake} ${cy - half}L${12 + side * apex} ${cy}L${tip - rake} ${cy + half}`;
    }
    set(brackets, { d: bracket(-1) + bracket(1) });

    // Bow the slash between the pinched brackets, then whip it straight.
    const lean = 2.5 + .78 * ready - .36 * hold + 1.8 * split - .47 * snap + .75 * echo + .4 * scan + 2.8 * knock - 1.5 * cock + .7 * ring - .9 * nod + 1.3 * replay;
    const half = 8 + .64 * ready - 2.37 * hold + 1.25 * split - .84 * snap + .6 * echo;
    const cy = 12 + .76 * dy + .6 * scan - 1.15 * split + .8 * snap - .9 * knock + .5 * listen;
    const bend = 1.14 * dx - 1.07 * hold + 2.7 * split - 1.03 * snap + .94 * echo
      + 1.3 * play * (ramp(beat, .6, .7) - ramp(beat, .94, 1.04)) - .8 * listen;
    set(slash, { d: `M${cx + lean} ${cy - half}Q${cx + bend} ${cy} ${cx - lean} ${cy + half}` });
  };
};

// The bottom yields independently of the two rounded corners. Dropping
// one lip and lifting the other tips the tray without moving its base.
function tray(half: number, rim: number, floor: number, dip: number, spread: number, tilt: number) {
  const left = 12 - half, right = 12 + half;
  const side = floor - 2;
  // Match the tangent of the curved floor at both quarter-circle bends.
  const joint = floor - 2.21 * dip / (half - 2);
  return `M${left - spread} ${rim + tilt}Q${left} ${(rim + side + tilt) / 2} ${left} ${side}
    C${left} ${floor - .895} ${left + .895} ${joint} ${left + 2} ${floor}
    Q12 ${floor + 2 * dip} ${right - 2} ${floor}
    C${right - .895} ${joint} ${right} ${floor - .895} ${right} ${side}
    Q${right} ${(rim + side - tilt) / 2} ${right + spread} ${rim - tilt}`;
}

export const Download: Drawing = root => {
  const arrow = path(root, "");
  const basket = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const dive = (1 - hold) * pulse(click, 0, .15, .3);
    const drop = (1 - hold) * pulse(click, 0, .28, .5);
    const impact = (1 - hold) * pulse(click, .1, .34, .55);
    const bounce = (1 - hold) * pulse(click, .3, .52, .72);
    const land = (1 - hold) * pulse(click, .52, .69, .96);
    const free = (1 - hold) * (1 - pulse(click, 0, .28, .89));
    const look = free * (1 - .66 * over);
    const play = over * free;
    const beat = t % 2.4;
    const rise = play * (pulse(beat, 0, .22, .39) + .58 * pulse(beat, .52, .75, 1.09));
    const fall = play * pulse(beat, .25, .49, .72);
    const bob = play * wave(t, 1.2);
    // The tray shuffles left and right to line up the catch. The arrow
    // fakes a drop, the tray flinches, and the arrow wags at the joke.
    // Beside File on a download link, the feint answers File's corner.
    const shuffle = play * (-pulse(beat, .5, .66, .84) + pulse(beat, .8, .97, 1.14) - .4 * pulse(beat, 1.1, 1.2, 1.32));
    const brace = play * (ramp(beat, .5, .8) - ramp(beat, 1.5, 1.62));
    const feint = play * pulse(beat, 1.36, 1.46, 1.6);
    const flinch = play * pulse(beat, 1.44, 1.55, 1.8);
    const tease = play * pulse(beat, 1.6, 1.82, 2.3);
    const wag = tease * Math.sin(2 * Math.PI * (beat - 1.6) / .24);
    const huff = play * pulse(beat, 1.86, 2.02, 2.24);
    const dx = x * look, dy = y * look;
    const ready = near * free;

    // The point arrives before the shaft and the tray. Flatten the wings
    // against the weight of the shaft, then let the catch throw it back.
    const load = impact + .71 * fall + .34 * land;
    const tip = 15 - .7 * ready + 1.65 * dy - 2.52 * rise + 3.32 * fall + .72 * bob
      - 2.37 * hold + 3.57 * drop - 1.94 * bounce + land - .3 * open * free + 2.6 * feint - 1.4 * tease;
    const tail = 3 + .8 * dy - 1.35 * rise + .5 * bob - 1.2 * hold + 4.81 * load - 1.36 * bounce + 1.6 * feint - 1.1 * tease;
    const cx = 12 + (2.18 - 1.55 * load) * dx;
    const span = 5 + .76 * ready + .44 * rise + 1.15 * hold - 1.7 * dive + .35 * load - .8 * bounce - .9 * feint + .4 * tease;
    const depth = 5 - .74 * dy - .4 * ready - 1.65 * hold + 1.62 * dive - 1.28 * load + .82 * bounce + .8 * feint;
    const elbow = tip - depth / 2 + .9 * hold - .83 * dive + 1.27 * load;
    pose(arrow, { cy: tip, turn: 9 * wag });
    set(arrow, {
      d: `M${12 - dx} ${tail}Q${12 - .4 * dx} ${tip - 4} ${cx} ${tip}
          M${cx - span} ${tip - depth + dx}Q${cx - span / 2} ${elbow} ${cx} ${tip}
          Q${cx + span / 2} ${elbow} ${cx + span} ${tip - depth - dx}`,
    });
    const floor = 21 - .56 * ready - .73 * hold - 1.14 * load - .72 * bounce + 1.1 * flinch;
    const dip = .93 * ready + .55 * bob + .35 * hold + 2.8 * load - .8 * bounce + .35 * flinch;
    const rim = 15 - 1.2 * ready + .88 * dy - rise - 3.16 * hold - 2.18 * load + 1.17 * bounce - 1.3 * brace + 1.6 * flinch;
    pose(basket, { x: 2.2 * shuffle, y: .5 * flinch, cx: 12, cy: 21, turn: 5 * huff * Math.sin(2 * Math.PI * beat / .19) });
    set(basket, { d: tray(9 + .66 * load, rim, floor, dip, .82 * ready + .61 * hold + 1.42 * load - .9 * flinch + .5 * brace, 1.75 * dx + 1.4 * shuffle) });
  };
};

export const Share: Drawing = root => {
  const arrow = path(root, "");
  const basket = path(root, "");

  return ({ near, x, y, over, open, hold, sleep, t, click }) => {
    const toss = (1 - hold) * pulse(click, 0, .29, .62);
    const trail = (1 - hold) * pulse(click, .12, .4, .76);
    const land = (1 - hold) * pulse(click, .38, .61, .82);
    const spring = (1 - hold) * pulse(click, .6, .78, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .29, .89));
    const look = free * (1 - .64 * over);
    const play = over * free;
    const beat = t % 2.25;
    // The arrow strains upward like a kite while the tray grips its tail,
    // hauls it back down and pats it. Then it makes one more dash for it
    // and the lips snap shut just in time.
    const wind = play * pulse(beat, 0, .1, .2);
    const strain = play * (ramp(beat, .12, .5) - ramp(beat, 1.08, 1.34));
    const sway = play * pulse(beat, .44, .62, 1.14) * Math.sin(2 * Math.PI * (beat - .5) / .56);
    const haul = play * pulse(beat, 1.12, 1.34, 1.66);
    const pat = play * (pulse(beat, 1.42, 1.5, 1.6) + pulse(beat, 1.6, 1.68, 1.8));
    const dash = play * pulse(beat, 1.84, 1.98, 2.12);
    const snap = play * pulse(beat, 1.94, 2.04, 2.25);
    const grip = strain + .6 * haul + snap;
    const dx = x * look, dy = y * look;
    const ready = near * free;

    // Draw the arrow down into the palms. On the toss the tip leads,
    // the tail follows in an arc and the two palms flick open in turn.
    const crouch = hold + .5 * wind + .9 * haul + .49 * land + .38 * sleep * free + .3 * pat;
    const lift = toss + .37 * spring + .9 * dash;
    const tip = 2 + 1.1 * ready + 1.5 * dy + 4.24 * crouch - 2.07 * lift - 2.1 * strain;
    const tail = 15 + .7 * dy + 2.38 * crouch - 6.35 * trail - 2.2 * dash - 1.67 * spring - open * free - .7 * strain;
    const span = 4 + .86 * ready - .52 * crouch - .83 * lift + 1.69 * trail + .4 * strain;
    const depth = 4 + .55 * ready - .93 * crouch + 1.8 * lift - 1.27 * trail;
    const bend = 1.28 * crouch - 1.32 * lift + .95 * trail;
    const flex = 2.15 * dx + 1.8 * sway - 2.82 * toss + 2.14 * trail;
    pose(arrow, { cy: tail, turn: 9 * dx + 8 * sway - 5 * hold + 17 * toss - 6 * land + 4 * dash });
    set(arrow, {
      d: `M12 ${tip}Q${12 + flex} ${(tip + tail) / 2} 12 ${tail}
          M${12 - span} ${tip + depth}q${span / 2} ${bend - depth / 2} ${span} ${-depth}
          q${span / 2} ${bend + depth / 2} ${span} ${depth}`,
    });
    const rim = 12 + 1.28 * dy + 1.97 * crouch - 2.96 * toss + 2.53 * trail - 1.2 * dash - .8 * grip;
    const floor = 22 - .89 * ready - .8 * crouch - 1.95 * lift + .82 * trail + .6 * strain;
    const dip = .62 * ready + 1.54 * crouch - 1.55 * lift + 1.07 * trail + .6 * strain;
    const spread = 1.38 * ready - .21 * crouch + 2.52 * lift + .78 * trail - 1.5 * grip + 1.6 * pat - .8 * sleep * free;
    set(basket, { d: tray(8, rim, floor, dip, spread, 1.48 * dx - 1.6 * sway - 2.5 * toss + 2.7 * trail) });
  };
};
