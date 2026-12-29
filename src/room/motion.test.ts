import { expect, test } from 'vitest'
import { distance, route, spawn, targets, walkable, type TargetId } from './layout'
import { Motion } from './motion'

const ids = Object.keys(targets) as TargetId[]

test.each(ids)('can walk to %s from the entrance and every station', (id) => {
  const end = targets[id].approach
  for (const start of [spawn, ...ids.map((key) => targets[key].approach)]) {
    const motion = new Motion()
    motion.position = { ...start }
    motion.go(end, id)
    let arrived
    for (let i = 0; i < 300 && !arrived; i++) {
      const before = { ...motion.position }
      arrived = motion.update(1 / 30)
      const { x, z } = motion.position
      expect(walkable(x, z)).toBe(true)
      expect(distance(before, motion.position)).toBeLessThan(0.16)
    }
    expect(arrived).toBe(id)
    expect(motion.near(id)).toBe(true)
    expect(motion.update(0.1)).toBeUndefined()
  }
})

test('keyboard blocks the gift, slides alongside it and stops at the wall', () => {
  const motion = new Motion()
  motion.key('KeyW', true)
  for (let i = 0; i < 30; i++) motion.update(0.05)
  expect(motion.position.z).toBeGreaterThan(0.85)
  expect(motion.near('gift')).toBe(true)
  motion.key('ArrowRight', true)
  for (let i = 0; i < 45; i++) motion.update(0.05)
  expect(motion.position.x).toBeGreaterThan(5)
  expect(walkable(motion.position.x, motion.position.z)).toBe(true)
})

test('keyboard interrupts automatic movement and stop cancels held keys', () => {
  const motion = new Motion()
  motion.go(targets.letter.approach, 'letter')
  motion.key('ArrowUp', true)
  motion.update(0.1)
  expect(motion.position.x).toBe(0)
  motion.stop()
  const stopped = { ...motion.position }
  expect(motion.update(0.1)).toBeUndefined()
  expect(motion.position).toEqual(stopped)
})

test('floor clicks route around obstacles and reject walls or occupied destinations', () => {
  expect(route(spawn, { x: 0, z: -3 }).length).toBeGreaterThan(1)
  expect(route(spawn, { x: 0, z: 0 })).toEqual([])
  expect(route(spawn, { x: 5, z: 4 })).toEqual([])
  expect(route(spawn, { x: -4, z: 2.35 })).toEqual([])
})
