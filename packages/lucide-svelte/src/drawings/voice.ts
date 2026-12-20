import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

export const Headphones: Drawing = root => {
  const band = path(root, "");
  const pads = [-1, 1].map(() => path(root, "M0 0h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2Z"));

  return ({ near, x, y, over, open, t, hold, click, sleep }) => {
    const spread = (1 - hold) * (pulse(click, 0, .22, .44) + .28 * pulse(click, .54, .69, .9));
    const catchUp = (1 - hold) * pulse(click, .22, .44, .65);
    const free = 1 - hold - spread - catchUp;
    const look = free * (1 - .74 * over);
    const listen = near * look;
    const awake = 1 - sleep;

    // One ear lifts for you while the other keeps time with the band down
    // the wire. The lifted ear creeps back, is caught, and both snap level.
    // On a live call the ears pulse together instead.
    const beat = t % 1.64;
    const live = free * over * awake;
    const solo = live * (1 - open);
    const together = live * open * (.5 - .5 * wave(t, .41, .25));
    const lifted = solo * (ramp(beat, 0, .14) - .55 * ramp(beat, .86, 1.22) - .45 * ramp(beat, 1.24, 1.32));
    const tap = solo * (pulse(beat, .16, .24, .36) + pulse(beat, .44, .52, .66) + .6 * pulse(beat, .74, .82, .94)
      + .45 * pulse(beat, 1.02, 1.1, 1.22));
    const nod = solo * (.5 * pulse(beat, .25, .33, .46) + pulse(beat, .53, .61, .76) + .9 * pulse(beat, .83, .92, 1.06)
      + .5 * pulse(beat, 1.11, 1.2, 1.32));
    const caught = solo * (pulse(beat, 1.24, 1.32, 1.46) - .4 * pulse(beat, 1.42, 1.5, 1.64));
    // The ear nearest the pointer is the one that listens.
    const right = ramp(x, -.05, .35);
    const peak = 12 + 1.85 * x * look + .8 * nod * (1 - 2 * right);
    const top = 3 - .6 * listen + .7 * y * look + 1.44 * hold + 1.65 * sleep * free - 1.4 * spread + 1.1 * catchUp
      + 1.4 * together + 1.1 * nod - 1.2 * caught;

    // Each pad swivels about the point where its rail meets the arch.
    function ear(side: number, pad: SVGPathElement) {
      const mine = side > 0 ? right : 1 - right;
      const lift = mine * (listen + lifted);
      const thump = together + (1 - mine) * tap;
      const width = 9 + .4 * listen - .85 * hold + .48 * spread - .92 * catchUp - .85 * thump + .7 * lift;
      const hinge = 12 + side * width + .7 * x * look;
      const level = 14 + 1.1 * y * look - 1.6 * lift - .35 * together - 1.3 * (thump - together) + .6 * (1 - mine) * nod - .5 * caught
        - 1.35 * hold + .72 * spread - .75 * catchUp + 1.4 * sleep;
      const flare = 28 * lift - 10 * hold + 17 * spread - 10 * catchUp - 24 * thump - 6 * caught - 14 * sleep;
      pose(pad, {
        cx: 0, cy: 0, x: hinge, y: level, turn: -side * flare + 3 * x * look,
        sx: -side * (1 + .16 * thump), sy: 1 - .17 * hold - .18 * thump,
      });
      const shoulder = level - 2;
      return `M${peak} ${top}C${mix(peak, hinge, .5523)} ${top} ${hinge} ${mix(shoulder, top, .5523)} ${hinge} ${shoulder}V${level}`;
    }
    set(band, { d: ear(-1, pads[0]) + ear(1, pads[1]) });
  };
};

function microphone(muted: boolean): Drawing {
  return root => {
    const stand = path(root, "");
    const head = part(root, "g");
    const capsule = path(head, "");
    const detail = path(head, "", muted ? {} : { stroke: "none", fill: "currentColor" });

    return ({ near, x, y, over, open, t, hold, click }) => {
      // Both controls load the same spring. The incoming drawing receives
      // the release, either springing up ready or clamping the capsule shut.
      const snap = (1 - hold) * pulse(click, 0, .23, .5);
      const recoil = (1 - hold) * pulse(click, .23, .5, .82);
      const free = 1 - hold - snap - recoil;
      const look = free * (1 - .72 * over);
      const listen = near * look;
      const beat = t % 1.74;
      const live = over * free;
      const breath = live * wave(t, 1.74);
      const press = hold + (muted ? .64 * snap - .35 * recoil : .38 * recoil - .5 * snap);
      if (!muted) {
        // Waiting for your first word: a dip, a long inhale that draws the
        // capsule up and the cradle wide, a cocked head with trembling
        // tips and a double take, then the held breath goes. Only real
        // speech fills the capsule.
        const wait = live * (1 - open);
        const voice = live * open * (pulse(beat, 0, .16, .4) + .68 * pulse(beat, .31, .44, .6)
          + .86 * pulse(beat, .62, .79, 1.12) + .45 * pulse(beat, 1.15, 1.27, 1.5));
        const dip = wait * pulse(beat, 0, .06, .15);
        const inhale = wait * (ramp(beat, .1, .4) - ramp(beat, 1.06, 1.36));
        const side = 1 - 2 * ramp(x, -.3, -.05);
        const cock = wait * (ramp(beat, .38, .54) - ramp(beat, .98, 1.18));
        const take = wait * (pulse(beat, .7, .77, .86) - .4 * pulse(beat, .84, .9, .98));
        const strain = wait * (pulse(beat, .56, .64, .74) + pulse(beat, .86, .94, 1.04));
        const tremble = inhale * cock * wave(t, .11);
        const sag = wait * pulse(beat, 1.1, 1.36, 1.6);
        const bounce = wait * (pulse(beat, 1.48, 1.58, 1.68) - .4 * pulse(beat, 1.62, 1.68, 1.74));
        const r = 3 + .55 * listen + .3 * over * free + .62 * press + .5 * voice - .35 * inhale + .25 * sag + .3 * dip - .6 * snap;
        const radius = 7 + .88 * listen + .4 * over * free + .72 * voice - .45 * press + 1.1 * inhale - .7 * strain - .5 * sag
          + 1.3 * snap - .5 * recoil;
        const cy = 12 - .75 * listen + .65 * y * look - .6 * voice + .65 * press + .7 * dip - .9 * inhale + 1.5 * sag - .9 * bounce;
        const high = 2 + .66 * listen + 1.45 * y * look + 3.1 * press - .85 * voice + 1.4 * dip - 1.2 * inhale + 1.3 * sag - 1.5 * snap;
        const tip = cy - 2 - 2.65 * listen - 1.4 * over * free - 1.8 * voice + 1.25 * press - 1.2 * inhale + .8 * strain
          + .6 * tremble + 1.2 * sag - 1.6 * snap + .8 * recoil;
        pose(head, {
          cy, turn: 15 * x * look + 2 * breath * open - 6 * snap + 3 * recoil + side * (8 * cock - 16 * take) - 3 * sag,
        });
        set(stand, { d: `M12 ${cy + radius}V22M${12 - radius} ${tip}V${cy}a${radius} ${radius} 0 0 0 ${2 * radius} 0V${tip}` });
        set(capsule, { d: `M${12 - r} ${cy}a${r} ${r} 0 0 0 ${2 * r} 0V${high + r}a${r} ${r} 0 0 0 ${-2 * r} 0Z` });

        // The meter fills from the rounded end without a mask. Until it
        // reaches the straight walls its surface is a chord of the cap.
        const meter = open * (1.6 * free + 5.8 * voice + 3.2 * snap + 1.2 * recoil);
        const level = Math.min(cy + r - high - 3.8, meter);
        const top = cy + r - level;
        const edge = Math.max(0, top - cy);
        const half = Math.sqrt(Math.max(0, r * r - edge * edge));
        set(detail, { d: level > .01 ? `M${12 - half} ${top}V${cy + edge}a${r} ${r} 0 0 0 ${2 * half} 0V${top}Z` : "" });
        return;
      }

      // The remark rises and pushes the far side of the capsule out past
      // the bar, which bows but holds. A gulp runs down the stand, then a
      // sigh, and the remark tries once more.
      const swell = live * (.55 * ramp(beat, 0, .16) + .45 * ramp(beat, .22, .4) - ramp(beat, .74, .92)
        + .5 * pulse(beat, 1.36, 1.5, 1.68));
      // Each surge of the remark knocks the bar back, and it pushes back.
      const surge = live * (pulse(beat, .02, .1, .22) + pulse(beat, .24, .32, .46) + .5 * pulse(beat, 1.38, 1.46, 1.58));
      const quiver = live * (ramp(beat, .44, .5) - ramp(beat, .72, .78)) * wave(t, .09);
      const hitch = live * pulse(beat, .44, .61, .81);
      const gulp = live * (pulse(beat, .74, .9, 1.08) - .35 * pulse(beat, 1.02, 1.12, 1.24));
      const sigh = live * pulse(beat, 1.08, 1.34, 1.74);
      const r = 3 + .55 * listen + .3 * over * free + .62 * press - .2 * sigh;
      const radius = 7 + .88 * listen + .4 * over * free - .45 * press - .5 * gulp;
      const cy = 12 - .75 * listen + .65 * y * look + .65 * press + 1.15 * gulp + .3 * sigh;
      const high = 2 + .66 * listen + 1.45 * y * look + 3.1 * press + .9 * gulp + .5 * sigh - 1.45 * hitch;
      const tip = cy - 2 - 2.65 * listen - 1.4 * over * free + 1.25 * press + .6 * sigh - .5 * swell - 1.2 * surge;
      const far = r + 1.5 * swell + .5 * surge + .3 * quiver;

      // The mute bar pivots through the common centre of both arcs, never
      // more than a few degrees from the diagonal. Strokes end shy of it.
      const angle = Math.PI / 180 * (45 + 4 * (x - y) * look + 2.5 * hold - 3 * snap + 3 * recoil + 2.5 * gulp - 2 * sigh - 2.5 * surge);
      const c = Math.cos(angle), s = Math.sin(angle);
      const left = Math.max(tip, cy + (3.1 - radius * s) / c);
      const end = Math.max(0, angle - Math.asin(4 / radius));
      const right = Math.min(tip, cy + radius * Math.sin(end) - 2.8);
      const cut = cy + (far * s - 4) / c;
      const cap = Math.acos(Math.max(-1, Math.min(1, (4 - c * (cy - high - far)) / far))) - angle;
      pose(root, { cy, turn: 6 * x * look + 2.5 * breath - 3 * sigh + 4 * surge });
      set(stand, {
        d: `M12 ${cy + radius}V22M${12 - radius} ${left}V${cy}A${radius} ${radius} 0 0 0 ${12 + radius * c} ${cy + radius * s}
          M${12 + radius * Math.cos(end)} ${cy + radius * Math.sin(end)}A${radius} ${radius} 0 0 0 ${12 + radius} ${cy}V${right}`,
      });
      set(capsule, {
        d: `M${12 - r} ${cy - r * s / c}V${cy}A${r} ${r} 0 0 0 ${12 + r * c} ${cy + r * s}
          M${12 + far} ${cut}V${high + far}A${far} ${far} 0 0 0 ${12 - far * Math.sin(cap)} ${high + far * (1 - Math.cos(cap))}`,
      });

      // The bar clamps the capsule shut. Keep it legible at 11 px, even
      // when a second tap cuts straight into the middle of a release.
      const span = Math.SQRT2 * 10;
      const bow = 1.4 * swell + 1.4 * surge + .4 * quiver + 1.3 * hold + .9 * (x - y) * look * (1 - over) - 1.9 * snap + .85 * recoil - .8 * gulp;
      const sx = 12 - span * c, sy = cy - span * s;
      set(detail, {
        d: `M${sx} ${sy}Q${12 + bow * s} ${cy - bow * c} ${12 + span * c} ${cy + span * s}`,
      });
    };
  };
}

export const Mic: Drawing = microphone(false);
export const MicOff: Drawing = microphone(true);

export const PhoneOff: Drawing = root => {
  const receiver = part(root, "g");
  const ear = path(receiver, "M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473");
  const mouth = path(receiver, "M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272");
  const bar = path(root, "");

  return ({ near, x, y, over, t, hold, click, sleep }) => {
    const drop = (1 - hold) * pulse(click, 0, .28, .68);
    const bounce = (1 - hold) * pulse(click, .28, .5, .78);
    const settle = (1 - hold) * pulse(click, .53, .72, .98);
    const last = (1 - hold) * pulse(click, .64, .72, .86);
    const free = (1 - hold) * (1 - ramp(click, 0, .24) + ramp(click, .45, .86));
    const awake = free * (1 - sleep);
    const look = awake * (1 - .72 * over);
    const lift = near * look;
    const beat = t % 1.93;
    const live = awake * over;

    // Goodbye: down nearly to the hook, back up for one more word, a
    // smaller dip, then it hangs low while the earpiece keeps chatting.
    const rise = live * (pulse(beat, 0, .05, .12) + 1.1 * pulse(beat, .5, .66, .86) + .4 * pulse(beat, 1.66, 1.8, 1.93));
    const dip = live * (pulse(beat, .08, .34, .56) + .5 * pulse(beat, .82, 1.0, 1.2));
    const low = live * (ramp(beat, 1.1, 1.24) - ramp(beat, 1.62, 1.8));
    const chat = low * wave(beat - 1.1, .22);
    const cocked = live * pulse(beat, .5, .64, .96);

    // Each end hinges at the break in the handle. The mouthpiece hits
    // first and the earpiece bounces back off the hook.
    const turn = -7 * lift + 5 * x * look - 16 * dip - 11 * low + 7 * rise - 17 * hold - 34 * drop + 8 * bounce - 5 * settle;
    const fold = 10 * lift + 10 * hold - 6 * dip + 4 * low + 9 * drop;
    pose(receiver, {
      cx: 8, cy: 15, turn, x: .9 * x * look + 1.55 * drop - .6 * dip,
      y: 1.1 * y * look - 1.45 * hold + 1.6 * dip + 1.3 * low - 1.3 * rise
        + 2.35 * drop - 1.4 * bounce + .5 * settle + 1.4 * sleep * free,
      sx: 1 - .16 * drop - .07 * hold,
    });
    pose(ear, { cx: 6.22, cy: 12.12, turn: fold + 6 * x * look + 14 * cocked + 9 * low + 7 * chat - 14 * bounce - 6 * last });
    pose(mouth, { cx: 8.69, cy: 15.31, turn: -fold + 6 * y * look - 5 * chat + 12 * drop - 4 * settle });
    // The hook stays full length; it gives a little under each landing.
    const give = .9 * dip + .5 * low + 1.2 * drop - .4 * bounce + .5 * hold;
    const bend = 12 + 1.35 * give;
    set(bar, { d: `M22 2Q${bend} ${bend} 2 22` });
  };
};

export const WifiOff: Drawing = root => {
  const signal = path(root, "");
  const far = [path(root, ""), path(root, "")];
  const bar = path(root, "");

  return ({ near, x, y, over, t, hold, click }) => {
    const beat = t % 1.68;
    const released = (1 - hold) * (ramp(click, 0, .16) - ramp(click, .71, 1));
    const free = 1 - hold - released;
    const live = over * free;
    const look = free * (1 - .58 * over);
    const reach = near * look;
    const wind = live * pulse(beat, 0, .21, .39);
    const shout = released * pulse(click, 0, .17, .38);
    const hit = live * pulse(beat, .44, .55, .72) + released * pulse(click, .16, .34, .53);
    const peek = live * (ramp(beat, .55, .79) - ramp(beat, 1.02, 1.31));
    const sag = live * pulse(beat, 1.04, 1.35, 1.68);

    // Out from the heel in three beats, then back down the fan in reverse.
    const heel = live * pulse(beat, 0, .13, .3);
    const first = live * pulse(beat, .16, .31, .48) + shout;
    const next = live * pulse(beat, .24, .39, .57) + shout;
    const last = live * pulse(beat, .32, .47, .65) + shout;
    const rebound = live * pulse(beat, .57, .73, .91) + released * pulse(click, .35, .5, .69);
    const echo = live * pulse(beat, .7, .89, 1.07) + released * pulse(click, .46, .62, .78);
    const hop = live * pulse(beat, .86, 1.07, 1.29) + released * pulse(click, .58, .76, .96);
    const crane = live * pulse(beat, .91, 1.13, 1.36);
    const gather = wind + hold;
    const aim = 1.2 * x * look + .24 * live * wave(t, 1.68) - .57 * wind + .46 * last + .86 * peek - .58 * sag;
    const lean = .19 * aim;
    const cx = 12 - 2.25 * x * look - 2 * peek + 1.4 * wind + 1.1 * sag + 1.15 * hop;
    const cy = 20 + 1.2 * y * look + .85 * heel - .75 * peek - .45 * first + 1.2 * sag + .7 * hold - 1.25 * hop;

    // The ends stay planted as the branch catches the wave and kicks back.
    const shake = live * wave(beat - .48, .125) + released * wave(click - .23, .19);
    const bend = .8 * Math.max(0, x - y) * look + hit * (1.45 + .78 * shake) - .65 * rebound - .65 * hold;
    set(bar, { d: `M2 2Q${12 + 2 * bend} ${12 - 2 * bend} 22 22` });

    // The slash bends furthest at its centre. The wave tips meet it
    // closer to the ends where there is less room for them to travel.
    const distance = (cy - cx + 1.32 * bend) / Math.SQRT2;
    const gap = .75 * (reach + live + released) + 1.6 * hold - .75 * rebound;
    function ring(r: number, half: number) {
      // Ease through tangency so the inner tip doesn't snap past the slash.
      const cut = (distance - gap) / r;
      const edge = Math.asin(Math.min(.95, cut)) - Math.PI / 4 + .32 * ramp(cut, .95, 1.06);
      const end = Math.min(lean + half, edge);
      const limit = Math.asin(Math.max(-1, (1.1 - cx) / r));
      const start = Math.max(limit, Math.min(lean - half, end - 3.5 / r));
      const point = (angle: number) => `${cx + r * Math.sin(angle)} ${cy - r * Math.cos(angle)}`;
      return `M${point(start)}A${r} ${r} 0 0 1 ${point(end)}`;
    }
    const toe = Math.min(1.2, 1.12 * heel + 1.1 * reach + 1.05 * peek + first + .7 * hit);
    set(signal, {
      d: `M${cx} ${cy}h.01v${toe}`
        + ring(5 + 1.1 * first - .5 * gather + .95 * echo, Math.asin(.7) + .26 * reach + .38 * first + .32 * echo - .13 * hold)
        + ring(10 + 1.45 * reach + 2 * next - gather - 1.1 * sag + 1.15 * rebound, Math.asin(.7) + .18 * next + .17 * live + .13 * reach)
        + ring(15 + 1.8 * reach + 2.35 * last - 2 * gather - 1.45 * hit - 1.85 * sag + 1.25 * crane - 1.55 * hop,
          Math.asin(2 / 3) + .12 * last + .15 * live + .14 * reach),
    });

    // The far ends hinge at the cut. The crown lifts again to listen.
    const tip = 2.9 * aim + 2.2 * y * look;
    const lift = 1.95 * y * look - 2.5 * reach * (1 - over) - 1.9 * peek - 1.8 * crane + 2.4 * sag;
    function farArc(i: number, r: number, start: number, height: number, width: number, fall: number) {
      const left = Math.max(start + bend, height + 3.2 + 2 * bend);
      const restSquared = i === 0 ? 2.008 ** 2 + 1.524 ** 2 : 11.288 ** 2 + 3.765 ** 2;
      const span = Math.min(width, 22.9 - left, Math.sqrt(Math.max(0, restSquared - fall * fall)));
      set(far[i], { d: `M${left} ${height}a${r} ${r} 0 0 1 ${span} ${fall}` });
    }
    const answer = live * pulse(beat, .65, .82, .98) + released * pulse(click, .41, .6, .78);
    const lose = .92 * sag + .95 * hop;
    farArc(0, 10, 16.992, 11.335 + .55 * lift + .34 * tip + gather - 2 * next - 1.7 * rebound + 1.5 * hit,
      2.008 - 1.85 * hit - hold - 1.78 * lose, 1.524 - 1.3 * hit - .6 * hold - 1.25 * lose);
    farArc(1, 15, 10.712, 5.055 + .54 * lift + 2 * gather - 2.15 * last + 1.55 * hit - 1.35 * answer,
      11.288 - 2 * gather - 2.5 * hit - 2.8 * lose, 3.765 + .82 * tip - 2.4 * echo - 2.85 * hit - 2.75 * crane - 2.1 * rebound);
  };
};

export const Square: Drawing = root => {
  const key = path(root, "");

  return ({ near, x, y, over, t, hold: pressure, click }) => {
    // Keep both corners planted between letting go and the first impact.
    const hold = pressure + (1 - pressure) * (ramp(click, 0, .045) - ramp(click, 0, .17));
    const strike = (1 - pressure) * (pulse(click, 0, .17, .35) + .37 * pulse(click, .39, .54, .69));
    const spring = (1 - pressure) * (pulse(click, .17, .35, .54) + .28 * pulse(click, .54, .7, .94));
    const free = 1 - hold - strike - spring;
    const look = free * (1 - .72 * over);
    const beat = t % 1.78;
    const live = over * free;

    // A lead weight tipping its chair: a squat, up onto one corner, a
    // teetering balance, then down flat with a proud thump and a ripple.
    const squat = live * pulse(beat, 0, .07, .16);
    const rock = live * (.7 * ramp(beat, .1, .25) - .26 * pulse(beat, .24, .32, .44) + .3 * ramp(beat, .33, .5)
      - ramp(beat, 1, 1.13));
    const teeter = rock * ramp(beat, .54, .62) * wave(beat - .58, .21);
    const land = live * (pulse(beat, 1.11, 1.17, 1.4) + .3 * pulse(beat, 1.36, 1.46, 1.6));
    const ripple = live * (pulse(beat, 1.13, 1.2, 1.32) - .6 * pulse(beat, 1.28, 1.36, 1.48) + .3 * pulse(beat, 1.44, 1.52, 1.62));
    // Pleased with itself, it shuffles square again before the next go.
    const shuffle = live * (pulse(beat, 1.5, 1.58, 1.68) - pulse(beat, 1.62, 1.7, 1.78));
    const raised = near * free;

    // The top bows before the key bottoms out and settles at rest height.
    const half = 9 - .55 * raised + .8 * hold + .95 * strike - .4 * spring + .6 * squat - 1.8 * rock + 1.1 * land;
    const cx = 12 + 1.45 * x * look + 1.6 * rock + 1.6 * shuffle;
    const top = 3 - raised + 1.15 * y * look + 4.1 * hold + 7 * strike + .5 * spring + 1.8 * squat + 1.2 * rock + 2.2 * land;
    const bottom = 21 - 2.65 * raised + .6 * rock - 2 * hold + 1.2 * strike;
    const radius = 2 + 1.6 * raised + 1.2 * spring - 1.25 * hold + .5 * rock;
    const tilt = 1.4 * x * look;
    const a = radius + tilt, b = radius - tilt;
    const bow = 2.2 * y * look + 3.6 * hold - 2.8 * strike + 1.6 * squat + .8 * teeter + 2.4 * ripple;
    const left = cx - half, right = cx + half;
    pose(key, { cx: left + 1, cy: bottom, turn: -16 * rock + 5 * teeter + 3 * land + 4 * shuffle });
    set(key, {
      d: `M${left + a} ${top}Q${cx} ${top + bow} ${right - b} ${top}a${b} ${b} 0 0 1 ${b} ${b}
        V${bottom - a}a${a} ${a} 0 0 1 ${-a} ${a}H${left + b}a${b} ${b} 0 0 1 ${-b} ${-b}
        V${top + a}a${a} ${a} 0 0 1 ${a} ${-a}Z`,
    });
  };
};
