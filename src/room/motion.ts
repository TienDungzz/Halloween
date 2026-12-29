import {
  clearLine,
  distance,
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
    const p = this.position
    const step = Math.min(dt, 0.06) * 4.6
    if (this.keys.size) {
      let x = 0,
        z = 0
      for (const code of this.keys) {
        x += axes[code][0]
        z += axes[code][1]
      }
      const amount = step / (Math.hypot(x, z) || 1)
      if (walkable(p.x + x * amount, p.z)) p.x += x * amount
      if (walkable(p.x, p.z + z * amount)) p.z += z * amount
    }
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
