import { MathUtils, type PerspectiveCamera } from 'three'
import { flightSeconds, doorOpenSeconds } from './entrance'
import { spawn } from './layout'

const { smoothstep, lerp, radToDeg } = MathUtils
export const islandScale = 1.55
export const thresholdZ = 5.3

// Exterior coordinates are relative to the threshold. The room stays at its original scale.
export function flight(t: number) {
  const glide = smoothstep(t, 0.37, 2.57)
  const door = smoothstep(t, 2.53, doorOpenSeconds)
  const enter = smoothstep(t, 2.98, 4.35)
  const approach = smoothstep(t, 0.55, 2.67)
  const cross = smoothstep(t, 3.18, flightSeconds)
  const turn = smoothstep(t, 4.16, flightSeconds)
  return { glide, door, enter, approach, cross, turn }
}

export function porchCamera(camera: PerspectiveCamera, t: number) {
  const { approach, cross } = flight(t)
  const far = Math.max(15.2, 11.45 / camera.aspect) / 44
  const near = Math.max(3.65, 3.35 / camera.aspect) / 9.6
  const inside = Math.max(6.95, 5.35 / camera.aspect) / 11
  const zoom = lerp(lerp(far, near, approach), inside, cross)
  camera.fov = radToDeg(2 * Math.atan(zoom))
  camera.updateProjectionMatrix()
  const y = lerp(lerp(6.25, 1.39, approach), 1.92, cross)
  const z = lerp(lerp(21.5, 4.8, approach), 0, cross)
  camera.position.set(
    0,
    lerp((y - 0.2) * islandScale, 3.36, cross * cross),
    thresholdZ + z * islandScale - 3.9 * cross,
  )
  camera.lookAt(
    0,
    lerp(lerp(1.91, 1.22, approach) * islandScale, 3.36, cross),
    lerp(thresholdZ - 1.45, thresholdZ, approach) - 9.4 * cross,
  )
}

export function ghostFlight(t: number) {
  const { glide, enter, turn } = flight(t)
  const x =
    lerp(-1.39, 0.095, glide) +
    0.29 * Math.sin(glide * Math.PI) +
    0.018 * Math.sin(enter * Math.PI) -
    0.095 * enter
  const y =
    lerp(-0.25, 1.023, glide) + 0.57 * Math.sin(glide * Math.PI) + 0.062 * Math.sin(4 * t) * (1 - glide)
  const z = lerp(4.55, 0.58, glide)
  return {
    x: x * islandScale,
    y: lerp((y - 0.2) * islandScale, 1, enter) + 0.29 * Math.sin(enter * Math.PI),
    z: lerp(thresholdZ + z * islandScale, spawn.z, enter),
    yaw: Math.PI * (1 - turn) - 0.22 * (1 - glide),
  }
}
