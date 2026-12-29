import { TorusGeometry, SphereGeometry } from 'three'
import { Shapes } from './shapes'
import { footprints } from './layout'

const gold = 0xffae5d
const oak = 0x663445

function shelf(s: Shapes) {
  const [x, z, w, d] = footprints.shelf
  s.box(0x371f37, x, 1.72, z - 0.35, w, 3.44, 0.3)
  for (const side of [-1, 1]) s.box(oak, x + side * 1.2, 1.72, z, 0.17, 3.44, d)
  for (const y of [0.18, 0.78, 1.96, 2.73, 3.54]) {
    s.box(oak, x, y, z, w + 0.1, 0.14, d)
    s.box(gold, x, y + 0.07, z + 0.52, w + 0.1, 0.04, 0.035)
  }
  s.box(oak, x, 0.47, z, w, 0.48, 0.9)
  s.panel(oak, x, 3.56, z + 0.45, [
    [-1.34, 0],
    [0, 0.84],
    [1.34, 0],
  ])
  s.star(x, 3.88, z + 0.5, 0.27)
  for (const y of [2.04, 2.81]) {
    for (let i = 0; i < 9; i++) {
      const color = [0xc74d57, 0x39649a, 0x984f94, 0x2e7983, 0x85436c][i % 5]
      const h = 0.45 + 0.18 * Math.abs(Math.sin(i * 4 + y))
      s.box(color, x - 1 + i * 0.246, y + h / 2, z, 0.215, h, 0.73)
      s.box(gold, x - 1 + i * 0.246, y + h - 0.1, z + 0.37, 0.214, 0.038, 0.025)
    }
  }
  for (const side of [-1, 1]) {
    s.box(0xffddad, x + side * 0.37, 1.22, z + 0.53, 0.73, 0.74, 0.12, -side * 0.22)
    s.star(x + side * 0.37, 1.24, z + 0.7, 0.2)
  }
  for (let i = 0; i < 14; i++) {
    s.ball(0x4da180, -5.13 + (i % 2) * 0.21, 3.75 - i * 0.114, -3, 0.18, 0.15, 0.125)
  }
}

function fireplace(s: Shapes) {
  const [x, z, w, d] = footprints.hearth
  s.box(0x251831, x, 0.79, z - 0.3, w, 1.57, 0.4)
  for (const side of [-1, 1]) {
    s.box(0x8c536c, x + side, 0.8, z, 0.52, 1.6, d)
    s.box(gold, x + side, 0.8, z + 0.56, 0.07, 1.58, 0.03)
    s.box(oak, x + side, 0.18, z, 0.65, 0.3, d + 0.12)
  }
  s.box(0xa46878, x, 1.55, z, w + 0.19, 0.24, d + 0.2)
  s.box(gold, x, 1.41, z, w + 0.13, 0.06, d + 0.15)
  for (const i of [-1, 0, 1]) {
    s.post(0xff6620, x + i * 0.35, 0.52, z + 0.1, 0.36, i ? 0.8 : 1.2, 0, 6)
    s.post(0xffdf65, x + i * 0.25, 0.36, z + 0.35, 0.24, i ? 0.52 : 0.79, 0, 6)
    const height = 0.55 + i * 0.16
    s.post(0xffdc9b, x + 0.64 + i * 0.33, 1.67 + height / 2, z + 0.12, 0.125, height)
    s.ball(0xffed97, x + 0.64 + i * 0.33, 1.83 + height, z + 0.12, 0.078, 0.17, 0.08)
  }
  s.box(gold, 3.53, 2.91, -4.35, 1.68, 1.99, 0.15)
  s.box(0x744897, 3.53, 2.91, -4.26, 1.5, 1.79, 0.08)
  s.ball(0xffc890, 3.25, 3.31, -4.2, 0.29, 0.29, 0.02)
  for (const x of [3.15, 3.52, 3.89]) {
    const h = x === 3.52 ? 0.99 : 0.57
    s.box(night, x, 2.04 + h / 2, -4.16, 0.37, h, 0.05)
    s.post(night, x, 2.21 + h, -4.14, 0.32, 0.5, 0, 4)
  }
}

const night = 0x211737

function desk(s: Shapes) {
  const [x, z, w, d] = footprints.desk
  for (const dx of [-0.82, 0.82])
    for (const dz of [-0.42, 0.42]) {
      s.box(oak, x + dx, 0.5, z + dz, 0.14, 1, 0.14)
      s.box(gold, x + dx, 0.14, z + dz, 0.18, 0.14, 0.18)
    }
  s.box(oak, x, 1, z, w, 0.32, d)
  s.box(gold, x, 1.09, z, w + 0.06, 0.05, d + 0.06)
  s.box(0xffe2b2, -3.98, 1.2, 1.57, 0.9, 0.07, 0.58, 0.18)
  s.post(0xdd354f, -3.98, 1.27, 1.57, 0.11, 0.05)
  s.post(gold, -4.94, 1.3, 1.32, 0.27, 0.26, 0.16)
  s.ball(0x73ccff, -4.94, 1.71, 1.32, 0.33)
  s.ball(0xd3fdff, -4.82, 1.9, 1.55, 0.065)
  const [sx, sz] = footprints.stool
  s.post(oak, sx, 0.32, sz, 0.34, 0.65, 0.27)
  s.post(gold, sx, 0.62, sz, 0.46, 0.08)
  s.post(0x347691, sx, 0.75, sz, 0.46, 0.19)
}

function pumpkin(s: Shapes) {
  const [x, z] = footprints.pumpkin
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9
    s.ball(0xff7316, x + 0.34 * Math.cos(a), 0.49, z + 0.34 * Math.sin(a), 0.28, 0.49, 0.28)
  }
  s.post(0x62804b, x, 1, z, 0.13, 0.35, 0.07)
  for (const dx of [-0.22, 0.22])
    s.panel(0xffea62, x + dx, 0.83, z + 0.53, [
      [-0.14, 0],
      [0, 0.21],
      [0.14, 0],
    ])
  s.panel(0xffe544, x, 0.55, z + 0.65, [
    [-0.32, 0.12],
    [-0.1, 0.04],
    [0, 0.1],
    [0.1, 0.04],
    [0.32, 0.12],
    [0.16, -0.04],
    [0, -0.09],
    [-0.16, -0.04],
  ])
}

function gift(s: Shapes) {
  s.box(0x842d94, 0, 0.55, 0, 1.16, 1, 1.08)
  s.box(0xaa4aba, 0, 0.99, 0, 1.24, 0.2, 1.16)
  s.box(0xff86b2, 0, 0.59, 0, 0.21, 1.06, 1.18)
  s.box(0xff86b2, 0, 0.59, 0, 1.26, 1.07, 0.21)
  for (const side of [-1, 1]) {
    const loop = new TorusGeometry(0.23, 0.059, 5, 12).scale(1, 0.67, 1).rotateZ(side * 0.5)
    s.add(loop, 0xff87bd, side * 0.218, 1.27, 0)
  }
}

export function furnish(s: Shapes) {
  shelf(s)
  fireplace(s)
  desk(s)
  pumpkin(s)
  gift(s)
}

export function ghostShape() {
  const s = new Shapes()
  const body = new SphereGeometry(0.45, 32, 20)
  const p = body.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      angle = Math.atan2(p.getZ(i), p.getX(i))
    if (y >= 0) continue
    const k = -y / 0.45
    const r = (0.45 + 0.15 * k * k) * (1 - k ** 18)
    p.setXYZ(
      i,
      r * Math.cos(angle),
      y * 1.47 + Math.cos(6 * angle) * k ** 3 * 0.087,
      r * Math.sin(angle),
    )
  }
  s.add(body, 0xfff5d8, 0, 0, 0)
  for (const side of [-1, 1]) {
    s.ball(0x291735, side * 0.145, 0.14, 0.402, 0.052, 0.094, 0.04)
    s.ball(0xffac99, side * 0.26, 0.047, 0.36, 0.065, 0.03, 0.028)
  }
  return s
}
