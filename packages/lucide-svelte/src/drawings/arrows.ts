import { clamp, mix, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

// Both arms meet the shaft at the point. Lean leads with one arm, while
// bow bends the two elbows together without moving their ends.
function chevron(x: number, y: number, dx: number, span: number, lean: number, bow = 0) {
  const top = dx + lean;
  const bottom = dx - lean;
  return `M${x + top} ${y - span}q${bow - top / 2} ${span / 2} ${-top} ${span}q${bow + bottom / 2} ${span / 2} ${bottom} ${span}`;
}

export const ArrowRight: Drawing = root => {
  const shaft = path(root, "");
  const head = path(root, "");

  return ({ near, x, y, over, sleep, hold, t, click }) => {
    const dash = (1 - hold) * pulse(click, 0, .22, .56);
    const trail = (1 - hold) * pulse(click, .14, .36, .59);
    const brake = (1 - hold) * pulse(click, .42, .62, .92);
    const free = (1 - hold) * (1 - ramp(click, 0, .22) + ramp(click, .44, .88));
    const look = free * (1 - .65 * over);
    const wake = pulse(sleep, 0, .14, .9);
    const droop = free * sleep;

    // Two quick strides. Each elbow comes forward as the tail kicks back.
    const beat = t % 1.92;
    const play = over * free;
    const first = play * pulse(beat, 0, .2, .42);
    const second = play * pulse(beat, .33, .56, .86);
    const stride = first + second;
    const kick = play * (pulse(beat, .1, .31, .52) + pulse(beat, .48, .71, 1))
      + .68 * free * (1 - over) * pulse(sleep, 0, .055, .2);
    const sway = play * wave(t, .96);
    // Too soon. It ducks, shuffles back to the line in three small steps,
    // crouches with a twitching tail and flinches again into the next stride.
    const duck = play * pulse(beat, .72, .95, 1.3);
    const back = play * (ramp(beat, .84, .98) + ramp(beat, 1.02, 1.16) + ramp(beat, 1.2, 1.34) - 3 * ramp(beat, 1.58, 1.9));
    const hop = play * (pulse(beat, .84, .91, .98) + pulse(beat, 1.02, 1.09, 1.16) + pulse(beat, 1.2, 1.27, 1.34));
    const crouch = play * pulse(beat, 1.22, 1.45, 1.78);
    const twitch = play * (pulse(beat, 1.38, 1.44, 1.52) + pulse(beat, 1.52, 1.58, 1.68));
    const flinch = play * pulse(beat, 1.66, 1.8, 1.92);
    const reach = mix(near * look + .85 * stride + .6 * flinch - .55 * crouch, 1.3 * free, wake);
    const tip = 19 + 1.65 * reach + x * look + .5 * sway - 2 * droop - 3.4 * hold + 3.5 * dash - brake - 1.05 * back + 1.6 * flinch;
    const level = 12 + 2.1 * droop - .9 * reach + .55 * kick + .7 * brake + 1.3 * crouch + .5 * duck - .9 * hop;
    const span = 7 - reach - .8 * droop + .95 * hold - 2.1 * dash + .8 * brake - .7 * duck;
    const lean = x * look + 1.85 * (first - second) + .55 * sway - 1.5 * droop + 1.4 * duck - .8 * hop;
    pose(root, { y: -.7 * hop, turn: 13 * y * look - 4 * stride + 3 * brake + 9 * duck - 3 * crouch });
    set(head, { d: chevron(tip, level, -7 - .7 * reach + 2.15 * hold - 1.8 * dash, span, lean, 1.35 * reach - .75 * hold) });

    // The last piece of the shaft falls behind, then catches up.
    const tail = 5 + 1.35 * x * look - 1.5 * reach + 3.5 * kick + 2.8 * flinch - hold - 1.5 * dash + 5.4 * trail - 1.2 * back;
    const heel = 12 - .85 * y * look - 2.6 * kick - 2 * flinch + .85 * hold + 1.3 * brake - 1.8 * twitch + .8 * crouch;
    const bow = 2.15 * reach - 2.28 * hold + 1.9 * droop + sway;
    const streak = trail ? `M${tail - 6.6 * trail} ${heel}h${2.9 * trail}` : "";
    set(shaft, { d: `M${tail} ${heel}C${tail + 4} ${heel + bow} ${tip - 6} ${level} ${tip} ${level}${streak}` });
  };
};

export const ArrowLeft: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");

  return ({ near, x, y, over, hold, t, click, sleep }) => {
    const slip = (1 - hold) * pulse(click, 0, .23, .61);
    const whip = (1 - hold) * pulse(click, .08, .37, .66);
    const settle = (1 - hold) * pulse(click, .47, .68, .97);
    const free = (1 - hold) * (1 - ramp(click, 0, .23) + ramp(click, .41, .92));
    const beat = t % 2.35;
    const play = free * over;
    const look = free * (1 - .64 * over);
    const wake = free * pulse(sleep, 0, .12, .8);

    // Tiptoe out in two steps, the tail dragging behind each one. A creak
    // freezes it mid-stride with the tail held up, then it creeps home.
    const lift = play * pulse(beat, 0, .22, .5);
    const out = ramp(beat, .3, .5) + ramp(beat, .55, .75) - ramp(beat, 1.78, 2.02) - ramp(beat, 2.08, 2.33);
    const drag = ramp(beat, .4, .62) + ramp(beat, .65, .87) - ramp(beat, 1.86, 2.1) - ramp(beat, 2.14, 2.35);
    const tiptoe = play * (pulse(beat, .3, .4, .5) + pulse(beat, .55, .65, .75) + pulse(beat, 1.78, 1.9, 2.02) + pulse(beat, 2.08, 2.2, 2.33));
    const raise = play * (ramp(beat, .62, .84) - ramp(beat, 1.42, 1.95));
    const creak = play * pulse(beat, 1.12, 1.17, 1.32);
    const tremble = raise * wave(t, .22);

    // Raised shoulders arch the shaft. The end only lifts a little, so the
    // arrow never curls over into a reply.
    const arch = .9 * near * look + 1.3 * lift + 1.6 * tiptoe + 1.1 * raise + .6 * hold + 1.4 * wake;
    const tip = 5 + 1.5 * sleep * free + (1.3 * x - near) * look - 1.75 * play * out + .5 * raise + 2.85 * hold - 3.25 * slip + .8 * settle;
    const level = 12 + 1.7 * sleep * free - 1.6 * near * look + y * look - 1.9 * lift + 1.3 * raise + .8 * creak - 1.7 * slip + 3.15 * hold - 1.2 * wake;
    const span = 7 + .85 * near * look + .5 * lift - .7 * raise - 1.75 * slip + 1.5 * hold;
    const lean = 1.25 * y * look + .9 * lift - .9 * raise + .65 * hold;
    pose(root, { turn: -14 * y * look - 6 * lift + 5 * raise + 6 * creak - 5 * slip });
    set(head, { d: chevron(tip, level, 7 - 1.25 * near * look + .9 * slip - 2.1 * hold - 1.45 * whip, span, lean, .6 * lift - .4 * raise) });
    const tail = 19 + 1.7 * x * look - 1.5 * play * drag - 2.7 * whip - .9 * raise + .7 * tremble;
    const end = 12 - y * look + .6 * near * look - 2.9 * raise - .9 * creak + .9 * tremble + .5 * hold + .9 * whip - .6 * settle;
    set(shaft, { d: `M${tip} ${level}C${tip + 5} ${level - 1.12 * hold - arch} ${tail - 4} ${end - arch - 4.2 * hold} ${tail} ${end}` });
  };
};

export const ArrowLeftRight: Drawing = root => {
  const lanes = [-1, 1].map(side => ({ side, head: path(root, ""), shaft: path(root, "") }));

  return ({ near, x, y, over, open, hold, t, click }) => {
    // The two messages take turns travelling out. During a trade, pull
    // their tails clear of the centre before the points change lanes.
    const swap = (1 - ramp(hold, 0, .79)) * pulse(click, 0, .42, .94);
    const pass = 4 * swap * (1 - swap) * (1 - hold);
    const free = (1 - hold) * (1 - ramp(click, 0, .23) + ramp(click, .71, 1));
    const look = free * (1 - .6 * over);
    const beat = t % 2.15;
    const play = free * over * (1 - .36 * open);
    const call = play * pulse(beat, 0, .21, .63);
    const reply = play * pulse(beat, .39, .67, 1.13);
    const drift = play * wave(t, 2.15, -.18);
    const spring = (1 - hold) * pulse(click, .69, .86, 1);
    // Then they meet in the corridor. Both step aside the same way, then
    // the other, the lower one a beat late. The top one bows, the lower one goes.
    const dodge = (b: number) => play * (pulse(b, .98, 1.12, 1.3) - pulse(b, 1.26, 1.42, 1.62));
    const bow = play * pulse(beat, 1.5, 1.7, 1.98);
    const go = play * pulse(beat, 1.66, 1.9, 2.15);
    for (const { side, head, shaft } of lanes) {
      const top = side < 0;
      const run = (top ? call : reply) + (top ? .45 : 1) * go;
      const wait = top ? reply : call;
      const chase = play * (top ? pulse(beat, .1, .36, .72) : pulse(beat, .5, .83, 1.22)) + (top ? 0 : .5 * go);
      const step = 2 * dodge(top ? beat : beat - .09);
      const dip = top ? bow : 0;
      const tip = 12 + side * (8 + 1.55 * run - 1.4 * wait + 1.65 * pass - 2.7 * hold + spring - .8 * dip) + 1.75 * x * look + .72 * drift;
      const level = 12 + side * (5 - 10 * swap - 1.98 * near * look + run - .5 * wait + .25 * hold) + 1.2 * y * look - step + 1.5 * dip;
      const tail = 12 - side * (8 - 10.95 * pass - 2.35 * near * look - 4.8 * chase + 1.1 * hold) - .5 * x * look;
      const end = 12 + side * (5 - 10 * swap + 1.25 * near * look + .62 * hold + .6 * chase) - .85 * y * look + .55 * drift - step * .7 - .9 * dip * wave(t, .16);
      const depth = 4 + .95 * run - .9 * wait - .85 * hold;
      const span = 4 - .35 * run + .35 * (wait + hold);
      set(head, { d: chevron(tip, level, -side * depth, span, .5 * near * look - .4 * hold + 1.6 * dip) });
      set(shaft, { d: `M${tip} ${level}Q${(tip + tail) / 2} ${level - .9 * side * hold} ${tail} ${end}` });
    }
  };
};

export const ArrowDown: Drawing = root => {
  const head = path(root, "");
  const cord = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const drop = (1 - hold) * pulse(click, 0, .2, .4);
    const impact = (1 - hold) * (pulse(click, .15, .31, .5) + .48 * pulse(click, .55, .69, .91));
    const rebound = (1 - hold) * pulse(click, .32, .48, .69);
    const free = (1 - hold) * (1 - ramp(click, 0, .19) + ramp(click, .54, .94));
    const beat = t % 2.2;
    const play = over * free;
    const swing = play * wave(t, 2.2);
    const tug = play * pulse(beat, 0, .24, .5);
    const bounce = play * pulse(beat, .32, .53, .94);
    const look = free * (1 - .7 * over);
    // While it hangs, the arms swing a beat behind the cord. It peers both
    // ways, then one cautious toe dips over the drop and snatches back.
    const sway = play * wave(t, 2.2, -.14);
    const peer = play * (pulse(beat, .86, 1.06, 1.3) - pulse(beat, 1.14, 1.32, 1.52));
    const dip = play * pulse(beat, 1.38, 1.58, 1.74);
    const snatch = play * pulse(beat, 1.66, 1.8, 2.12);

    // Suspend the arrow by its tail. The cord goes slack just as the
    // point lands, and the two arms flatten against the bottom.
    const angle = 14 * x * look + 9 * swing + 5 * rebound + 10 * peer;
    pose(root, { cx: 12, cy: 5, turn: -angle });
    const top = 5 + 1.6 * y * look + 2.5 * impact - 2 * rebound - 2.1 * hold + 1.5 * bounce;
    const tip = 19 + (2.38 * near + 1.3 * y) * look - 3.25 * tug + 2.18 * bounce - 4.15 * hold + 2.8 * drop + 1.5 * impact - 2.3 * rebound + 2.3 * dip - 2 * snatch;
    const spread = -1.97 * near * look - 1.2 * tug + 1.62 * bounce + .65 * hold - 1.7 * drop + 2.5 * impact + 1.4 * dip - 1.3 * snatch;
    const span = 7 + spread;
    const level = tip - 7 + 1.05 * spread - .4 * hold;
    const elbow = (level + tip) / 2 + 1.9 * impact - 1.1 * hold + .76 * bounce;
    const flap = 1.6 * sway;
    set(head, { d: `M${12 + span} ${level - flap}Q${12 + span / 2} ${elbow} 12 ${tip}Q${12 - span / 2} ${elbow} ${12 - span} ${level + flap}` });
    set(cord, { d: `M12 ${top}Q${12 - .115 * angle + 3.15 * hold - 2.6 * impact} 11 12 ${tip}` });
  };
};

export const LogOut: Drawing = root => {
  const head = path(root, "");
  const shaft = path(root, "");
  const door = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    // Get the door closed while the selected menu item is still visible.
    const exit = (1 - hold) * pulse(click, 0, .19, .52);
    const shut = (1 - hold) * pulse(click, .08, .265, .54);
    const rebound = (1 - hold) * pulse(click, .34, .55, .87);
    const free = (1 - hold) * (1 - ramp(click, 0, .19) + ramp(click, .47, .91));
    const beat = t % 2.5;
    const play = free * over;
    // Peek back, step out, then pop back in tail first for one more word,
    // nodding twice while wedged in the doorway. The door bows against it,
    // then shoves it along. The tail follows last, and the door swings to
    // behind it as the arrow turns for the next goodbye.
    const peek = play * pulse(beat, 0, .22, .5);
    const step = play * pulse(beat, .26, .52, .92);
    const wedge = play * pulse(beat, .74, .98, 1.56);
    const nod = play * (pulse(beat, 1, 1.09, 1.2) + pulse(beat, 1.22, 1.31, 1.44));
    const nudge = play * pulse(beat, 1.3, 1.6, 2.05);
    const follow = play * pulse(beat, 1.6, 2, 2.5);
    const swing = play * pulse(beat, 1.92, 2.2, 2.5);
    const sway = play * wave(t, 2.5);
    const look = free * (1 - .65 * over);

    // The arrow pulls into the opening on press. Close the two halves
    // of the leading edge only when the tail has cleared the doorway.
    // On hover the door swings and bows but never shuts.
    const fold = .38 * near * free - .28 * peek + .2 * step + .16 * hold + shut + .095 * sway - .25 * nudge + .22 * swing;
    const edge = 9 + 1.15 * x * look - 2.2 * peek - .5 * step + 1.1 * wedge + 2.3 * nudge - 1.6 * swing - 1.35 * hold - 1.45 * exit + .7 * shut - 1.85 * rebound;
    const inset = -1.25 * near * free + 1.65 * peek + 1.6 * step + 2.2 * wedge - .8 * nudge + 1.8 * shut + .5 * hold;
    const gap = (9 - inset) * (1 - clamp(fold));
    const hinge = 12 + 1.3 * y * look;
    set(door, { d: `M${edge} ${hinge + gap}V${hinge + 9 - inset}L5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2L${edge} ${hinge - 9 + inset}V${hinge - gap}` });
    const tip = 21 + 1.35 * x * look - 2.4 * peek + 2.4 * step - 1.8 * wedge + 1.9 * nudge - .9 * swing - 3.6 * hold + 2.5 * exit - 1.5 * rebound;
    const level = 12 + 2.25 * y * look + .66 * sway - 1.3 * nod + .9 * swing;
    const tail = 9 + 2.25 * near * free - 2.5 * peek + 2.4 * step - 2.6 * wedge + 1.2 * nudge + 2.3 * follow - 2.3 * hold + 2.85 * exit + 3.35 * shut - 1.6 * rebound;
    const narrow = .65 * near * look + .55 * step + .4 * nod - 1.35 * hold + .9 * exit - .7 * rebound;
    set(head, { d: chevron(tip, level, -5 - .74 * narrow, 5 - narrow, 1.05 * y * look - 1.4 * nod, hold - .7 * exit) });
    set(shaft, { d: `M${tip} ${level}Q${(tail + tip) / 2} ${level + 1.7 * hold + 1.6 * wedge} ${tail} ${12 + .6 * y * look}` });
  };
};

export const ExternalLink: Drawing = root => {
  const corner = path(root, "");
  const arrow = path(root, "");
  const frame = path(root, "");

  return ({ near, x, y, over, hold, t, click }) => {
    const fling = (1 - hold) * pulse(click, 0, .23, .55);
    const follow = (1 - hold) * pulse(click, .14, .38, .66);
    const snap = (1 - hold) * pulse(click, .41, .6, .91);
    const free = (1 - hold) * (1 - ramp(click, 0, .23) + ramp(click, .47, .9));
    const beat = t % 2.1;
    const play = over * free;
    const pull = play * pulse(beat, 0, .23, .44);
    const toss = play * pulse(beat, .22, .46, .85);
    const spring = play * pulse(beat, .45, .7, 1.05);
    const drift = play * wave(t, 2.1);
    // After the tug it stays leaning out and tips its head to look down the
    // road while the frame quivers. The nerve fails, and it ducks back in.
    const out = play * (ramp(beat, .3, .62) - ramp(beat, 1.38, 1.6));
    const peer = play * (pulse(beat, .62, .8, .98) + 1.3 * pulse(beat, .92, 1.12, 1.34));
    const crane = play * pulse(beat, .92, 1.12, 1.34);
    const wobble = play * pulse(beat, 1.22, 1.3, 1.42);
    const duck = play * pulse(beat, 1.48, 1.68, 1.98);
    const settle = play * pulse(beat, 1.7, 1.86, 2.1);
    const quiver = out * wave(t, .18);
    const look = free * (1 - .65 * over);
    const across = (x + y) * look;
    const along = (x - y) * look;

    // Draw the corner into the square like a slingshot. The open ends
    // of the frame spring apart behind the departing diagonal.
    const thrust = 1.3 * near * look + .8 * along - 2.25 * pull + .9 * toss + 1.3 * out + .6 * crane - 1.3 * wobble - 2.2 * duck - 2.8 * hold + 2.4 * fling - 1.4 * snap + .58 * drift;
    const tip = 21 + thrust + 1.25 * across;
    const top = 3 - thrust + 1.25 * across;
    const reach = 6 + 1.2 * near * look - pull + 1.1 * toss + .4 * out - .8 * duck - .85 * hold + 1.8 * fling + .55 * drift;
    const bend = 1.45 * near * look + 1.5 * toss + .5 * out - .9 * duck - 1.05 * hold + 2.2 * fling - .85 * snap;
    // Tipping the head clockwise turns both arms about the point.
    const tilt = (16 * peer - 8 * wobble) * Math.PI / 180;
    const turn = (dx: number, dy: number) => `${dx * Math.cos(tilt) - dy * Math.sin(tilt)} ${dx * Math.sin(tilt) + dy * Math.cos(tilt)}`;
    set(corner, { d: `M${tip} ${top}m${turn(-reach, bend - across)}L${tip} ${top}l${turn(-bend - across, reach)}` });
    const tail = 10 + 1.7 * near * look - 2 * pull + 3.2 * spring + .6 * out - 1.2 * duck - 1.92 * hold + 5.5 * follow - 1.7 * snap;
    const flex = .68 * across + .62 * drift - hold + .85 * snap + .9 * peer - .6 * duck + .5 * quiver;
    set(arrow, { d: `M${tail} ${24 - tail}Q${15.5 + flex} ${8.5 + flex} ${tip} ${top}` });
    const draw = near * look + 1.3 * pull - 1.35 * spring + 1.55 * hold - 1.4 * follow + 1.25 * snap + 1.1 * quiver + 1.2 * duck - 1.1 * settle;
    const gap = 2.2 * near * look + 1.2 * pull + 1.7 * toss + .9 * out - .76 * spring + 2.6 * hold + 2.6 * fling + .65 * snap - 1.1 * quiver + .9 * settle;
    set(frame, { d: `M${18 - draw + across} ${13 + gap}Q18 17 18 19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Q7 6 ${11 - gap} ${6 + draw + across}` });
  };
};
