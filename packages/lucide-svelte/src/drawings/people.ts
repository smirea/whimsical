import { mix, part, path, pose, pulse, ramp, set, wave, type Drawing, type Paint } from "../runtime/art.js";

// Bridge the player's pressure decay directly into the release. Otherwise a
// frame of whatever the character was doing before the press can slip through.
function gesture(pressure: number, click: number, peak: number, stay: number, end: number) {
  const lift = ramp(click, .035, peak);
  const hold = pressure + (1 - pressure) * (ramp(click, 0, mix(.09, .025, pressure)) - lift);
  const release = (1 - pressure) * (lift - ramp(click, stay, end));
  return { hold, release, free: 1 - hold - release };
}

export const Bot: Drawing = root => {
  const aerial = part(root, "path");
  const casework = part(root, "rect", { x: 4, width: 16 });
  const ears = part(root, "path");
  const eyes = part(root, "path");

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, release: joy, free } = gesture(pressure, click, .21, .48, .88);
    const spring = (1 - hold) * (pulse(click, 0, .22, .43) - .5 * pulse(click, .43, .55, .7) + .2 * pulse(click, .7, .79, .95));
    const look = free * (1 - .65 * over);
    const live = free * over;
    const beat = t % 2.3;
    // Look both ways: a quick right, a long left, a wider right, then back to
    // you. A small lean left before the wrap winds up the next first glance.
    // The head and aerial replay the same scan a little later.
    function scan(delay: number) {
      const at = ((t - delay) % 2.3 + 2.3) % 2.3;
      return live * (.55 * ramp(at, 0, .12) - 1.6 * ramp(at, .14, .5) + 2.3 * ramp(at, .64, 1.02)
        - 1.25 * ramp(at, 1.12, 1.26) - .6 * pulse(at, 1.96, 2.2, 2.3));
    }
    const glance = scan(0);
    const tilt = scan(.07);
    const lag = scan(.16);
    // Filing the result: a blink, a proud little hop, eyes wide on you.
    const blink = live * pulse(beat, 1.25, 1.33, 1.43);
    const hop = live * pulse(beat, 1.33, 1.45, 1.66);
    const proud = live * (ramp(beat, 1.4, 1.56) - ramp(beat, 1.9, 2.12));
    const squint = live * pulse(beat, 1.98, 2.2, 2.3);
    // Snapping front sets the aerial ringing. It settles over three swings
    // while the case rocks against it.
    const ring = live * (beat > 1.2 ? -Math.sin((beat - 1.2) * 17) * Math.exp(1.15 * (1.2 - beat)) : 0) * (1 - ramp(beat, 2, 2.3));
    // Just once more, with the eyes only, while the aerial is still ringing.
    const peek = live * (ramp(beat, 1.7, 1.76) - ramp(beat, 1.86, 1.95));
    const top = 8 + 1.58 * hold - .9 * spring;
    const middle = (top + 20) / 2;
    pose(root, {
      cy: 14, turn: 5 * x * look + 6.5 * tilt - 4 * ring,
      y: .9 * y * look + .4 * live * wave(t, 1.15, .25) - 1.6 * hop + .8 * squint,
    });
    set(casework, { y: top, height: 20 - top, rx: 2 + joy });

    const base = 12 + .7 * tilt;
    const bend = 2.2 * x * look + 2.6 * lag - 1.45 * hold + 2.95 * spring + 3.4 * ring;
    const tip = top - 4 + .96 * hold - .5 * near * free - 1.22 * spring + .55 * hop;
    set(aerial, { d: `M${base} ${top} Q${base} ${top - 2} ${base + bend} ${tip} l-4 ${.32 * lag - .93 * spring + .39 * hold - 2.6 * ring}` });
    // The ear on the side it looks toward turns away and shortens.
    const flap = 2.3 * hold - 1.9 * joy - .68 * spring - .9 * hop;
    const reach = 2 - .7 * squint;
    set(ears, {
      d: `M4 ${middle} l${-reach - 1.2 * Math.max(0, glance) + .9 * Math.max(0, -glance)} ${flap + 1.6 * tilt - 1.1 * ring}
          M20 ${middle} l${reach + 1.2 * Math.max(0, -glance) - .9 * Math.max(0, glance)} ${flap - 1.6 * tilt + 1.1 * ring}`,
    });

    const cx = 12 + 2.08 * x * look * (1 - Math.min(1, Math.abs(glance))) + 1.9 * glance + 1.5 * peek;
    const cy = middle + 1.75 * y * look - .17 * near * free + .45 * hold;
    const shut = blink + hold;
    const width = 1.45 * shut + 1.55 * joy;
    const height = (free - blink) * (1 + .22 * near + .32 * proud - .55 * squint);
    function eye(at: number) {
      return `M${at - width} ${cy + height + .65 * joy} L${at} ${cy - 1.15 * joy} L${at + width} ${cy - height + .65 * joy}`;
    }
    set(eyes, { d: eye(cx - 3) + eye(cx + 3) });
  };
};

function portrait(root: SVGGElement, invite: boolean): Paint {
  const shoulders = part(root, "path");
  const head = part(root, "ellipse");
  const eyes = part(root, "path");
  const hand = invite ? path(root, "M19 16v6M16 19h6") : undefined;

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const beat = t % 2.4;
    const { hold, release: reach, free } = gesture(pressure, click, .26, .43, .84);
    const hop = (1 - hold) * (pulse(click, 0, .22, .48) - .43 * pulse(click, .48, .61, .88));
    const live = over * free;
    const look = free * (1 - .65 * over);
    const sway = live * wave(t, 2.4);
    const turn = x * look;

    // UserRound practises a portrait: a dip, chin up and shoulders back, a
    // trembling hold, a slump of relief and a sheepish look to see who saw.
    // UserRoundPlus slides along the bench and pats the seat beside it twice,
    // then lifts the plus to beckon you over, and gives one last pat.
    const rise = invite ? 0 : live * (ramp(beat, .18, .52) - ramp(beat, 1.36, 1.54));
    const strain = rise * (ramp(beat, .66, .8) - ramp(beat, 1.26, 1.36)) * Math.sin(beat * 52);
    const slump = invite ? 0 : live * pulse(beat, 1.38, 1.62, 2.25);
    const peek = invite ? 0 : live * pulse(beat, 1.7, 1.9, 2.3);
    const pat = invite ? live * (pulse(beat, .3, .42, .54) + pulse(beat, .56, .68, .84) + .55 * pulse(beat, 1.84, 1.96, 2.14)) : 0;
    const beckon = invite ? live * (ramp(beat, .92, 1.12) - ramp(beat, 1.6, 1.82)) : 0;
    const rock = beckon * Math.sin((beat - .92) * 16);
    const slide = invite ? live * (.45 + .55 * (ramp(beat, 0, .28) - ramp(beat, 1.76, 2.3))) : 0;
    const dip = .72 * hold + live * (invite ? .32 * pat : .8 * pulse(beat, 0, .1, .22) + 1.3 * slump);
    const blink = hold + live * (invite ? pulse(beat, 1.32, 1.4, 1.5)
      : pulse(beat, 1.16, 1.2, 1.25) + pulse(beat, 1.26, 1.3, 1.35) + ramp(beat, 1.44, 1.52) - ramp(beat, 1.62, 1.72));

    const cx = hand ? 10 + 1.85 * turn - 2.9 * slide - .6 * sway + .8 * beckon - 1.95 * reach + hold
      : 12 + 2.65 * turn + 1.35 * sway * (1 - rise) + .5 * strain - 1.1 * reach;
    const cy = 8 + 1.7 * y * look + 2.25 * dip + .82 * hold - 1.85 * hop - 2.1 * rise + .4 * live * wave(t, 1.2);
    const ry = 5 - .86 * dip;
    set(head, { cx, cy, rx: 5 + .43 * dip, ry });

    // Eyes go to the seat on each pat and come back to you to beckon.
    const gaze = cx + .74 * turn + (hand ? .63 * (over * free + reach) + .5 * pat - .6 * beckon : .43 * sway + .7 * peek);
    const level = cy + .89 * y * look + .55 * dip - .5 * reach + (hand ? .7 * pat : -.6 * peek);
    set(eyes, {
      d: `M${gaze - 1.78 - .58 * blink} ${level}h${1.16 * blink} M${gaze + 1.78 - .58 * blink} ${level}h${1.16 * blink}`,
      "stroke-width": (1.8 - .45 * blink) * (ramp(near, 0, .56) * free + hold + reach),
    });

    // The shoulders meet the head at the chin and rise around it in a shrug.
    // Posing, they square off and spread and the neck shows.
    const shrug = hold + .55 * (1 - hold) * pulse(click, .32, .55, .9) + .3 * pat;
    const chin = cy + ry;
    const neck = chin + 1.6 * rise;
    const base = 21 - 1.42 * shrug;
    const left = (hand ? 2 : 4) - 1.32 * shrug + .45 * turn - 1.5 * rise + .6 * slump;
    if (!hand) {
      const right = 20 + 1.32 * shrug + .45 * turn + 1.5 * rise - .6 * slump;
      const arch = base - .5523 * (base - neck) - 2.25 * shrug - 1.6 * rise + 1.2 * slump;
      const shoulder = neck - 1.65 * shrug + .9 * rise;
      const back = `M${left} ${base} C${left} ${arch} ${mix(cx, left, .5523)} ${shoulder} ${cx} ${neck}`;
      set(shoulders, { d: `${back} C${mix(cx, right, .5523)} ${shoulder} ${right} ${arch} ${right} ${base}` });
      return;
    }

    // Stop the shoulder partway round the ellipse to leave room for the hand.
    const span = cx - left;
    const height = base - chin;
    const sweep = .6615 - .14 * near * free - .18 * turn - .28 * hold + .12 * slide;
    const wrist = cx + span * sweep;
    const end = base - height * Math.sqrt(1 - sweep * sweep);
    set(shoulders, { d: `M${left} ${base} A${span} ${height} 0 0 1 ${wrist} ${end}` });

    // Raised over the seat, the hand pats down onto it and flattens a touch.
    // Beckoning, it rocks toward the head and back without turning into an ×.
    const contact = ramp(pat, .75, 1);
    const raised = 3.35 * over * free - 3 * pat + 2 * beckon + .5 * sway;
    const arc = 4.8 * reach * (1 - reach);
    pose(hand, {
      cx: 19, cy: 21, sx: 1 + .14 * contact, sy: 1 - .2 * contact,
      x: .55 * turn + .95 * over * free + .4 * beckon - 1.1 * rock + .9 * hold + .65 * reach + .68 * hop + arc,
      y: -1.65 * near * free + 1.05 * y * look - raised - 10.7 * reach - 1.45 * hop + 1.12 * hold,
      turn: 6 * turn + 1.8 * sway + 6 * beckon + 5 * rock + 10 * hold - 15 * hop + 7 * reach,
    });
  };
}

export const UserRound: Drawing = root => portrait(root, false);
export const UserRoundPlus: Drawing = root => portrait(root, true);

export const MessageSquarePlus: Drawing = root => {
  const bubble = part(root, "path");
  const speech = part(root, "path");

  return ({ x, y, over, hold: pressure, t, click }) => {
    const { hold, release: say, free } = gesture(pressure, click, .2, .52, .88);
    const pop = (1 - hold) * (pulse(click, 0, .21, .46) - .48 * pulse(click, .46, .6, .9));
    const look = free * (1 - .65 * over);
    const beat = t % 2.15;
    const live = free * over;
    // A big breath with one finger up, ready. It types a few dots, loses the
    // thread, sags back into a plus and tucks its tail, then tries again.
    const duck = live * pulse(beat, 0, .09, .19);
    function raise(at: number) {
      return live * (ramp(at, .13, .42) - ramp(at, .74, .92) + .8 * pulse(at, 1.66, 1.88, 2.15));
    }
    const finger = raise(beat);
    const follow = raise((beat + 2.15 - .07) % 2.15);
    const breath = live * (ramp(beat, .1, .46) - ramp(beat, .8, 1.04) + .7 * pulse(beat, 1.62, 1.86, 2.15));
    const dots = live * (ramp(beat, .78, .96) - ramp(beat, 1.3, 1.46));
    const sag = live * pulse(beat, 1.38, 1.54, 1.78);
    const tuck = live * (ramp(beat, 1.4, 1.58) - ramp(beat, 1.7, 1.94));
    function type(delay: number) {
      const at = beat - delay;
      return live * (pulse(at, .94, 1.02, 1.11) + .8 * pulse(at, 1.11, 1.19, 1.29));
    }
    const chatter = type(.07);
    const waver = finger * wave(t, .19);
    const wag = live * wave(t, 2.15 / 3) * (.25 + .5 * dots);
    const top = 3 + 2.25 * hold - 1.5 * breath - .45 * chatter - 1.22 * pop + .9 * duck + .7 * sag;
    const bottom = 19 - 1.42 * hold + .4 * breath + .3 * chatter + .62 * pop - .3 * duck;
    const radius = 2 + 1.2 * breath + .6 * chatter + 1.35 * hold;
    const tail = 1.8 * x * look + 1.8 * wag - 1.3 * finger + 1.9 * tuck + 2.36 * hold + 2.5 * pop;
    const tip = bottom + 2.286 + .75 * y * look - 1.04 * hold - .3 * breath + .5 * finger - 1.9 * tuck;
    pose(root, { y: .75 * y * look + .36 * wag + .4 * duck, turn: 3.75 * x * look - 3.2 * wag - 4 * pop + 2.5 * sag });
    set(bubble, {
      d: `M22 ${bottom - radius} a${radius} ${radius} 0 0 1 ${-radius} ${radius}
          H${6.828 + .73 * tail} a2 2 0 0 0-1.414 .586 L${3.212 + tail} ${tip + .502}
          a.71 .71 0 0 1-1.212-.502 Q2 ${bottom - 1} 2 ${bottom - 4} V${top + radius}
          a${radius} ${radius} 0 0 1 ${radius} ${-radius} H${22 - radius} a${radius} ${radius} 0 0 1 ${radius} ${radius} Z`,
    });

    // The upright stretches up like a raised finger. Split, the cross makes
    // three typing dots. Put back together, it shrinks down for a moment.
    // On release the stem springs up first and the crossbar stretches to catch it.
    const cx = 12 + 2.55 * x * look;
    const cy = (top + bottom) / 2 + 1.95 * y * look + .58 * wag + .8 * sag;
    const stem = 3 * (1 - dots) - .6 * hold - .9 * duck + 1.07 * say + .63 * pop - .7 * sag;
    const reach = 2.4 * finger;
    const center = cy - 2.4 * chatter - .42 * pop + 1.12 * dots;
    const arm = 3 + .56 * hold + 2.36 * dots + say * (1 + pulse(click, .14, .33, .54)) + .45 * follow - .7 * sag;
    const middle = 5.36 * dots;
    const row = cy - .42 * pop + 1.12 * dots - .8 * follow * (1 - dots);
    const left = row - 2.4 * type(0);
    const right = row - 2.4 * type(.14);
    set(speech, {
      d: `M${cx} ${center + stem} L${cx + .9 * waver} ${center - stem - reach}
          M${cx - arm} ${left} H${cx - middle} M${cx + arm} ${right} H${cx + middle}`,
    });
  };
};

export const SmilePlus: Drawing = root => {
  path(root, "M13.267 2.08a10 10 0 1 0 8.653 8.653");
  const eyes = part(root, "path");
  const mouth = part(root, "path");
  const plus = path(root, "M16 5h6M19 2v6");

  return ({ near, x, y, over, open, hold: pressure, t, click }) => {
    const { hold, release: wink, free } = gesture(pressure, click, .19, .6, .94);
    const kick = (1 - hold) * (pulse(click, 0, .23, .5) - .33 * pulse(click, .5, .65, .92));
    const beat = t % 2.15;
    const picker = open * free;
    const hover = over * free * (1 - open);
    const float = free * over * wave(t, 2.15 / 2);
    // The sticker dips, rides up out of the corner and teeters there. Both
    // eyes cross after it and the mouth falls open. Caught staring, the face
    // snaps back to you with a grin, until one eye wanders off again as the
    // sticker creeps up for another go.
    const dip = hover * pulse(beat, 0, .09, .2);
    const rise = hover * (ramp(beat, .16, .48) - ramp(beat, 1.24, 1.48));
    const agape = ramp(beat, .1, .34);
    const gape = hover * (agape - ramp(beat, 1.26, 1.38) + .35 * (ramp(beat, 1.72, 2.1) + 1 - agape));
    const teeter = hover * (ramp(beat, .48, .6) - ramp(beat, 1.08, 1.24)) * Math.sin((beat - .48) * 15);
    const caught = hover * pulse(beat, 1.28, 1.38, 1.6);
    const sneak = hover * (.5 * ramp(beat, 1.62, 1.74) + .5 * ramp(beat, 1.84, 1.96) - ramp(beat, 2, 2.15));
    const wander = hover * (ramp(beat, 1.6, 1.88) + 1 - agape) * (1 - gape);
    const look = free - .87 * hover;
    const blink = free * over * pulse(beat, 1.4, 1.5, 1.61);
    const grin = free * over - gape + wink;
    pose(root, {
      turn: 3 * x * look - 5 * gape + 2.5 * float - 7 * wink + 4 * hold + 2 * teeter - 3 * wander,
      y: .8 * hold - .45 * kick - .7 * caught, sx: 1 + .075 * hold, sy: 1 - .14 * hold,
    });
    pose(plus, {
      cx: 19, cy: 5, x: .65 * x * look + 1.1 * rise - .2 * dip + .9 * teeter + 1.1 * sneak + .65 * kick + .85 * hold + .92 * wink + .42 * picker,
      y: .86 * y * look - 1.35 * rise + .6 * dip - 2 * sneak - .4 * float - .3 * hover - 1.52 * kick - .21 * hold - .7 * picker,
      turn: -6 * x * look + 5 * rise - 8 * dip + 9 * teeter + 6 * sneak - 5 * float + 13 * hold - 12 * kick,
    });

    function eye(side: number) {
      const squeeze = hold + (side === 1 ? wink : 0);
      const stray = side === 1 ? wander : 0;
      const stare = .36 * hover + .64 * (gape + stray);
      const cx = 12 + 1.76 * x * look + 1.45 * stare + .6 * teeter + side * (3 - 1.23 * stare) + .9 * stray - .55 * squeeze;
      const cy = 9.5 + 1.65 * y * look - 1.5 * stare - .55 * grin + .5 * hold - .7 * stray;
      const h = .5 + .42 * (near * free - blink) + .42 * wink + .78 * hold + .36 * squeeze - .5 * blink;
      const tip = cx + side * squeeze;
      return `M${tip - 1.1 * blink} ${cy - h} Q${cx - 3.75 * side * squeeze} ${cy} ${tip + 1.1 * blink} ${cy + h}`;
    }
    set(eyes, { d: eye(-1) + eye(1) });

    // The wandering eye pulls the grin up on its side.
    const smirk = .84 * wink + .8 * wander;
    const cx = 12 + 1.12 * x * look + 1.65 * gape + .4 * teeter;
    const cy = 15 + 1.14 * y * look - 1.18 * grin - .43 * hold - .5 * caught;
    const width = 4.472 - 1.91 * gape - 1.42 * hold;
    const bend = width * (.467 + .533 * gape + .22 * grin);
    const upper = cy + 2.667 - 5.5 * gape - 2.44 * grin;
    const lower = cy + 2.667 + 2.74 * grin + .32 * float + .6 * caught;
    set(mouth, {
      d: `M${cx - width} ${cy + smirk} C${cx - bend} ${upper} ${cx + bend} ${upper} ${cx + width} ${cy - smirk}
          C${cx + bend} ${lower} ${cx - bend} ${lower} ${cx - width} ${cy + smirk}Z`,
    });
  };
};

export const Building2: Drawing = root => {
  const tower = part(root, "path");
  const wings = part(root, "path");
  const windows = part(root, "path");
  const door = part(root, "path");

  return ({ near, x, y, over, hold: pressure, t, click }) => {
    const { hold, release: welcome, free } = gesture(pressure, click, .23, .52, .95);
    const live = free * over;
    const look = free * (1 - .68 * over);
    const beat = t % 2.55;
    function rise(at: number) {
      return (1 - hold) * (pulse(at, 0, .19, .41) - .42 * pulse(at, .41, .54, .76));
    }
    // A last stretch and a yawn through the door. Then bedtime: the door
    // narrows, blinds drop from the ground floor up, the tower sinks, the
    // wings slump after it and the whole place nestles down like a hen. One
    // top window pops back on and its side of the roof lifts as if nothing
    // happened. Everyone else gets up grudgingly toward the wrap.
    const awake = live * (1 - ramp(beat, .84, 1.24) + ramp(beat, 2.02, 2.5));
    const sink = live * (ramp(beat, .9, 1.3) - ramp(beat, 1.96, 2.44));
    const slump = live * (ramp(beat, 1.02, 1.42) - ramp(beat, 2.1, 2.52));
    const nestle = live * (pulse(beat, 1.28, 1.37, 1.47) - pulse(beat, 1.45, 1.54, 1.66));
    const owl = live * (ramp(beat, 1.62, 1.68) + .5 * pulse(beat, 1.66, 1.71, 1.82));
    const cock = live * pulse(beat, 1.66, 1.78, 2.34);
    const shut = live * (ramp(beat, .28, .6) - ramp(beat, 2.06, 2.46));
    const yawn = live * pulse(beat, 0, .14, .36);
    // Each blind that drops lets a little air out of the roof and one wing.
    const sighLow = live * pulse(beat, .36, .48, .66);
    const sighHigh = live * pulse(beat, .54, .66, .86);
    // The dark side keeps snoring while the top window is up.
    const snore = live * pulse(beat, 1.74, 1.9, 2.1);
    const sway = .4 * live * wave(t, 1.275);
    pose(root, { x: .7 * nestle, cy: 21, sx: 1 + .04 * slump, sy: 1 - .03 * slump });

    const top = 3 + 1.92 * y * look + 2.75 * hold - 1.5 * rise(click) - awake - 1.2 * yawn + .7 * (sighLow + sighHigh) + 1.6 * sink - .5 * snore;
    const left = 10 + (3.25 * x + 1.3 * y) * look + 2.82 * hold - 3.9 * rise(click - .09) + sway - 1.2 * awake - yawn + 1.4 * sighLow + 2.5 * slump - 1.3 * snore;
    const right = 7 + (1.3 * y - 2.4 * x) * look + 3.56 * hold - 2.62 * rise(click - .2) - sway - awake - .8 * yawn + 1.4 * sighHigh + 2.2 * slump - 1.6 * cock;
    const eave = top - 1.3 * cock;
    set(tower, { d: `M6 21 V${top + 2} a2 2 0 0 1 2-2 L16 ${eave} a2 2 0 0 1 2 2 V21` });

    // Each slot divides into a pair of lit windows. Its blind drops back to a
    // slot when that window goes dark.
    const center = 12 + 1.16 * x * look;
    function pane(level: number, side: number, on: number, tall = 1) {
      const row = level + (top - 3) * (level === 8 ? .75 : .5) - (side > 0 && level === 8 ? .5 * (top - eave) : 0);
      return `M${center + 2 * side} ${row} l${(2 * Math.min(1, on) - 2) * side} ${-on * tall}`;
    }
    const lower = live * (1 - ramp(beat, .36, .52) + ramp(beat, 2.06, 2.3)) + welcome;
    const upper = live * (1 - ramp(beat, .54, .7) + ramp(beat, 2.24, 2.48)) + welcome;
    const night = live * (1 - ramp(beat, .54, .7)) + owl * (1 - ramp(beat, 2.4, 2.55)) + live * ramp(beat, 2.4, 2.55) + welcome;
    set(windows, {
      d: pane(8, -1, upper) + pane(8, 1, night, 1 + .5 * owl * (1 - awake)) + pane(12, -1, lower) + pane(12, 1, lower),
    });

    const enter = welcome + .35 * awake + .5 * yawn - .3 * shut;
    const gap = 2.83 * Math.max(0, enter);
    const width = 2 + .83 * enter + .33 * near * look - .52 * hold;
    const lintel = 18 + .28 * (top - 3) - .32 * enter;
    set(door, { d: `M${12 + width} 21 V${lintel} a${width} 2 0 0 0 ${-2 * width} 0 V21` });
    set(wings, {
      d: `M6 ${left} H4 a2 2 0 0 0-2 2 V19 a2 2 0 0 0 2 2 H${12 - gap}
          M${12 + gap} 21 H20 a2 2 0 0 0 2-2 V${right + 2} a2 2 0 0 0-2-2 H18`,
    });
  };
};
