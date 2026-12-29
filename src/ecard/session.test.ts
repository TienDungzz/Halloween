import { expect, test } from 'vitest'
import type { Message } from './card'
import { sampleCards } from './samples'
import { createSession } from './session'

function* orders(items: readonly Message[]): Generator<Message[]> {
  if (items.length === 0) {
    yield []
    return
  }
  for (const first of items) {
    const remaining = items.filter(item => item !== first)
    for (const rest of orders(remaining)) yield [first, ...rest]
  }
}

test.each([
  [3, 6], [5, 120], [6, 720],
] as const)('unlocks after all %i messages in every order', (size, expected) => {
  const card = sampleCards[size]
  let checked = 0
  for (const order of orders(card.messages)) {
    const session = createSession(card)
    const readIds = []
    for (const { id, text } of order) {
      expect(session.openGift()).toBeUndefined()
      expect(session.progress.gift).toBe('locked')
      expect(session.readMessage(id)).toBe(text)
      expect(session.readMessage(id)).toBe(text)
      readIds.push(id)
      expect(session.progress.readIds).toEqual(readIds)
    }
    expect(session.progress).toEqual({ readIds, total: size, gift: 'ready', roomLit: false })
    expect(session.openGift()).toBe(card.finalWish)
    expect(session.progress).toEqual({ readIds, total: size, gift: 'opened', roomLit: true })
    checked++
  }
  expect(checked).toBe(expected)
})

test('decorations and the gift never count toward progress', () => {
  const session = createSession(sampleCards[3])
  for (const id of ['pumpkin', 'crystal', 'painting', 'rug', 'gift', 'spawn']) {
    expect(session.readMessage(id)).toBeUndefined()
  }
  expect(session.progress).toEqual({ readIds: [], total: 3, gift: 'locked', roomLit: false })
})

test('preview, recipient and progress snapshots are independent', () => {
  const card = sampleCards[3]
  const preview = createSession(card)
  const initial = preview.progress
  for (const { id } of card.messages) preview.readMessage(id)
  preview.openGift()
  expect(initial.readIds).toEqual([])

  const recipient = createSession({ ...card, ...preview.progress })
  expect(recipient.progress).toEqual(initial)
  expect(recipient.openGift()).toBeUndefined()
  expect(preview.readMessage('book')).toBe(card.messages[1].text)
  expect(preview.openGift()).toBe(card.finalWish)
  expect(preview.progress.roomLit).toBe(true)
})

test('a malformed card cannot start a session', () => {
  expect(() => createSession({ ...sampleCards[3], messages: [] })).toThrow(TypeError)
})
