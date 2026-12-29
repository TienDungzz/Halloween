import {
  clearLine,
  distance,
  insideRoom,
  route,
  spawn,
  targets,
  walkable,
  type TargetId,
  type Point,
} from './layout'

const axes: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
}

// Scan both edges along the face of the obstacle. Only use a side that
// can be reached without crossing another object and has space ahead.
function slide(p: Point, dx: number, dz: number, step: number) {
  if (!insideRoom(p.x + dx * step, p.z + dz * step)) return false
  let best = Infinity
  let offset = 0
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 80; i++) {
      const shift = i * 0.05 * side
      const x = p.x + shift * dz
      const z = p.z - shift * dx
      if (!walkable(x, z)) break
      if (!walkable(x + dx * 0.3, z + dz * 0.3)) continue
      const cost = Math.abs(shift) + 0.04 * Math.hypot(x, z)
      if (cost < best) {
        best = cost
        offset = side * Math.min(step, Math.abs(shift))
      }
      break
    }
  }
  if (!offset) return false
  p.x += offset * dz
  p.z -= offset * dx
  return true
}

export class Motion {
  position = { ...spawn }
  private keys = new Set<string>()
  private path: Point[] = []
  private target?: TargetId

  stop() {
    this.keys.clear()
    this.path = []
    this.target = undefined
  }

  key(code: string, pressed: boolean) {
    if (!Object.hasOwn(axes, code)) return false
    if (pressed) {
      this.path = []
      this.target = undefined
      this.keys.add(code)
    } else this.keys.delete(code)
    return true
  }

  near(id: TargetId) {
    const goal = targets[id].approach
    return distance(this.position, goal) <= 1.42 && clearLine(this.position, goal)
  }

  go(point: Point, id?: TargetId) {
    this.stop()
    this.path = route(this.position, point)
    this.target = id
  }

  update(dt: number): TargetId | undefined {
    // Keep collision checks small even if a mobile frame takes over 60 ms.
    let time = Math.min(dt, 0.25)
    while (time > 1e-8 && (this.keys.size || this.path.length)) {
      const slice = Math.min(time, 0.04)
      const arrived = this.advance(slice * 4.6)
      if (arrived) return arrived
      time -= slice
    }
  }

  private steer(step: number) {
    let x = 0,
      z = 0
    for (const code of this.keys) {
      x += axes[code][0]
      z += axes[code][1]
    }
    x = Math.sign(x)
    z = Math.sign(z)
    const p = this.position
    const amount = step / (Math.hypot(x, z) || 1)
    const moveX = x && walkable(p.x + x * amount, p.z)
    if (moveX) p.x += x * amount
    const moveZ = z && walkable(p.x, p.z + z * amount)
    if (moveZ) p.z += z * amount
    if (moveX || moveZ || (x && z)) return
    if (x && slide(p, x, 0, step)) return
    if (z) slide(p, 0, z, step)
  }

  private advance(step: number): TargetId | undefined {
    if (this.keys.size) {
      this.steer(step)
      return
    }
    const p = this.position
    const next = this.path[0]
    if (!next) return
    const d = distance(p, next)
    if (d > step) {
      p.x += ((next.x - p.x) * step) / d
      p.z += ((next.z - p.z) * step) / d
    } else {
      p.x = next.x
      p.z = next.z
      this.path.shift()
      if (!this.path.length) return this.target
    }
  }
}
