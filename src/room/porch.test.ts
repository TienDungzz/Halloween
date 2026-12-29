import { PerspectiveCamera, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { placeCamera } from './camera'
import { entranceSeconds, flightSeconds, indoorOnlySeconds, roomProgress } from './entrance'
import { spawn } from './layout'
import { flight, ghostFlight, islandScale, porchCamera, thresholdZ } from './porch'

test('the ghost reaches the latch before crossing the open doorway', () => {
  const atDoor = ghostFlight(2.53)
  expect(flight(2.53).door).toBe(0)
  expect(atDoor.z).toBeGreaterThan(thresholdZ)
  const hand = new Vector3(atDoor.x, atDoor.y, atDoor.z)
    .sub(new Vector3(0, -0.2 * islandScale, thresholdZ))
    .divideScalar(islandScale)
    .add(new Vector3(0.34, 0.082, -0.271))
  expect(hand.distanceTo(new Vector3(0.51, 1.09, 0.226))).toBeLessThan(0.15)
  for (let t = 0; t < flightSeconds; t += 0.01) {
    const p = ghostFlight(t)
    if (p.z <= thresholdZ) expect(flight(t).door).toBeGreaterThan(0.96)
  }
  const end = ghostFlight(flightSeconds)
  expect(end.x).toBeCloseTo(spawn.x)
  expect(end.z).toBeCloseTo(spawn.z)
  expect(end.yaw).toBeCloseTo(0)
})

test('room playback starts at zero after the flight and remains continuous after disposal', () => {
  const from = flightSeconds / entranceSeconds
  expect(roomProgress(from, entranceSeconds)).toBeCloseTo(0)
  expect(roomProgress(from + 0.001, entranceSeconds)).toBeLessThan(0.005)
  expect(roomProgress((1 + from) / 2, entranceSeconds)).toBeCloseTo(0.5)
  expect(roomProgress(1, entranceSeconds)).toBe(1)
  expect(roomProgress(0.27, indoorOnlySeconds)).toBe(0.27)
})

test.each([390 / 734, 844 / 390, 960 / 520])(
  'island fits and camera matches the room at aspect %f',
  (aspect) => {
    const camera = new PerspectiveCamera(27, aspect, 0.1, 120)
    porchCamera(camera, 0)
    camera.updateMatrixWorld()
    for (const [x, y, z] of [
      [-4.72, 0, 0],
      [4.72, 0, 0],
      [0.9, 8.12, -1.7],
      [0, -3.92, 0],
    ]) {
      const v = new Vector3(x * islandScale, (y - 0.2) * islandScale, thresholdZ + z * islandScale).project(
        camera,
      )
      expect(Math.max(Math.abs(v.x), Math.abs(v.y))).toBeLessThan(1)
    }
    porchCamera(camera, flightSeconds)
    const last = camera.clone()
    placeCamera(camera, spawn, 0)
    expect(last.position.distanceTo(camera.position)).toBeCloseTo(0)
    expect(last.quaternion.angleTo(camera.quaternion)).toBeCloseTo(0)
    expect(last.fov).toBeCloseTo(camera.fov)
  },
)
