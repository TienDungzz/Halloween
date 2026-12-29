import { expect, test } from 'vitest'
import { distance, insideRoom, route, spawn, targets, walkable, type TargetId } from './layout'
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
  for (let i = 0; i < 12; i++) motion.update(0.05)
  expect(motion.position.z).toBeGreaterThan(0.85)
  expect(motion.near('gift')).toBe(true)
  expect(Math.abs(motion.position.x)).toBeGreaterThan(0)
  motion.key('KeyW', false)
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

test.each([
  ['gift', 'KeyW'],
  ['pumpkin', 'KeyD'],
  ['book', 'KeyW'],
  ['crystal', 'KeyS'],
  ['letter', 'KeyA'],
  ['candles', 'KeyW'],
  ['painting', 'KeyW'],
] as const)('holding one key at %s slides out instead of freezing', (id, code) => {
  const motion = new Motion()
  motion.position = { ...targets[id].approach }
  motion.key(code, true)
  const start = { ...motion.position }
  for (let i = 0; i < 20; i++) {
    const before = { ...motion.position }
    motion.update(1 / 60)
    expect(distance(before, motion.position)).toBeGreaterThan(0.04)
    expect(distance(before, motion.position)).toBeLessThan(0.08)
    expect(walkable(motion.position.x, motion.position.z)).toBe(true)
  }
  expect(distance(start, motion.position)).toBeGreaterThan(0.9)
  motion.key(code, false)
  const stopped = { ...motion.position }
  motion.update(0.25)
  expect(motion.position).toEqual(stopped)
})

test('slow frames still cover the requested distance without jumping through furniture', () => {
  const motion = new Motion()
  motion.key('KeyW', true)
  motion.update(0.2)
  expect(motion.position.z).toBeCloseTo(spawn.z - 4.6 * 0.2)
  for (let i = 0; i < 10; i++) {
    motion.update(0.25)
    expect(walkable(motion.position.x, motion.position.z)).toBe(true)
  }
  expect(motion.position.z).toBeLessThan(-2)
})

test('the stool and desk leave no blind pocket against the left wall', () => {
  expect(walkable(-5.1, 2.7)).toBe(false)
  expect(walkable(-4.7, 2.8)).toBe(false)
})

test.each([
  ['KeyW', 0, -1],
  ['KeyA', -1, 0],
  ['KeyS', 0, 1],
  ['KeyD', 1, 0],
] as const)('%s only comes to a stop at the room boundary', (code, dx, dz) => {
  const blocked = []
  const dt = 0.04
  for (let i = -53; i <= 53; i += 2) {
    for (let j = -41; j <= 41; j += 2) {
      if (!walkable(i / 10, j / 10)) continue
      const motion = new Motion()
      const p = (motion.position = { x: i / 10, z: j / 10 })
      motion.key(code, true)
      for (let step = 0; step < 36; step++) {
        const previous = { ...p }
        motion.update(dt)
        if (!walkable(p.x, p.z)) throw new Error('Entered furniture at ' + JSON.stringify(p))
        if (distance(previous, p) > 0.001) continue
        if (insideRoom(p.x + dx * 4.6 * dt, p.z + dz * 4.6 * dt)) blocked.push(p)
        break
      }
    }
  }
  expect(blocked).toEqual([])
})
