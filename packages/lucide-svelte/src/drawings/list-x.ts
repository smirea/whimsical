import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js";

const f = (n: number) => Math.round(n * 1000) / 1000;

// Hover may run straight into a release. Keep the visible pose at click 0 and hand the loop back late.
function weights(hold: number, click: number) {
  const go = 1 - hold;
  return { go, free: carryHover(hold, click) + go * ramp(click, .4, 1) };
}

// The monitor family shares glass, neck and foot. The screen poses about the neck joint
// (12, 17) so the neck can always meet it; each character uses the stand its own way.
function monitor(root: SVGGElement) {
  const stand = path(root, "");
  const screen = part(root, "g");
  const frame = part(screen, "rect", { x: 2, y: 3, width: 20, height: 14, rx: 2 });
  return {
    screen, frame,
    /** Neck from the glass to the toe, bowed by bend. The foot tips about the toe and can widen. */
    stand(nx: number, top: number, toe: number, bend = 0, tip = 0, wide = 0) {
      set(stand, { d: `M${f(nx)} ${f(top)}Q${f((nx + toe) / 2 + bend)} ${f((top + 21) / 2)} ${f(toe)} 21`
        + `M${f(toe - 4 - wide)} ${f(21 + tip)}L${f(toe + 4 + wide)} ${f(21 - tip)}` });
    },
  };
}

// Each bulletin falls into the glass. The screen sags under it and the neck takes the knee.
export const MonitorDown: Drawing = root => {
  const m = monitor(root);
  const arrow = path(m.screen, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 1.5;
    const fall = play * (ramp(beat, 0, .28) - ramp(beat, .58, 1.4));
    const land = play * pulse(beat, .2, .32, .62);
    const sag = play * (pulse(beat, .22, .42, .76) - .5 * pulse(beat, .66, .9, 1.22));
    const knee = play * wave(t, 1.5, -.16);
    // While the arrow climbs back the glass braces up for the next drop.
    const brace = play * (pulse(beat, 1.02, 1.28, 1.5) - .5 * pulse(beat, 0, .08, .2));
    const pop = go * pulse(click, 0, .16, .48);
    const settle = go * pulse(click, .4, .66, 1);
    const straighten = go * (pulse(click, .06, .28, .6) - .42 * pulse(click, .52, .76, 1));
    const lean = free * x;
    // The arrow always nods down inside the glass; vertical gaze moves the whole frame instead.
    const nod = Math.max(.55 * free * near, free * (.9 * near + .35 * y));
    const dx = .85 * lean + .35 * knee;
    const dy = 1.05 * sag - .9 * brace + .5 * hold - .75 * straighten + .6 * free * y;
    pose(m.screen, { cx: 12, cy: 17, x: dx, y: dy, turn: 2.6 * lean + 1.7 * knee - 2.2 * brace, sy: 1 - .05 * sag - .05 * hold + .04 * brace });
    const tip = Math.min(14.1, 13 + 1.6 * fall + 1.1 * hold + .7 * nod - 2.5 * pop + .6 * settle);
    const top = Math.min(tip - 3, 7 + 2.5 * fall + .9 * hold + .35 * nod - 1.3 * pop + .3 * settle);
    const hx = 12 + 1.1 * lean;
    const span = 3 + .9 * land + .7 * hold - .5 * pop;
    const depth = 3 - .6 * land - 1 * hold + .5 * pop;
    set(arrow, { d: `M${f(hx)} ${f(tip)}V${f(top)}M${f(hx + span)} ${f(tip - depth)}L${f(hx)} ${f(tip)}L${f(hx - span)} ${f(tip - depth)}` });
    m.stand(12 + dx, 17 + dy, 12 - .5 * lean + .3 * knee, 1.5 * sag + 1.3 * hold - 1.2 * straighten + .6 * knee, .35 * knee);
  };
};

// Two fingers held up for the clerk. They breathe in and out of step, and the glass blinks once.
export const MonitorPause: Drawing = root => {
  const m = monitor(root);
  const bars = path(m.screen, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 2.2;
    const spring = go * (pulse(click, 0, .17, .5) - .35 * pulse(click, .46, .7, 1));
    const blink = play * pulse(beat, 1.32, 1.42, 1.6) + go * .6 * pulse(click, .1, .2, .38);
    // Between breaths the glass shakes its head before the blink, and the foot answers it.
    const sway = play * (wave(t, 2.2, -.2) + .45 * wave(t, .73, .1) + .8 * pulse(beat, .6, .92, 1.32) * wave(beat, .4, .1)
      + .55 * (pulse(beat, 1.95, 2.2, 2.5) + pulse(beat + 2.2, 1.95, 2.2, 2.5)) * wave(t, .44, .3));
    // The left bar leads the breath and the right one follows a beat late.
    const left = 2 - .42 * near * free * (1 - over) + play * (.42 + .82 * wave(t, 2.2) + .2 * wave(t, 1.1, .1)) - .35 * hold + 1.5 * spring + .45 * free * x;
    const right = 2 - .42 * near * free * (1 - over) + play * (.42 + .82 * wave(t, 2.2, -.09) + .2 * wave(t, 1.1, .01)) - .35 * hold + 1.5 * spring - .45 * free * x;
    const cx = 12 + .9 * free * x;
    // Each finger breathes on its own count: one is long while the other is short.
    const top = 7 + 1.4 * hold - .5 * spring + free * (.4 * y - .3 * near);
    const bottom = 13 - 1.4 * hold + .5 * spring + free * (.4 * y + .2 * near);
    const bar = (bx: number, breath: number, dy: number) => `M${f(bx)} ${f(top + dy + .55 * breath)}V${f(bottom + dy - .55 * breath)}`;
    set(bars, { d: bar(cx - left, play * 1.6 * wave(t, 1.1, -.25), 0) + bar(cx + right, play * 1.6 * wave(t, 1.1, -.67), .3 * sway) });
    const sy = 1 - .12 * blink - .05 * hold;
    const dy = .55 * hold - .5 * spring + .4 * free * y;
    const base = 10 + 7 * sy + dy;
    pose(m.screen, { cx: 12, cy: 10, y: dy, x: .6 * free * x + .4 * sway, sy, turn: 2.1 * sway + 1.8 * free * x });
    m.stand(12 + .6 * free * x + .4 * sway, base, 12 - 1.9 * sway - .3 * free * x, -1.3 * sway, .7 * sway);
  };
};

// Butterflies before the opening shot. The play mark thumps ahead and the glass bulges after it.
export const MonitorPlay: Drawing = root => {
  const m = monitor(root);
  const mark = path(m.screen, "M15.033 9.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56V7.648a.645.645 0 0 1 .967-.56z");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % .9;
    const thump = play * pulse(beat, 0, .11, .42);
    const bulge = play * pulse(beat, .08, .22, .56);
    const drift = play * wave(t, 1.8, -.1);
    // The toe answers each thump; the second tap runs across the loop seam.
    const T = t % 1.8;
    const toeAt = (u: number, s: number) => pulse(u, s, s + .12, s + .4) - .4 * pulse(u, s + .4, s + .52, s + .78);
    const tap = play * (.85 * toeAt(T, .34) + toeAt(T, 1.24) + toeAt(T + 1.8, 1.24));
    const recoil = play * pulse(beat, .34, .5, .82);
    const lunge = go * (pulse(click, 0, .15, .46) - .3 * pulse(click, .42, .64, .92));
    const popped = go * pulse(click, .08, .24, .6);
    const dx = free * (1.05 * near + 1.2 * x) + 1.35 * thump - .6 * recoil + .5 * drift - 2 * hold + 2.2 * lunge;
    const scale = 1 + .14 * thump - .1 * hold + .26 * lunge;
    pose(mark, { cx: 12.4, cy: 10, x: dx, y: free * 1.1 * y + .3 * drift, sx: scale - .08 * hold + .06 * recoil, sy: scale - .08 * recoil });
    const swell = .05 * bulge + .07 * popped - .03 * hold;
    const rock = 1.6 * play * wave(t, 1.8, -.22) + 2 * free * x - 1.6 * tap;
    const dy = .5 * hold + .45 * free * y - .5 * popped - .6 * recoil;
    pose(m.screen, { cx: 12, cy: 10, x: .5 * free * x + .3 * bulge, y: dy, sx: 1 + swell, sy: 1 + .8 * swell, turn: rock });
    const base = 10 + 7 * (1 + .8 * swell) + dy;
    m.stand(12 + .5 * free * x + .3 * bulge, base, 12 - .4 * rock, .2 * rock, .9 * tap + .5 * go * pulse(click, .3, .5, .8));
  };
};

// The tall box sings and the short screen mouths along, leaning in for a solo it never gets.
export const MonitorSpeaker: Drawing = root => {
  const screen = part(root, "g");
  path(screen, "M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4");
  const foot = path(root, "");
  const box = part(root, "g");
  part(box, "rect", { width: 10, height: 16, x: 12, y: 4, rx: 2 });
  const tweeter = path(box, "");
  const woofer = part(box, "circle", { cx: 17 });
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 1.2;
    const low = play * pulse(beat, 0, .1, .4) + .7 * free * near * (1 - over);
    const high = play * pulse(beat, .6, .68, .94);
    const bounce = play * (pulse(beat, .04, .2, .48) + .55 * pulse(beat, .62, .74, .98));
    const jealous = play * (.55 + .45 * wave(t, 2.4, -.1));
    const jump = go * (pulse(click, 0, .17, .48) + .3 * pulse(click, .5, .68, .9));
    const jolt = go * pulse(click, .1, .2, .5) * wave(click, .2, .1);
    // After the small cone chirps the box rocks back on its floor and the monitor leans the other way.
    const rebound = play * (pulse(beat, .74, .9, 1.08) - .45 * pulse(beat, 1, 1.1, 1.2));
    const look = free * x;
    // Squash about the floor so the box never leaves its own footprint.
    pose(box, { cx: 17, cy: 20, x: .8 * look, y: -1.3 * bounce - 2 * jump + .3 * free * y,
      sx: 1 + .06 * hold + .04 * low, sy: 1 - .16 * hold - .03 * low + .05 * jump + .05 * rebound, turn: 2.4 * look + 6 * rebound });
    const r = 1 + .75 * low + .25 * hold + .5 * go * pulse(click, 0, .12, .36);
    set(woofer, { cy: 15 + .7 * free * y, r });
    const dot = .62 * high + .4 * go * pulse(click, .14, .26, .5);
    const ty = 9 + .5 * free * y - .3 * high;
    set(tweeter, { d: `M${f(16.995 - dot)} ${f(ty)}a${f(dot)} ${f(dot)} 0 1 0 ${f(2 * dot + .01)} 0a${f(dot)} ${f(dot)} 0 1 0 ${f(-2 * dot - .01)} 0` });
    const lean = 4.5 * jealous - 5 * rebound - 2.5 * hold + 3 * jolt + free * (2.6 * x - 1.2 * near * (1 - over));
    // When both partners lean in, slide the screen over to leave the speaker room to rock.
    const step = -Math.max(0, .24 * lean - .22 * look - 1.55 * rebound - .5);
    pose(screen, { cx: 5.5, cy: 20, x: step, turn: lean, y: .6 * hold + .5 * free * y - .5 * go * pulse(click, .12, .26, .56) });
    const rx = .07 * lean;
    set(foot, { d: `M${f(5.5 + rx + step)} 20H${f(8 + 1.3 * rx + step)}` });
  };
};

// Planting a foot on the crossing. Every stamp shakes the glass and the stand braces for the next.
export const MonitorStop: Drawing = root => {
  const m = monitor(root);
  const block = part(m.screen, "rect", { x: 9, y: 7, width: 6, height: 6, rx: 1 });
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % .9;
    const raise = play * (ramp(beat, 0, .44) - ramp(beat, .48, .58));
    // The stance widens as the foot winds up and only relaxes after the stamp has landed.
    const windup = play * ramp(beat, .02, .46) * (1 - ramp(beat, .62, .88));
    const impact = play * pulse(beat, .54, .6, .8);
    const shudder = play * (pulse(beat, .56, .64, .9) * wave(beat, .1) + .45 * ramp(beat, .06, .4) * (1 - ramp(beat, .44, .52)) * wave(beat, .13));
    const thud = go * (pulse(click, 0, .14, .42) - .35 * pulse(click, .38, .58, .85));
    const ring = go * pulse(click, .1, .22, 1) * wave(click, .16);
    const swell = 1 + .06 * near * free - .3 * hold + .2 * thud;
    const squash = .16 * impact;
    // Grow from the base so the stamp always lands on the same line.
    // Vertical gaze stays small so the windup keeps its lift room under the rim.
    pose(block, { cx: 12, cy: 13, x: free * 1.1 * x, y: Math.min(1.2, Math.max(-1.05, free * .3 * y - .8 * raise) + .4 * impact - .5 * hold + .6 * thud),
      sx: swell * (1 + squash), sy: swell * (1 - squash) });
    const dx = .5 * shudder + .45 * ring + .5 * free * x;
    const dy = .45 * impact - .35 * raise + .6 * hold + .4 * thud + .55 * free * y;
    pose(m.screen, { cx: 12, cy: 17, x: dx, y: dy, turn: 1.6 * shudder + 2.2 * ring + 1.4 * free * x - 1.2 * raise, sy: 1 - .06 * hold });
    const brace = .9 * hold + play * .25 + 1.1 * windup + .4 * play * pulse(beat, .55, .62, .85) + .6 * thud;
    m.stand(12 + dx, 17 + dy, 12 - .3 * free * x, .5 * shudder, 0, brace);
  };
};

// Eyes scrunched shut. The cross splits into two peeking chevrons and snaps closed again.
export const MonitorX: Drawing = root => {
  const m = monitor(root);
  const cross = path(m.screen, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 1.9;
    const peek = play * (pulse(beat, .1, .22, .44) + .85 * pulse(beat, .56, .66, .86) + .55 * pulse(beat, 1.48, 1.58, 1.8));
    // Between peeks it screws its eyes up tighter and turns its face away.
    const scrunch = play * pulse(beat, .9, 1.12, 1.46);
    const shiver = play * (.4 + .6 * pulse(beat, .9, 1.2, 1.7)) * wave(t, .2);
    const scuff = play * (pulse(beat, 1.0, 1.25, 1.62) - .3 * pulse(beat, 1.55, 1.7, 1.9));
    const snap = go * (pulse(click, 0, .13, .4) - .3 * pulse(click, .36, .56, .85));
    const blink = go * pulse(click, .12, .22, .42);
    const gap = Math.max(0, .55 * near * free + 1.5 * peek + 1.1 * snap - .1 * hold);
    const size = 1 - .26 * hold + .22 * snap - .06 * play * pulse(beat, .44, .5, .6) - .2 * scrunch;
    const tall = 2.5 * size * (1 + .1 * peek);
    const wide = 2.5 * size;
    const cx = 12 + 1.2 * free * x - 1.3 * scrunch, cy = 10 + 1.1 * free * y + .5 * scrunch;
    set(cross, { d: `M${f(cx - wide - gap)} ${f(cy - tall)}L${f(cx - gap)} ${f(cy)}L${f(cx - wide - gap)} ${f(cy + tall)}`
      + `M${f(cx + wide + gap)} ${f(cy - tall)}L${f(cx + gap)} ${f(cy)}L${f(cx + wide + gap)} ${f(cy + tall)}` });
    const dx = .35 * shiver + .5 * free * x;
    const dy = .5 * hold + .3 * free * y;
    pose(m.screen, { cx: 12, cy: 17, x: dx, y: dy, turn: 1.4 * shiver + 1.6 * free * x - 2.4 * scrunch, sy: 1 - .05 * hold - .14 * blink });
    m.stand(12 + dx, 17 + dy, 12 + 1.5 * scuff - .4 * free * x, -.6 * scuff, .55 * scuff);
  };
};

// The customs stamp chops twice, then tilts an apology at the line it struck.
export const ListX: Drawing = root => {
  const top = path(root, "");
  const middle = path(root, "");
  const bottom = path(root, "");
  const cross = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 1.9;
    const chop = play * (pulse(beat, 0, .12, .36) + pulse(beat, .42, .54, .8));
    const flinch = play * (pulse(beat, .02, .12, .46) + pulse(beat, .44, .54, .94));
    const lean = play * (pulse(beat, .1, .3, .66) + pulse(beat, .52, .72, 1.12));
    const sorry = play * (pulse(beat, .92, 1.14, 1.46) + .6 * pulse(beat, 1.4, 1.58, 1.9));
    // The rows accept the apology a beat late with a nod of their own, the second one across the seam.
    const reply = play * (pulse(beat, 1.06, 1.3, 1.62) + .6 * (pulse(beat, 1.52, 1.72, 2.04) + pulse(beat + 1.9, 1.52, 1.72, 2.04)));
    const fling = go * (pulse(click, 0, .15, .44) - .3 * pulse(click, .4, .6, .88));
    const regrow = go * (pulse(click, .1, .3, .62) - .3 * pulse(click, .56, .76, 1));
    // Limit the tilt so a north chop still reads as a cross rather than a plus.
    const tilt = 22 * Math.tanh((free * (-9 * near + 3 * y) - 13 * chop + 15 * sorry + 6 * fling) / 22);
    const cx = 18 + free * (1.4 * x - .7 * near) - 1.7 * chop + .4 * sorry - .6 * hold + .5 * fling;
    const cy = 12 + free * .9 * y + .7 * chop + 1.2 * sorry;
    const w = 2.5 - 1.05 * hold + .95 * fling + .15 * sorry;
    const h = 2.5 - .2 * hold + .4 * fling - .2 * sorry;
    const a = tilt * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const end = (u: number, v: number) => `${f(cx + u * c - v * s)} ${f(cy + u * s + v * c)}`;
    set(cross, { d: `M${end(-w, -h)}L${end(w, h)}M${end(w, -h)}L${end(-w, h)}` });
    set(middle, { d: `M${f(11 - 2.3 * flinch + .6 * sorry + .9 * reply - 1.4 * hold + 1.2 * regrow + .4 * free * x)} ${f(12 + .5 * reply)}H3` });
    const away = .95 * lean + .5 * hold - .5 * regrow;
    set(top, { d: `M${f(16 + .3 * free * x)} ${f(5 - away + 1.1 * reply + .3 * free * y)}L3 5` });
    set(bottom, { d: `M${f(16 + .3 * free * x)} ${f(19 + away + 1.1 * reply + .3 * free * y)}L3 19` });
  };
};

// The prize rosette swings on its ribbon and the envelope turns its best corner to you.
export const MailBadge: Drawing = root => {
  const all = part(root, "g");
  path(all, "M22 7.7V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8.25");
  const flap = path(all, "");
  const ribbon = path(all, "m20.69 16.479 1.29 4.88a.5.5 0 0 1-.698.591l-1.843-.849a1 1 0 0 0-.879.001l-1.846.85a.5.5 0 0 1-.692-.593l1.29-4.88");
  const medal = part(all, "circle", { cx: 19, cy: 14, r: 3 });
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const sway = play * (wave(t, 2, -.05) + .5 * wave(t, 1, .1));
    const trail = play * (wave(t, 2, -.22) + .6 * wave(t, 1, -.08));
    // Two puffs and a small after-puff that runs across the loop seam.
    const T = t % 2;
    const puff = play * (pulse(T, .35, .6, 1) + .8 * pulse(T, 1.3, 1.55, 1.85) + .55 * (pulse(T, 1.85, 2.05, 2.35) + pulse(T + 2, 1.85, 2.05, 2.35)));
    const bob = go * (pulse(click, 0, .16, .46) - .4 * pulse(click, .42, .62, .9));
    const kick = go * pulse(click, .08, .22, .9) * wave(click, .3, .1);
    // The medal crosses the corner on its knot; the tails kick back the other way a beat later.
    // Both are softened toward the envelope's open corner so the rosette never lands on the frame.
    const swing = 26 * Math.tanh((free * (7 * near + 6 * x) + 14 * sway - 9 * hold + 8 * bob) / 26);
    const across = sway < 0 ? .25 * sway : .2 * sway;
    // At each end of its swing the rosette turns on its ribbon to catch the light.
    const glint = play * (pulse(t % 2, .5, .78, 1.12) + .8 * pulse(t % 2, 1.5, 1.74, 2));
    const lift = -1.2 * bob + .5 * hold - free * (.4 * near - .8 * y);
    // The medal swings about its knot; the tails answer late the other way.
    pose(medal, { cx: 19, cy: 17, x: -.7 * hold + across, y: lift, turn: swing, sx: 1 - .1 * hold - .3 * glint });
    // A clockwise kick swings the left tail toward the envelope's bottom edge, so that side is softened.
    const tails = -.5 * swing - 18 * trail + 22 * kick;
    pose(ribbon, { cx: 19, cy: 16.5, x: -.7 * hold + .6 * across, y: lift, turn: tails > 0 ? 15 * Math.tanh(tails / 15) : tails, sy: 1 - .15 * hold });
    set(flap, { d: `M12 ${f(12.996 + 1.9 * puff - .9 * hold + 1.2 * go * pulse(click, .1, .26, .6))}a1.94 1.94 0 0 1-1.03-.296L2 7` });
    pose(all, { cx: 12, cy: 20, turn: -3.2 * play * wave(t, 2, -.3) - 2 * free * x, x: .5 * free * x, y: .5 * free * y + .3 * hold });
  };
};

// Signed for. The check redraws its flourish and the flap bows to the receipt.
export const MailCheck: Drawing = root => {
  const all = part(root, "g");
  const edge = path(all, "");
  const flap = path(all, "");
  const check = path(all, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 2.1;
    // Erase the long stroke back to the corner, then sign it again with a longer tail.
    const erase = play * (ramp(beat, 0, .14) - ramp(beat, .14, .62));
    const flourish = play * pulse(beat, .4, .62, 1.05);
    const bow = play * (pulse(beat, .5, .8, 1.2) + .85 * pulse(beat, 1.2, 1.45, 1.85));
    // The envelope blots the fresh ink with a little hop between the bows.
    const blot = play * (pulse(beat, 1.02, 1.16, 1.4) - .4 * pulse(beat, 1.36, 1.5, 1.7));
    const rock = play * (wave(t, 2.1, -.28) + .5 * wave(t, .7, .05));
    const tick = go * (pulse(click, 0, .15, .45) - .3 * pulse(click, .42, .62, .9));
    const spring = go * (pulse(click, .06, .22, .5) - .45 * pulse(click, .48, .68, 1));
    // South gaze may soften the approach lift but never cancel it.
    const dy = Math.max(-1.2, Math.min(-.85 * free * near, free * (-.9 * near + .5 * y))) + .8 * hold - tick + .5 * play * wave(t, 1.05, -.1);
    const dx = free * .9 * x;
    // Retract only half the long leg so the tick keeps a clear rising stroke while it is re-signed.
    const grow = .5 * erase;
    // As the pen pulls back the short leg digs in and the envelope rocks under it.
    const load = play * pulse(beat, 0, .2, .5);
    const reach = 1 + .2 * flourish + .12 * tick - .12 * hold;
    const bx = 18 + dx, by = 21 + dy;
    const tip = 1 - grow;
    const ex = bx + 4 * reach * tip, ey = by - 4 * reach * tip;
    const sx = bx - 2 * (1 + .15 * tick + .3 * load), sy = by - 2 * (1 + .15 * tick + .3 * load);
    set(check, { d: `M${f(sx)} ${f(sy)}L${f(bx)} ${f(by)}L${f(ex + .001)} ${f(ey)}` });
    // Make room for the signature before the nib sweeps up to the right.
    set(edge, { d: `M22 ${f(13 - 1.45 * flourish - .7 * tick - .4 * free * near)}V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8` });
    set(flap, { d: `M22 7L13.03 ${f(12.7 + 1.3 * bow - 2.6 * hold + 1.8 * spring + .4 * free * y + 1.15 * free * near * (1 - over))}a1.94 1.94 0 0 1-2.06 0L2 7` });
    pose(all, { cx: 12, cy: 20, turn: 3.4 * rock + 1.8 * free * x - 1.5 * tick + 2.5 * blot - 2.5 * load, y: -.6 * blot + .4 * load });
  };
};

// The duty log makes its pencil warm up with three loops before any entry.
export const NotebookPen: Drawing = root => {
  const cover = part(root, "g");
  const book = path(cover, "");
  const rings = [6, 10, 14, 18].map(() => path(cover, ""));
  const pen = path(root, "M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z");
  return ({ near, x, y, over, t, hold, click }) => {
    const { go, free } = weights(hold, click);
    const play = over * free;
    const beat = t % 2.1;
    const u = Math.min(beat, 1.35) / .45;
    const loops = play * (1 - .35 * ramp(beat, 1.2, 1.5) + .35 * ramp(beat, 1.85, 2.1));
    const across = play * (-1.5 * ramp(beat, 0, 1.35) + 1.5 * ramp(beat, 1.35, 2.05));
    const lx = .95 * loops * Math.sin(2 * Math.PI * u), ly = -.7 * loops * (1 - Math.cos(2 * Math.PI * u));
    const stab = 1.2 * hold;
    const twirl = go * (pulse(click, 0, .2, .55) - .35 * pulse(click, .5, .72, 1));
    const hover = free * near * (1 - .6 * over);
    // The glide home is a lifted arc, so the return travels while the rings and cover trail it.
    const glide = play * pulse(beat, 1.35, 1.68, 2.08);
    // Gaze from below can lower the pen but never press the nib back onto the page.
    const raise = Math.min(-.78 * free * near, .8 * free * y - .8 * hover);
    pose(pen, { cx: 17, cy: 7, x: lx + across + 1 * hover + free * x - stab + 1.1 * twirl + .4 * glide,
      y: ly + raise + stab - 1.3 * twirl - 1.3 * glide, turn: 30 * twirl - 6 * hold + 4 * play * wave(t, .45, -.1) + 9 * glide + 3 * free * (y - x) });
    pose(cover, { cx: 4, cy: 22, turn: -2 * play * (pulse(beat, 1.45, 1.75, 2.1) - .4 * pulse(beat, 0, .1, .3)) });
    const lift = play * (.4 + .35 * wave(t, 2.1, -.3)) + .5 * go * pulse(click, .15, .35, .7) + .3 * free * near;
    set(book, { d: `M${f(13.4 - 1.65 * play + .7 * across + Math.min(0, free * x + lx))} ${f(2 - lift)}L6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4` });
    rings.forEach((ring, i) => {
      const jig = play * wave(t, .45, -.09 * i) * (1 - .6 * ramp(beat, 1.35, 1.6) + .6 * ramp(beat, 1.85, 2.1))
        + 1.2 * play * pulse(beat, 1.42 + .09 * i, 1.54 + .09 * i, 1.8 + .09 * i)
        + go * pulse(click, .08 + .08 * i, .2 + .08 * i, .5 + .08 * i);
      const squeeze = .65 * hold;
      const ry = 6 + 4 * i + .25 * free * y;
      set(ring, { d: `M${f(2 + squeeze - .6 * jig + .25 * free * x)} ${f(ry + .25 * jig)}h${f(4 - 2 * squeeze)}` });
    });
  };
};
