import { TorusGeometry, IcosahedronGeometry } from 'three'
import { gold, wood, bronze, midnight, circle, sequence, tau } from './geometry.mjs'

const plum = 0x44283e
function ivy(m, x, y, z, length) {
  const stem = sequence(length, (i) => [x + 0.105 * Math.sin(i), y - i * 0.175, z + 0.04 * Math.cos(i)])
  m.curve(0x305644, 0.025, stem, length * 2, 4)
  stem.forEach(([a, b, c], i) => {
    const side = i % 2 ? 1 : -1
    const g = i % 3 === 0 ? 0x7bb351 : 0x438260
    m.at(a, b, c + 0.045, [0, 0, side * (0.49 + i * 0.042)], () => {
      m.panel(
        g,
        0,
        0,
        0,
        [
          [0, 0],
          [0.095, 0.044],
          [0.17, -0.065],
          [0.135, -0.18],
          [0, -0.35],
          [-0.14, -0.16],
          [-0.15, -0.025],
          [-0.085, 0.026],
        ],
        0.035,
      )
      m.panel(0xa6c461, 0, 0, 0.041, [
        [-0.012, 0],
        [0.018, -0.005],
        [0, -0.29],
      ])
    })
  })
}

function orrery(m, x, y, z, r) {
  m.post(bronze, x, y + 0.06, z, r * 0.61, 0.12, r * 0.38)
  m.post(gold, x, y + 0.13, z, r * 0.33, 0.08, r * 0.14)
  for (const [ax, ay, az] of [
    [0, 0, 0],
    [0, 1.22, -0.35],
    [1.24, 0, 0.43],
  ]) {
    m.add(new TorusGeometry(r, 0.022, 5, 22).rotateX(ax).rotateY(ay).rotateZ(az), gold, x, y + r + 0.16, z)
  }
  m.orb(gold, x, y + r + 0.16, z, r * 0.22)
}

function volumes(m) {
  const palette = [0x364e7a, 0x9b3960, 0x396482, 0x634494, 0xb36142, 0x763169]
  for (const [row, start, count] of [
    [1.98, -1.06, 9],
    [2.83, -1.06, 4],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = start + 0.116 + i * 0.236,
        height = 0.52 + 0.168 * Math.abs(Math.sin(2 * i + row))
      m.box(palette[(i + Math.floor(row * 3)) % 6], x, row + height / 2, 0.065, 0.22, height, 0.62, 0.026)
      for (const y of [row + 0.083, row + height - 0.082]) m.box(gold, x, y, 0.376, 0.198, 0.027, 0.012)
    }
  }
  orrery(m, 0.48, 2.84, 0.04, 0.29)
}

export function shelf(m) {
  m.box(plum, 0, 1.87, -0.405, 2.55, 3.56, 0.21, 0.037)
  for (const side of [-1, 1]) {
    m.box(wood, side * 1.214, 1.86, 0, 0.155, 3.61, 1.06, 0.035)
    m.box(bronze, side * 1.21, 1.83, 0.536, 0.045, 3.56, 0.023)
    m.box(0x663444, side * 0.549, 0.507, 0.26, 1.08, 0.7, 0.47, 0.05)
    m.box(plum, side * 0.549, 0.51, 0.505, 0.91, 0.49, 0.021)
    m.orb(gold, side * 0.16, 0.51, 0.57, 0.047)
  }
  for (const y of [0.12, 0.94, 1.9, 2.75, 3.65]) {
    m.box(wood, 0, y, 0, 2.65, 0.135, 1.1, 0.028)
    m.box(gold, 0, y + 0.04, 0.555, 2.59, 0.024, 0.013)
  }
  const roof = [
    [-1.32, 0],
    [0, 0.95],
    [1.32, 0],
    [1.32, -0.42],
    [0.9, -0.065],
    [0.42, 0.01],
    [0, -0.3],
    [-0.42, 0.01],
    [-0.9, -0.065],
    [-1.32, -0.42],
  ]
  m.panel(wood, 0, 3.7, -0.48, roof, 1, 0.024)
  m.curve(
    gold,
    0.034,
    [
      [-1.32, 3.72, 0.56],
      [0, 4.67, 0.56],
      [1.32, 3.72, 0.56],
    ],
    2,
  )
  m.star(0, 4.05, 0.565, 0.25)
  for (const side of [-1, 1]) {
    m.curve(bronze, 0.027, [
      [0, 3.46, 0.56],
      [side * 0.38, 3.73, 0.56],
      [side * 0.85, 3.694, 0.56],
      [side * 1.28, 3.31, 0.56],
    ])
  }
  volumes(m)
  ivy(m, -1.23, 3.85, 0.62, 13)
}

export function book(m) {
  for (const side of [-1, 1]) {
    m.at(0, 0, 0, [-0.33, -side * 0.24, 0], () => {
      m.box(0x96344c, side * 0.386, 0, 0, 0.78, 0.82, 0.11, 0.03)
      m.box(gold, side * 0.378, 0, 0.057, 0.735, 0.77, 0.038)
      m.box(0xffe1b8, side * 0.36, 0, 0.099, 0.696, 0.735, 0.087, 0.02)
      if (side === 1) m.star(0.37, 0.005, 0.15, 0.245, bronze)
      else {
        m.panel(0x88517a, -0.39, 0, 0.152, circle(20, 0.2))
        m.panel(0xffe1b8, -0.315, 0.055, 0.155, circle(20, 0.171))
      }
    })
  }
}

export function desk(m) {
  for (const x of [-0.83, 0.83])
    for (const z of [-0.48, 0.48]) {
      m.box(wood, x, 0.51, z, 0.146, 1, 0.15, 0.026)
      for (const y of [0.1, 0.62]) m.box(bronze, x, y, z, 0.186, 0.062, 0.187)
    }
  m.box(plum, 0, 0.88, 0, 1.9, 0.42, 1.14, 0.038)
  m.box(wood, 0, 0.91, 0.574, 1.54, 0.29, 0.055)
  m.star(0, 0.889, 0.62, 0.138)
  m.box(wood, 0, 1.115, 0, 2.06, 0.159, 1.25, 0.035)
  m.box(gold, 0, 1.2, 0, 2.035, 0.021, 1.227)
  m.box(0x9a5662, 0, 1.22, 0, 1.928, 0.021, 1.123)
  m.post(midnight, -0.08, 1.3, -0.346, 0.125, 0.16, 0.098)
  m.post(gold, -0.08, 1.403, -0.346, 0.127, 0.056)
  m.at(-0.08, 1.43, -0.35, [0, 0, 0.55], () => {
    m.panel(0xc399df, 0, 0, 0, [
      [0, 0],
      [-0.12, 0.49],
      [0, 0.91],
      [0.11, 0.58],
      [0.09, 0.38],
      [0.03, 0.34],
      [0.08, 0.31],
    ])
    m.box(0xffe1f8, 0, 0.36, 0.012, 0.022, 0.79, 0.022)
  })
}

export function stool(m) {
  for (const x of [-0.22, 0.22])
    for (const z of [-0.22, 0.22]) {
      m.post(wood, x, 0.328, z, 0.044, 0.53, 0.067)
      m.orb(gold, x, 0.089, z, 0.059)
    }
  m.post(gold, 0, 0.6, 0, 0.415, 0.108)
  m.post(0x266b88, 0, 0.724, 0, 0.415, 0.15, 0.401)
  for (let i = 0; i < 8; i++)
    m.orb(
      0x347ba4,
      0.234 * Math.cos((i * tau) / 8),
      0.797,
      0.234 * Math.sin((i * tau) / 8),
      0.16,
      0.045,
      0.16,
      7,
    )
  m.orb(0x16436c, 0, 0.79, 0, 0.11, 0.034, 0.11)
}

export function letter(m) {
  m.at(0, 0, 0, [-Math.PI / 2, 0, 0.2], () => {
    m.box(0xffd5ae, 0, 0, 0, 0.917, 0.6, 0.054, 0.018)
    m.panel(0xb97362, 0, 0, 0.028, [
      [-0.45, 0.289],
      [0.45, 0.289],
      [0, -0.18],
    ])
    m.panel(0xffebc2, 0, 0, 0.035, [
      [-0.45, 0.291],
      [0.45, 0.291],
      [0, -0.115],
    ])
    m.orb(0xad1445, 0, -0.013, 0.067, 0.122, 0.122, 0.03)
    m.star(0, -0.013, 0.098, 0.06, 0xff9161)
  })
}

export function crystal(m) {
  m.post(bronze, 0, 0.05, 0, 0.281, 0.098, 0.195)
  m.post(gold, 0, 0.2, 0, 0.12, 0.18, 0.082)
  m.post(gold, 0, 0.29, 0, 0.18, 0.105, 0.28)
  m.add(new IcosahedronGeometry(0.342, 1), (v) => (v.y > 0 ? 0x90e6fd : 0x7962b1), 0, 0.59, 0)
  m.orb(0xfef3ff, 0.1, 0.81, 0.24, 0.068)
}

export function hearth(m) {
  const stone = 0x695073
  m.box(midnight, 0, 0.8, -0.32, 2.52, 1.6, 0.43)
  m.box(stone, 0, 0.129, 0, 2.71, 0.244, 1.19, 0.046)
  for (const side of [-1, 1]) {
    const x = side * 1.015
    m.box(stone, x, 0.92, 0, 0.49, 1.44, 1.06, 0.032)
    m.box(gold, x, 0.88, 0.534, 0.315, 0.986, 0.026)
    m.box(0x4a355c, x, 0.88, 0.55, 0.251, 0.919, 0.03)
    for (const y of [0.33, 1.456]) {
      m.box(stone, x, y, 0.035, 0.56, 0.169, 1.115, 0.025)
      m.box(gold, x, y, 0.596, 0.51, 0.027, 0.02)
    }
    const arch = [
      [0, 1.65, 0.52],
      [side * 0.42, 1.4, 0.52],
      [side * 0.72, 1.07, 0.52],
      [side * 0.77, 0.3, 0.52],
    ]
    m.curve(stone, 0.119, arch)
    m.curve(
      gold,
      0.029,
      arch.map(([x, y, z]) => [x, y, z + 0.119]),
    )
  }
  m.box(stone, 0, 1.68, 0, 2.789, 0.219, 1.237, 0.048)
  m.box(gold, 0, 1.617, 0, 2.811, 0.044, 1.248)
  orrery(m, -0.762, 1.803, 0.04, 0.231)
  ivy(m, 1.239, 1.909, 0.61, 7)
}

export function fire(m) {
  m.post(wood, 0, 0.117, 0.206, 0.16, 0.216)
  for (const i of [-1, 0, 1]) {
    const x = i * 0.287,
      h = i ? 0.681 : 1.077
    m.panel(
      0xff781a,
      x,
      0,
      0.108,
      [
        [0, 0],
        [-0.256, 0.322],
        [0.05, h],
        [0.29, 0.384],
      ],
      0.11,
      0.025,
    )
    m.panel(
      0xffd751,
      x * 0.812,
      0,
      0.249,
      [
        [0, 0],
        [-0.196, 0.225],
        [0.05, h * 0.721],
        [0.158, 0.29],
      ],
      0.077,
    )
  }
  m.panel(0xfff9b3, 0, 0, 0.35, [
    [-0.188, 0.101],
    [0, 0.535],
    [0.188, 0.082],
  ])
  m.box(wood, 0, 0.045, 0.412, 0.99, 0.113, 0.131, 0.029)
}

export const candleSizes = [
  [-0.413, -0.21, 0.555],
  [-0.112, -0.147, 0.853],
  [0.225, 0.092, 0.499],
  [-0.259, 0.227, 0.369],
]
export function candles(m) {
  for (const [x, z, h] of candleSizes) {
    m.post(0xffd0a0, x, h / 2, z, 0.122, h)
    m.post(0xffe9be, x, h, z, 0.13, 0.063)
    m.orb(0xffe9be, x, h - 0.069, z + 0.112, 0.043, 0.135, 0.031)
    m.post(wood, x, h + 0.053, z, 0.021, 0.07)
  }
}

export function flames(m) {
  for (const [x, z, h] of candleSizes) {
    m.orb(0xffdc74, x, h + 0.163, z, 0.067, 0.117, 0.068)
    m.post(0xffcd56, x, h + 0.272, z, 0.068, 0.188, 0)
  }
}

export function painting(m) {
  m.box(wood, 0, 0, 0, 1.833, 1.962, 0.126, 0.031)
  m.box(gold, 0, 0, 0.066, 1.77, 1.9, 0.046, 0.01)
  m.box(0x8863b2, 0, 0, 0.109, 1.61, 1.741, 0.048)
  m.panel(0xffdda4, -0.374, 0.413, 0.14, circle(22, 0.227))
  for (const side of [-1, 1]) {
    m.panel(0x513c88, 0, 0, 0.146, [
      [side * 0.803, 0.084],
      [-side * 0.798, -0.68],
      [-side * 0.798, -0.85],
      [side * 0.803, -0.85],
    ])
    for (const y of [-0.875, 0.875]) m.star(0.823 * side, y, 0.11, 0.129)
  }
  for (const [x, h] of [
    [-0.202, 0.428],
    [0.109, 0.753],
    [0.327, 0.49],
  ]) {
    m.box(0x201e42, x, h / 2 - 0.374, 0.16, 0.21, h, 0.023)
    m.panel(midnight, x, h - 0.374, 0.18, [
      [-0.15, 0],
      [0, 0.352],
      [0.14, 0],
    ])
    m.box(gold, x, h - 0.486, 0.187, 0.044, 0.105, 0.02)
  }
  m.panel(midnight, 0, 0, 0.199, [
    [-0.802, -0.86],
    [-0.39, -0.33],
    [0.25, -0.21],
    [0.806, -0.389],
    [0.806, -0.86],
  ])
  m.star(0, 0.964, 0.12, 0.177)
}
