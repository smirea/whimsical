import { carryHover, part, path, pose, pulse, ramp, remainingTurn, set, wave, type Drawing } from "../runtime/art.js";

function playing(hold: number, click: number) {
  return carryHover(hold, click) + (1 - hold) * ramp(click, .38, 1);
}

export const EggOff: Drawing = root => {
  const slash = path(root, "");
  const crown = path(root, "M20 14.347V14c0-6-4-12-8-12-1.078 0-2.157.436-3.157 1.19");
  const bowl = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const rock = over * playing(hold, click);
    const twang = free * (pulse(click, 0, .17, .36) - .61 * pulse(click, .31, .46, .64) + .28 * pulse(click, .59, .72, .96));
    const lean = free * (6 * x + 3 * y);
    const lift = free * (1.2 * near - .5 * y) + rock * (.74 + .74 * wave(t, .9, .09));
    pose(crown, { cx: 14, cy: 9, x: .62 * lift - .55 * hold + 1.26 * twang, y: -.62 * lift + .55 * hold - 1.26 * twang,
      turn: lean + 11 * rock * wave(t, 1.8) - 4 * twang });
    // Both ends of the lower shell ride on the quadratic slash as it rings.
    const sway = -lean * .16 - 2.14 * rock * wave(t, 1.8, -.14) + .7 * twang;
    const side = 4 - .65 * lift + sway + 1.6 * hold;
    const base = 22 + .52 * lift + .65 * sway - 1.85 * hold;
    set(bowl, { d: `M${6.206 + 1.53 * twang} ${6.21 - 1.53 * twang}
      C${side + .87} 8.4 ${side} 11.2 ${side} 14
      C${side} ${base - 3.58} ${7.58 + sway} ${base} 12 ${base}
      C14.62 ${base} 17.07 ${base - 1.29} ${18.568 + 1.307 * twang} ${18.568 - 1.307 * twang}` });
    set(slash, { d: `M2 2Q${12 + 4.6 * twang} ${12 - 4.6 * twang} 22 22` });
  };
};

export const EvCharger: Drawing = root => {
  const hose = path(root, "");
  path(root, "M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16M2 21h13");
  const screen = path(root, "");
  const bolt = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * playing(hold, click);
    const flash = free * (pulse(click, 0, .17, .39) + .62 * pulse(click, .4, .55, .87));
    const swing = loop * wave(t, 1.8);
    const zap = loop * wave(t, .6, -.14);
    const tip = free * (1.25 * x + .55 * near) + 2 * swing;
    const drop = 3 * hold + free * (1.3 * y - near) + 2.45 * loop * wave(t, 1.8, -.24) - 2.2 * flash;
    const elbow = 10.002 + drop * .65;
    set(hose, { d: `M14 13h2Q18 ${13 + .32 * drop} 18 ${15 + .76 * drop}V${17 + drop}a2 2 0 0 0 4 0V${elbow}q0 -.83 -.59 -1.42L${18 + tip} ${5 + drop * .86}` });
    set(screen, { d: `M3 7Q8.5 ${7 - 1.85 * flash + 1.05 * zap - free * near} 14 7`, opacity: 1 - .17 * (loop - zap) });
    const width = 1.5 + free * .4 * near + .54 * zap + .68 * flash - .35 * hold;
    const height = 3 - .72 * hold + .41 * zap + .91 * flash;
    const point = .5 + free * .91 * near + .74 * zap + .3 * flash;
    set(bolt, { d: `M${8.5 + point} ${14 - height}L${8.5 - width} 14H${8.5 + width}L${8.5 - point} ${14 + height}` });
    pose(bolt, { x: free * .48 * x, y: free * .55 * y * (1 - flash) - .41 * zap + hold });
    pose(root, { cx: 8.5, cy: 21, turn: 2.6 * x - 1.35 * near - 2.6 * swing, sy: 1 + .038 * near - .04 * y + .042 * zap });
  };
};

export const FaceExpressionless: Drawing = root => {
  const left = path(root, "");
  const right = path(root, "");
  const mouth = path(root, "");
  part(root, "circle", { cx: 12, cy: 12, r: 10 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * playing(hold, click);
    const free = 1 - hold;
    const blink = free * pulse(click, 0, .17, .37);
    const peek = free * pulse(click, .28, .45, .82);
    const look = free * x * (1.42 - .86 * loop) + loop * 1.78 * wave(t, 2.2);
    const level = 10 + free * y * 1.08 + .64 * loop * wave(t, 1.1, -.25) + hold * .85 + blink * 1.25 - peek;
    const twitch = free * near * 1.02 + loop * .76 * wave(t, 1.1, .1) + .43 * peek;
    const width = 1 - .81 * blink + .35 * peek + .5 * hold;
    set(left, { d: `M${9 + look - width} ${level - twitch}l${2 * width} ${.57 * twitch}` });
    set(right, { d: `M${15 + look - width} ${level}h${2 * width}` });
    const lip = 16 + free * .75 * y - .8 * hold + loop * .55 * wave(t, 1.1, -.2);
    const half = 4 - 2.18 * hold + .61 * blink;
    const quiver = 1.58 * loop * wave(t, 1.1, .08) + free * .7 * near - peek;
    set(mouth, { d: `M${12 - half} ${lip}C10 ${lip - quiver} 14 ${lip + quiver} ${12 + half} ${lip}` });
    pose(root, { x: .5 * x - .54 * loop * wave(t, 2.2, .18), y: .5 * y + .45 * loop * wave(t, 1.1, .08), sy: 1 - .084 * hold });
    pose(mouth, { x: .44 * look, turn: 4 * free * x - 6 * loop * wave(t, 2.2, -.17), cy: lip });
  };
};

export const FerrisWheel: Drawing = root => {
  const wheel = part(root, "g");
  const hub = part(wheel, "circle", { cx: 12, cy: 12, r: 2 });
  path(wheel, "M18 18.7a9 9 0 1 0-12 0");
  // A parked set takes the load as the spinning spokes brake. Their
  // unbounded angle never gets scaled by hover, pressure or release.
  const parked = part(wheel, "g");
  const moving = part(wheel, "g");
  const spokes = [parked, moving].map(group => Array.from({ length: 6 }, (_, i) => ({
    line: path(group, "M12 2v4"),
    car: i % 3 === 1 ? path(group, "M-1 0q1 1.65 2 0") : null,
  })));
  const legs = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * playing(hold, click);
    const free = 1 - hold;
    const whirl = remainingTurn(hold) * (pulse(click, 0, .32, .84) - .08 * pulse(click, .8, .89, 1));
    const tick = free * (13 * near + 6 * x - 3 * y);
    const spin = over ? t * 150 : 0;
    const brace = .36 * near + .36 * loop * wave(t, 1.2) + .19 * hold;
    const dx = .81 * x + .4 * loop * wave(t, 2.4);
    const dy = .65 * y * free + .99 * hold - 1.2 * whirl - .5 * loop * wave(t, 1.2);
    pose(wheel, { x: dx, y: dy });
    set(hub, { r: 2 + .32 * hold });
    pose(hub, { turn: tick + spin, sx: 1 + .19 * loop, sy: 1 });
    set(legs, { d: `M${9 - brace + .62 * dx} 22L${12 + dx} ${14 + dy} ${15 + brace + .62 * dx} 22M${8 - brace + .62 * dx} 22H${16 + brace + .62 * dx}` });
    set(parked, { opacity: 1 - loop });
    set(moving, { opacity: loop });
    for (let k = 0; k < 2; k++) {
      const angle = tick + (k ? spin : 65 * whirl);
      for (let i = 0; i < 6; i++) {
        const { line, car } = spokes[k][i];
        const turn = angle + 60 * i;
        const rad = turn * Math.PI / 180;
        const up = Math.cos(rad);
        // Withdraw each spoke into the rim as it reaches the opening above the legs.
        const visible = ramp(up, -.74, -.53);
        const radius = 9 - 3 * visible;
        pose(line, { turn });
        set(line, { d: `M12 ${3 - visible}V${12 - radius}`, opacity: visible });
        if (car) {
          pose(car, { cx: 0, cy: 0, x: radius * Math.sin(rad) + 12, y: 12 - radius * up, turn: -9 * whirl });
          set(car, { opacity: visible * visible * near });
        }
      }
    }
  };
};

export const FireExtinguisher: Drawing = root => {
  const tank = part(root, "g");
  path(tank, "M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5");
  const band = path(tank, "");
  const handle = path(tank, "M18 3h-3");
  const hose = path(tank, "");
  path(tank, "M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * playing(hold, click);
    const free = 1 - hold;
    const whip = free * (pulse(click, 0, .18, .42) - .42 * pulse(click, .32, .5, .76) + .21 * pulse(click, .65, .76, 1));
    const reach = loop * (1.65 + 2.1 * wave(t, 1.9)) + free * (1.45 * near - .5 * x) + 4 * whip + hold;
    const squeeze = loop * wave(t, .95, -.23);
    pose(tank, { cx: 13, cy: 22, turn: free * (4 * x - 3.2 * near) + reach * .75, sx: 1 + .18 * hold + .062 * free * near, sy: 1 + free * (.052 * near - .048 * y) - .17 * hold - .042 * squeeze });
    pose(handle, { cx: 15, cy: 3, turn: free * (-22 * near + 15 * y) + loop * 22 + 31 * squeeze + 38 * hold - 17 * whip });
    set(band, { d: `M9 ${18 - 1.38 * squeeze - 1.6 * hold + .8 * whip}h8` });
    const bend = 5 - reach * .32;
    const end = 20 - .18 * reach * reach + free * y;
    set(hose, { d: `M11 3a6 6 0 0 0-6 6Q5 11 ${bend} 13T${5 - reach} ${end}M${bend} 13H9` });
  };
};

export const FishOff: Drawing = root => {
  const fish = part(root, "g");
  const head = part(fish, "g");
  const eye = path(head, "M18 12v.5");
  path(head, "M12.065 6.532A8.8 8.8 0 0 1 15 6c3.56 0 6.06 2.54 7 6-.309 1.14-.786 2.177-1.413 3.058M14.48 8.958A9.8 9.8 0 0 1 16 6.07M8.53 3h5.27a2 2 0 0 1 1.98 1.67l.23 1.4");
  path(fish, "M17.525 17.526A6.7 6.7 0 0 1 15 18c-3.56 0-7.56-2.53-8.5-6 .348-1.28 1.114-2.433 2.121-3.38M16 17.93a9.8 9.8 0 0 1-1.728-3.618M16.01 17.93l-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98");
  const tail = path(fish, "M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33");
  path(root, "M2 2l20 20");
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * playing(hold, click);
    const free = 1 - hold;
    const slap = free * (pulse(click, 0, .16, .34) - .67 * pulse(click, .29, .45, .65) + .27 * pulse(click, .56, .75, 1));
    const swim = loop * wave(t, 1.6);
    const drift = free * (.7 * x + .47 * y) + .9 * swim;
    // Travel along the cancellation line so both cut ends stay behind it.
    pose(fish, { x: drift - .55 * hold, y: drift + .55 * hold, sx: 1 + .06 * hold, sy: 1 - .14 * hold });
    pose(head, { x: .3 * near + .64 * hold, y: -.42 * near - .78 * loop * wave(t, 1.6, -.17) - hold, turn: 3.6 * swim - 4 * slap });
    pose(eye, { cx: 18, cy: 12.25, x: .52 * x, y: .64 * y, sy: 1 - .87 * loop * pulse(t % 1.6, .82, .94, 1.08), sx: 1 });
    pose(tail, { cx: 7, cy: 12, turn: free * (-10 * near - 9 * y) + 16 * loop * wave(t, .8, .14) - 27 * slap,
      sx: 1 - .12 * near + .12 * swim, sy: 1 - .27 * hold + .11 * loop * wave(t, .8, -.1) });
  };
};

export const FishSymbol: Drawing = root => {
  const stroke = path(root, "");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * playing(hold, click);
    const whip = free * (pulse(click, 0, .15, .33) - .7 * pulse(click, .28, .46, .65) + .32 * pulse(click, .61, .76, 1));
    const nose = free * (1.6 * y + near) + 2.5 * loop * wave(t, 1.7, -.25) - whip;
    const belly = 11 - 4.8 * hold + 1.6 * loop * wave(t, .85, -.16);
    const roll = loop * 3.4 * wave(t, 1.7) - .9 * y * free + 1.8 * whip;
    const fan = 4 + free * (1.45 * near + .74 * x) + 2 * loop * wave(t, .85) + hold;
    const flick = 3.55 * whip + 2.2 * loop * wave(t, 1.7, .24);
    const top = 2 + free * x + flick;
    const bottom = 2 + free * x - flick;
    set(stroke, { d: `M${bottom} ${12 + fan - flick}C${bottom} ${12 + fan - flick} 11 ${12 - belly + roll} 22 ${12 + nose}C11 ${12 + belly + roll} ${top} ${12 - fan - flick} ${top} ${12 - fan - flick}` });
  };
};

export const FishingHook: Drawing = root => {
  const hook = path(root, "M17.586 11.414l-5.93 5.93a1 1 0 0 1-8-8l3.137-3.137a.707.707 0 0 1 1.207.5V10");
  const line = path(root, "");
  const ring = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * playing(hold, click);
    const bounce = free * (pulse(click, 0, .16, .37) - .58 * pulse(click, .3, .49, .71) + .24 * pulse(click, .63, .77, 1));
    const sway = loop * wave(t, 2);
    const tug = loop * wave(t, 1, -.17);
    const cx = 19 + .8 * x + hold - .62 * sway - .86 * bounce;
    const cy = 10 + y - 1.45 * hold - 1.35 * tug + 2.9 * bounce;
    set(ring, { cx, cy });
    set(line, { d: `M${cx + 1.414} ${cy - 1.414}l${1.586 - .66 * hold + .8 * tug} -1.586` });
    pose(hook, { cx: 19, cy: 10, x: cx - 19, y: cy - 10,
      turn: free * (-9 * near - 5 * x - 3 * y) + 19 * sway + 12 * hold + 11 * bounce });
  };
};

export const FishingRod: Drawing = root => {
  const rod = path(root, "");
  const barb = path(root, "M4 11h1");
  const reel = part(root, "circle", { r: 2 });
  return ({ near, x, y, over, t, hold, click }) => {
    const loop = over * playing(hold, click);
    const free = 1 - hold;
    const snap = free * (pulse(click, 0, .17, .39) - .5 * pulse(click, .32, .52, .74) + .19 * pulse(click, .64, .79, 1));
    const cast = loop * wave(t, 1.95);
    const crank = loop * wave(t, .975, -.19);
    const bend = (1.88 * near + 1.07 * x) * free + 2.37 * cast + 4 * hold - 3.7 * snap;
    const tip = 4 + bend;
    const rise = free * (1.52 * y + .18 * near) + 2.28 * loop * wave(t, 1.95, -.24) + 3.6 * hold - 3 * snap;
    const reelY = 18 + 1.42 * crank - hold + 1.17 * snap;
    const grip = 20 + .9 * loop * wave(t, .975, .06) - .15 * bend;
    set(reel, { cx: grip - 2, cy: reelY });
    pose(barb, { x: bend, y: rise });
    set(rod, { d: `M${tip + 4} ${15 + rise}c0 1.105-.895 2-2 2s-2-.895-2-2V${3 + rise}a1 1 0 0 1 1-1h.5C${14 + bend * .5} ${2 + rise - 2 * hold} ${grip} 9 ${grip} ${reelY}V22` });
  };
};

export const FlameKindling: Drawing = root => {
  const flame = path(root, "");
  const first = path(root, "M5 22l14-4");
  const second = path(root, "M5 18l14 4");
  return ({ near, x, y, over, t, hold, click }) => {
    const free = 1 - hold;
    const loop = over * playing(hold, click);
    const leap = free * (pulse(click, 0, .19, .44) + .44 * pulse(click, .41, .6, .95));
    const flicker = loop * (wave(t, .92) + .45 * wave(t, .46, .12));
    const lean = free * (2.5 * x - near) + 2.35 * loop * wave(t, 1.84) + 1.8 * leap;
    const tip = 2 + free * (1.25 * y - 1.06 * near) * (1 - leap) - 1.48 * flicker + 2.1 * hold - 2.29 * leap;
    const side = 15.5 + .54 * lean + .68 * hold;
    set(flame, { d: `M${12 + lean} ${tip}C${13 + lean} ${tip + 3} ${side - 1} ${5.5 + 1.35 * hold} ${side} ${6.5 + 1.13 * hold}A5 5 0 0 1 17 10a5 5 0 1 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C${8 + .7 * lean} ${4.5 + hold} ${11 + lean} ${tip} ${12 + lean} ${tip}` });
    pose(flame, { cy: 15, x: .63 * free * x + .53 * loop * wave(t, .92, -.14), y: -1.05 * leap + free * .61 * y * (1 - leap), sx: 1 + .16 * hold - .08 * flicker, sy: 1 - .21 * hold });
    const rustle = loop * wave(t, .92, -.16);
    pose(first, { cy: 20, x: 1.22 * rustle - hold - leap, turn: -5 * rustle + 6 * hold - 6 * leap });
    pose(second, { cy: 20, x: -1.22 * rustle + hold + leap, turn: -5 * rustle - 6 * hold + 6 * leap });
  };
};
