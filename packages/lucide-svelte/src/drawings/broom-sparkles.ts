import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing } from "../runtime/art.js"

function play(over: number, hold: number, click: number) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, 0.35, 1))
}

export const BroomSparkles: Drawing = (root) => {
  const broom = part(root, "g")
  path(broom, "M13.5 10.5 22 2")
  const brush = part(broom, "g")
  const skirt = path(brush, "")
  path(brush, "m7.699 10.7 5.602 5.601")
  const stars = [
    [4, 6, 2],
    [11, 3, 1],
    [20, 17, 2],
  ].map(([cx, cy, r]) => ({
    cx,
    cy,
    star: path(root, `M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}`),
  }))
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.92
    const h = play(over, hold, click)
    const kick = (1 - hold) * (pulse(click, 0, 0.16, 0.43) - 0.4 * pulse(click, 0.34, 0.5, 0.82))
    const sweep = h * wave(p, 1)
    const drag = h * wave(p, 1, -0.13)
    const flick = 6 * near + 2.3 * x - 2 * y - 17 * hold - 12 * drag + 5 * kick
    const fan = 0.4 * near + 0.82 * h * wave(p, 0.5, 0.1) + 1.2 * hold - 0.35 * kick
    pose(broom, {
      x: 0.68 * x + 1.04 * sweep - hold + kick + 0.56 * near,
      y: 0.75 * y + 1.02 * sweep + 1.5 * hold - 0.68 * kick + 0.42 * near,
      turn: 3 * x + 3 * near - 6 * sweep - 6 * hold,
    })
    pose(brush, { cx: 13.5, cy: 10.5, turn: flick })
    set(skirt, {
      d: `M14.734 13.841a2 2 0 0 0-.314-2.42L12.58 9.58a2 2 0 0 0-2.421-.314L${2.502 - fan} ${13.727 - fan}a1 1 0 0 0-.202 1.573L${8.703 + fan} ${21.703 + fan}a1 1 0 0 0 1.571-.204zM5 18l${2 + 0.6 * fan} ${-2 + 0.4 * fan}`,
    })
    stars.forEach(({ cx, cy, star }, i) => {
      const delay = i * 0.064
      const pop = (1 - hold) * pulse(click, delay, 0.17 + delay, 0.53 + delay)
      const glow = h * wave(p, 1, -i / 3)
      pose(star, {
        cx,
        cy,
        sx: 1 + 0.43 * glow + 0.45 * pop - 0.25 * hold,
        turn: 19 * near + 34 * glow + 67 * pop,
        y: -0.7 * glow - 0.9 * pop + 0.32 * y - (i === 0 ? 3.12 * near + 0.56 * drag - 0.66 * sweep : 0),
        x: 0.45 * x + (i - 1) * pop + (i === 2 ? 0.9 * near : -0.76 * near),
      })
    })
  }
}

export const BusFront: Drawing = (root) => {
  const body = part(root, "g")
  const shell = part(body, "rect", { x: 4, width: 16, rx: 2 })
  const glass = path(body, "")
  const sides = [-1, 1].map((side) => ({
    side,
    mirror: path(body, ""),
    lamp: path(body, `M${12 + 4 * side} 15h.01`),
    wheel: path(body, ""),
  }))
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.08
    const h = play(over, hold, click)
    const hop = (1 - hold) * (pulse(click, 0, 0.17, 0.41) - 0.5 * pulse(click, 0.3, 0.46, 0.72))
    const hum = h * (0.43 * wave(p, 0.25) + 0.57 * wave(p, 0.5, 0.13))
    const top = 3 + 3.7 * hold + hum - 1.5 * hop
    const bottom = 19 + 1.45 * hold + 0.45 * hum - 1.4 * hop
    const mid = (top + bottom) / 2
    pose(body, { x: 1.16 * x, y: 0.8 * y - 0.5 * near, turn: 4 * x + 3.8 * h * wave(p, 1) })
    set(shell, { y: top, height: bottom - top })
    set(glass, { d: `M4 ${mid}H20M10 ${top + 3}h4` })
    sides.forEach(({ side, mirror, lamp, wheel }, i) => {
      const q = (p + i * 0.5) % 1
      const twitch = h * (pulse(q, 0, 0.09, 0.23) - 0.9 * pulse(q, 0.16, 0.29, 0.45) + 0.6 * pulse(q, 0.35, 0.41, 0.5))
      const flap =
        (1 - hold) *
        (pulse(click, 0, 0.13 + i * 0.04, 0.29) -
          1.4 * pulse(click, 0.22, 0.35, 0.51) +
          0.56 * pulse(click, 0.43, 0.56, 0.81))
      const ear = 1 - 3.1 * near - 0.86 * side * x + 0.65 * y - 2.65 * twitch + 4.3 * hold - 2.95 * flap
      const hinge = top + 3
      set(mirror, { d: `M${12 + 8 * side} ${hinge}l${side * (2 + 0.92 * near + 0.6 * twitch - 0.9 * hold)} ${ear}` })
      const wink = h * pulse(q, 0.21, 0.266, 0.35)
      pose(lamp, {
        cx: 12 + side * 4,
        cy: 15,
        y: (mid + bottom) / 2 - 15,
        sx: 1 + 0.34 * near + 0.19 * hop,
        sy: 1 + 0.29 * near - 1.1 * wink - 0.42 * hold,
      })
      set(wheel, { d: `M${12 + side * 6} ${bottom}V21` })
    })
  }
}

export const CableCar: Drawing = (root) => {
  const birds = [10, 14].map((cx, i) => path(root, `M${cx} ${3 - i}h.01`))
  path(root, "m2 9 20-5")
  const arm = part(root, "g")
  const hanger = path(arm, "")
  const cabin = part(arm, "g")
  part(cabin, "rect", { x: 4, y: 12, width: 16, height: 10, rx: 3 })
  path(cabin, "M9 12v5M15 12v5M4 17h16")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.4
    const h = play(over, hold, click)
    const kick = (1 - hold) * (pulse(click, 0, 0.18, 0.43) - 0.63 * pulse(click, 0.3, 0.51, 0.83))
    const travel = 2.95 * h * wave(p, 1) + 0.85 * x
    const swing = (1 - hold) * (-13 * near + 8 * x - 3 * y) + h * (17 * wave(p, 1, 0.19) + 7 * wave(p, 0.5)) + 29 * kick
    const drop = 2.4 * hold + 0.73 * y + 0.1 * near - 0.48 * h * wave(p, 0.5, 0.17) - 0.28 * kick
    pose(arm, { x: travel, y: -travel / 4, cx: 12, cy: 6.5, turn: swing })
    set(hanger, { d: `M12 6.5V${12 + drop}` })
    pose(cabin, { cy: 12, y: drop, turn: -0.64 * swing + 6 * h * wave(p, 0.5, -0.15) })
    birds.forEach((bird, i) => {
      const dart = (1 - hold) * pulse(click, 0.044 * i, 0.19 + 0.06 * i, 0.72 + 0.12 * i)
      const dx = 2.7 * h * wave(p, 1, 0.12 - i * 0.1) + (2 * i - 1) * (near + 4.25 * dart) + 0.62 * x
      pose(bird, {
        cx: 10 + i * 4,
        cy: 3 - i,
        x: dx,
        y: -dx / 4 + 0.75 * h * wave(p, 1 / 3, 0.45 * i) - 0.66 * dart + 0.26 * y,
        sx: 1 + 0.27 * dart,
      })
    })
  }
}

export const CakeSlice: Drawing = (root) => {
  const slice = part(root, "g")
  const icing = path(slice, "")
  const layers = path(slice, "")
  const cherry = part(slice, "circle", { r: 2 })
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.88
    const h = play(over, hold, click)
    const hop = (1 - hold) * (pulse(click, 0, 0.2, 0.44) + 0.39 * pulse(click, 0.44, 0.55, 0.75))
    const land = (1 - hold) * (pulse(click, 0.32, 0.44, 0.56) + 0.34 * pulse(click, 0.66, 0.75, 0.88))
    const dodge = h * wave(p, 1, -0.18)
    const roll =
      3 *
      Math.tanh(
        (1.43 * near + 0.69 * x - 0.41 * y + h * (2.1 * wave(p, 1) + 0.54 * wave(p, 0.5)) - 1.8 * hold - 1.6 * hop) / 3,
      )
    const squash = 2.25 * hold + 1.56 * land - 0.72 * hop
    const cx = 9 + roll
    const cy = 7 - 0.728 * roll + squash
    // Close the gap in the icing as soon as the cherry leaves it.
    const gap = 1 - ramp(hop, 0.27, 0.63)
    pose(slice, {
      x: 0.86 * x + 0.65 * dodge,
      y: 0.82 * y + 0.74 * dodge + 0.71 * h * wave(p, 0.5, 0.12),
      turn: 4 * near - 3 * x + 6 * dodge - 6 * hop,
      cy: 16,
    })
    set(cherry, { cx, cy: cy - 5.05 * hop, r: 2 + 0.13 * near + 0.12 * h * wave(p, 0.5, -0.2) + 0.22 * hop })
    set(icing, {
      d: `M${9 + (roll - 1.8) * gap} ${7 + squash + (0.9 - 0.728 * roll) * gap}L3.812 ${10.4 + squash}A2 2 0 0 0 3 ${12.01 + squash}V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V${11.346 + squash}c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L${9 + (roll + 1.4) * gap} ${7 + squash + (-1.4 - 0.728 * roll) * gap}`,
    })
    const slip = 2.9 * h * wave(p, 0.5, -0.22) + 2.35 * hop - 0.98 * land
    set(layers, { d: `M3 ${13 + squash}h${13 + slip - 1.1 * hold}M3 ${17 + squash * 0.5}h${13 - slip + 1.1 * hold}` })
  }
}

export const CanSoda: Drawing = (root) => {
  const sides = [-1, 1].map((side) => ({ side, wall: path(root, "") }))
  const rims = path(root, "")
  const bands = path(root, "")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.62
    const h = play(over, hold, click)
    const pop =
      (1 - hold) *
      (pulse(click, 0, 0.16, 0.4) - 0.51 * pulse(click, 0.28, 0.43, 0.68) + 0.18 * pulse(click, 0.58, 0.72, 0.94))
    const shiver = h * wave(p, 1 / 6) * (0.45 + 0.55 * pulse(p % 1, 0.1, 0.63, 0.93))
    const squeeze = h * (0.5 + 0.5 * wave(p, 0.5)) + 0.36 * near
    const buckle = h * wave(p, 0.5, -0.16)
    const crush = 3.6 * hold + 0.6 * squeeze - 1.25 * pop
    const inset = 1.41 * squeeze + 2.44 * hold - 0.7 * pop
    const bow = 1.28 * near + 2.43 * buckle - 4.65 * hold + 2.26 * pop
    const lip = 0.84 * squeeze + 1.42 * pop + 0.42 * buckle
    pose(root, {
      x: 1.07 * x + 0.52 * shiver,
      y: y + 0.52 * buckle,
      turn: 4.7 * near + 3.3 * x + 4.3 * h * wave(p, 1) + 2.8 * shiver - 9 * hold - 7 * pop,
    })
    for (const { side, wall } of sides) {
      const edge = 12 + 7 * side
      const pinch = edge + side * bow
      set(wall, {
        d: `M${12 + side * 5} ${22 - crush}l${side * 1.664} ${-2.496 - 0.64 * (inset - crush)}a2 2 0 0 ${side === 1 ? 0 : 1} ${side * 0.336} -1.11L${edge} ${17 - inset}Q${pinch} ${12 + 0.6 * shiver} ${edge} ${7 + inset}V${5.606 + crush + 0.64 * (inset - crush)}a2 2 0 0 ${side === 1 ? 0 : 1} ${-side * 0.336} -1.11L${12 + 5 * side} ${2 + crush}`,
      })
    }
    set(rims, { d: `M${6 - lip} ${2 + crush}H${18 + lip}M${6 - lip} ${22 - crush}H${18 + lip}` })
    set(bands, { d: `M5 ${7 + inset}q7 ${1.25 * buckle} 14 0M5 ${17 - inset}q7 ${-1.25 * buckle} 14 0` })
  }
}

export const CandyCane: Drawing = (root) => {
  const cane = path(root, "")
  const crown = path(root, "M17.75 7 15 2.1")
  const stripes = [
    [4.874, 14.647, 2.12, 4.24],
    [7.906, 9.712, 2.005, 4.411],
    [10.8, 5, 2.111, 4.223],
  ].map(([a, b, u, v]) => ({ a, b, u, v, line: path(root, "") }))
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.12
    const h = play(over, hold, click)
    const spring = (1 - hold) * (pulse(click, 0, 0.17, 0.41) - 0.47 * pulse(click, 0.29, 0.46, 0.72))
    const nod = h * wave(p, 0.5)
    const step = h * wave(p, 1, -0.11)
    const curl = ((10 * near + 4 * y + 15 * nod + 20 * hold - 27 * spring) * Math.PI) / 180
    const dx = Math.cos(Math.PI / 6 + curl) - Math.cos(Math.PI / 6)
    const dy = Math.sin(Math.PI / 6 + curl) - 0.5
    pose(root, {
      x: x + 0.91 * step,
      y: 0.91 * y + 0.76 * nod + 0.55 * near - 1.26 * spring,
      turn: 5 * near + 4 * x + 11 * step + 3 * nod - 12 * spring,
      cx: 14,
      cy: 8,
    })
    set(cane, {
      d: `M5.7 21a2 2 0 0 1-3.5-2l8.6-14A6 6 0 ${curl > 0 ? 1 : 0} 1 ${21.2 + 6 * dx} ${11 + 6 * dy}a2 2 0 1 1 ${-3.464 - 4 * dx} ${-2 - 4 * dy}A2 2 0 ${curl > 0 ? 1 : 0} 0 14.272 7z`,
    })
    pose(crown, { cx: 16, cy: 8, turn: 8 * near + 17 * nod + 17 * hold + 33 * spring })
    stripes.forEach(({ a, b, u, v, line }, i) => {
      const run = h * wave(p, 0.5, -0.075 * i)
      const spin = (1 - hold) * pulse(click, 0, 0.21, 0.78) * wave(click, 0.39, -0.07 * i)
      const rise = (i === 2 ? 0.48 : 1.22) * run + 0.48 * near - 0.81 * hold + 1.25 * spin
      const twist = 0.7 * spin + 0.29 * run
      set(line, { d: `M${a + 0.614 * (rise + twist)} ${b - rise - twist}l${u - 1.225 * twist} ${v + 2 * twist}` })
    })
  }
}

export const CandyOff: Drawing = (root) => {
  const sweet = part(root, "g")
  path(
    sweet,
    "M10 10v7.9M11.802 6.145a5 5 0 0 1 6.053 6.053M14 6.1v2.243m1.5 7.228-.964.964a5 5 0 0 1-7.071 0 5 5 0 0 1 0-7.07l.964-.965",
  )
  const paper = [
    path(
      sweet,
      "M16 7V3a1 1 0 0 1 1.707-.707 2.5 2.5 0 0 0 2.152.717 1 1 0 0 1 1.131 1.131 2.5 2.5 0 0 0 .717 2.152A1 1 0 0 1 21 8h-4",
    ),
    path(
      sweet,
      "M8 17v4a1 1 0 0 1-1.707.707 2.5 2.5 0 0 0-2.152-.717 1 1 0 0 1-1.131-1.131 2.5 2.5 0 0 0-.717-2.152A1 1 0 0 1 3 16h4",
    ),
  ]
  path(root, "M2 2 22 22")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 1.72
    const h = play(over, hold, click)
    const shake = (1 - hold) * pulse(click, 0, 0.15, 0.84) * wave(click, 0.31, -0.12)
    const slide = 0.85 * (x + y) + 1.32 * h * wave(p, 1, -0.15) + 1.55 * shake
    pose(sweet, { turn: 5 * near + 3 * (x - y) + 6 * h * wave(p, 1) - 13 * hold - 11 * shake, x: slide, y: slide })
    paper.forEach((end, i) => {
      const q = (p + 0.5 * i) % 1
      const tug = h * (pulse(q, 0, 0.15, 0.32) - 0.88 * pulse(q, 0.21, 0.34, 0.53))
      const twist = (1 - 2 * i) * (22 * near + 6 * y - 9 * x - 47 * hold + 29 * tug + 24 * shake)
      pose(end, { cx: 16.5 - 9 * i, cy: 7.5 + 9 * i, turn: twist, sx: 1 - 0.29 * hold - 0.1 * tug })
    })
  }
}

export const CannabisOff: Drawing = (root) => {
  const leaf = part(root, "g")
  const left = path(leaf, "")
  const stem = path(leaf, "")
  const crown = path(leaf, "")
  const mid = path(leaf, "")
  const tip = path(leaf, "")
  path(root, "M2 2 22 22")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = t / 2.18
    const h = play(over, hold, click)
    const fan = (1 - hold) * (pulse(click, 0, 0.18, 0.46) - 0.42 * pulse(click, 0.31, 0.48, 0.78))
    const fold = (delay: number) => 0.51 * near + 0.92 * hold - 1.12 * fan + h * (0.12 + 0.69 * wave(p, 1, -delay))
    const a = fold(0),
      b = fold(0.13),
      c = fold(0.25),
      d = fold(0.37)
    const bow = 1.16 * x + 1.57 * h * wave(p, 1, -0.47) + 1.25 * fan
    const shift = 0.65 * (x + y) + 1.24 * h * wave(p, 1, -0.18) + 0.83 * h * wave(p, 0.5, 0.24)
    pose(leaf, { x: shift, y: shift, turn: 2.4 * (x - y) + 4.2 * h * wave(p, 0.5, -0.03) - 3 * fan })
    set(stem, {
      d: `M${12 + bow} 22Q12 20 12 18C13.5 19.5 15.5 21 ${18 - 1.48 * a} ${21 - 0.48 * a}C${18 - 1.5 * a} 19.5 17.5 17.5 16 16`,
    })
    set(left, {
      d: `M6.995 6.992C5.714 6.4 4.29 6 ${3 + 0.82 * c} ${6 + 1.4 * c}C${3 + c} ${8 + c} 5.5 11 7 12C5.5 12 2.5 13.5 ${2 + 1.5 * b} ${15 - 1.32 * b}C${5.5 + b} ${16.5 - b} 8 16 8 16C6.5 17.5 ${6 + 1.55 * a} 19.5 ${6 + 1.57 * a} ${21 - 0.95 * a}C${8.5 + a} 21 10.5 19.5 12 18`,
    })
    set(crown, {
      d: `M13.988 8.327C13.902 6.054 13.365 3.82 ${12 + 1.24 * d} ${2 + 1.1 * d}Q${11 + d} ${3 + d} 10.555 4.9`,
    })
    set(mid, {
      d: `M17.375 11.725C18.882 10.53 21 7.841 ${21 - 1.64 * c} ${6 - 1.52 * c}C${18.676 - c} ${6 - 1.1 * c} 15.92 7.296 14.338 8.684`,
    })
    set(tip, {
      d: `M${21.024 - 0.54 * b} ${15.378 - 1.85 * b}a15 15 0 0 0 ${0.976 - 0.11 * b} ${-0.378 - 0.19 * b}C${21.574 - b} ${13.721 - 1.7 * b} 19.33 12.443 17.75 12.093`,
    })
  }
}

export const CartonOff: Drawing = (root) => {
  const carton = part(root, "g")
  const box = path(carton, "")
  const spout = path(carton, "")
  path(root, "M2 2 22 22")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = (t / 2.32) % 1
    const h = play(over, hold, click)
    const rock =
      (1 - hold) *
      (pulse(click, 0, 0.16, 0.36) - 0.74 * pulse(click, 0.24, 0.42, 0.63) + 0.3 * pulse(click, 0.51, 0.68, 0.92))
    const pour = h * (pulse(p, 0.01, 0.24, 0.64) - 0.81 * pulse(p, 0.56, 0.75, 1))
    const lip = h * (pulse(p, 0.15, 0.43, 0.77) + 0.33 * pulse(p, 0.51, 0.62, 0.74))
    const angle = -6.5 * near - 2.2 * x - 8 * pour + 12 * hold - 9 * rock
    const shift = 0.8 * (x + y) + 1.26 * h * wave(p, 1) + 1.14 * h * wave(p, 0.5, -0.25) + 0.68 * hold
    pose(carton, { x: shift, y: shift, turn: angle })
    // Find the slash in carton coordinates. Cut the upper half a pen gap short.
    const rad = (angle * Math.PI) / 180
    const slope = Math.tan(Math.PI / 4 - rad)
    const cut = (v: number) => 12 + (v - 12) / slope
    const gap = (Math.SQRT2 * 4) / (Math.cos(rad) - Math.sin(rad))
    const corner = Math.min(19, cut(22))
    const seam = 12 + 7 * slope
    const gable = (12 * (slope - 1) + 14.068) / (1 + slope)
    set(box, {
      d: `M${cut(10)} 10H5v10a2 2 0 0 0 2 2H${corner - 2}a2 2 0 0 0 2-2V${Math.min(20, seam)}M13 22V${12 + slope}M${gable} ${14.068 - gable}L5.539 8.633A2 2 0 0 0 5 10`,
    })
    const lift = 1.92 * near - 0.58 * y + 2.15 * lip - 3.73 * hold + 1.28 * rock
    const lipY = 2 - lift
    const lipX = Math.max(8.143 - 0.45 * lift, cut(lipY + 0.486) + gap)
    set(spout, {
      d: `M${Math.max(13.902, cut(8.245) + gap)} 8.245 16 6H${cut(6) + gap}M19 ${Math.min(14.8, 12 + 7 * slope - gap * slope)}V10a2 2 0 0 0-.539-1.367L16 6V${3 + 1.21 * hold}a1 1 0 0 0-1-1L${lipX + 0.857} ${lipY}l-.857 .486`,
    })
  }
}

export const CctvOff: Drawing = (root) => {
  const hood = path(root, "")
  const shell = path(root, "")
  const lens = path(root, "M7 9h.01")
  const bracket = path(root, "")
  path(root, "M2 21v-4M2 2 22 22")
  return ({ near, x, y, t, over, hold, click }) => {
    const p = (t / 2.04) % 1
    const h = play(over, hold, click)
    const snap = (1 - hold) * (pulse(click, 0, 0.15, 0.39) - 0.48 * pulse(click, 0.29, 0.46, 0.78))
    const nod = h * (pulse(p, 0, 0.48, 0.61) - 0.78 * pulse(p, 0.52, 0.65, 0.86) + 0.4 * pulse(p, 0.73, 0.84, 1))
    const creak = h * wave(p, 1, -1 / 12)
    const tilt = Math.max(-0.55, 1.1 * near + 0.22 * y + 1.32 * nod + 1.85 * hold - 2.04 * snap)
    const slide = 0.78 * (x + y) + 1.31 * creak + 0.86 * near + 1.45 * hold + 1.18 * h * wave(p, 0.5, 7 / 12) - 1.55 * snap
    // The front sinks and the rounded back tips up. Both ride the diagonal cover.
    const heel = 0.82 * tilt
    const dx = -0.48 * tilt,
      dy = 1.7 * tilt
    set(shell, {
      d: `M15.166 15.166L${14.447 + dx} ${16.605 + dy}a1 1 0 0 1-1.342.447L${3.61 - heel} ${12.3 - heel}a2.92 2.92 0 0 1-1.3-3.91l1.38-2.79a2.9 2.9 0 0 1 .873-1.037`,
    })
    pose(shell, { x: slide, y: slide })
    const elbow = 19 + 0.44 * slide + 0.56 * tilt + 1.24 * hold
    set(bracket, {
      d: `M2 19L${5.76 + 0.31 * slide} ${elbow}a2 2 0 0 0 1.8-1.1L${9 + slide + 0.568 * dx - 0.432 * heel} ${15 + slide + 0.568 * dy - 0.432 * heel}`,
    })
    const blink = (1 - hold) * (pulse(click, 0, 0.1, 0.21) + pulse(click, 0.36, 0.43, 0.56))
    pose(lens, {
      cx: 7,
      cy: 9,
      x: slide - 0.47 * tilt,
      y: slide + 0.43 * tilt,
      sx: 1 + 0.13 * near + 0.41 * snap,
      sy: Math.max(0.12, 1 + 0.1 * near - 0.33 * hold - 1.01 * blink),
    })
    const dip = 1.47 * tilt
    set(hood, {
      d: `M${12.309 - 0.92 * dip} ${6.652 - 0.92 * dip}L17.106 9.053a1 1 0 0 1 .447 1.341l-.501 1.001.605.605l${2.725 - 0.15 * dip} ${0.64 * dip}a1 1 0 0 1 .894 1.447l-.724 ${1.448 - 0.92 * blink}`,
    })
    pose(hood, { x: 0.76 * slide + 0.37 * dip, y: 0.76 * slide + 0.37 * dip })
  }
}
