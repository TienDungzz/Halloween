import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Matrix4,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export const gold = 0xf4a95f,
  bronze = 0xb06049,
  midnight = 0x26213e,
  wood = 0x6c3c49
export const tau = Math.PI * 2
export const sequence = (n, f) => Array.from({ length: n }, (_, i) => f(i))
export const circle = (n, r) => sequence(n, (i) => [r * Math.cos((tau * i) / n), r * Math.sin((tau * i) / n)])

// Model in local coordinates. Nested frames support angled furniture and its contents.
export class Model {
  parts = []
  frame = new Matrix4()

  at(x, y, z, rotation, fn) {
    const previous = this.frame
    const transform = new Matrix4().makeRotationFromEuler(new Euler(...rotation))
    this.frame = previous.clone().multiply(transform.setPosition(x, y, z))
    fn()
    this.frame = previous
  }

  add(g, c, x = 0, y = 0, z = 0) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    if (!g.attributes.normal) g.computeVertexNormals()
    const rgb = new Float32Array(g.attributes.position.count * 3)
    const shade = new Color()
    const v = new Vector3()
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i)
      shade.setHex(typeof c === 'function' ? c(v) : c).toArray(rgb, 3 * i)
    }
    g.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    this.parts.push(g.translate(x, y, z).applyMatrix4(this.frame))
  }

  box(c, x, y, z, w, h, d, bevel = 0) {
    if (!bevel) return this.add(new BoxGeometry(w, h, d), c, x, y, z)
    const a = w / 2 - bevel,
      b = h / 2 - bevel
    const points = [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ]
    this.panel(c, x, y, z - d / 2 + bevel, points, d - 2 * bevel, bevel)
  }

  orb(c, x, y, z, r, h = r, d = r, segments = 10) {
    this.add(new SphereGeometry(1, segments, 7).scale(r, h, d), c, x, y, z)
  }

  post(c, x, y, z, r, h, top = r, n = 12) {
    this.add(new CylinderGeometry(top, r, h, n), c, x, y, z)
  }

  panel(c, x, y, z, points, depth = 0, bevel = 0) {
    const shape = new Shape()
    shape.moveTo(...points[0])
    for (const pt of points.slice(1)) shape.lineTo(...pt)
    shape.closePath()
    const g = depth
      ? new ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: !!bevel,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: 1,
        })
      : new ShapeGeometry(shape)
    this.add(g, c, x, y, z)
  }

  curve(c, r, points, steps = 10, sides = 6) {
    const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    this.add(new TubeGeometry(path, steps, r, sides), c)
  }

  star(x, y, z, size, c = gold) {
    const pts = sequence(16, (i) => {
      const a = (i * tau) / 16
      const r = size * (i % 2 ? 0.19 : i % 4 ? 0.65 : 1)
      return [Math.cos(a) * r, Math.sin(a) * r]
    })
    const faces = pts.flatMap(([px, py], i) => [0, 0, size * 0.225, px, py, 0, ...pts[(i + 1) % 16], 0])
    this.add(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(faces, 3)), c, x, y, z)
  }

  geometry() {
    return mergeVertices(mergeGeometries(this.parts), 1e-5)
  }
}
