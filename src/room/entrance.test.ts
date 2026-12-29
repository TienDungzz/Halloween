import { PerspectiveCamera, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { messageIds } from '../ecard/card'
import { sampleCards } from '../ecard/samples'
import { arrivalPosition, placeCamera } from './camera'
import { Entrance, entranceSeconds, firstStop, indoorOnlySeconds } from './entrance'
import { spawn, walkable } from './layout'
import { Motion } from './motion'

test.each([entranceSeconds, indoorOnlySeconds])(
  'the %s second intro waits indefinitely for input',
  (duration) => {
    const intro = new Entrance()
    expect(intro.advance(60, duration)).toBe(0)
    expect(intro.waiting).toBe(true)
    intro.begin()
    expect(intro.advance(duration / 4, duration)).toBeCloseTo(0.25)
    intro.begin()
    expect(intro.advance(duration / 4, duration)).toBeCloseTo(0.5)
  },
)

test('the opening advances by visible time and stops at the exploration view', () => {
  const intro = new Entrance()
  intro.begin()
  expect(intro.advance(0)).toBe(0)
  for (let i = 0; i < 35; i++) intro.advance(entranceSeconds / 70)
  expect(intro.advance(0)).toBeCloseTo(0.5)
  expect(intro.advance(entranceSeconds)).toBe(1)
  expect(intro.advance(1)).toBe(1)
})

test.each([0, 1.5])('skipping at %s seconds is immediate and permanent', (time) => {
  const intro = new Entrance()
  if (time) intro.begin()
  intro.advance(time)
  intro.finish()
  expect(intro.waiting).toBe(false)
  expect(intro.advance(0)).toBe(1)
  expect(intro.advance(0.1)).toBe(1)
})

test('the first action is the letter without a pumpkin message, otherwise the pumpkin', () => {
  for (const n of [3, 5, 6] as const) {
    const motion = new Motion()
    motion.position = firstStop(sampleCards[n].messages.map(({ id }) => id))
    expect(motion.near(n === 3 ? 'letter' : 'pumpkin')).toBe(true)
  }
})

test('every valid selection has a clear glide to an active message', () => {
  for (let mask = 1; mask < 2 ** messageIds.length; mask++) {
    const ids = messageIds.filter((_, i) => mask & (1 << i))
    if (ids.length < 3) continue
    const end = firstStop(ids)
    const motion = new Motion()
    expect(arrivalPosition(end, 0)).toEqual(spawn)
    for (let i = 0; i <= 60; i++) {
      motion.position = arrivalPosition(end, i / 60)
      expect(walkable(motion.position.x, motion.position.z)).toBe(true)
    }
    expect(ids.some((id) => motion.near(id))).toBe(true)
  }
})

test.each([390 / 734, 844 / 390, 960 / 520])('window and player stay framed at aspect %f', (aspect) => {
  const camera = new PerspectiveCamera(27, aspect, 0.1, 120)
  const end = firstStop(['letter', 'book', 'candles'])
  for (let i = 0; i <= 100; i++) {
    const p = arrivalPosition(end, i / 100)
    placeCamera(camera, p, i / 100)
    camera.updateMatrixWorld()
    const roof = new Vector3(0, 6.65, -4.84).project(camera)
    expect(Math.abs(roof.y)).toBeLessThan(1)
    if (i === 0) {
      for (const side of [-1, 1]) {
        const jamb = new Vector3(side * 2.12, 0.45, -4).project(camera)
        expect(Math.max(Math.abs(jamb.x), Math.abs(jamb.y))).toBeLessThan(1)
      }
    }
    if (i >= 60) {
      const player = new Vector3(p.x, 1, p.z).project(camera)
      expect(Math.max(Math.abs(player.x), Math.abs(player.y))).toBeLessThan(0.9)
    }
  }
  expect(camera.position.y).toBeCloseTo(17.68)
  expect(camera.position.z).toBeCloseTo(20 + end.z * 0.06)
  expect(camera.position.x).toBeCloseTo(end.x * 0.045)
})
