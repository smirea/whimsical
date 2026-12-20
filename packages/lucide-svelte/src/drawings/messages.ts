import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// The player's pressure lets go faster than some of these gestures unwind.
// Carry that tension into the release so a playing loop can't flash between them.
function release(pressure: number, click: number, peak: number, settle: number) {
  const rise = ramp(click, 0, peak);
  const action = (1 - pressure) * (rise - ramp(click, settle, 1));
  const tension = ramp(pressure, 0, .16) * (ramp(click, 0, .028) - rise);
  const hold = pressure + (1 - pressure) * tension;
  return { hold, action, free: 1 - hold - action };
}

export const Pencil: Drawing = root => {
  const ink = path(root, "");
  const pencil = path(root, "");
  const curve = (s: number) => 16.2 * s * (1 - s) * (2 * s - 1);

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const beat = t % 2.15;
    const { hold, free, action: sign } = release(pressure, click, .14, .69);
    const live = free * over;
    // Write the S, tip back to judge it, then turn end over end and rub it
    // out from the far end, so the scribble shortens under the eraser.
    const doodle = ramp(beat, .14, .62);
    const erase = ramp(beat, 1.2, 1.62);
    // Both ends can sign. Keeping the turn on its own clock stops a quick
    // second press from snapping the pencil through half a revolution.
    const flip = Math.sqrt(over) * (ramp(beat, .9, 1.16) - ramp(beat, 1.64, 1.9));
    const rub = live * pulse(beat, 1.12, 1.22, 1.64) * Math.sin(2 * Math.PI * (beat - 1.2) / .21);
    const wag = live * pulse(beat, .64, .74, .94) * Math.sin(2 * Math.PI * beat / .17);
    const tap = live * (pulse(beat, 1.9, 1.97, 2.03) + pulse(beat, 2.03, 2.09, 2.15));
    const dip = live * (ramp(beat, 0, .14) - ramp(beat, .6, .8) + .8 * tap) + sign;
    const flourish = ramp(click, .055, .52) - ramp(click, .6, .93);
    const stroke = live * doodle * (1 - erase) + sign * flourish;
    const lift = live * pulse(beat, .6, .8, 1.04) + sign * pulse(click, .52, .68, .98);
    const float = live * wave(t, 1.075) * (1 - dip);

    // Split the S at each nib position before blending them, so taking
    // over mid-stroke doesn't retrace the curve.
    const dx = 8.2 * stroke + 1.7 * sign * flourish;
    const dy = curve(stroke);
    set(ink, { d: `M1.6 20.5c${dx / 3} ${-5.4 * stroke} ${2 * dx / 3} ${stroke * (16.2 * stroke - 10.8)} ${dx} ${dy}` });
    pose(ink, { cx: 1.6, cy: 20.5, sx: ramp(stroke, 0, .11) });

    // On the way back, lift clear of the ink instead of tracing it in reverse.
    const look = free * (1 - .8 * over) * (1 - dip);
    const aim = near * free * (1 - dip);
    const airborne = live * (ramp(beat, .6, .78) - ramp(beat, 1.7, 1.9))
      + sign * (ramp(click, .52, .6) - ramp(click, .93, 1));
    const nx = 2 + 2.8 * aim + 1.7 * x * look - .4 * dip + dx + .65 * float + .6 * hold;
    const ny = 22 - 2 * aim + 1.48 * y * look - 1.5 * dip + dy * (1 - airborne) - 3.75 * lift - .55 * float + .7 * hold;
    const spin = -45 - 8 * aim - 5.5 * x * look + 2 * y * look - 21 * stroke * (1 - airborne) + 5 * hold + 8 * lift + 3 * float + 7 * wag;

    // Work along the shaft from the tip. It bows under pressure and the
    // eraser lags behind the much sharper turns of the nib.
    const bow = -2.25 * aim + 1.45 * y * look - 3 * hold + 1.4 * float + 1.5 * lift - .48 * dy - 1.4 * wag + .8 * rub;
    const cap = Math.max(18.8, 24.3 - 3.85 * aim - 2 * dip - 4.5 * stroke - 2.5 * hold - 1.7 * lift + .7 * dy + 1.95 * aim * flip);
    const band = cap - 3.09;
    const centre = (band + 5.42) / 2;
    // Turn about the middle of the shaft. Upside down, the rubber rests on
    // the end of the line and the point stays inside the frame.
    const half = (cap + 2.82) / 2;
    const toward = 126 + 4 * rub + 6 * hold;
    const ex = 1.6 + dx + 1.7 * rub + 1.8 * hold;
    const ey = 20.2 + (.3 + .7 * sign) * dy + .8 * hold - 3.75 * lift;
    const a = spin * Math.PI / 180, b = toward * Math.PI / 180;
    // Pull back over the signature while the shaft turns broadside.
    const mx = mix(nx + half * Math.cos(a), ex - half * Math.cos(b), flip) - 2.9 * airborne * sign;
    const my = mix(ny + half * Math.sin(a), ey - half * Math.sin(b), flip);
    const turn = mix(spin, toward, flip);
    const c = turn * Math.PI / 180;
    pose(pencil, { cx: 0, cy: 0, x: mx - half * Math.cos(c), y: my - half * Math.sin(c), turn });
    set(pencil, {
      d: `M${cap} 2.82a2.82 2.82 0 0 0 0-5.64H${band}
          Q${centre} ${bow - 2.82} 5.42 -2.82a2 2 0 0 0-.94 .235L.47 -.44a.5 .5 0 0 0 0 .88
          L4.48 2.585a2 2 0 0 0 .94 .235Q${centre} ${bow + 2.82} ${band} 2.82Z M${band} -2.82v5.64`,
    });
  };
};

export const Reply: Drawing = root => {
  const ribbon = path(root, "");

  return ({ near, x, y, over, t, hold: pressure, click }) => {
    const beat = t % 2.1;
    const { hold, free, action: whip } = release(pressure, click, .2, .54);
    const live = over * free;
    // The tail draws down like a blind cord, trembles at full stretch and
    // lets go. The point overshoots, reels back, and the tail tests the
    // cord twice before the next pull.
    const wind = live * (ramp(beat, 0, .46) - ramp(beat, .8, .94));
    const tremble = 1.65 * live * pulse(beat, .44, .58, .86) * Math.sin(2 * Math.PI * beat / .13);
    const dart = live * pulse(beat, .82, .97, 1.26) + whip * pulse(click, 0, .22, .56);
    const lash = whip * pulse(click, .09, .34, .61);
    const recoil = live * pulse(beat, 1.02, 1.22, 1.52) + whip * pulse(click, .33, .57, .88);
    const tap = live * (pulse(beat, 1.52, 1.61, 1.72) + .8 * pulse(beat, 1.74, 1.83, 1.97));
    const roll = live * wave(t, 1.05);
    const look = free * (1 - .65 * over);
    const pull = hold + .45 * wind + .42 * recoil;
    const ax = 4 - .8 * near * free + 1.6 * x * look + 3 * pull - 2.6 * dart;
    const ay = 12 + 2.45 * y * look + .5 * roll - 1.5 * pull - .82 * dart + 1.65 * tap;
    const span = 5 - .8 * near * free + 1.55 * dart - .2 * pull;
    const height = 5 + 1.4 * near * free + 1.6 * pull - 1.08 * dart - .5 * tap;
    const rake = 1.7 * y * look + .35 * roll - 1.6 * recoil + .6 * tap;

    // The return bend tightens into a curl, never a closed loop. Let the
    // wave run out to its free end a beat after the arrowhead springs left.
    const curl = (.58 * near * free * (1 - over) + .2 * over * free + .62 * hold + .32 * recoil) * (1 - .9 * dart);
    const right = 20 + .8 * x * look + 1.25 * pull + 1.45 * dart - 1.65 * recoil;
    const top = 12 - 1.55 * near * free + .8 * y * look + .8 * roll - 3.1 * pull + .5 * dart - 2.85 * lash;
    const elbow = right - 4 - curl;
    const end = top + 4 + 1.2 * curl + 3.6 * lash;
    const cord = 3.8 * wind + .8 * hold - 3.1 * tap;
    const flex = 1.95 * pull - 1.1 * dart + .6 * roll;
    set(ribbon, {
      d: `M${ax + span - rake} ${ay - height}q${-span / 2 + rake / 2 + flex} ${height / 2} ${rake - span} ${height}
          Q${ax + span / 2 + rake / 2 + flex} ${ay + height / 2} ${ax + span + rake} ${ay + height}
          M${ax} ${ay}C${ax + 4} ${ay - flex + 3 * lash} ${elbow - 3} ${top} ${elbow} ${top}
          A${right - elbow} ${end - top} 0 0 1 ${right} ${end}
          C${right} ${end + 1 + 4 * curl + cord / 2} ${right - 6.8 * curl + .5 * tremble} ${end + 1.5 + 5.6 * curl + cord}
          ${right - 6.8 * curl + 1.35 * dart + tremble + .6 * tap} ${end + 2 - curl + .45 * dart + cord}`,
    });
  };
};

export const Trash2: Drawing = root => {
  const bin = path(root, "");
  const lid = path(root, "M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2");

  return ({ near, x, y, over, t, hold: pressure, click, sleep }) => {
    const beat = t % 2.35;
    const { hold, free, action: eat } = release(pressure, click, .16, .66);
    const live = free * over;
    // It asks halfway, wags its handle, doubts, then asks again wider.
    // When nothing comes it snaps twice at thin air and pats the lid down.
    const ask = live * (.62 * (ramp(beat, .1, .38) - ramp(beat, .84, .98)) + ramp(beat, .98, 1.26) - ramp(beat, 2, 2.18));
    const doubt = live * pulse(beat, .8, .92, 1.08);
    const wag = live * (pulse(beat, .4, .52, .82) + pulse(beat, 1.28, 1.4, 1.6)) * Math.sin(2 * Math.PI * beat / .17);
    const snip = live * (pulse(beat, 1.6, 1.72, 1.85) + pulse(beat, 1.85, 1.97, 2.12));
    const pat = live * (pulse(beat, 0, .05, .11) + pulse(beat, 2.17, 2.26, 2.35));
    const pant = live * wave(t, 1.175);
    const gulp = eat * pulse(click, 0, .17, .4);
    const hop = eat * pulse(click, .17, .4, .64);
    const land = eat * pulse(click, .45, .64, .85);
    const look = free * (1 - .55 * over);
    const sniff = near * free - snip;

    // The lip and handle rock on the right corner. When the jaw closes,
    // the bulge travels through the can, popping it off its feet.
    const tired = sleep * free * (1 - near);
    const rim = 6 + 1.54 * near * free + 3.6 * hold + 1.2 * snip + 2.35 * gulp - 1.8 * hop + 2.6 * land + .3 * pant
      + 1.2 * tired + .8 * pat + .5 * doubt;
    const base = 22 - 2.8 * hop + .45 * land;
    const angle = (16 * near * free * (1 - over) - 5 * y * look - 3 * x * look + 3 * pant + 36 * ask + 4.5 * wag) * (1 - snip)
      + 41 * hold + 13 * eat * pulse(click, .55, .74, .97);
    pose(root, { x: .55 * x * look, turn: 4 * x * look - 4 * hop + 2 * land - 1.5 * pant - 3.5 * ask + 2 * snip });
    pose(lid, { cx: 19, cy: 6, y: rim - 6, turn: angle });

    const belly = 2.95 * gulp + 2.2 * land + 1.1 * hold - 1.7 * hop - 1.12 * sniff + .9 * snip - .5 * ask;
    const cx = 12 + 1.26 * x * look - .26 * sniff;
    const cy = 14 + 1.22 * y * look - .96 * sniff + .5 * pant + 1.7 * hold + 1.5 * gulp - 2.3 * hop + 1.4 * land - .7 * ask;
    const h = 3 - .92 * near * free * (1 - over) - 1.5 * snip - 1.35 * hold - 2.45 * gulp - 1.9 * land - 1.7 * tired
      + .7 * ask - 1.2 * doubt;
    const pinch = 2.35 * (gulp + snip + land) + 1.46 * hold - 1.1 * ask + 1.6 * doubt;
    const gap = 2 + .49 * Math.max(pinch, 0) + .35 * ask;
    set(bin, {
      d: `M19 ${rim}Q${19 + belly} ${cy} 19 ${base - 2}a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Q${5 - belly} ${cy} 5 ${rim}
          M${cx - gap} ${cy - h}q${pinch} ${h} 0 ${2 * h}M${cx + gap} ${cy - h}q${-pinch} ${h} 0 ${2 * h}`,
    });
  };
};

export const Copy: Drawing = root => {
  const back = path(root, "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2");
  const front = part(root, "g");
  const sheet = path(front, "");
  const print = path(front, "M11.8 11.9h6M11.8 15.5h2.7");

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const beat = t % 2.25;
    const { hold, free, action: press } = release(pressure, click, .18, .69);
    const live = free * over;
    // The copy ducks, steps out to check itself against the original,
    // glances at one corner and then the other, and darts home past its
    // place, nudging the front sheet. Then it can't resist one more peek.
    const sink = live * pulse(beat, 0, .12, .26);
    const peek = live * (ramp(beat, .16, .5) - ramp(beat, 1.08, 1.3));
    const check = live * (pulse(beat, .52, .64, .78) - pulse(beat, .76, .9, 1.04));
    const dart = live * pulse(beat, 1.14, 1.32, 1.62);
    const bump = live * pulse(beat, 1.26, 1.4, 1.7);
    const sneak = live * pulse(beat, 1.8, 2.02, 2.25);
    const flutter = live * wave(t, 1.125);
    const stamp = press * pulse(click, 0, .22, .46);
    const peel = press * pulse(click, .29, .53, .91);
    const look = free * (1 - .6 * over);
    const spread = .88 * near * free + .25 * flutter + .83 * peel;
    const stack = .42 * hold - .58 * stamp;
    const step = 1.75 * peek - .55 * sink - 1.05 * dart + .8 * sneak;
    // Fan about the two lower left corners. Keep a sliver of space at both
    // ends of the sheet behind.
    pose(root, { x: .9 * x * look, y: .9 * y * look, turn: 4 * x * look - 3 * y * look - 9 * hold });
    pose(back, {
      cx: 4, cy: 16, x: stack + .42 * spread - step, y: stack + .56 * spread - step,
      turn: -9 * spread - 6 * peek - 5 * check - 3 * sneak,
    });
    pose(front, {
      cx: 8, cy: 16, x: -stack + .72 * spread + .75 * bump, y: -stack - 1.59 * spread - .45 * bump,
      turn: 8 * spread + 2.5 * peek * (1 - .5 * check) + 4 * bump - 2 * sneak,
    });

    // Two arcs coincide at rest. The inner one rolls back into a dog-ear.
    const fold = free * (1 - over) * ramp(near, .46, 1)
      + live * (.8 * pulse(beat, .06, .3, .62) + pulse(beat, .92, 1.12, 1.5) + .55 * pulse(beat, 1.9, 2.08, 2.25))
      + hold + .93 * peel;
    const edge = 20 - 4.5 * fold;
    const corner = edge + 1.105;
    const curl = 22 - 8.5 * fold;
    set(sheet, {
      d: `M8 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V${edge}C22 ${corner} ${corner} 22 ${edge} 22H10a2 2 0 0 1-2-2Z
          M22 ${edge}C${curl} ${corner} ${corner} ${curl} ${edge} 22`,
    });
    const mark = press * (ramp(click, .1, .35) - ramp(click, .44, .8));
    pose(print, { cx: 12, cy: 14, sx: mark, sy: ramp(mark, 0, .37) });
  };
};

export const Mail: Drawing = root => {
  const envelope = path(root, "");
  const line = path(root, "M9 6h6");

  return ({ near, x, y, over, open, t, hold: pressure, click }) => {
    const beat = t % 2.52;
    const { hold, free, action: deliver } = release(pressure, click, .16, .74);
    // Rejoin the current hover beat only as the seal settles.
    const live = free * over * ramp(1 - open, .85, 1) * (1 - ramp(click, 0, .16) + ramp(click, .76, 1));
    const peek = live * (ramp(beat, .08, .45) - ramp(beat, .96, 1.17));
    const tuck = live * (ramp(beat, 1.03, 1.26) - ramp(beat, 1.82, 2.52));
    const snap = live * pulse(beat, 1.13, 1.27, 1.43);
    const corner = live * pulse(beat, 1.43, 1.94, 2.42);
    const pop = deliver * open * pulse(click, .22, .39, .76);
    const seal = deliver * (1 - open) * pulse(click, .36, .68, .92);
    const look = free * (1 - .65 * over) * (1 - .28 * open);
    // An open letter holds still until the reader leans in for another look.
    const offer = free * over * open * (.5 - .5 * wave(t, 1.26, .25));
    // The letter tries both sides of the pocket before it gets caught.
    const flutter = (b: number) => -pulse(b, .22, .45, .59) + pulse(b, .55, .73, .89) - .56 * pulse(b, .86, .98, 1.12);
    const toss = (c: number) => pulse(c, .1, .33, .5) - .62 * pulse(c, .47, .62, .84);
    const reach = live * flutter(beat) + offer * wave(t, 1.26) + deliver * open * toss(click);
    const catchUp = live * flutter(beat - .085) + offer * wave(t, 1.26, -.08) + deliver * open * toss(click - .1);
    const lift = open * (1 - .5 * hold) + (1 - open) * free * near - tuck;
    // Let the paper trail the player's fast exponential close.
    const progress = Math.sqrt(open);
    const paper = progress * (.5 * hold + free + deliver * (.5 + .5 * ramp(open, .3, .75) * ramp(click, 0, .22))) + .96 * (1 - progress) * peek;
    const text = ramp(open, .32, .98) * (.38 * hold + free + deliver * ramp(click, .09, .285))
      + live * (ramp(beat, .32, .51) - ramp(beat, .87, 1.01)) * (.82 + .18 * Math.abs(reach));

    // The flap leads the paper out and snaps shut just after it disappears.
    const seam = 7 + 3.45 * lift + 1.9 * hold + 1.25 * snap + .85 * Math.abs(catchUp) + 1.35 * seal;
    const join = seam - 1 - 2.3 * paper;
    const top = seam - 3 - 5.8 * paper - .75 * pop - 1.1 * offer - (1.65 - .85 * open) * Math.abs(reach);
    const lean = 1.45 * reach + 1.2 * x * look * near;
    const peak = top - 1.65 * (lift - paper) + .85 * y * look * (1 - paper)
      + 1.3 * snap - seal - .55 * corner;
    const left = 2 + (3.1 + x * look) * paper + reach;
    const right = 22 - (3.1 - x * look) * paper + reach - 2.65 * corner;
    const cx = 12 + 2.25 * x * look - 1.55 * catchUp;
    const ridge = 12 + reach - 1.8 * corner + (3.65 - 1.4 * paper) * x * look;
    const point = 13 + 2.15 * lift + 1.65 * y * look + 3.05 * hold + 1.7 * snap + 1.65 * Math.abs(catchUp) + 1.9 * seal;
    const bottom = 20 + 1.92 * lift - .85 * tuck - 1.15 * Math.abs(catchUp) - .95 * seal;
    const slope = (point - seam) / 10;
    pose(root, { turn: 4 * x * look - 2 * peek + 5 * catchUp + 5 * tuck - 4 * corner + 3 * pop + 3 * offer });
    set(envelope, {
      d: `M2 ${seam}V${bottom - 2}a2 2 0 0 0 2 2H20a2 2 0 0 0 2-2V${seam}
          L${cx + 1} ${point - .27}a2 2 0 0 1-2 0L2 ${seam}v-1L${left} ${join}
          M${left} ${seam + (left - 2) * slope}V${top + 2 + lean}a2 2 0 0 1 2-2L${ridge} ${peak}L${right - 2} ${top - lean - 4.1 * corner}
          a2 2 0 0 1 2 2V${seam + (22 - right) * slope}M${right} ${join}L22 ${seam - 1}v1`,
    });
    pose(line, { cx: 12, cy: 6, sx: text, x: .8 * x * look + 1.55 * reach, y: top - 1.6, turn: -10 * lean });
  };
};

export const Check: Drawing = root => {
  const tick = path(root, "");
  const flourish = path(root, "M0 0q1.8-.3 3-2.1");

  return ({ near, x, y, over, t, hold: pressure, click, sleep }) => {
    const beat = t % 2.16;
    // The check often replaces Copy after activation. Lead with a short
    // downstroke even when this drawing never received the press.
    const { hold, free, action: write } = release(pressure, click, .14, .63);
    const live = over * free;
    const ready = near * free;
    // Step down into the heel, throw the long arm up and hold the salute
    // with a trembling tip. Nobody claps, so it sags and scuffs twice
    // before trying again.
    const dip = live * pulse(beat, 0, .14, .3);
    const salute = live * (ramp(beat, .12, .36) - ramp(beat, .86, 1.16));
    const whip = live * pulse(beat, .1, .22, .42);
    const quiver = live * pulse(beat, .36, .5, .86) * Math.sin(71 * beat);
    const sag = live * (ramp(beat, .98, 1.26) - ramp(beat, 1.5, 2.1));
    const scuff = live * (pulse(beat, 1.46, 1.58, 1.72) - pulse(beat, 1.7, 1.82, 1.98));
    const hope = live * (pulse(beat, 1.5, 1.62, 1.78) + .8 * pulse(beat, 1.76, 1.9, 2.12));
    const wind = hold + .7 * dip + write * pulse(click, 0, .14, .34) + .55 * sleep * free * (1 - near);
    const flick = write * pulse(click, .12, .36, .61);
    const spring = write * pulse(click, .37, .59, .88);
    const curl = live * wave(t, 1.08);
    const look = free * (1 - .58 * over);
    const sx = 4 - 1.16 * ready + x * look + .3 * wind + .6 * flick - .5 * salute + scuff;
    const sy = 12 - 1.34 * ready - 1.18 * wind + 2.35 * flick + 1.25 * y * look - .68 * curl + .9 * salute + .22 * sag;
    const heel = 9 + 1.26 * x * look + 1.18 * wind - 1.16 * flick + .65 * curl + 1.9 * scuff;
    const low = 17 + 1.74 * ready + 1.46 * wind + 1.45 * flick - 1.65 * spring + .87 * y * look + .4 * sag - .6 * Math.abs(scuff);
    const tx = 20 + .58 * ready + 1.36 * x * look - 3.8 * wind + 1.78 * flick - 1.7 * spring;
    const ty = 6 + 1.95 * y * look + 3.5 * wind - 2.51 * flick + 2.1 * spring + 1.12 * curl;
    // Raise the arm about the heel. Past 65 degrees it would read as a V.
    const lift = (13 * salute - 3.5 * sag + 9 * hope + 3.5 * ready * (1 - over)) * Math.PI / 180;
    const reach = 1 + .07 * salute - .03 * sag;
    const vx = (tx - heel) * reach, vy = (ty - low) * reach;
    const ax = heel + vx * Math.cos(lift) + vy * Math.sin(lift) + .75 * quiver;
    const ay = low - vx * Math.sin(lift) + vy * Math.cos(lift) + .6 * quiver;
    const bend = 3.1 * ready - 4.1 * wind - 4.75 * flick + 1.65 * spring + 1.18 * curl
      + 3.4 * whip - 1.2 * salute + 1.2 * hope;
    set(tick, {
      d: `M${sx} ${sy}Q${(sx + heel) / 2 + .54 * bend} ${(sy + low) / 2} ${heel} ${low}
          Q${(heel + ax) / 2} ${(low + ay) / 2 + bend} ${ax} ${ay}`,
    });
    const trail = write * pulse(click, .22, .42, .67);
    pose(flourish, { cx: 0, cy: 0, sx: trail, x: ax, y: ay });
  };
};
