import { PerspectiveCamera, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { sampleCards } from '../ecard/samples'
import { createSession } from '../ecard/session'
import { placeCamera } from './camera'
import { Finale, Guidance, hintDelay, revealSeconds } from './discovery'
import { spawn, targets } from './layout'

test('the nearest unread item is suggested once after 16 seconds of exploration', () => {
  const guide = new Guidance()
  const unread = ['letter', 'candles', 'book'] as const
  expect(guide.advance(15.99, spawn, unread)).toBeUndefined()
  expect(guide.advance(0.01, spawn, unread)).toBe('letter')
  expect(guide.advance(20, targets.book.approach, unread)).toBeUndefined()
  expect(guide.target).toBe('letter')
  guide.reset()
  expect(guide.target).toBeUndefined()
  expect(guide.advance(15, spawn, ['book'])).toBeUndefined()
  expect(guide.advance(1, spawn, ['book'])).toBe('book')
})

test('the gift can be suggested after the last message, with no hints after the finale', () => {
  const guide = new Guidance()
  expect(guide.advance(hintDelay, spawn, ['gift'])).toBe('gift')
  guide.reset()
  expect(guide.advance(100, spawn, [])).toBeUndefined()
})

test.each([3, 5, 6] as const)('only the first opening after %i messages plays the finale', (size) => {
  const card = sampleCards[size]
  const session = createSession(card)
  const finale = new Finale()
  for (const { id } of card.messages) {
    expect(session.openGift()).toBeUndefined()
    session.readMessage(id)
    session.readMessage(id)
    expect(finale.advance(20, session.progress.roomLit, false)).toBe(false)
    expect(finale.progress).toBe(0)
  }
  expect(session.openGift()).toBe(card.finalWish)
  expect(finale.advance(revealSeconds / 2, session.progress.roomLit, false)).toBe(false)
  expect(finale.progress).toBeCloseTo(0.5)
  expect(finale.advance(revealSeconds, session.progress.roomLit, false)).toBe(true)
  expect(session.openGift()).toBe(card.finalWish)
  expect(finale.advance(1, session.progress.roomLit, false)).toBe(false)
  expect(finale.progress).toBe(1)
})

test.each([0, 1])('reduced motion finishes immediately even after %i second', (elapsed) => {
  const finale = new Finale()
  expect(finale.advance(elapsed, true, false)).toBe(false)
  expect(finale.advance(0, true, true)).toBe(true)
  expect(finale.progress).toBe(1)
  expect(finale.advance(1, true, true)).toBe(false)
})

test.each([390 / 720, 844 / 390, 960 / 520])(
  'the camera retreats with all items in frame at aspect %f',
  (aspect) => {
    const camera = new PerspectiveCamera(27, aspect, 0.1, 120)
    const player = targets.gift.approach
    placeCamera(camera, player, 1, 0)
    const start = camera.position.length()
    let distance = start
    for (let i = 0; i <= 20; i++) {
      placeCamera(camera, player, 1, i / 20)
      camera.updateMatrixWorld()
      expect(camera.position.length()).toBeGreaterThanOrEqual(distance)
      distance = camera.position.length()
      for (const item of Object.values(targets)) {
        const p = new Vector3(...item.marker).project(camera)
        expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(1)
      }
    }
    expect(distance).toBeGreaterThan(1.1 * start)
  },
)
