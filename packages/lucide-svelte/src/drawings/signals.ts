import { carryHover, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

function clapper(root: SVGGElement) {
  const tongue = path(root, "M10.268 21a2 2 0 0 0 3.464 0");
  return (rim: number, offset: number, tuck: number) => {
    pose(tongue, { x: offset, y: rim - 17 - tuck, cy: 21, turn: -6.5 * offset });
  };
}

export const Bell: Drawing = root => {
  const shell = part(root, "path");
  const strike = clapper(root);
  const echo = part(root, "path", { fill: "none" });

  return ({ near, x, y, over, hold, t, click }) => {
    const peal = (1 - hold) * (ramp(click, 0, .16) - ramp(click, .87, 1));
    const free = 1 - hold - peal;
    const look = free * (1 - .78 * over);
    const ring = over * (carryHover(hold, click) + (1 - hold) * ramp(click, .87, 1));
    const beat = t % 2.4;
    const swing = (b: number) => -8 * pulse(b, 0, .14, .26)
      + 19 * pulse(b, .14, .36, .54) - 16 * pulse(b, .54, .72, .96);
    const pride = ramp(beat, .76, 1) - ramp(beat, 1.7, 1.97);
    const hitch = pulse(beat, 1.64, 1.81, 2.01);
    const breath = 1 - ramp(beat, 0, .35) + ramp(beat, 2, 2.4);
    const tick = 5 * pulse(beat, 1, 1.17, 1.36) - 4.25 * pulse(beat, 1.34, 1.53, 1.74);

    // The shell has already stopped when the clapper gives it away.
    const toss = 20 - 34 * ramp(click, .17, .39) + 22 * ramp(click, .39, .57) - 8 * ramp(click, .57, .72);
    const trail = -4 + 8 * ramp(click, .17, .32) - 7 * ramp(click, .39, .52)
      + 3 * ramp(click, .58, .71) + 5.4 * (ramp(click, .71, .815) - ramp(click, .89, 1));
    // The struck lip kicks out, then pulls the other side after it.
    const knock = ring * (pulse(beat, .38, .475, .63) - pulse(beat, .74, .845, 1.04));
    const strikeBack = peal * (pulse(click, .23, .325, .46) - .87 * pulse(click, .45, .555, .7));
    const hit = knock + strikeBack;
    const bounce = ring * (pulse(beat, .51, .64, .79) - pulse(beat, .9, 1.06, 1.24)
      + .75 * pulse(beat, 1.15, 1.29, 1.48) - .65 * pulse(beat, 1.5, 1.65, 1.81)
      + pulse(beat, 1.84, 2.02, 2.24) - .45 * pulse(beat, 2.1, 2.24, 2.4))
      + peal * (pulse(click, .32, .44, .57) - .8 * pulse(click, .56, .69, .8));
    const flex = 1.35 * hit - bounce;
    const tilt = 15 * x * look + ring * (swing(beat) + 6 * pride - 8 * hitch) + 6 * bounce - 13 * hold + peal * toss;
    const offset = -3.6 * x * look + ring * (.23 * (swing(beat - .11) - swing(beat)) + tick - 3.3 * pulse(beat, 1.87, 2.08, 2.33))
      + 3.7 * hold + peal * trail;
    const flare = (.65 * near + 1.35 * y) * look + ring * (pride + .06 * Math.abs(swing(beat - .07)))
      + .9 * Math.abs(hit) - .8 * Math.abs(bounce) - 1.65 * hold + peal * pulse(click, .13, .29, .67);
    const rim = 17 - (1.35 * near + .65 * y) * look - ring * (2 * hitch + 1.8 * breath)
      - 2.4 * hold - .85 * peal;
    const bow = 1.5 * near * look + .85 * ring - 2.2 * hold + peal + 1.55 * Math.abs(hit) - 2 * Math.abs(bounce);
    pose(root, { cy: 2, y: -.7 * y * look + 1.5 * hold + ring * (.25 * pride - 1.55 * hitch), turn: -tilt });
    set(shell, {
      d: `M${3.262 - flare + flex} ${rim - 1.674 + flex}a1 1 0 0 0 .738 1.674Q12 ${rim + bow} ${20 + flare + flex} ${rim - flex}
        a1 1 0 0 0 .74-1.673C${19.41 + flare + flex} ${rim - 3.044 - flex} 18 12.499 18 8A6 6 0 0 0 6 8
        C6 12.499 ${4.589 - flare + flex} ${rim - 3.044 + flex} ${3.262 - flare + flex} ${rim - 1.674 + flex}Z`,
    });
    strike(rim + .5 * bow, offset, -.4 * y * look - .55 * hold - .09 * Math.abs(offset));

    const sound = knock + .12 * tick * ring + strikeBack + .78 * peal * pulse(click, .78, .86, .99);
    const side = Math.sign(sound);
    const size = Math.abs(sound);
    set(echo, { d: `M${12 + 10.35 * side} ${7 - 2.65 * size}q${2.2 * sound} ${2.65 * size} 0 ${5.3 * size}`, opacity: ramp(size, .12, .5) });
  };
};

export const BellOff: Drawing = root => {
  const shell = part(root, "path");
  const strike = clapper(root);
  const slash = part(root, "path");

  return ({ near, x, y, over, hold, t, click }) => {
    const hush = (1 - hold) * (ramp(click, 0, .18) - ramp(click, .55, .97));
    const free = 1 - hold - hush;
    const look = free * (1 - .65 * over);
    const live = over * free;
    const beat = t % 2.15;

    // Two tiptoe half-swings, the clapper slips loose, and the bell throws
    // itself against the bar to listen. The clapper trembles while pinned,
    // tries once more, then everything lets its breath go.
    const toe = live * (pulse(beat, 0, .13, .29) - 1.1 * pulse(beat, .23, .37, .53));
    const tip = live * (pulse(beat, 0, .13, .26) + pulse(beat, .23, .36, .5));
    const loose = live * (pulse(beat, .42, .57, .72) - .45 * pulse(beat, .66, .74, .84));
    const freeze = live * (ramp(beat, .6, .72) - ramp(beat, 1.36, 1.62));
    const creep = freeze * ramp(beat, .72, 1.3);
    const tremble = freeze * wave(t, .1);
    const hiccup = live * pulse(beat, 1.02, 1.1, 1.24);
    const sag = live * pulse(beat, 1.4, 1.62, 1.95);
    // Relief swings the freed clapper, and the shell rocks against it.
    const rock = live * (pulse(beat, 1.58, 1.74, 1.9) - .75 * pulse(beat, 1.82, 1.97, 2.12) + .35 * pulse(beat, 2.02, 2.1, 2.15));
    const flick = live * (pulse(beat, 1.38, 1.47, 1.58) - .6 * pulse(beat, 1.52, 1.62, 1.76) + .25 * pulse(beat, 1.7, 1.8, 1.92))
      + hush * (pulse(click, .3, .4, .55) - .5 * pulse(click, .5, .6, .76));
    const stop = hush * (1 - 1.48 * ramp(click, .19, .44) + .72 * ramp(click, .46, .68));
    const tilt = 9 * x * look + 7 * toe + 6 * freeze + 4 * creep + 2.5 * hiccup - 2.5 * sag - 3.5 * rock - 10 * hold + 10 * stop;
    const dent = .8 * near * look + 2 * freeze + .9 * creep + 1.1 * hiccup - 1.4 * hold + 2.7 * stop;
    const rim = 17 - 1.45 * near * look + 1.2 * y * look - 1.3 * tip - .9 * freeze + 1.1 * sag - 2.9 * hold + .55 * hush;
    const lip = 4 - near * look + .8 * tip - .9 * freeze + .5 * sag + 1.6 * hold + .7 * stop;
    pose(root, { cy: 2, turn: -tilt, y: .84 * y * look - .9 * tip + .5 * hiccup + .7 * sag + 1.45 * hold });

    // The mute stroke pins the shoulder and the lip at full length. It
    // bows between the two contacts, then flicks back past straight.
    const bend = 1.8 * dent - 2.2 * flick - .9 * (x - y) * look;
    const joint = rim - dent;
    const curve = Math.abs(bend) > .01 ? `L6.258 6.258Q${11 - bend} ${11 + .4 * flick} ${joint} ${rim}` : "";
    set(slash, { d: `M2 2${curve}L${22 - .45 * dent} ${22 + .5 * dent}` });
    set(shell, {
      d: `M${joint} ${rim}H${lip}a1 1 0 0 1-.74-1.673C4.59 ${rim - 3.044} 6 12.499 6 8a6 6 0 0 1 .258-1.742
        M8.668 3.01A6 6 0 0 1 18 8C18 10.687 ${18.77 + .6 * dent} ${12.653 + .4 * y * look} ${19.707 + .65 * dent} ${14.05 + y * look - 1.85 * hold - .6 * freeze + .5 * sag}`,
    });
    const knock = live * (3.1 * loose - .8 * toe) + hush * pulse(click, .14, .33, .57);
    const offset = (-1.65 * near - 1.65 * x + .78 * y) * look - 2.2 * knock - 2 * freeze + .75 * tremble - 1.6 * hiccup
      + 2.6 * rock - 2 * hold - .9 * stop;
    strike(rim, offset, .3 * freeze + .18 * hush + .3 * tip);
  };
};

export const Camera: Drawing = root => {
  const body = part(root, "path");
  const button = part(root, "path");
  const lens = part(root, "circle");
  const flash = path(root, "M17.65 2.1V-.2M19.75 3.7l1.5-1.6M15.45 1.5l-1.35-1.8");

  return ({ near, x, y, over, hold, t, click }) => {
    const snap = (1 - hold) * (ramp(click, 0, .12) - ramp(click, .45, .89));
    const flare = (1 - hold) * pulse(click, .065, .235, .46);
    const kick = snap * (pulse(click, .09, .3, .51) - .68 * pulse(click, .51, .65, .9));
    const free = 1 - hold - snap;
    const aim = free * (1 - .45 * over);
    const live = over * free;
    const beat = t % 2.35;

    // Tip left to check the frame, tip right to check it again, then a
    // level squint while the button creeps up. A test press half-blinks
    // the iris and the body kicks, then it opens wide to check the result.
    const tip = live * (pulse(beat, 0, .17, .38) - pulse(beat, .3, .5, .72) + .3 * pulse(beat, .66, .76, .88));
    const squint = live * (ramp(beat, .64, .86) - ramp(beat, 1.62, 1.74));
    const focus = squint * (pulse(beat, .88, 1.0, 1.12) + .8 * pulse(beat, 1.1, 1.22, 1.34) + .6 * pulse(beat, 1.32, 1.44, 1.58));
    // Still crooked: two small corrections while it squints.
    const fuss = squint * (pulse(beat, .94, 1.04, 1.16) - pulse(beat, 1.2, 1.3, 1.44));
    const creep = squint * ramp(beat, .72, 1.58);
    const test = live * pulse(beat, 1.62, 1.7, 1.9);
    const recoil = live * (pulse(beat, 1.66, 1.78, 1.96) - .5 * pulse(beat, 1.92, 2.04, 2.2));
    const wide = live * pulse(beat, 1.84, 2.02, 2.35);
    const dx = 3 * x * aim + 1.1 * tip - .7 * fuss;
    const dy = 1.55 * y * aim - .4 * near * free + .3 * hold - .22 * kick + .5 * squint;
    const shut = snap * (1 - ramp(click, .2, .36)) + .38 * squint + .55 * test - .3 * focus;

    // The shutter sinks into the shoulder as the viewfinder folds down.
    const h = 1 + .36 * near * free - .59 * hold + .12 * squint - .3 * test;
    const shoulder = 5.997 + .58 * dx;
    const bottom = 20 + .7 * near * free - .8 * hold + .5 * test;
    pose(root, {
      y: .7 * y * aim + 1.3 * hold + 1.85 * flare - .8 * kick - .9 * recoil + .4 * test,
      turn: 4.6 * x * aim - 9 * tip + 4 * fuss + 4 * hold - 6 * kick - 5 * recoil + 2 * wide,
    });
    set(body, {
      d: `M${shoulder} 7a2 ${2 * h} 0 0 0 1.759 ${-1.048 * h}l.489 ${-.904 * h}a2 ${2 * h} 0 0 1 1.759 ${-1.048 * h}h3.993
          a2 ${2 * h} 0 0 1 1.76 ${1.05 * h}l.486 ${.9 * h}a2 ${2 * h} 0 0 0 1.76 ${1.05 * h}
          H20a2 2 0 0 1 2 2V${bottom - 2}a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z`,
    });
    const rise = 1.4 * near * free + 1.5 * kick * (1 - flare) + 1.7 * creep - 1.6 * test + .8 * wide;
    set(button, { d: rise > .05 ? `M18.9 ${7 - rise}h1.1` : "" });

    // Close the iris inward without losing the outer diameter of the lens.
    const radius = 4 + .44 * near * free + .8 * focus - .82 * hold + .7 * kick + .5 * wide + .3 * recoil;
    const aperture = (radius - 2) * (1 - Math.min(1, shut));
    const weight = (radius - aperture) / 2;
    set(lens, { r: (radius + aperture) / (2 * weight) });
    pose(lens, { cx: 0, cy: 0, x: 12 + dx, y: 13 + dy, sx: weight });
    pose(flash, { cx: 17.9, cy: 2.6, sx: flare });
  };
};

export const Sparkle: Drawing = root => {
  const star = part(root, "path");
  const glint = "M0-3Q.25-.25 3 0Q.25.25 0 3Q-.25.25-3 0Q-.25-.25 0-3Z";
  const first = path(root, glint, { "stroke-width": 1 });
  const second = path(root, glint, { "stroke-width": 1 });

  return ({ near, x, y, over, hold, t, click }) => {
    // The camera shutter lights the glint a beat later.
    const flash = (1 - hold) * pulse(click, .04, .345, .64);
    const recoil = (1 - hold) * pulse(click, .54, .68, .94);
    const sparks = (1 - hold) * pulse(click, .21, .47, .91);
    const free = 1 - hold - flash;
    const look = free * (1 - .48 * over);
    const live = over * free;
    const beat = t % 1.92;

    // A squat, a tall pose, a wide pose, then one arm flung out and held
    // for applause. Nobody claps, so it shrinks to think it over and one
    // point pokes back out before the others dare to follow.
    const squat = live * pulse(beat, 0, .08, .18);
    const tall = live * pulse(beat, .1, .24, .4);
    const wide = live * pulse(beat, .32, .47, .64);
    const fling = live * (ramp(beat, .56, .7) - ramp(beat, 1.1, 1.26));
    const quiver = fling * ramp(beat, .7, .78) * wave(t, .13);
    const shrink = live * pulse(beat, 1.12, 1.36, 1.72);
    const poke = live * pulse(beat, 1.42, 1.58, 1.86);

    // Each tip has its own reach. A diagonal approach pulls two tips out
    // together and shortens the two trailing points.
    const width = 9.186 - 1.05 * near * look + 1.2 * squat - 2.8 * tall + 1.85 * wide - 4.3 * hold + 1.4 * flash - 2 * recoil;
    const height = 9.186 - 1.05 * near * look - 1.6 * squat + 1.95 * tall - 2.5 * wide - 2.6 * hold + 1.85 * flash;
    const waist = 1 - .19 * near * look - .19 * (wide + tall) + .1 * squat - .42 * hold + .12 * flash;
    const tip = .983 * waist;
    const neck = 2.034 * waist;
    const base = 3.628 * waist;
    const left = width - 3.2 * x * look - 1.6 * fling + 2.6 * poke;
    const right = width + 3.2 * x * look + 2.5 * fling + .9 * quiver;
    const top = height - 3.2 * y * look + .8 * fling - .5 * poke - .5 * quiver;
    const bottom = height + 3.2 * y * look - 1.2 * fling - .5 * poke;
    const cap = `a${waist} ${waist} 0 0 1`;
    const joint = `a${2 * waist} ${2 * waist} 0 0 0`;
    set(star, {
      d: `M${-tip} ${-top}${cap} ${2 * tip} 0L${neck} ${-base}${joint} ${base - neck} ${base - neck}
          L${right} ${-tip}${cap} 0 ${2 * tip}L${base} ${neck}${joint} ${neck - base} ${base - neck}
          L${tip} ${bottom}${cap} ${-2 * tip} 0L${-neck} ${base}${joint} ${neck - base} ${neck - base}
          L${-left} ${tip}${cap} 0 ${-2 * tip}L${-base} ${-neck}${joint} ${base - neck} ${neck - base}Z`,
    });
    const small = 1 - .32 * shrink;
    pose(star, { cx: 0, cy: 0, x: 12 + 1.2 * x * look + .8 * fling - .6 * poke, y: 12 + 1.2 * y * look + .6 * shrink - .8 * tall, sx: small });
    pose(root, {
      turn: 4 * (x - y) * look + 8 * wide - 14 * fling - 3 * quiver + 9 * shrink - 6 * poke - 22 * hold + 16 * flash - 10 * recoil,
    });

    // One glint answers the flung arm on hover. On release both fly out.
    const bow = live * pulse(beat, .7, .84, 1.08);
    const distance = 6.65 + 2.8 * (1 - hold) * pulse(click, .1, .67, 1) + 1.3 * bow;
    pose(first, { cx: 0, cy: 0, x: 12 + distance, y: 12 - distance, sx: mix(.8 * bow, 1, sparks), turn: 40 * sparks + 30 * bow });
    pose(second, { cx: 0, cy: 0, x: 12 - distance, y: 12 + distance, sx: .8 * sparks, turn: -38 * sparks });
  };
};

// On exit the loop clock stops. Turn home along the shorter arc, so even a
// hand pointing straight down keeps its length as it returns to twelve.
function hand(length: number, angle: number, spin: number, over: number, skip: number) {
  const offset = spin - 360 * Math.round(spin / 360);
  const rad = (angle + offset * ramp(over, 0, .45) + skip % 360) * Math.PI / 180;
  return `M12 12l${length * Math.sin(rad)} ${-length * Math.cos(rad)}`;
}

// One lap per loop: two steady ticks, two in a hurry, each after a small
// wind-back, then the long hand waits at twelve.
const ticks = [.1, .64, 1.04, 1.24];

export const Clock3: Drawing = root => {
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  const hands = part(root, "path");

  return ({ near, x, y, over, t, hold, click }) => {
    const jump = (1 - hold) * (ramp(click, 0, .14) - ramp(click, .6, .94));
    const land = (1 - hold) * pulse(click, .4, .56, .78);
    const free = 1 - hold - jump;
    const look = free * (1 - over);
    const live = over * free;
    const beat = t % 2.24;
    let step = 0, follow = 0, stretch = 0;
    for (const at of ticks) {
      const rush = at > .9 ? .7 : 1;
      step += ramp(beat, at + .02, at + .02 + .15 * rush) + .09 * pulse(beat, at + .12 * rush, at + .18 * rush, at + .28 * rush)
        - .17 * pulse(beat, at - .1 * rush, at - .03 * rush, at + .06 * rush);
      follow += pulse(beat, at + .07, at + .16, at + .34);
      stretch += pulse(beat, at, at + .1 * rush, at + .2 * rush) - .5 * pulse(beat, at + .19 * rush, at + .27 * rush, at + .42 * rush);
    }
    stretch *= live;
    // Waiting at twelve, the short hand drums twice and the dial leans in.
    const drum = live * (pulse(beat, 1.42, 1.51, 1.62) + pulse(beat, 1.66, 1.75, 1.88) + .4 * pulse(beat, 1.93, 1.99, 2.07));
    const wait = live * (ramp(beat, 1.32, 1.5) - ramp(beat, 1.96, 2.2));
    const breath = live * pulse(beat, 2.02, 2.12, 2.24);
    const hop = jump * pulse(click, 0, .26, .54);
    const squash = .135 * hold - .07 * stretch - .075 * hop + .12 * land + .06 * drum + .05 * breath;
    pose(root, {
      sx: 1 + .52 * squash, sy: 1 - squash,
      x: .75 * x * look + .6 * wait, y: .85 * y * look + 1.45 * hold - 1.75 * hop + .6 * land + .45 * drum,
      turn: 5 * wait - 2 * breath,
    });

    // On release, skip ahead in two quick bounds and let the short hand
    // catch up on landing.
    const skip = 155 * ramp(click, 0, .31) + 205 * ramp(click, .3, .69) + 19 * pulse(click, .63, .71, .9);
    const minute = (-41 * near + 22 * x) * look - 63 * hold;
    // The short hand ducks out of the way as the long one parks at three.
    const duck = live * (ramp(beat, .14, .29) - ramp(beat, .67, .84));
    const hour = 90 + (-24 * near + 25 * y) * look + 8 * live * follow - 53 * duck - 30 * drum - 56 * hold - 9 * jump + 17 * land;
    const lap = 360 * Math.floor(t / 2.24) + 90 * step;
    set(hands, {
      d: hand(6 + .6 * near * look + 1.1 * stretch + .7 * hop - 1.1 * hold, minute, lap, over, skip)
        + hand(4 + near * look + .5 * live + .5 * drum + .6 * hold + 1.2 * land, hour, 0, over, 30 * land),
    });
  };
};

const pastThree = 90 + Math.atan(.5) * 180 / Math.PI;

export const History: Drawing = root => {
  const track = part(root, "g");
  const rim = part(track, "path");
  const arrow = part(track, "path");
  const hands = part(root, "path");

  return ({ near, x, y, over, open, t, hold, click }) => {
    const rewind = (1 - hold) * (ramp(click, 0, .14) - ramp(click, .6, .99));
    const free = 1 - hold - rewind;
    const look = free * (1 - .8 * over);
    const live = free * over;
    const beat = t % 2.1;

    // One backward lap per loop. The arrow tugs, the long hand races off,
    // dawdles over one afternoon while the arrow goes slack, then gets
    // tugged home past twelve. Open history keeps an even orbit.
    const dawdle = Math.max(0, over - open);
    const tug = live * (pulse(beat, 0, .06, .15) - .6 * pulse(beat, .08, .13, .22)
      + dawdle * (pulse(beat, 1.56, 1.66, 1.8) + .5 * pulse(beat, 1.8, 1.86, 1.96)));
    const slack = live * dawdle * (ramp(beat, .82, 1.02) - ramp(beat, 1.5, 1.64));
    // Over the plums the long hand rocks back and forth, and the arrow
    // gives one feeble tug that doesn't take.
    const linger = slack * wave(beat - .9, .3);
    const feeble = live * dawdle * pulse(beat, 1.16, 1.24, 1.36);
    // While racing, the arrow leans into the turn and the rim drags.
    const race = live * dawdle * pulse(beat, .12, .42, .88);
    const lap = .64 * ramp(beat, .12, .9) + .18 * ramp(beat, .9, 1.6) + .18 * ramp(beat, 1.6, 1.84)
      + .04 * pulse(beat, 1.7, 1.86, 2.02);
    // On exit t stops but open is still fading. Keep the base lap fixed
    // so a changing speed can't reverse the chosen arc back to twelve.
    const delay = -360 * (dawdle * (lap - beat / 2.1) + .035 * linger) * ramp(over, .45, 1);
    const drift = live * wave(t, 2.1);
    const kick = rewind * (1 - 1.35 * ramp(click, .26, .55) + .45 * ramp(click, .57, .81));
    const bend = near * look + 2.4 * tug + 1.6 * feeble - 1.4 * hold + 1.8 * kick - .9 * slack;
    const curl = near * look + 1.1 * live + .5 * tug + .9 * race + 1.2 * rewind - .5 * slack;
    const turn = (-19 * near + 9 * x) * look + 21 * hold - 14 * tug - 7 * feeble - 10 * race + 6 * slack - 4 * drift - 12 * open * live - 35 * kick;
    pose(track, { turn });
    const droop = 1.5 * slack;
    set(rim, {
      d: `M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L${3 - curl} ${8 + .48 * bend + droop}`,
    });
    set(arrow, {
      d: `M${3 - .6 * curl - .34 * bend} ${3 + .22 * bend + .4 * droop}L${3 - curl} ${8 + .48 * bend + droop}L${8 - 1.85 * curl} ${8 - .62 * bend - .45 * curl + 1.2 * droop}`,
    });

    const spin = -360 * (t / 2.1);
    const sweep = -360 * ramp(click, .02, .74) - 22 * pulse(click, .68, .76, .94);
    const minute = (-40 * near + 21 * y) * look + 51 * hold;
    const hour = pastThree + (-30 * near + 19 * x) * look + 41 * hold - 12 * drift + 65 * slack;
    set(hands, {
      d: hand(5 + .55 * hold, minute + delay, spin, over, sweep)
        + hand(Math.sqrt(20), hour + delay / 12, spin / 12, over, -30 * rewind),
    });
  };
};
