import { carryHover, part, path, pose, pulse, ramp, set, wave, type Drawing, type Pose } from "../runtime/art.js"

function playing({ over, hold, click }: Pose) {
  return over * (carryHover(hold, click) + (1 - hold) * ramp(click, .34, .94))
}

// Measure both lines from one margin. Even a rocking page keeps its type flush.
function page(root: SVGGElement, side: -1 | 0 | 1, edge: -1 | 0 | 1) {
  const paper = part(root, "g")
  const frame = part(paper, "rect", { rx: 2 })
  const first = part(paper, "line")
  const last = part(paper, "line")
  return ({ near, x, y, hold, click }: Pose, {
    long, short, dx = 0, dy = 0, turn = 0, width = 0, height = 0, gap = 4, inset = 4, lift = 0,
  }: {
    long: number, short: number, dx?: number, dy?: number, turn?: number,
    width?: number, height?: number, gap?: number, inset?: number, lift?: number,
  }) => {
    const reach = (1 - .7 * hold) * (1 - .66 * pulse(click, 0, .2, .62) * (1 - hold))
    const w = 18 + 1.1 * near * reach + width
    const h = 18 + .85 * near * reach + height
    pose(paper, { x: 1.65 * x * reach + dx, y: 1.65 * y * reach + dy, turn: 5 * x * reach + turn })
    set(frame, { x: 12 - w / 2, y: 12 - h / 2, width: w, height: h })
    const margin = 12 + side * (w / 2 - inset)
    const top = 12 + edge * (h / 2 - 4 - gap / 2) - gap / 2 - lift
    const a = margin - (1 + side) * long / 2
    const b = margin - (1 + side) * short / 2
    set(first, { x1: a, x2: a + long, y1: top, y2: top })
    set(last, { x1: b, x2: b + short, y1: top + gap, y2: top + gap })
  }
}

export const SquareTextAlignBottomRight: Drawing = root => {
  const draw = page(root, 1, 1)
  return state => {
    const { near, hold, click, t } = state
    const p = t / 2.12 % 1
    const h = playing(state)
    const sweep = h * (pulse(p, .06, .41, .87) - .46 * wave(p, 1, .14))
    const tuck = h * pulse(p, .29, .51, .79)
    const dip = h * (pulse(p, .39, .57, .88) - .48 * wave(p, 1, .08))
    const brush = h * wave(p, .5, .04)
    const pop = (1 - hold) * pulse(click, 0, .15, .4)
    const settle = (1 - hold) * pulse(click, .2, .4, .78)
    const close = near * (1 - hold)
    draw(state, {
      long: 8 + 1.55 * close - 2.15 * sweep - 1.8 * hold + 1.47 * pop - 1.35 * settle,
      short: 4 - 1.23 * close - 1.04 * tuck + .93 * brush - 2.13 * hold + 3.6 * pop - .85 * settle,
      inset: 4 - .38 * close + .86 * pop, gap: 4 + 1.01 * sweep - .34 * hold + .92 * settle,
      width: 2.08 * brush + 1.02 * pop, dx: .66 * dip - .76 * brush + .94 * hold - .8 * pop, dy: .98 * dip + 1.38 * hold - 1.85 * pop + .85 * settle,
      height: -1.22 * dip - 1.96 * hold + 1.3 * pop, turn: 5 * sweep + 4 * hold - 6 * pop,
    })
  }
}

export const SquareTextAlignMiddleCenter: Drawing = root => {
  const draw = page(root, 0, 0)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const hum = h * wave(t, 1.84)
    const echo = h * wave(t, 1.84, -.21)
    const ring = (1 - hold) * (pulse(click, 0, .17, .38) + .46 * pulse(click, .4, .55, .86))
    const breath = (1 - hold) * pulse(click, .1, .32, .56)
    draw(state, {
      long: 8 + 2.3 * near * (1 - hold) + 2.52 * hum - 2.5 * hold + 2 * breath,
      short: 4 + 1.96 * echo - 2.25 * hold + 3.08 * ring,
      gap: 4 + .95 * (h + echo) - .35 * hold + 2.15 * ring,
      width: 2.6 * hum - 3.7 * hold + 1.5 * breath,
      height: -2.22 * hum + 1.72 * hold + 2.5 * ring,
      dy: -.85 * echo - 1.14 * ring + .7 * breath,
    })
  }
}

export const SquareTextAlignMiddleLeft: Drawing = root => {
  const draw = page(root, -1, 0)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const p = t / 2.26 % 1
    const drift = h * (pulse(p, 0, .43, .59) - .59 * pulse(p, .47, .61, .94))
    const bob = h * wave(p, .5, .1)
    const roll = h * wave(p, 1, -.16)
    const cast = (1 - hold) * pulse(click, 0, .19, .48)
    const rock = (1 - hold) * pulse(click, .23, .44, .84)
    const close = near * (1 - hold)
    draw(state, {
      long: 8 + .83 * close + 3.07 * drift - 2.4 * hold + 3.88 * cast - 1.27 * rock,
      short: 3 + 1.14 * close + 1.15 * bob - 1.13 * hold + 1.28 * rock,
      gap: 4 + 1.12 * close + .96 * bob - .3 * hold + 1.7 * rock,
      dx: .87 * roll - 1.26 * hold + 1.75 * cast - .7 * rock,
      dy: .8 * bob + .5 * hold - .96 * rock, turn: 7 * roll - 4 * hold + 5 * cast - 6 * rock,
      width: 1.37 * drift - 2.5 * hold + 2.02 * cast, inset: 4 - .4 * hold,
    })
  }
}

export const SquareTextAlignMiddleRight: Drawing = root => {
  const draw = page(root, 1, 0)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const p = t / 1.72 % 1
    const lean = h * (pulse(p, 0, .23, .56) + .58 * pulse(p, .57, .69, .97))
    const coins = h * (pulse(p, .26, .38, .48) + 1.22 * pulse(p, .47, .56, .72))
    const wait = h * wave(p, 1, .16)
    const hop = (1 - hold) * pulse(click, 0, .16, .36)
    const land = (1 - hold) * pulse(click, .18, .37, .7)
    const close = near * (1 - hold)
    draw(state, {
      long: 8 - 1.53 * close + 3.74 * lean - 2.22 * hold + 2.51 * land,
      short: 4 - .9 * close + 1.33 * coins - 2.17 * hold + .88 * hop,
      inset: 4 - .38 * close + .84 * wait * wait + .9 * land,
      gap: 4 + .7 * close + .95 * coins - .32 * hold - .71 * hop + 1.87 * land,
      dx: 1.45 * lean + 1.65 * hold - 1.04 * land, dy: .67 * wait - 2.08 * hop + .7 * land,
      turn: 4 * close + 5 * lean - 5 * wait + 7 * hold - 8 * hop,
      width: -1.35 * lean - 3.23 * hold + 1.6 * land, height: 1.64 * wait + 1.55 * hop,
    })
  }
}

export const SquareTextAlignTopCenter: Drawing = root => {
  const draw = page(root, 0, -1)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const sway = h * wave(t, 2.1)
    const draft = h * wave(t, .7, -.15)
    const flap = h * wave(t, .7, .07)
    const unfurl = (1 - hold) * pulse(click, 0, .18, .5)
    const tail = (1 - hold) * pulse(click, .16, .38, .74)
    const close = near * (1 - hold)
    draw(state, {
      long: 8 + 1.2 * close + 1.18 * sway - 2.1 * hold + 3.87 * unfurl,
      short: 4 + 1.09 * close + 1.19 * draft - 1.85 * hold + 1.96 * tail,
      gap: 4 + .65 * close + .82 * flap - .39 * hold + 1.14 * tail,
      lift: .35 * hold - .24 * sway, turn: 8.2 * sway - 4.5 * hold + 6.2 * tail,
      dy: -.92 * flap - 1.74 * hold + 1.04 * tail,
      height: -1.43 * flap - 2.55 * hold, width: -1.7 * sway + 2.95 * unfurl - 1.28 * tail,
    })
  }
}

export const SquareTextAlignTopLeft: Drawing = root => {
  const draw = page(root, -1, -1)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const p = t / 2.34 % 1
    const write = h * (ramp(p, .01, .29) - ramp(p, .73, .98))
    const stutter = h * (pulse(p, .24, .36, .48) + .77 * pulse(p, .42, .5, .61) - .5 * pulse(p, .52, .62, .76) + 1.31 * pulse(p, .63, .79, .96))
    const chew = h * wave(p, 1 / 3, -.1)
    const blurt = (1 - hold) * pulse(click, 0, .16, .45)
    const erase = (1 - hold) * pulse(click, .22, .42, .8)
    const close = near * (1 - hold)
    draw(state, {
      long: 8 + 2.17 * close + 3.75 * write - 1.84 * h - 2.72 * hold - 1.98 * erase,
      short: 3 + 2.8 * stutter - 1.13 * hold + 3.62 * blurt - 1.18 * erase,
      gap: 4 + .51 * stutter - .34 * hold + .8 * blurt,
      dx: 1.5 * write - .75 * h - 1.61 * hold + 1.39 * blurt - .92 * erase,
      dy: .73 * chew - 1.06 * hold, turn: 3.9 * chew - 6 * hold + 6 * blurt,
      width: 2.93 * write - 1.57 * h - 3.06 * hold + 2.1 * blurt,
      height: -1.24 * chew - 1.73 * hold,
    })
  }
}

export const SquareTextAlignTopRight: Drawing = root => {
  const draw = page(root, 1, -1)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const p = t / 1.95 % 1
    const peek = h * (pulse(p, .01, .4, .52) - .6 * pulse(p, .4, .55, .82))
    const shiver = h * pulse(p, .36, .56, .94) * wave(p, .2, -.14)
    const climb = h * wave(p, 1, -.07)
    const stamp = (1 - hold) * pulse(click, 0, .15, .35)
    const rebound = (1 - hold) * pulse(click, .15, .37, .73)
    const close = near * (1 - hold)
    draw(state, {
      long: 8 + 1.5 * close + 1.59 * shiver - 2.16 * hold + 3.77 * stamp - 1.52 * rebound,
      short: 4 + 1.42 * close + 1.59 * peek - 2.36 * hold + .95 * rebound,
      gap: 4 + .44 * close + .68 * shiver - .34 * hold - .38 * stamp + 1.3 * rebound,
      lift: .29 * hold - .43 * stamp,
      dx: -1.33 * peek + 1.27 * hold, dy: -1.24 * climb - 1.48 * hold + 2.06 * stamp - .97 * rebound,
      turn: -6 * peek + 3.6 * shiver + 3.2 * h * wave(p, .5) + 4 * hold - 4 * rebound,
      height: 1.92 * climb - 2.06 * hold - .87 * stamp + 1.12 * rebound, width: 1.82 * peek - 2.11 * hold + 2.64 * stamp,
    })
  }
}

// Keep the flat side as the pivot so the point can spring out independently.
function step(root: SVGGElement, back: boolean) {
  const reel = part(root, "g")
  const wedge = path(reel, "", back ? {} : { transform: "translate(24 0) scale(-1 1)" })
  const bar = part(reel, "line")
  return (state: Pose, { shift, rise, sx, sy, rail, lean, length, jump }: {
    shift: number, rise: number, sx: number, sy: number,
    rail: number, lean: number, length: number, jump: number,
  }) => {
    const { x, y, click, hold } = state
    const reach = 1 - .74 * hold - .68 * (1 - hold) * pulse(click, 0, .19, .62)
    pose(reel, { x: 1.62 * x * reach, y: 1.65 * y * reach, turn: (back ? -6 : 6) * y * reach })
    // Stretch the straight sections, leaving the three round corners and pen intact.
    const flat = 17 + (back ? shift : -shift)
    const tip = flat - 14 * sx
    const low = 12 + rise + 8 * sy
    const high = 12 + rise - 8 * sy
    set(wedge, { d: `M${flat - 3.029} ${high + .285}a2 2 0 0 1 3.029 1.715V${low - 2}a2 2 0 0 1-3.029 1.715L${tip + .974} ${13.717 + rise}a2 2 0 0 1-.003-3.432Z` })
    const center = (back ? 21 : 3) + rail
    set(bar, { x1: center + lean, y1: 12 - length + jump, x2: center - lean, y2: 12 + length + jump })
  }
}

export const StepBack: Drawing = root => {
  const draw = step(root, true)
  return state => {
    const { near, hold, click, t } = state
    const h = playing(state)
    const p = t / 2.18 % 1
    const free = (1 - hold) * (1 - .46 * hold)
    const nudge = h * (pulse(p, 0, .23, .44) + .69 * pulse(p, .51, .67, .82))
    const kick = h * (pulse(p, .17, .32, .56) + .68 * pulse(p, .61, .74, .95)) + free * pulse(click, 0, .15, .42)
    const recoil = h * (pulse(p, .26, .44, .68) + .77 * pulse(p, .7, .85, 1)) + free * pulse(click, .1, .28, .61)
    const waveBack = h * wave(p, .5, .12) + free * pulse(click, .37, .55, .88)
    const close = near * (1 - hold)
    draw(state, {
      shift: .58 * close + 1.22 * nudge - 2.04 * recoil + .42 * hold,
      rise: .83 * waveBack - .86 * recoil,
      sx: 1 - .14 * close - .13 * nudge + .11 * recoil - .31 * hold,
      sy: 1 + .13 * close + .1 * nudge - .18 * recoil + .18 * hold,
      rail: .45 * close + 1.05 * nudge + 1.25 * kick - .8 * recoil,
      lean: .22 * close + .99 * kick - .62 * recoil,
      length: 8 - 1.8 * nudge + 2.05 * kick - 2.8 * hold,
      jump: -1.79 * kick + 1.44 * recoil,
    })
  }
}

export const StepForward: Drawing = root => {
  const draw = step(root, false)
  return state => {
    const { near, hold, click, t } = state
    const p = t / 1.76 % 1
    const h = playing(state)
    const rap = h * (pulse(p, .02, .14, .24) - .64 * pulse(p, .16, .26, .45))
    const stride = h * (ramp(p, .17, .4) - ramp(p, .63, .97))
    const foot = h * (pulse(p, .14, .31, .49) - .53 * pulse(p, .35, .49, .71))
    const chase = h * pulse(p, .43, .62, .92)
    const lift = h * wave(p, 1, .01)
    const lunge = (1 - hold) * pulse(click, 0, .18, .47)
    const knock = (1 - hold) * pulse(click, .15, .34, .62)
    const heel = (1 - hold) * pulse(click, .34, .53, .89)
    const close = near * (1 - hold)
    draw(state, {
      shift: .91 * close + 2.24 * stride - .67 * h + 1.19 * hold + 2.26 * lunge - .55 * heel,
      rise: -1.73 * foot - .98 * lift + .95 * hold - 1.08 * lunge + .76 * heel,
      sx: 1 - .12 * close + .075 * foot - .26 * hold + .102 * lunge,
      sy: 1 + .12 * foot - .24 * hold - .12 * lunge + .12 * heel,
      rail: .19 * close + .14 * rap + 2.22 * chase - .86 * h - 1.02 * hold + 1.45 * knock,
      lean: .72 * close + .41 * rap - .87 * chase + 2.21 * hold + .57 * knock,
      length: 8 - 2.08 * close - 1.2 * rap + 2.44 * chase - .9 * hold + 1.8 * knock,
      jump: -1.77 * rap + 1.84 * chase + 1.65 * lift - 1.87 * knock + .84 * heel,
    })
  }
}

export const StickyNotes: Drawing = root => {
  const stack = part(root, "g")
  const front = path(stack, "")
  const fold = path(stack, "")
  const rear = path(stack, "")
  const ear = path(stack, "")
  return state => {
    const { near, x, y, hold, click, t } = state
    const p = t / 2.32 % 1
    const h = playing(state)
    const peek = h * (pulse(p, 0, .29, .67) - .5 * pulse(p, .58, .77, 1))
    const curl = h * (pulse(p, .18, .47, .69) - .48 * pulse(p, .56, .71, .96))
    const sway = h * wave(p, 1, .04)
    const flutter = h * wave(p, .5, .11)
    const flick = (1 - hold) * pulse(click, 0, .16, .42)
    const flap = (1 - hold) * pulse(click, .14, .35, .71)
    const close = near * (1 - hold) * (1 - .8 * flick)
    const reach = 1 - .77 * hold - .67 * flick
    pose(stack, { x: 1.57 * x * reach, y: 1.57 * y * reach, turn: 4 * (x + y) * reach + 6 * sway - 6 * flick + 3 * flap })

    // Trace each crease from the exact endpoints of the rounded diagonal.
    const left = 2 + 1.78 * hold - .84 * curl + 1.06 * flutter - 1.73 * flick + .7 * flap
    const top = 8 + .65 * hold + .9 * peek - 1.44 * flick + 1.16 * flap
    const right = 16 - .65 * hold - .76 * peek + 1.39 * flick - .92 * flap
    const bottom = 22 - 1.78 * hold + .96 * curl + 1.28 * flutter - 1.76 * flick + .81 * flap
    const size = 6 + 2.25 * curl - .66 * hold + 2.1 * flick - .91 * flap
    const u = right - size, v = top + size
    set(front, { d: `M${u} ${top}a2.4 2.4 0 0 1 1.706.706L${right - .706} ${v - 1.706}A2.4 2.4 0 0 1 ${right} ${v}V${bottom - 2}a2 2 0 0 1-2 2H${left + 2}a2 2 0 0 1-2-2V${top + 2}a2 2 0 0 1 2-2Z` })
    set(fold, { d: `M${u} ${top}v${size - 1}a1 1 0 0 0 1 1h${size - 1}` })
    const r = 22 + .67 * close + 1.46 * peek - 1.68 * hold + 1.28 * flap
    const a = 2 - .92 * close - 1.1 * peek + 1.68 * hold + .38 * flick
    const end = Math.min(a + 2, top - 3.92)
    const base = Math.max(r - 2, right + 3.92)
    // The inside of the rear fold must clear the front diagonal even
    // when the smaller crease flattens and the sheets slide together.
    const room = (base + 2 - (end - 2) - (right - top - size) - 5.15) / 2
    const tab = Math.min(room, 6 + 1.4 * close + 1.57 * peek - .66 * hold - .93 * flick + 1.33 * flap)
    set(rear, { d: `M${r - 14 + 2 * hold} ${end}a2 2 0 0 1 2-2H${base + 2 - tab}a2.4 2.4 0 0 1 1.706.706L${base + 1.294} ${end + tab - 3.706}a2.4 2.4 0 0 1 .706 1.706V${14 - 2 * hold - 1.13 * peek}a2 2 0 0 1-2 2` })
    set(ear, { d: `M${base + 2 - tab} ${end - 2}v${tab - 1}a1 1 0 0 0 1 1H${base + 2}` })
  }
}
