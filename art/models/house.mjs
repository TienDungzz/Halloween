import { bronze, gold, midnight, sequence, tau, wood } from './geometry.mjs'

const blue = 0x373560,
  trim = 0x73518a,
  ink = 0x171532
const floorEdge = [
  [-5.8, -3.25],
  [-4.45, -4.6],
  [4.45, -4.6],
  [5.8, -3.25],
  [5.8, 4.6],
  [-5.8, 4.6],
]

export function floor(m) {
  m.at(0, -0.055, 0, [-Math.PI / 2, 0, 0], () => m.panel(ink, 0, 0, -0.31, floorEdge, 0.31))
  const palette = [0x895776, 0x784864, 0x81506a, 0x855471, 0x7a4a64]
  for (let i = 0; i < 20; i++) {
    const z = -4.37 + i * 0.46,
      bound = Math.min(5.76, 9.05 - z)
    const cut = Math.max(0, z + 0.225 - 3.25)
    const delta = cut ? Math.min(cut, 0.445) : 0
    let left = -bound
    for (let j = 0; left < bound; j++) {
      const right = Math.min(left + 2.9 + Math.sin(7 * i + j), bound)
      const end = bound - right < 0.6 ? bound : right
      const l = left + 0.006,
        r = end - 0.006
      const pts = [
        [l, 0.222],
        [r, 0.222],
        [r - (end === bound ? delta : 0), -0.222],
        [l + (left === -bound ? delta : 0), -0.222],
      ]
      m.at(0, 0, z, [-Math.PI / 2, 0, 0], () => m.panel(palette[(i * 7 + j * 4) % 5], 0, 0, -0.05, pts, 0.05))
      left = end
    }
  }
  for (let i = 0; i < 5; i++) {
    const [a, b] = floorEdge[i],
      [c, d] = floorEdge[i + 1]
    const length = Math.hypot(c - a, d - b)
    m.at((a + c) / 2, 0, -(b + d) / 2, [0, Math.atan2(d - b, c - a), 0], () => {
      m.box(blue, 0, -0.17, 0, length, 0.49, 0.23, 0.04)
      m.box(gold, 0, 0.082, 0.076, length, 0.026, 0.054)
      m.box(bronze, 0, -0.29, 0.12, length, 0.046, 0.026)
    })
    if (i < 4) m.post(gold, c, 0.067, -d, 0.22, 0.21, 0.01, 4)
  }
  m.box(blue, 0, -0.125, 4.77, 2.55, 0.32, 0.61, 0.045)
  m.box(gold, 0, 0.047, 4.99, 2.46, 0.026, 0.035)
}

function lancet(w, h) {
  const peak = h - 1.12 * w
  const side = sequence(13, (i) => {
    const a = i / 12
    return [w * (1 - a * a), peak + w * (1.56 * a - 0.44 * a * a)]
  })
  return [
    [-w, 0],
    [w, 0],
    ...side,
    ...side
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ]
}

function glass(m, w, h) {
  m.panel(trim, 0, 0, 0, lancet(w + 0.19, h + 0.28), 0.1, 0.035)
  m.panel(gold, 0, 0, 0.14, lancet(w + 0.09, h + 0.13), 0.025)
  m.panel(ink, 0, 0, 0.17, lancet(w + 0.06, h + 0.09), 0.08)
  m.panel(0x114486, 0, 0, 0.257, lancet(w, h))
  for (const side of [-1, 1]) {
    m.box(ink, side * w * 0.366, h * 0.28, 0.32, 0.058 * w, h * 0.56, 0.12, 0.012)
    const x = side * w * 0.45
    for (const sign of [-1, 1]) {
      m.curve(ink, 0.041 * w, [
        [x + sign * w * (sign === side ? 0.55 : 0.45), sign === side ? h * 0.44 : h * 0.55, 0.34],
        [x + sign * w * 0.36, h * 0.645, 0.34],
        [x, h * 0.785, 0.34],
      ])
    }
  }

  for (const [x, y, r] of [
    [0, 0.803, 0.217],
    [-0.45, 0.645, 0.252],
    [0.45, 0.645, 0.252],
  ]) {
    m.orb(ink, w * x, h * y, 0.365, r * w * 1.29, r * w * 1.37, 0.06)
    for (let j = 0; j < 4; j++) {
      const a = (j * tau) / 4
      m.orb(
        0x6fe8fa,
        x * w + Math.cos(a) * w * r * 0.52,
        h * y + Math.sin(a) * w * r * 0.55,
        0.425,
        w * r * 0.5,
        w * r * 0.62,
        0.026,
      )
    }
  }
  m.box(blue, 0, 0.01, 0.25, w * 2 + 0.46, 0.18, 0.54, 0.035)
}

export function windows(m) {
  glass(m, 1.77, 4.65)
  m.orb((v) => (v.y > 0.38 ? 0xfffee7 : 0x91e6fb), 0, 2.24, 0.28, 1.16, 1.18, 0.024, 36)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      m.orb(
        i % 2 ? 0x4589bc : 0x4da6cb,
        side * (1.45 - i * 0.29),
        0.32 - i * 0.08,
        0.309,
        0.32,
        0.28 - i * 0.05,
        0.012,
      )
    }
    m.star(1.32 * side, 1.58, 0.33, 0.13, 0xffedab)
    m.star(0.88 * side, 1.06, 0.33, 0.055)
    for (let i = 0; i < 11; i++) {
      m.star(side * (1.04 + 0.51 * Math.cos(i * 6.88)), 0.72 + 0.265 * i, 0.331, 0.016 + 0.012 * (i % 3))
    }
    m.at(5.7 * side, -0.08, 3.97, [0, (-side * Math.PI) / 2, 0], () => glass(m, 1.06, 2.68))
  }
}

function crown(m) {
  // The two curved scallops above the bookcase and fireplace meet at the ridge.
  const pts = [
    [0, 6.6],
    [1.96, 4.91],
    [2.41, 4.68],
    [2.94, 4.61],
    [3.37, 4.82],
    [3.66, 5.18],
    [3.99, 4.76],
    [4.35, 4.54],
    [5.8, 4.08],
  ]
  const roof = [
    ...pts
      .slice(1)
      .reverse()
      .map(([x, y]) => [-x, y]),
    ...pts,
  ]
  const wall = [[-5.8, 0.01], ...roof, [5.8, 0.01]]
  m.panel(0x25223e, 0, 0, -4.92, wall, 0.32, 0.04)
  for (const [y, z, depth, c] of [
    [0, -4.8, 0.32, trim],
    [-0.21, -4.48, 0.08, gold],
  ]) {
    const width = y ? 0.038 : 0.26
    m.panel(
      c,
      0,
      y,
      z,
      [
        ...roof,
        ...roof
          .slice()
          .reverse()
          .map(([x, h]) => [x, h - width]),
      ],
      depth,
    )
  }
  crownDetails(m)
}

function crownDetails(m) {
  for (const side of [-1, 1]) {
    m.star(2.88 * side, 4.03, -4.4, 0.315)
    m.star(1.41 * side, 4.55, -4.4, 0.135)
    m.curve(
      bronze,
      0.046,
      [
        [1.89 * side, 3.18, -4.47],
        [2.17 * side, 3.77, -4.47],
        [2.86 * side, 4.36, -4.47],
        [3.67 * side, 4.73, -4.47],
        [4.03 * side, 4.22, -4.47],
        [4.52 * side, 3.89, -4.47],
        [5.65 * side, 3.73, -4.47],
      ],
      24,
    )
    m.box(blue, side * 2, 0.235, -4.46, 3.85, 0.46, 0.19, 0.04)
  }
  const crescent = sequence(24, (i) => {
    const angle = (0.44 + (i * 1.38) / 23) * Math.PI
    return [0.57 * Math.cos(angle), 0.57 * Math.sin(angle)]
  })
  const inner = sequence(18, (i) => {
    const angle = (-0.5 - (i * 0.88) / 17) * Math.PI
    return [0.44 + 0.486 * Math.cos(angle), 0.189 + 0.486 * Math.sin(angle)]
  })
  m.panel(0xffeacc, 0, 5.62, -4.36, [...crescent, ...inner.slice(1, -1)], 0.09)
  m.star(0.23, 5.63, -4.21, 0.268)
}

export function walls(m) {
  crown(m)
  for (const side of [-1, 1]) {
    const x = side * 5.8
    m.at(x, 0, 0, [0, (-side * Math.PI) / 2, 0], () => {
      const outline = [
        [-4.66, 0],
        [-4.66, 4.06],
        [0, 3.28],
        [2.65, 2.28],
        [2.65, 0],
      ]
      m.panel(midnight, 0, 0, -0.14, side === -1 ? outline.map(([a, b]) => [-a, b]) : outline, 0.24)
      m.box(blue, -side * 0.88, 0.28, 0, 7.15, 0.54, 0.26, 0.04)
      m.box(bronze, -side * 0.88, 0.55, 0, 7.15, 0.045, 0.28)
    })
    m.box(blue, x, -0.103, 2.927, 0.24, 0.36, 0.722)
    m.box(gold, x, 0.085, 2.927, 0.156, 0.034, 0.722)
    m.curve(
      trim,
      0.092,
      [
        [x, 4.06, -4.6],
        [x, 3.28, 0],
        [x, 2.28, 2.65],
      ],
      2,
      6,
    )
    m.curve(
      gold,
      0.031,
      [
        [x - side * 0.103, 4.06, -4.6],
        [x - side * 0.103, 3.28, 0],
        [x - side * 0.103, 2.28, 2.65],
      ],
      2,
      6,
    )
    for (const [z, h] of [
      [-4.5, 4.24],
      [-1.88, 3.69],
      [2.57, 2.32],
    ]) {
      m.box(blue, x, h * 0.5, z, 0.34, h, 0.4, 0.045)
      m.box(bronze, x, h * 0.5, z + 0.21, 0.075, h, 0.032)
      m.post(gold, x, h, z, 0.295, 0.16, 0.28, 4)
      m.post(blue, x, h + 0.26, z, 0.27, 0.44, 0.094, 6)
      m.post(gold, x, h + 0.55, z, 0.19, 0.16, 0.14, 6)
      m.post(gold, x, h + 0.79, z, 0.14, 0.34, 0.001, 6)
    }
  }
}
