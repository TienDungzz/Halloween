import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { spawn, type Point } from './layout'

const look = new Vector3()
const { lerp, smoothstep, radToDeg } = MathUtils

// Move out from the moonlit glass, find the ghost, then crane up to the play view.
export function placeCamera(camera: PerspectiveCamera, p: Point, progress: number, reveal = 0) {
  const t = smoothstep(progress, 0.06, 1)
  const followX = 0.045 * p.x
  const followZ = 0.06 * p.z
  const arc = 16 * t * t * (1 - t) * (1 - t)
  const settle = smoothstep(t, 0.49, 1)
  const find = smoothstep(t, 0, 0.6)
  camera.position.set(followX * t + 1.1 * arc, lerp(3.36, 17.68, t * t), lerp(1.4, 20 + followZ, t))
  look.set(
    lerp(followX, p.x * 0.75, arc),
    lerp(lerp(3.36, 2.58, find), 2.68, settle),
    lerp(lerp(-4.1, p.z * 0.13, find), followZ, settle),
  )
  camera.lookAt(look)
  if (reveal > 0) {
    const pullback = 1 + 0.13 * smoothstep(reveal, 0.06, 1)
    camera.position.sub(look).multiplyScalar(pullback).add(look)
  }
  // Fit the arch on narrow phones and preserve the original room framing at handoff.
  const start = Math.max(6.95, 5.35 / camera.aspect) / 11
  const end = Math.max(12.35, 13.7 / camera.aspect) / 50
  const fov = radToDeg(2 * Math.atan(lerp(start, end, t)))
  if (camera.fov !== fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
}

export function arrivalPosition(end: Point, progress: number): Point {
  if (progress >= 1) return end
  const t = smoothstep(progress, 0.38, 0.84)
  return { x: lerp(spawn.x, end.x, t), z: lerp(spawn.z, end.z, t) }
}
