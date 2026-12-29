import { BufferGeometry, Float32BufferAttribute } from 'three'
import { tau } from './geometry.mjs'

export function ghost(m) {
  // Contour rings flow into a scalloped hem swept to one side.
  const rings = [
    [0.005, 0.61],
    [0.19, 0.57],
    [0.33, 0.48],
    [0.405, 0.33],
    [0.438, 0.14],
    [0.45, -0.05],
    [0.485, -0.24],
    [0.555, -0.42],
    [0.625, -0.55],
    [0.62, -0.59],
    [0.565, -0.61],
    [0.27, -0.58],
    [0.005, -0.54],
  ]
  const count = 48,
    points = [],
    indices = []
  rings.forEach(([radius, y], j) => {
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        f = Math.pow(Math.max(0, 0.14 - y) / 0.75, 2)
      const r = radius * (1 + f * 0.14 * Math.sin(a * 6 - 0.65))
      points.push(r * Math.cos(a) - 0.11 * f, y + f * 0.085 * Math.cos(6 * a), r * Math.sin(a) - 0.08 * f)
      const u = j * count + i,
        v = j * count + ((i + 1) % count)
      if (j) indices.push(u - count, v - count, u, v - count, v, u)
    }
  })
  const body = new BufferGeometry()
  body.setAttribute('position', new Float32BufferAttribute(points, 3))
  body.setIndex(indices)
  body.computeVertexNormals()
  m.add(body, 0xfff4d8)
  for (const side of [-1, 1]) {
    m.orb(0x2c1933, side * 0.144, 0.21, 0.398, 0.055, 0.102, 0.035)
    m.orb(0xffefe8, side * 0.144 - 0.013, 0.247, 0.431, 0.012)
  }
}
