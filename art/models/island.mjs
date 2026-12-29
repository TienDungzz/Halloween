import { DodecahedronGeometry, TorusGeometry } from 'three'
import { gold, bronze, tau } from './geometry.mjs'
import { pumpkin } from './keepsakes.mjs'

function rocks(m) {
  const stone = (x, y, z, r, h, c) =>
    m.add(new DodecahedronGeometry(1, 0).scale(r, h, r).rotateY(x), c, x, Math.min(y, -h), z)
  stone(0, -1.96, 0, 3.14, 1.96, 0x885061)
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18,
      h = 0.84 + 0.65 * Math.cos(i * 4) ** 2
    stone(3.21 * Math.cos(a), -0.77, 2.41 * Math.sin(a), 1.22, h, i % 2 ? 0x76405a : 0x986065)
    if (i % 3 === 1)
      stone(3.51 * Math.cos(a), -2.47 + 0.53 * Math.sin(i), 2.59 * Math.sin(a), 0.233, 0.263, 0xb27764)
    if (i % 2 === 1) stone(1.68 * Math.cos(a), -1.81, 1.61 * Math.sin(a), 1.03, 1.2, 0x824858)
  }
  m.orb(0x9b714e, 0, -0.46, 0, 4.72, 0.635, 3.94, 48)
  m.orb(0x85983c, 0, -0.172, 0, 4.65, 0.281, 3.91, 48)
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72
    m.orb(
      i % 3 ? 0x92a335 : 0xa9ae47,
      4.47 * Math.cos(a),
      -0.146,
      3.73 * Math.sin(a),
      0.24,
      0.135 + 0.065 * Math.sin(i * 12),
      0.24,
      7,
    )
  }
  for (let i = 0; i < 8; i++) {
    const x = 2.69 + 0.14 * Math.sin(i * 1.1)
    m.at(x, -0.18 - i * 0.156, 3.17 - i * 0.07, [0.17, 0, i % 2 ? 0.87 : -0.87], () =>
      m.orb(i % 2 ? 0x648e38 : 0x8fb746, 0, 0, 0, 0.125, 0.22, 0.076),
    )
  }
}

function garden(m) {
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const x = sign * (1.39 + 0.16 * i)
      m.at(x, 0.2, 1.08 - 0.018 * (i - 8) ** 2, [0.24 * Math.sin(i), 0, 0.8 * Math.cos(i * 4)], () => {
        m.orb(i % 3 ? 0x5c8239 : 0x9fb642, 0, 0.09, 0, 0.168, 0.23 + 0.195 * Math.sin(i * 13) ** 2, 0.156)
      })
    }
  }
  m.post(0xc3754b, 0, 0.063, 0.105, 1.18, 0.17, 1.16, 36)
  m.post(0xf7a260, 0, 0.169, 0.067, 1.04, 0.084, 1.03, 36)
  for (const [x, z] of [
    [0.22, 1.47],
    [0.425, 2.14],
    [0.14, 2.78],
    [-0.36, 3.37],
  ]) {
    m.orb(0xc39998, x, 0.099, z, 0.459, 0.069, 0.318, 17)
  }
  m.at(-2.18, 0.113, 1.84, [0, 0.15, 0], () => pumpkin(m))
  m.at(-3.13, 0.108, 0.97, [0, 0.04, 0.39], () => {
    m.post(0x96552e, 0, 1.39, 0, 0.095, 2.97)
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14
      m.curve(
        i % 2 ? 0xe99a43 : 0xf5bb62,
        0.087,
        [
          [0.33 * Math.cos(a), 0, 0.33 * Math.sin(a)],
          [0.109 * Math.cos(a), 1, 0.109 * Math.sin(a)],
          [0.441 * Math.cos(a), 2.42, 0.441 * Math.sin(a)],
        ],
        6,
      )
    }
    for (const y of [1, 1.14]) m.post(bronze, 0, y, 0, 0.239, 0.141)
  })
}

function alchemy(m) {
  const iron = 0x36273e
  for (const side of [-1, 1]) {
    m.orb(iron, side * 0.342, 0.163, 0.21, 0.081, 0.18, 0.08)
    m.add(new TorusGeometry(0.135, 0.028, 6, 16).rotateY(side * 0.43), gold, side * 0.59, 0.673, 0.295)
  }
  m.orb(iron, 0, 0.557, 0, 0.665, 0.464, 0.665, 22)
  m.post(iron, 0, 0.881, 0, 0.475, 0.163, 0.57, 24)
  m.add(new TorusGeometry(0.557, 0.069, 7, 24).rotateX(Math.PI / 2), 0x635168, 0, 0.98, 0)
  m.orb(0xf94ffe, 0, 1, 0, 0.495, 0.075, 0.495, 20)
  for (let i = 0; i < 6; i++)
    m.orb(
      0xea69ff,
      0.246 * Math.cos(i * 3.98),
      1.039 + 0.127 * i,
      0.134 * Math.sin(i * 4),
      0.052 + 0.073 * Math.sin(i) ** 2,
    )
}

function books(m) {
  for (const [j, c] of [0x572481, 0xa22053].entries()) {
    m.at(0, 0.18 + j * 0.296, 0, [0, j ? 0.12 : -0.21, 0], () => {
      m.box(0xffd493, 0.063, 0, 0, 1.04, 0.232, 0.77, 0.043)
      for (const y of [-0.127, 0.127]) m.box(c, 0, y, 0, 1.25, 0.05, 0.856, 0.02)
      m.box(c, -0.524, 0, 0, 0.257, 0.296, 0.86, 0.072)
      for (const z of [-0.28, 0.28]) m.box(gold, -0.552, 0, z, 0.231, 0.32, 0.067, 0.026)
    })
  }
  m.orb(0x7c18a2, 0, 1.04, 0, 0.378, 0.416, 0.378, 22)
  m.post(0xad4ec7, 0, 1.41, 0, 0.122, 0.373, 0.133)
  m.post(0xffb453, 0, 1.625, 0, 0.123, 0.184, 0.16)
  m.post(0xeb86fb, 0, 1.532, 0, 0.17, 0.089)
  m.star(0, 1.06, 0.389, 0.124)
  m.orb(0xfac5ff, -0.147, 1.26, 0.296, 0.05, 0.091, 0.027)
}

export function island(m) {
  rocks(m)
  garden(m)
  m.at(2, 0.108, 1.838, [0, -0.21, 0], () => alchemy(m))
  m.at(3.418, 0.089, 0.908, [0, -0.52, 0], () => books(m))
}
