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

    // Bass travels from one ear to the other. The centre of the band
    // follows a little later, even when the pointer has stopped moving.
    const beat = t % 1.64;
    const live = free * over * mix(1, .94, open);
    const together = open * (.5 - .5 * wave(t, .41, .25));
    const left = live * (together + (1 - open) * (pulse(beat, 0, .17, .38) + .55 * pulse(beat, .76, .9, 1.1)));
    const right = live * (together + (1 - open) * (pulse(beat, .32, .51, .76) + .6 * pulse(beat, .97, 1.12, 1.36)));
    const nod = live * wave(t, 1.64);
    const roll = left - right + .27 * nod + x * look;
    const peak = 12 + 1.85 * x * look - 1.15 * nod;
    const top = 3 - listen + .7 * y * look + 1.44 * hold + 1.65 * sleep * free - 1.4 * spread + 1.1 * catchUp
      + 1.4 * live * (pulse(beat, .12, .29, .49) + pulse(beat, .48, .65, .85)) - .55 * nod;

    // Each pad swivels about the point where its rail meets the arch.
    function ear(side: number, pad: SVGPathElement) {
      const thump = side < 0 ? left : right;
      const width = 9 + .55 * listen - .85 * hold + .48 * spread - .92 * catchUp - .85 * thump;
      const hinge = 12 + side * width + .7 * x * look;
      const level = 14 - 1.2 * listen + 1.1 * y * look - 1.55 * side * roll - .35 * thump
        - 1.35 * hold + .72 * spread - .75 * catchUp;
      const flare = 11 * listen - 10 * hold + 17 * spread - 10 * catchUp - 24 * thump + 4 * nod;
      pose(pad, {
        cx: 0, cy: 0, x: hinge, y: level, turn: -side * flare + 3 * roll + 3 * x * look,
        sx: -side * (1 + .16 * thump), sy: 1 - .17 * hold - .16 * thump,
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
      // the release, either opening the meter or clamping the capsule shut.
      const snap = (1 - hold) * pulse(click, 0, .23, .5);
      const recoil = (1 - hold) * pulse(click, .23, .5, .82);
      const free = 1 - hold - snap - recoil;
      const look = free * (1 - .72 * over);
      const listen = near * look;
      const beat = t % 1.74;
      const live = over * free;
      const breath = live * wave(t, 1.74);
      const voice = live * (pulse(beat, 0, .16, .4) + .68 * pulse(beat, .31, .44, .6)
        + .86 * pulse(beat, .62, .79, 1.12) + .45 * pulse(beat, 1.15, 1.27, 1.5));
      const press = hold + (muted ? .64 * snap - .35 * recoil : .38 * recoil - .5 * snap);
      const r = 3 + .55 * listen + .42 * over * free + .62 * press + .5 * voice;
      const radius = 7 + .88 * listen + .58 * over * free + .72 * voice - .45 * press;
      const cy = 12 - .75 * listen + .65 * y * look - .4 * breath - .6 * voice + .65 * press;
      const high = 2 + .66 * listen + 1.45 * y * look + 3.1 * press + (muted ? 1.8 : -.85) * voice;
      const tip = cy - 2 - 2.65 * listen - 1.4 * over * free - 1.8 * voice + 1.25 * press;
      const stem = `M12 ${cy + radius}V22`;
      if (!muted) {
        pose(head, { cy, turn: 15 * x * look + 3 * breath - 6 * snap + 3 * recoil });
        set(stand, { d: `${stem}M${12 - radius} ${tip}V${cy}a${radius} ${radius} 0 0 0 ${2 * radius} 0V${tip}` });
        set(capsule, { d: `M${12 - r} ${cy}a${r} ${r} 0 0 0 ${2 * r} 0V${high + r}a${r} ${r} 0 0 0 ${-2 * r} 0Z` });

        // The meter fills from the rounded end without a mask. Until
        // it reaches the straight walls its surface is a chord of the cap.
        // Reserve a rising level for actual speech activity. A silent
        // microphone only tilts and breathes as you approach.
        const meter = 1.45 * listen + (1.2 + .6 * breath) * over * free + open * (1.6 * free + 5.8 * voice);
        const level = Math.min(cy + r - high - 3.8, meter + 3.2 * snap + 1.2 * recoil);
        const top = cy + r - level;
        const edge = Math.max(0, top - cy);
        const half = Math.sqrt(Math.max(0, r * r - edge * edge));
        set(detail, { d: level ? `M${12 - half} ${top}V${cy + edge}a${r} ${r} 0 0 0 ${2 * half} 0V${top}Z` : "" });
        return;
      }

      // The mute bar pivots through the common centre of both arcs.
      // End the far strokes four units shy of it, even when it swings.
      const angle = Math.PI / 180 * (45 - 11 * listen + 6 * x * look + 7 * hold - 8 * snap
        + 9 * recoil - 9 * voice + 4 * breath);
      const c = Math.cos(angle), s = Math.sin(angle);
      const left = Math.max(tip, cy + (3.1 - radius * s) / c);
      const end = Math.max(0, angle - Math.asin(4 / radius));
      const right = Math.min(tip, cy + radius * Math.sin(end) - 2.8);
      const cut = cy + (r * s - 4) / c;
      const cap = Math.acos((4 - c * (cy - high - r)) / r) - angle;
      const span = Math.SQRT2 * 10 - 1.8 * listen - 6.3 * hold - 5.7 * (1 - hold) * pulse(click, 0, .03, .23) - .85 * voice;
      pose(root, { cy, turn: 6 * x * look + 2.5 * breath });
      set(stand, {
        d: `${stem}M${12 - radius} ${left}V${cy}A${radius} ${radius} 0 0 0 ${12 + radius * c} ${cy + radius * s}
          M${12 + radius * Math.cos(end)} ${cy + radius * Math.sin(end)}A${radius} ${radius} 0 0 0 ${12 + radius} ${cy}V${right}`,
      });
      set(capsule, {
        d: `M${12 - r} ${cy - r * s / c}V${cy}A${r} ${r} 0 0 0 ${12 + r * c} ${cy + r * s}
          M${12 + r} ${cut}V${high + r}A${r} ${r} 0 0 0 ${12 - r * Math.sin(cap)} ${high + r * (1 - Math.cos(cap))}`,
      });
      set(detail, { d: `M${12 - span * c} ${cy - span * s}l${2 * span * c} ${2 * span * s}` });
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
    const free = (1 - hold) * (1 - ramp(click, 0, .24) + ramp(click, .45, .86));
    const look = free * (1 - .72 * over);
    const lift = near * look;
    const beat = t % 1.93;
    const live = free * over;
    const dip = live * (pulse(beat, .08, .42, .93) + .45 * pulse(beat, .86, 1.09, 1.54));
    const rock = live * wave(t, 1.93);

    // Each end hinges at the break in the handle. The mouthpiece hits
    // first and the earpiece bounces back off the hook.
    const turn = -7 * lift + 5 * x * look + 4 * rock - 13 * dip - 17 * hold - 34 * drop + 8 * bounce - 5 * settle;
    const fold = 10 * lift + 10 * hold - 8 * dip + 9 * drop;
    pose(receiver, {
      cx: 8, cy: 15, turn, x: .9 * x * look + 1.55 * drop, y: 1.1 * y * look - 1.45 * hold + 1.25 * dip
        + 2.35 * drop - 1.4 * bounce + .5 * settle + .9 * sleep * free,
      sx: 1 - .16 * drop - .07 * hold,
    });
    pose(ear, { cx: 6.22, cy: 12.12, turn: fold + 6 * x * look + 5 * rock - 14 * bounce });
    pose(mouth, { cx: 8.69, cy: 15.31, turn: -fold + 6 * y * look + 6 * rock + 12 * drop - 4 * settle });
    const span = 10 - 1.8 * lift - 1.6 * hold - 1.5 * drop - .8 * dip;
    set(bar, { d: `M${12 + span} ${12 - span}L${12 - span} ${12 + span}` });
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

  return ({ near, x, y, over, t, hold, click }) => {
    const strike = (1 - hold) * (pulse(click, 0, .17, .35) + .37 * pulse(click, .39, .54, .69));
    const spring = (1 - hold) * (pulse(click, .17, .35, .54) + .28 * pulse(click, .54, .7, .94));
    const free = 1 - hold - strike - spring;
    const look = free * (1 - .72 * over);
    const beat = t % 1.78;
    const live = over * free;
    const rock = live * wave(t, 1.78);
    const lift = live * wave(t, 1.78, .25);
    const tap = live * (pulse(beat, 0, .2, .46) + .54 * pulse(beat, .49, .67, .9));
    const raised = near * free + spring;

    // The top bows before the key bottoms out and rebounds.
    const half = 9 - .55 * raised + .8 * hold + .95 * strike - .4 * spring;
    const cx = 12 + 1.45 * x * look + 1.1 * rock;
    const top = 3 - raised + 1.15 * y * look + 3.2 * tap + 4.1 * hold + 7 * strike - .65 * spring - .85 * lift;
    const bottom = 21 - 2.65 * raised + 1.8 * tap + .45 * rock - 2 * hold + 1.2 * strike - .8 * lift;
    const radius = 2 + 1.6 * raised + 1.2 * tap + 1.2 * spring - 1.25 * hold;
    const tilt = 1.4 * x * look + 1.55 * rock;
    const a = radius + tilt, b = radius - tilt;
    const bow = 2.2 * y * look + 3.6 * hold - 2.8 * strike + 1.45 * rock;
    const left = cx - half, right = cx + half;
    set(key, {
      d: `M${left + a} ${top}Q${cx} ${top + bow} ${right - b} ${top}a${b} ${b} 0 0 1 ${b} ${b}
        V${bottom - a}a${a} ${a} 0 0 1 ${-a} ${a}H${left + b}a${b} ${b} 0 0 1 ${-b} ${-b}
        V${top + a}a${a} ${a} 0 0 1 ${a} ${-a}Z`,
    });
  };
};
