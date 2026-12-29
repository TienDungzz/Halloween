import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  LinearSRGBColorSpace,
  Mesh,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  type Material,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Bake the static blockout into one draw call. Colors are authored in display space.
export class Shapes {
  private parts: BufferGeometry[] = []

  add(geometry: BufferGeometry, color: number, x: number, y: number, z: number) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.translate(x, y, z)
    g.deleteAttribute('uv')
    g.computeVertexNormals()
    const tint = new Color().setHex(color, LinearSRGBColorSpace)
    const rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i)
    g.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    this.parts.push(g)
  }

  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) {
    this.add(new BoxGeometry(w, h, d).rotateY(yaw), c, x, y, z)
  }

  ball(c: number, x: number, y: number, z: number, w: number, h = w, d = w) {
    this.add(new SphereGeometry(1, 12, 8).scale(w, h, d), c, x, y, z)
  }

  post(c: number, x: number, y: number, z: number, r: number, h: number, top = r, sides = 12) {
    this.add(new CylinderGeometry(top, r, h, sides), c, x, y, z)
  }

  panel(c: number, x: number, y: number, z: number, pts: number[][], flat = false) {
    const shape = new Shape()
    shape.moveTo(pts[0][0], pts[0][1])
    for (const [px, py] of pts.slice(1)) shape.lineTo(px, py)
    const g = new ShapeGeometry(shape)
    if (flat) g.rotateX(-Math.PI / 2)
    this.add(g, c, x, y, z)
  }

  star(x: number, y: number, z: number, size: number, flat = false) {
    const pts = Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8
      const r = size * (i % 2 ? 0.23 : i % 4 ? 0.56 : 1)
      return [r * Math.cos(a), r * Math.sin(a)]
    })
    this.panel(0xffcf73, x, y, z, pts, flat)
  }

  mesh(material: Material) {
    const geometry = mergeGeometries(this.parts)
    this.parts = []
    return new Mesh(geometry, material)
  }
}
