import { Color, ExtrudeGeometry, Shape, ShapeGeometry } from 'three'
import { circle, sequence, tau } from './geometry.mjs'

// The four panes and three quatrefoils are cut from a single frame.
function arch(x, width, spring, peak, base = 0) {
  const path = new Shape()
  const rise = peak - spring
  path.moveTo(x - width, base)
  path.lineTo(x - width, spring)
  path.bezierCurveTo(x - width, spring + rise * 0.43, x - width * 0.56, peak - rise * 0.23, x, peak)
  path.bezierCurveTo(x + width * 0.56, peak - rise * 0.23, x + width, spring + rise * 0.43, x + width, spring)
  path.lineTo(x + width, base)
  path.closePath()
  return path
}

function quatrefoil(x, y, scale) {
  const path = new Shape()
  path.moveTo(x, y + 0.48 * scale)
  for (const side of [1, -1]) {
    const s = side * scale
    path.bezierCurveTo(x + 0.13 * s, y + 0.39 * s, x + 0.23 * s, y + 0.26 * s, x + 0.16 * s, y + 0.16 * s)
    path.bezierCurveTo(x + 0.43 * s, y + 0.16 * s, x + 0.43 * s, y - 0.16 * s, x + 0.16 * s, y - 0.16 * s)
    path.bezierCurveTo(x + 0.2 * s, y - 0.27 * s, x + 0.09 * s, y - 0.39 * s, x, y - 0.48 * s)
  }
  return path
}

function rosette(m, frame, x, y, size) {
  const hole = quatrefoil(x, y, size)
  frame.holes.push(hole)
  const trim = quatrefoil(x, y, size + 0.123)
  trim.holes.push(quatrefoil(x, y, size + 0.058))
  m.add(new ShapeGeometry(trim, 7), 0x825060, 0, 0, 0.436)
  const glass = quatrefoil(x, y, size + 0.115)
  m.add(
    new ShapeGeometry(glass, 7),
    (p) => (p.y > y + 0.14 ? 0x4daba2 : p.y < y - 0.16 ? 0xa8ceca : 0xffefc2),
    0,
    0,
    0.292,
  )
}

function lancet(m, frame, x, spring, peak) {
  frame.holes.push(arch(x, 0.364, spring, peak, 0.135))
  const trim = arch(x, 0.402, spring, peak + 0.05, 0.088)
  trim.holes.push(arch(x, 0.387, spring, peak + 0.026, 0.107))
  m.add(new ShapeGeometry(trim, 10), 0x864254, 0, 0, 0.436)
}

function tracery(m) {
  const frame = arch(0, 1.76, 2.06, 4.55)
  for (const side of [-1, 1]) {
    lancet(m, frame, side * 0.42, 2.24, 2.99)
    lancet(m, frame, side * 1.26, 1.95, 2.64)
    const wedge = new Shape()
    wedge.moveTo(0.433 * side, 3.55)
    wedge.quadraticCurveTo(0.57 * side, 3.67, 0.71 * side, 3.72)
    wedge.lineTo(0.351 * side, 3.998)
    wedge.quadraticCurveTo(0.529 * side, 3.823, 0.433 * side, 3.55)
    frame.holes.push(wedge)
    m.add(new ShapeGeometry(wedge, 6), 0x168691, 0, 0, 0.301)
    rosette(m, frame, side * 0.8, 3.17, 0.93)
  }
  rosette(m, frame, 0, 3.72, 1.08)
  const moulding = new ExtrudeGeometry(frame, {
    depth: 0.087,
    bevelSegments: 1,
    bevelSize: 0.021,
    bevelThickness: 0.024,
    curveSegments: 7,
  })
  m.add(moulding, (p) => (p.z > 0.1 ? 0x281329 : 0x754458), 0, 0, 0.32)
}

function stonework(m) {
  for (const [width, peak, depth, color] of [
    [2.05, 4.86, 0.012, 0x262349],
    [1.97, 4.79, 0.068, 0x604072],
    [1.93, 4.73, 0.119, 0xe38758],
    [1.89, 4.68, 0.16, 0x372440],
    [1.81, 4.59, 0.196, 0x955063],
  ]) {
    m.panel(color, 0, 0, depth, arch(0, width, 2.06, peak).getPoints(18), 0.034, 0.012)
  }
  m.box(0x392747, 0, 0.016, 0.263, 4.2, 0.21, 0.67, 0.034)
  m.box(0xc36c51, 0, 0.048, 0.601, 4.15, 0.029, 0.018)
  for (const side of [-1, 1]) {
    const x = side * 1.903
    m.box(0x533961, x, 0.12, 0.37, 0.425, 0.325, 0.59, 0.035)
    m.box(0xd68454, x, 0.286, 0.37, 0.433, 0.052, 0.56, 0.014)
    m.box(0x30233f, x, 1.176, 0.287, 0.28, 1.756, 0.32, 0.038)
    m.box(0xb56854, x, 1.17, 0.449, 0.042, 1.74, 0.028)
    m.box(0x935062, x, 2.06, 0.282, 0.321, 0.087, 0.38, 0.014)
  }
}

function cloud(m, side, y, width, height, z, color) {
  const edge = new Shape()
  edge.moveTo(0, 0)
  edge.lineTo(0, 0.68)
  edge.bezierCurveTo(0.1, 1.2, 0.38, 1.04, 0.45, 0.58)
  edge.bezierCurveTo(0.59, 0.73, 0.72, 0.48, 0.74, 0.28)
  edge.quadraticCurveTo(0.92, 0.34, 1, 0)
  const outline = edge.getPoints(7).map(([u, v]) => [side * (1.68 - u * width), height * v])
  m.panel(color, 0, y, z, outline)
}

function moon(m) {
  // Offset the rings to give the lunar glass a few broad, irregular facets.
  const shades = [0xdcd5ae, 0xf5dbb3, 0xb6d2b6, 0x98c9b6, 0xcdd5ae]
  m.panel(0xf3d7b4, 0, 2.59, 0.251, circle(64, 1.23))
  const ring = (r, offset) =>
    sequence(16, (i) => {
      const a = (tau * (i + offset)) / 16
      const radius = r * (1 + 0.08 * Math.cos(5 * a))
      return [radius * Math.cos(a), radius * Math.sin(a)]
    })
  const outer = circle(16, 1.18)
  const middle = ring(0.84, 0.55)
  const inner = ring(0.41, -0.12)
  for (const [a, b] of [
    [outer, middle],
    [middle, inner],
  ]) {
    for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16
      m.panel(shades[(i * 7) % 5], 0, 2.59, 0.256, [a[i], a[j], b[j], b[i]])
    }
  }
  m.panel(shades[2], 0, 2.59, 0.256, inner)
}

function nightSky(m) {
  const sky = arch(0, 1.72, 2.06, 4.48)
  m.panel((p) => (p.y < 0.5 ? 0x10497b : 0x081b43), 0, 0, 0.247, sky.getPoints(16))
  moon(m)
  // Staggered cloud banks leave a clear band of sky below the moon.
  cloud(m, -1, 0.69, 1.55, 0.5, 0.26, 0x3d9abd)
  cloud(m, -1, 0.665, 1.36, 0.38, 0.267, 0x1c608e)
  cloud(m, 1, 0.38, 1.49, 0.59, 0.26, 0x419fb9)
  cloud(m, 1, 0.351, 1.34, 0.48, 0.267, 0x1b6799)
  for (const side of [-1, 1]) {
    cloud(m, side, 0.08, 1.48, 0.42, 0.275, 0x306fa8)
    cloud(m, side, 0.075, 1.11, 0.29, 0.282, 0x1d4c81)
  }
  for (const [x, y, size] of [
    [-1.37, 1.68, 0.12],
    [1.33, 1.36, 0.13],
    [0.49, 0.97, 0.074],
    [-0.38, 0.4, 0.046],
    [-1.13, 1.39, 0.04],
    [1.51, 1.86, 0.045],
  ]) {
    m.star(x, y, 0.279, size, 0xffbd63)
  }
}

export function moonWindow(m) {
  stonework(m)
  nightSky(m)
  tracery(m)
}

// Matching endpoints keep the two arcs sharp even when the crest is seen close up.
export function crescent(m) {
  const angle = (0.235 * tau) / 2
  const span = (0.34 * tau) / 2
  const radius = 0.375
  const shift = 0.237
  const arc = sequence(36, (i) => {
    const a = angle + span + ((tau - 2 * span) * i) / 35
    return [radius * Math.cos(a), radius * Math.sin(a)]
  })
  const dx = radius * Math.cos(span) - shift
  const dy = radius * Math.sin(span)
  const inner = Math.hypot(dx, dy)
  const half = Math.atan2(dy, -dx)
  const inset = sequence(36, (i) => {
    const a = angle + Math.PI - half + (2 * half * i) / 35
    return [shift * Math.cos(angle) + inner * Math.cos(a), shift * Math.sin(angle) + inner * Math.sin(a)]
  })
  const points = [...arc, ...inset.slice(1, -1).reverse()]
  m.panel(0x945876, -0.016, 5.699, -4.36, points, 0.055)
  const amber = new Color(0xe49973)
  const silver = new Color(0xded9f1)
  const pearl = new Color(0x9182b4)
  for (let i = 0; i < 35; i++) {
    const shade = i < 16 ? pearl.clone().lerp(silver, 1 - i / 16) : pearl.clone().lerp(amber, (i - 16) / 19)
    const facet = [arc[i], arc[i + 1]]
    if (i < 34) facet.push(inset[i + 1])
    if (i > 0) facet.push(inset[i])
    m.panel(shade.getHex(), -0.016, 5.699, -4.302, facet)
  }
  m.star(0.181, 5.81, -4.265, 0.19, 0xffb44d)
}
