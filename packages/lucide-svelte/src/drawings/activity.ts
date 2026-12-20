import { clamp, mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const CheckCircle2: Drawing = root => {
  const seal = path(root, "");
  const ink = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const stamp = (1 - hold) * pulse(click, 0, .17, .4);
    const sign = (1 - hold) * pulse(click, .12, .38, .67);
    const echo = (1 - hold) * pulse(click, .43, .63, .93);
    const proud = (1 - hold) * (pulse(click, .3, .44, .6) - .5 * pulse(click, .56, .7, .86));
    const free = (1 - hold) * (1 - pulse(click, 0, .24, .86));
    const look = free * (1 - .74 * over);
    const live = free * over;

    // The seal stamps, lifts and tips back to admire its edge. The rim turns
    // a notch round the planted tick, the tick nods, the rim answers with a
    // ripple and turns the second notch while the seal winds up again.
    const period = 2.12, beat = t % period;
    const cycle = (start: number, peak: number, end: number) =>
      live * (pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end));
    const rise = cycle(1.78, 2.02, 2.2);
    const dip = stamp + cycle(0, .17, .38);
    const flick = sign + cycle(.17, .4, .74);
    const tip = live * (ramp(beat, .22, .52) - ramp(beat, 1.4, 1.96));
    const nod = cycle(1.14, 1.27, 1.46);
    const ripple = cycle(1.22, 1.34, 1.58);
    // It puffs up with pride while the rim turns.
    const puff = cycle(.5, .86, 1.24);
    const drag = cycle(.46, .82, 1.22) - .8 * cycle(1.38, 1.7, 2.04);
    // Finish a whole scallop even if a press interrupts the second notch.
    // The rim can return by the short arc once the hover clock stops.
    const travel = 22.5 * (ramp(beat, .46, 1.22) + ramp(beat, 1.38, 2.04));
    const notch = (travel - 45 * Math.round(travel / 45)) * ramp(over, 0, .45);

    // Eight shallow arcs make a circle. Draw their joins inward and tighten
    // each arc to crimp the edge of the seal after the nib strikes.
    const crimp = Math.min(1, free * (.7 * near + .12 * open) + live * (.1 + .18 * flick + .34 * ripple + .24 * Math.abs(drag))
      + .78 * sign + .35 * echo - .28 * dip + .62 * hold);
    const r = 10 - 1.15 * crimp, d = r * Math.SQRT1_2;
    // Stay above the half-chord even at the tightest part of the bounce.
    const bend = r * (.394 + .606 * (1 - crimp) ** 2);
    const a = `A${bend} ${bend} 0 0 1`;
    set(seal, {
      d: `M12 ${12 - r}${a} ${12 + d} ${12 - d}${a} ${12 + r} 12${a} ${12 + d} ${12 + d}${a} 12 ${12 + r}
          ${a} ${12 - d} ${12 + d}${a} ${12 - r} 12${a} ${12 - d} ${12 - d}${a} 12 ${12 - r}Z`,
    });
    pose(seal, { turn: 11 * x * look + notch - 10 * dip + 16 * flick - 5 * echo + 7 * proud + 6 * ripple });
    const press = hold + .62 * dip - .31 * flick + .18 * echo - .5 * rise;
    pose(root, {
      x: .62 * x * look, y: .62 * y * look + press - .9 * tip,
      turn: -11 * tip + 4 * nod + 8 * proud,
      sx: 1 + .1 * press - .03 * rise + .05 * puff, sy: 1 - .18 * press + .05 * rise + .07 * puff,
    });

    // The heel stays planted. The tail flicks, then dips in a nod, and the
    // tip drags behind the turning rim.
    const dx = 1.7 * x * look, dy = 1.7 * y * look;
    const ready = near * free;
    const heel = 10.5 + dx + .64 * hold + .8 * dip - .69 * flick;
    const low = 14.5 + dy + 1.21 * ready + 1.85 * hold + .72 * dip - .76 * echo + .5 * tip;
    const left = 8 + dx - .38 * ready + .62 * hold - .8 * sign - .52 * echo - .5 * nod;
    const start = 12 + dy - .8 * ready - .36 * dip + .52 * flick + .7 * hold + .9 * nod;
    const tip2 = 16 + dx - .52 * ready - .48 * hold - 1.2 * dip + .92 * flick - .72 * sign - .9 * drag + .4 * rise;
    const high = 9 + dy + .62 * ready + 1.6 * hold + 1.6 * dip - 1.3 * flick - .6 * tip + 1.2 * echo - 1.3 * nod - .7 * rise;
    const flex = 1.45 * ready + 2 * hold - 2.35 * flick - 1.35 * dip + 1.2 * drag + .8 * nod;
    set(ink, {
      d: `M${left} ${start}Q${(left + heel) / 2 - .36 * flex} ${(start + low) / 2} ${heel} ${low}
          Q${(heel + tip2) / 2} ${(low + high) / 2 + flex} ${tip2} ${high}`,
    });
  };
};

export const CirclePause: Drawing = root => {
  const rim = part(root, "ellipse", { cx: 12, cy: 12 });
  const bars = path(root, "");

  return ({ near, x, y, over, open, hold, t, click }) => {
    const spring = (1 - hold) * pulse(click, 0, .23, .48);
    const nod = (1 - hold) * pulse(click, .27, .51, .82);
    const free = (1 - hold) * (1 - pulse(click, 0, .3, .95));
    const look = free * (1 - .51 * over);
    const live = over * free;

    // Two blinks, the second one lagging, then the lids droop for a short
    // nap while the ring sinks and breathes. A jolt pops both eyes open
    // taller than before and they glance round to see who noticed.
    const beat = t % 2.44;
    const sink = live * ramp(beat, .84, 1.4) * (1 - ramp(beat, 1.54, 1.64));
    const wide = live * ramp(beat, 1.54, 1.64) * (1 - ramp(beat, 2.02, 2.44));
    const jolt = live * pulse(beat, 1.54, 1.63, 1.86);
    // Its head lolls after the first heavy blink.
    const loll = live * pulse(beat, .16, .38, .66);
    const glance = live * (pulse(beat, 1.68, 1.8, 1.94) - pulse(beat, 1.88, 2.0, 2.16));
    const breath = live * wave(t, 1.22) * (1 + 1.4 * sink);
    const squash = hold - .56 * spring + .43 * nod + .26 * breath - .24 * near * free + .4 * sink - .45 * jolt;
    set(rim, { rx: 10 + 1.09 * squash, ry: 10 - 1.72 * squash });
    pose(root, {
      x: .65 * x * look + .7 * glance - .5 * loll, y: .66 * y * look + squash + 1.2 * sink - 1.5 * wide + .5 * loll,
      turn: 6 * x * look + 3.5 * breath - 6 * spring + 4 * nod + 7 * sink - 4 * jolt - 4 * glance - 6 * loll,
    });

    // The bars fold into eyelids. The right one always follows the left.
    function lid(side: number) {
      const lag = .055 * (side + 1);
      const blink = pulse(beat, .06, .15, .26) + pulse(beat - lag, .43, .56, .77);
      const droop = ramp(beat - lag, .86, 1.32) * (1 - ramp(beat, 1.54, 1.6));
      // The right lid twitches once in its sleep.
      const twitch = side > 0 ? .5 * pulse(beat, 1.3, 1.36, 1.46) : 0;
      const sleepy = Math.max(.78 * ramp(blink, .08, .87), droop - twitch);
      const close = mix(live * sleepy, 1 - hold, ramp(pulse(click - lag, .28, .43, .62), .12, .85));
      const spread = 2 + .61 * near * free + .89 * hold + .5 * spring + (1.23 - .35 * near * free) * close + .4 * wide;
      const cx = 12 + side * spread + 1.92 * x * look + .54 * breath + (1 + .6 * side) * glance - .9 * loll;
      const cy = 12 + 1.87 * y * look + 1.5 * hold - .9 * spring + .66 * nod + .53 * breath - .5 * jolt;
      const h = (3 + .79 * near * free - .75 * open * free - .54 * breath + 1.82 * spring - 1.16 * hold + 1.2 * wide + .4 * jolt) * (1 - close);
      const w = 1.48 * close;
      const bow = side * (1.18 * near * free - 2.22 * hold + .65 * breath - .8 * wide);
      return `M${cx - w} ${cy - h}Q${cx + bow * (1 - close)} ${cy - 2.46 * close} ${cx + w} ${cy + h}`;
    }
    set(bars, { d: lid(-1) + lid(1) });
  };
};

export const RefreshCw: Drawing = root => {
  const upper = path(root, "");
  const lower = path(root, "", { transform: "rotate(180 12 12)" });

  return ({ near, x, y, over, open, hold, t, click }) => {
    const throwOut = (1 - hold) * pulse(click, 0, .29, .76);
    const catchUp = (1 - hold) * pulse(click, .24, .51, .83);
    const brake = (1 - hold) * pulse(click, .55, .75, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .3, .94));
    const look = free * (1 - .77 * over);
    const crank = free * open;
    const live = free * over * (1 - open);
    const period = 2.18, beat = t % period;
    const cycle = (start: number, peak: number, end: number) =>
      pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end);

    // The crank never catches on the first pull. A heave slips back and the
    // wheel sulks, coiled and shuddering. The second pull swings it a clean
    // half-turn past the mark and back, so the loop lands on the rest shape.
    const heave = live * cycle(.18, .36, .58);
    const flop = live * cycle(.5, .6, .9);
    const sulk = live * ramp(beat, .6, .76) * (1 - ramp(beat, 1.02, 1.16));
    const shudder = sulk * wave(t, .12);
    const swing = live * cycle(1.14, 1.34, 1.62);
    const lock = live * cycle(1.5, 1.68, 1.96);
    // Then it straightens its coat, as though nothing had gone wrong.
    const preen = live * cycle(1.82, 1.98, 2.24);
    // During a retry both pulls catch, the first short and the second long.
    const ready = crank * (cycle(0, .15, .3) + cycle(1.09, 1.24, 1.39));
    const wind = live * (cycle(0, .14, .3) + cycle(.98, 1.1, 1.22)) + ready;
    // Half-turns swap the arrows. Let a whole step finish under pressure,
    // blending just the recoil so a held click can't unwind it at the seam.
    const pull = ramp(beat, 1.15, 1.6);
    const turn = live * (94 * ramp(beat, .18, .46) - 24 * ramp(beat, 0, .18) - 55 * ramp(beat, .5, .62)
      - 45 * ramp(beat, 1, 1.15) + 42 * pull - 12 * ramp(beat, 1.6, 1.86)) + 6 * preen;
    const step = 180 * (pull - Math.round(pull)) * ramp(over, 0, .45);
    const ratchet = crank * (60 * ramp(beat, .2, .74) + 120 * ramp(beat, 1.29, 1.83) - 180 * pull) - 18 * ready;
    const drift = free * over * wave(t, 1.09);
    const coil = hold + .4 * brake + .44 * near * look;
    const load = coil + .72 * wind + .55 * sulk;
    const spin = heave + swing + .4 * preen + throwOut + .6 * crank * (cycle(.24, .46, .78) + cycle(1.33, 1.55, 1.87));
    pose(root, {
      x: .85 * x * look, y: .85 * y * look,
      turn: step + turn + ratchet - 24 * coil * (1 - open) + 5 * (x - y) * look + 7 * drift + 3 * shudder + 63 * throwOut * (1 + hold) + 18 * catchUp,
    });

    // Reel the tails into the hub, then let the points fly out ahead of
    // them. Keep a gap between each point and the other arrow's tail.
    function arrow(side: number) {
      // Bend towards the hand on approach. After contact the two halves
      // must be interchangeable, so the whole wheel follows the pointer.
      const reach = side * free * (1 - over);
      const dx = reach * x, dy = reach * y;
      const curl = load + .27 * drift + .22 * spin - .56 * (catchUp + lock) + .3 * shudder;
      const start = 3 + 2.45 * curl + 1.32 * dx;
      const low = 12 - .53 * load - 2.65 * spin - .42 * drift + .6 * dy;
      const high = 3 + 1.42 * load - .75 * spin + .8 * dy;
      const end = 21 - 1.51 * load + .7 * spin + .7 * dx;
      const tip = 8 - .56 * load + 2.55 * spin + .48 * drift + .6 * dy - .8 * flop;
      // After the slip the heads flop open, and they snap shut on the catch.
      const wing = 5 - 1.15 * load + .87 * spin + 1.3 * flop - .6 * lock;
      const bend = 1.15 * load - 1.04 * spin - 1.7 * flop;
      set(side > 0 ? upper : lower, {
        d: `M${start} ${low}A${12 - start} ${low - high} 0 0 1 12 ${high}
            A9.75 9.75 0 0 1 ${end - 2.26} ${tip - 2.26}L${end} ${tip}
            m${-bend} ${-wing}l${bend} ${wing}l${-wing} ${bend}`,
      });
    }
    arrow(1);
    arrow(-1);
  };
};

// The two sides of the play outline pull apart at the middle of the slopes.
// Their cut edges curl in from both ends to become the insides of the bars.
function transport(showBars: boolean): Drawing {
  return root => {
    const halves = path(root, "");

    return ({ near, x, y, over, open, sleep, hold, swap, t, click }) => {
      // The button disables while waiting for the agent. Keep both drawings
      // in the same folded position across a swap, even partway into release.
      const latch = mix(ramp(click, 0, .12), ramp(click, 0, .027), ramp(hold, 0, .16));
      const unlock = ramp(click, .13, .48);
      // A remote change starts at the previous silhouette. After our own
      // request, keep the latch shut until the new shape has taken over.
      const base = mix(Number(showBars), Number(!showBars), swap);
      const fold = hold + (1 - hold) * Math.max(latch - unlock, ramp(open * sleep, 0, .12));
      const bars = mix(base, .44, fold);
      const spread = ramp(bars, 0, .33);
      const close = ramp(bars, .12, .44);
      const pop = (1 - hold) * pulse(click, 0, .22, .48);
      const snap = (1 - fold) * pulse(click, .19, .43, .7);
      const echo = (1 - fold) * pulse(click, .43, .65, .94);
      const free = (1 - fold) * (1 - pulse(click, .05, .35, .87));
      const look = free * (1 - .72 * over);
      const live = free * over;
      const ready = near * free;
      const dx = x * look, dy = y * look;
      pose(root, { y: .9 * hold - .6 * pop, sx: 1 - .1 * hold, sy: 1 - .21 * hold + .07 * pop });

      // The point leads a pair of forward leaps and is hauled back by its
      // hem. Then the nose holds steady while a ripple runs down the slack
      // back edge twice, and the sail fills again for the next haul.
      const period = 2.18, beat = t % period;
      const cycle = (start: number, peak: number, end: number) =>
        live * (pulse(beat, start, peak, end) + pulse(beat + period, start, peak, end));
      const pull = cycle(0, .18, .37) + .66 * cycle(.52, .67, .83);
      const leap = cycle(.18, .38, .68) + .72 * cycle(.67, .86, 1.12);
      const fill = cycle(1.66, 1.98, 2.3);
      const luff = live * ramp(beat, .98, 1.1) * (1 - ramp(beat, 1.6, 1.7));
      const run = ((beat - .98) / .34) % 1, bulge = Math.sin(Math.PI * clamp(run));
      const sail = live * wave(t, 1.09);
      const back = 5 + .76 * dx - 1.35 * pull + 2.12 * leap + .71 * sail - hold + 1.8 * echo - .5 * fill;
      const h = 7 - 1.22 * ready + 1.94 * pull - .9 * leap + .71 * sail + .94 * echo + .68 * open * free + .6 * fill;
      const nose = 20.006 + 2.56 * dx - 2.54 * pull + 2.21 * leap + .7 * sail - 1.61 * hold + 2.4 * snap - 1.63 * echo + .7 * fill;
      const aim = 3.35 * dy - 1.28 * leap + .94 * sail - 1.25 * snap + .87 * echo;
      const billow = 2.02 * ready - 4.5 * pull - 5.2 * leap + 1.63 * sail + 2.26 * hold - 4.3 * snap + 2.8 * echo
        - 2.4 * fill - 2.8 * luff * bulge;
      const ripple = luff * bulge * (2 * clamp(run) - 1) * .85 * h;

      // Two brothers hold their breath. They hop as they swell, stand taller
      // and bow out. The right one trembles, gasps and sags, the left grows
      // smug, the right snaps upright, and both let the breath go.
      const swell = live * ramp(beat, 0, .8) * (1 - ramp(beat, 1.8, 2.16));
      const exhale = cycle(1.84, 2.02, 2.28);
      function half(side: number) {
        const right = side > 0;
        const offset = (side + 1) * .115;
        const jump = .64 * live * pulse(beat - offset, .03, .27, .65);
        const land = .64 * live * pulse(beat - offset, .38, .62, .97);
        const hum = live * wave(t, 1.09, -.24 * side);
        const shiver = right ? live * ramp(beat, .86, .96) * (1 - ramp(beat, 1.24, 1.3)) * wave(t, .1) : 0;
        const gasp = right ? cycle(1.27, 1.34, 1.6) : 0;
        const brace = right ? cycle(1.56, 1.66, 1.86) : cycle(1.36, 1.5, 1.78);
        const step = (snap - echo) * side;
        const level = 12 + 1.68 * dy + .83 * side * dx - 2.34 * jump + 1.75 * land + hum + 1.52 * step
          - .6 * swell + 2.1 * gasp - .6 * brace + .5 * exhale;
        const height = 8 - 1.62 * ready + 1.14 * jump - 1.43 * land + .54 * hum + .76 * step - .65 * open * free
          + 1.05 * swell + .5 * shiver - 1.6 * gasp + .8 * brace - .7 * exhale;
        const gap = 2 + 1.24 * ready + .68 * jump - .63 * land + 1.54 * pop + 1.34 * snap - .54 * echo + .3 * shiver;
        const center = 12 + 1.82 * dx;
        const outside = center + side * (gap + 5);
        const bow = side * (1.17 * ready - 2.5 * jump + .87 * land - 1.83 * hold + 1.69 * pop + .9 * swell - 1.1 * gasp - .6 * exhale);

        const left = side < 0;
        const outer = mix(left ? back : nose + .994, outside, bars);
        const corner = mix(left ? back + 3.008 : nose, outside - side, bars);
        const cy = mix(left ? 12 : 12 + aim, level, bars);
        const flat = mix(left ? h : 0, height, bars);
        const tall = mix((left ? h : 0) + 1.728, height + 1, bars);
        const bend = mix(left ? billow : 0, bow, bars);
        const inner = mix((back + 3.008 + nose) / 2, center, bars) + side * gap * spread;
        const iy = mix(12 + aim / 2, level, bars);
        const rise = mix(h / 2 + 1.728, height + 1, bars);
        const cut = (rise - spread) * (1 - close);
        const round = 2 - bars;
        const sweep = left ? 0 : 1;
        return `M${inner} ${iy - cut}V${iy - rise + spread}a${spread} ${spread} 0 0 ${sweep} ${side * spread} ${-spread}
          L${corner} ${cy - tall}A${round} ${round} 0 0 ${sweep} ${outer} ${cy - flat}
          Q${outer + bend} ${cy + (left ? ripple : 0) * (1 - bars)} ${outer} ${cy + flat}A${round} ${round} 0 0 ${sweep} ${corner} ${cy + tall}
          L${inner + side * spread} ${iy + rise}a${spread} ${spread} 0 0 ${sweep} ${-side * spread} ${-spread}V${iy + cut}`;
      }
      set(halves, { d: half(-1) + half(1) });
    };
  };
}

export const Pause: Drawing = transport(true);
export const Play: Drawing = transport(false);

export const LoaderCircle: Drawing = root => {
  const trail = path(root, "");
  const head = part(root, "circle", { fill: "currentColor" });

  return ({ near, x, y, over, open, hold, t, click }) => {
    // Busy advances the clock even on a disabled control. Every lap the head
    // skids on the same corner, its dot swelling as it brakes, while the tail
    // slides in behind it. Then the head sprints off and the tail streams.
    const lap = 1.22, u = (t % lap) / lap;
    // When the clock pauses, ease to the closest whole turn. The player
    // resumes only once the weight is full, so a lap never unwinds mid-spin.
    const spin = ramp(over + open, 0, .45);
    const bunch = spin * ramp(u, 0, .24) * (1 - ramp(u, .34, .72));
    const sprint = spin * pulse(u, .34, .62, 1);
    const dart = (1 - hold) * pulse(click, 0, .26, .68);
    const tug = (1 - hold) * pulse(click, .27, .51, .85);
    const settle = (1 - hold) * pulse(click, .54, .75, 1);
    const free = (1 - hold) * (1 - pulse(click, 0, .31, .86));
    const look = free * (1 - .65 * over);
    const live = free * over;
    // Under the pointer it trips harder on every other lap.
    const skip = live * pulse(t % (2 * lap), .14, .39, .92);
    const aim = near * look;
    // Never close the ring, and never bunch so far that the dot reads as a mark.
    const sweep = Math.min(305, Math.max(206, mix(288 - 86 * bunch + 16 * sprint, 304, hold * hold)
      - 16 * aim - 12 * skip + 7 * dart - 8 * tug + 9 * settle));
    const angle = sweep * Math.PI / 180;
    const r = 9 - 1.32 * hold + .49 * dart - .66 * tug;
    const curl = .6 * bunch + 1.1 * sprint + 2.35 * aim + 1.54 * skip + 3.37 * hold + 2.12 * tug;
    const cx = 12 + r * Math.cos(angle), cy = 12 + r * Math.sin(angle);
    pose(root, {
      x: 1.26 * x * look, y: 1.26 * y * look,
      turn: 360 * (u - Math.round(u)) * spin + 40 * bunch + 17 * aim + 9 * (x - y) * look + 31 * skip
        - 31 * hold + 47 * dart + 22 * tug - 9 * settle + 12 * open * free,
    });
    // The still uses one arc. In motion its trailing quarter pulls inward
    // independently, meeting the rest of the orbit at a horizontal tangent.
    const tail = (t && spin) || curl ? `A${r - curl} ${r} 0 0 1 12 ${12 + r}` : "";
    set(trail, { d: `M${12 + r - curl} 12${tail}A${r} ${r} 0 ${sweep > 270 ? 1 : 0} 1 ${cx} ${cy}` });
    set(head, { cx, cy, r: .42 * spin * ramp(t, 0, .19) + .4 * bunch + .12 * sprint + .26 * aim + .3 * skip + .28 * dart + .36 * hold });
  };
};
