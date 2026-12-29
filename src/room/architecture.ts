import type { Shapes } from './shapes'

const gold = 0xe19b5c
const wood = 0x362340
const navy = 0x262447
const outline = [
  [-5.8, -3.25],
  [-4.45, -4.6],
  [4.45, -4.6],
  [5.8, -3.25],
  [5.8, 4.6],
  [-5.8, 4.6],
]

function floor(s: Shapes) {
  s.panel(wood, 0, -0.06, 0, outline, true)
  for (let row = 0; row < 20; row++) {
    const z = -4.37 + row * 0.46
    const edge = Math.min(5.78, 8.83 - z)
    for (let x = -edge; x < edge;) {
      const w = Math.min(edge - x, 2.1 + Math.abs(Math.sin(row + x * 9)) * 2)
      const color = [0x845571, 0x82516c, 0x95617a, 0x855675][Math.floor(10 * w) % 4]
      s.box(color, x + w / 2, -0.03, z, w - 0.012, 0.06, 0.445)
      x += w
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = outline[i],
      b = outline[i + 1]
    const x = (a[0] + b[0]) / 2,
      z = -(a[1] + b[1]) / 2
    const width = Math.hypot(b[0] - a[0], b[1] - a[1])
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    s.box(navy, x, -0.23, z, width, 0.55, 0.25, angle)
    s.box(gold, x, 0.045, z, width, 0.04, 0.08, angle)
    s.box(0xa76348, x, -0.32, z + 0.01, width, 0.04, 0.27, angle)
  }
  s.box(wood, 0, -0.12, 4.77, 2.45, 0.27, 0.6)
  s.box(gold, 0, 0.024, 4.99, 2.4, 0.024, 0.035)
  s.post(0x302340, 0, 0.012, 0, 2.43, 0.022, 2.43, 64)
  s.post(gold, 0, 0.028, 0, 2.36, 0.015, 2.36, 64)
  s.post(0x234064, 0, 0.04, 0, 2.31, 0.016, 2.31, 64)
  for (const side of [-1, 1]) {
    s.post(gold, side * 1.29, 0.055, 0, 0.31, 0.006, 0.31, 24)
    s.post(0x234064, side * 1.18, 0.063, -0.075, 0.27, 0.006, 0.27, 24)
  }
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8
    s.star(1.93 * Math.cos(a), 0.052, 1.93 * Math.sin(a), i % 2 ? 0.09 : 0.24, true)
  }
}

function windowArch(s: Shapes) {
  const arch = [
    [-1.72, 0],
    [-1.72, 2.65],
    [-1.5, 3.35],
    [-1, 4],
    [0, 4.82],
    [1, 4],
    [1.5, 3.35],
    [1.72, 2.65],
    [1.72, 0],
  ]
  for (const [i, c] of [gold, wood, 0x315eaf].entries()) {
    s.panel(
      c,
      0,
      0.16,
      -4.43 + 0.03 * i,
      arch.map(([x, y]) => [x * (1 - i * 0.07), y * (1 - i * 0.048)]),
    )
  }
  s.ball(0xbfffff, 0, 2.31, -4.3, 1.06, 1.06, 0.025)
  for (const x of [-1, 1]) {
    s.box(navy, x * 0.63, 1.56, -4.23, 0.095, 2.85, 0.08)
    s.star(x * 1.15, 1.4, -4.28, 0.12)
    s.star(x * 1.26, 2.9, -4.28, 0.065)
    for (let i = 0; i < 3; i++)
      s.ball(0x7cabdd, x * (1.38 - i * 0.33), 0.35, -4.27, 0.32, 0.46 - i * 0.1, 0.05)
  }
  for (const [x, y, r] of [
    [0, 3.83, 0.32],
    [-0.68, 3.24, 0.39],
    [0.68, 3.24, 0.39],
  ]) {
    s.ball(navy, x, y, -4.19, r + 0.09, r + 0.09, 0.05)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      s.ball(
        0x9bf4fb,
        x + Math.cos(a) * r * 0.45,
        y + Math.sin(a) * r * 0.45,
        -4.13,
        r * 0.53,
        r * 0.53,
        0.025,
      )
    }
  }
  s.box(wood, 0, 0.15, -4.25, 3.7, 0.22, 0.38)
}

export function architecture(s: Shapes) {
  floor(s)
  s.box(navy, 0, 2, -4.63, 11.8, 4, 0.3)
  s.panel(navy, 0, 4, -4.51, [
    [-5.9, 0],
    [-3.6, 0.85],
    [-2.15, 0.58],
    [0, 2.37],
    [2.15, 0.58],
    [3.6, 0.85],
    [5.9, 0],
  ])
  windowArch(s)
  for (const side of [-1, 1]) {
    const x = side * 5.8
    s.box(navy, x, 1.15, -1.1, 0.22, 2.3, 7)
    s.box(gold, x, 2.32, -1.1, 0.25, 0.055, 7)
    for (const z of [-4.46, -2.5, -0.2, 2.36]) {
      const h = z < -4 ? 4.42 : 2.52
      s.box(0x49356c, x, h / 2, z, 0.33, h, 0.33)
      s.post(gold, x, h + 0.18, z, 0.24, 0.46, 0, 4)
    }
    const roof = [
      [0, 6.35],
      [2.15, 4.58],
      [3.6, 4.85],
      [5.86, 4],
    ]
    for (let i = 0; i < 3; i++) {
      const [a, b] = roof[i],
        [c, d] = roof[i + 1]
      const dx = c - a,
        dy = d - b
      const nx = 0.065 * Math.hypot(dx, dy)
      s.panel(gold, 0, 0, -4.42, [
        [a * side, b],
        [c * side, d],
        [c * side, d - nx],
        [a * side, b - nx],
      ])
    }
    s.star(side * 2.9, 4.12, -4.4, 0.33)
    s.star(side * 1.56, 4.42, -4.4, 0.17)
  }
  s.ball(0xffe5aa, 0, 5.42, -4.35, 0.5, 0.5, 0.04)
  s.ball(navy, 0.16, 5.57, -4.29, 0.45, 0.45, 0.03)
  s.star(0.19, 5.48, -4.22, 0.23)
}
