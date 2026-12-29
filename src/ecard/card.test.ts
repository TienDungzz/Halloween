import { expect, test } from 'vitest'
import { parseCard } from './card'
import { sampleCards } from './samples'

const card = sampleCards[3]
const { messages } = card

test.each([3, 5, 6] as const)('round trips the %i-message sample through JSON', count => {
  const sample = sampleCards[count]
  expect(sample.messages).toHaveLength(count)
  expect(parseCard(JSON.parse(JSON.stringify(sample)))).toEqual(sample)
})

test('uses exactly the six approved scene IDs', () => {
  expect(sampleCards[6].messages.map(item => item.id)).toEqual([
    'pumpkin', 'letter', 'crystal', 'book', 'painting', 'candles',
  ])
})

test('trims text, keeps line breaks and excludes local progress from shared data', () => {
  const parsed = parseCard({
    ...card,
    sender: '  An ',
    roomLit: true,
    readIds: ['book'],
    messages: messages.map(item => ({ ...item, read: true, text: '  Đêm nay\n🌙  ' })),
  })
  expect(parsed).toEqual({
    ...card,
    messages: messages.map(item => ({ id: item.id, text: 'Đêm nay\n🌙' })),
  })
})

test.each(['version', 'sender', 'recipient', 'greeting', 'finalWish', 'messages'])(
  'requires valid %s',
  field => {
    for (const value of [undefined, null, 2, '  \n', {}, []]) {
      expect(() => parseCard({ ...card, [field]: value })).toThrow(field)
    }
  },
)

test.each([null, undefined, [], 42, 'hello'])('rejects invalid card input %j', input => {
  expect(() => parseCard(input)).toThrow(TypeError)
})

test('accepts four messages and rejects counts outside 3–6', () => {
  const entries = sampleCards[6].messages
  expect(parseCard({ ...card, messages: entries.slice(0, 4) }).messages).toHaveLength(4)
  for (const invalid of [messages.slice(1), [...entries, entries[0]]]) {
    expect(() => parseCard({ ...card, messages: invalid })).toThrow('3 đến 6')
  }
})

test('rejects missing or malformed messages and reserved scene IDs', () => {
  const invalidEntries = [
    null, [], 'book', {},
    ...['spawn', 'gift', 'other', 1, null].map(id => ({ id, text: 'Hello' })),
    ...['', '   ', 12, undefined].map(text => ({ id: 'letter', text })),
  ]
  for (const entry of invalidEntries) {
    expect(() => parseCard({ ...card, messages: [entry, ...messages.slice(1)] }))
      .toThrow('messages[0]')
  }
})

test('reports the repeated ID even when its text differs', () => {
  const duplicate = { ...messages[0], text: 'Lời nhắn khác' }
  expect(() => parseCard({ ...card, messages: [...messages, duplicate] }))
    .toThrow('messages[3].id bị trùng')
})
