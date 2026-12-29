import { BufferGeometry, Float32BufferAttribute } from 'three'
import { gold, bronze, sequence, tau } from './geometry.mjs'

const plum = 0x583278
const honey = 0xf29344

// Cross sections of the crooked hat, rotating the last few rings along the curl.
function sweep(m, color, rings, ripple = 0) {
  const verts = [],
    faces = [],
    count = 40
  for (const [j, [y, r, x = 0, tilt = 0]] of rings.entries()) {
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count,
        u = r * Math.cos(a)
      const wave = ripple * r * (Math.cos(4 * a) + 0.32 * Math.sin(7 * a))
      verts.push(x + u * Math.cos(tilt), y + u * Math.sin(tilt) + wave, -1.72 + r * Math.sin(a) * 0.91)
      const p = j * count + i,
        q = j * count + ((i + 1) % count)
      if (j) faces.push(p - count, p, q, q, q - count, p - count)
    }
  }
  const surface = new BufferGeometry()
  surface.setAttribute('position', new Float32BufferAttribute(verts, 3))
  surface.setIndex(faces)
  surface.computeVertexNormals()
  m.add(surface, color)
}

function hat(m) {
  sweep(
    m,
    0x693594,
    [
      [4.74, 0.1],
      [4.78, 2.13],
      [4.86, 2.28],
      [4.99, 2.25],
      [5.08, 1.82],
      [5.19, 1.56],
    ],
    0.052,
  )
  sweep(m, 0x7642ac, [
    [4.89, 1.72],
    [5.35, 1.53],
    [5.86, 1.29, 0.04],
    [6.4, 1.06, 0.1, -0.13],
    [6.96, 0.87, 0.22, -0.31],
    [7.42, 0.67, 0.5, -0.6],
    [7.64, 0.51, 0.89, -1.21],
    [7.56, 0.42, 1.28, -2.13],
    [7.24, 0.35, 1.57, -2.69],
    [6.81, 0.27, 1.74, -2.84],
    [6.5, 0.21, 1.96, -2.27],
    [6.41, 0.155, 2.26, -1.46],
    [6.58, 0.124, 2.46, -0.55],
    [6.79, 0.085, 2.44, 0.58],
    [6.86, 0.058, 2.31, 1.49],
    [6.8, 0.006, 2.2, 2.7],
  ])
  sweep(
    m,
    0x49225f,
    [
      [5.04, 1.695],
      [5.19, 1.626],
      [5.31, 1.584],
    ],
    0.02,
  )
  for (const side of [-1, 1]) {
    m.at(0.03 + side * 0.76, 5.24, -0.59, [-0.37, side * 0.57, 0], () => windowPane(m, 0.34, 0.76))
  }
  for (const [x, y, z, r] of [
    [0.1, 6.25, -0.65, 0.235],
    [0.38, 6.88, -0.85, 0.2],
    [0.83, 7.32, -1.17, 0.161],
  ]) {
    m.at(x, y, z, [-0.38, 0, 0.13], () => star(m, r))
  }
}

function star(m, r) {
  const outline = sequence(10, (i) => {
    const a = (i * tau) / 10 + Math.PI / 2,
      length = i % 2 ? r * 0.48 : r
    return [length * Math.cos(a), length * Math.sin(a)]
  })
  m.panel(0xffc052, 0, 0, 0, outline, 0.055, 0.018)
}

function arch(r, h) {
  return [
    [-r, 0],
    [r, 0],
    ...sequence(25, (i) => [r * Math.cos((Math.PI * i) / 24), h + r * Math.sin((Math.PI * i) / 24)]),
  ]
}

function windowPane(m, r, h) {
  const spring = h - r
  m.panel(0xa34c30, 0, 0, -0.11, arch(r + 0.086, spring), 0.164, 0.048)
  m.panel(0xffdf75, 0, 0.02, 0.069, arch(r - 0.018, spring), 0.042, 0.018)
  m.box(0xab4b25, 0, spring * 0.83, 0.143, 2 * r, 0.066, 0.07, 0.02)
  m.box(0xab4b25, 0, h * 0.5, 0.144, 0.068, h, 0.07, 0.02)
  m.box(honey, 0, 0, 0.082, 2 * r + 0.26, 0.145, 0.236, 0.04)
}

function front(m) {
  // The two halves meet over an actual opening, leaving the way into the room clear.
  for (const s of [-1, 1]) {
    const edge = sequence(17, (i) => [
      s * 0.76 * Math.cos((i * Math.PI) / 32),
      1.55 + 0.76 * Math.sin((i * Math.PI) / 32),
    ])
    m.panel(honey, 0, 0, -0.41, [[s * 0.76, 0], ...edge, [0, 2.79], [s * 2.37, 2.79], [s * 2.37, 0]], 0.41)
    m.box(honey, s * 2.24, 1.39, -1.73, 0.72, 2.79, 3.07, 0.28)
    m.at(1.68 * s, 1.08, 0.04, [0, s * 0.05, 0], () => windowPane(m, 0.333, 1.02))
    for (let j = 0; j < 4; j++) m.box(plum, 0.89 * s, 0.194 + j * 0.3875, 0.059, 0.255, 0.38, 0.37, 0.039)
  }
  for (let i = 0; i < 11; i++) {
    const a = (i * Math.PI) / 11 + 0.009,
      b = ((i + 1) * Math.PI) / 11 - 0.009
    const pts = [
      [a, 0.789],
      [a, 0.996],
      [b, 0.996],
      [b, 0.789],
    ].map(([u, r]) => [r * Math.cos(u), r * Math.sin(u)])
    m.panel(i % 2 ? plum : 0x603889, 0, 1.55, -0.11, pts, 0.31, 0.02)
  }
  m.orb(plum, 0, 2.694, 0.14, 0.36, 0.36, 0.15, 24)
  const crescent = sequence(29, (i) => [
    0.213 * Math.cos(1.31 + (3.91 * i) / 28),
    0.213 * Math.sin(1.31 + (3.91 * i) / 28),
  ])
  const inner = sequence(22, (i) => [
    0.135 + 0.205 * Math.cos(-1.75 - (2.78 * i) / 21),
    0.01 + 0.205 * Math.sin(-1.75 - (2.78 * i) / 21),
  ])
  m.panel(gold, 0, 2.7, 0.3, [...crescent, ...inner.slice(1, -1)], 0.03)
  m.at(0.115, 2.716, 0.314, [0, 0, 0.12], () => star(m, 0.081))
}

export function cottage(m) {
  front(m)
  sweep(
    m,
    0x643479,
    [
      [2.66, 0.05],
      [2.77, 3.11],
      [2.92, 3.22],
      [3.06, 3.11],
      [3.27, 1.72],
      [3.41, 1.23],
    ],
    0.034,
  )
  sweep(m, honey, [
    [3.1, 1.7],
    [3.46, 1.55],
    [4.16, 1.41],
    [4.99, 1.51],
  ])
  for (const side of [-1, 1]) {
    m.post(plum, side * 1.075, 4.1, -0.81, 0.115, 1.76, 0.138)
  }
  m.at(0, 3.53, -0.411, [0, 0, 0], () => windowPane(m, 0.414, 1.08))
  hat(m)
  cat(m)
}

function cat(m) {
  const black = 0x2d2038
  m.at(-1.64, 2.94, 0.12, [0, 0.14, 0], () => {
    m.orb(black, 0, 0.368, 0, 0.285, 0.413, 0.272, 18)
    m.orb(black, 0, 0.788, 0.018, 0.377, 0.313, 0.31, 20)
    m.curve(black, 0.066, [
      [0, 0.1, 0],
      [-0.44, 0.136, 0],
      [-0.48, 0.433, 0.03],
      [-0.582, 0.49, 0.05],
    ])
    for (const s of [-1, 1]) {
      m.orb(black, s * 0.123, 0.077, 0.137, 0.123, 0.106, 0.17)
      m.post(black, s * 0.24, 1.034, 0, 0.172, 0.36, 0.014, 6)
      m.orb(0xffd45b, s * 0.148, 0.805, 0.305, 0.064, 0.081, 0.035)
      m.orb(black, s * 0.148, 0.805, 0.338, 0.019, 0.062, 0.01)
    }
    m.orb(0xf88784, 0, 0.718, 0.326, 0.033, 0.02, 0.024)
  })
}

// Local origin at the left hinge, latch at (1.27, .89, .20).
export function door(m) {
  m.panel(0x651529, 0.76, 0, -0.093, arch(0.759, 1.35), 0.17)
  for (let i = 0; i < 6; i++) {
    const x = i * 0.25 - 0.75
    const top = sequence(9, (j) => {
      const a = x + 0.234 - j * 0.02925
      return [a, 1.35 + Math.sqrt(0.75 ** 2 - a * a)]
    })
    m.panel(
      i % 2 ? 0xc22330 : 0xac192a,
      0.768,
      0.01,
      0.078,
      [[x, 0.01], [x + 0.234, 0.01], ...top],
      0.038,
      0.008,
    )
    for (let j = 0; j < 2; j++) {
      const u = x + 0.86 + 0.065 * j
      m.curve(
        0x901527,
        0.006,
        [
          [u, 0.07, 0.126],
          [u + 0.02, 0.45, 0.126],
          [u, 1.16, 0.126],
          [u - 0.026, 1.47, 0.126],
        ],
        6,
        4,
      )
    }
  }
  for (const h of [0.39, 1.37]) {
    m.box(gold, 0.164, h, 0.139, 0.37, 0.111, 0.047, 0.018)
    m.post(bronze, 0.033, h, 0.157, 0.045, 0.229)
    for (const x of [0.11, 0.281]) m.orb(bronze, x, h, 0.17, 0.02)
  }
  m.orb(bronze, 1.27, 0.89, 0.134, 0.159, 0.159, 0.049)
  m.orb(0xffb334, 1.27, 0.89, 0.226, 0.122, 0.122, 0.106, 20)
}
