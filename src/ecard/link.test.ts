import { expect, test } from 'vitest'
import { ExpiredCard, LongCard, readLink, shareLink } from './link'
import { sampleCards } from './samples'
import { createSession } from './session'

const page = new URL('https://cards.example/app/?sample=6&mode=create#draft')
const sample = sampleCards[3]
const time = Date.UTC(2026, 9, 31)

test.each([3, 5, 6] as const)('sharing %i messages starts a clean recipient session', async (count) => {
  const card = sampleCards[count]
  const preview = createSession(card)
  for (const item of card.messages) preview.readMessage(item.id)
  preview.openGift()
  const input = { ...card, ...preview.progress, draft: 'unselected' }
  const url = new URL(await shareLink(page, input, 0))
  expect(url.origin + url.pathname + url.search).toBe('https://cards.example/app/?card=1')
  expect(url.hash).toMatch(/^#[A-Za-z0-9_-]+$/)
  const decoded = await readLink(url)
  expect(decoded).toEqual(card)
  expect(createSession(decoded).progress).toMatchObject({ readIds: [], gift: 'locked', roomLit: false })
})

test('keeps unicode, newlines, punctuation and literal markup', async () => {
  const card = {
    ...sample,
    sender: 'Hà 🌙',
    recipient: 'Hương <3',
    greeting: 'Mừng 🎃\n<b>đêm trăng</b> #?&%',
  }
  const url = new URL(await shareLink(page, card, 0, time))
  expect(await readLink(url, time + 1000 * 86400000)).toEqual(card)
})

test.each([7, 30] as const)('honors the %i day deadline at the exact boundary', async (days) => {
  const url = new URL(await shareLink(page, sample, days, time))
  const deadline = time + days * 86400000
  expect(await readLink(url, deadline - 1)).toEqual(sample)
  await expect(readLink(url, deadline)).rejects.toBeInstanceOf(ExpiredCard)
})

test.each([
  '?card=1',
  '?card=1#x',
  '?card=2#abc',
  '?card=1#x!',
  '?card=1&card=1#a',
  '?card=1#' + 'A'.repeat(4200),
])('rejects a missing or malformed payload %#', async (suffix) => {
  await expect(readLink(new URL(suffix, page))).rejects.toThrow()
})

test('a clipped fragment cannot decode to a partial card', async () => {
  const link = await shareLink(page, sample, 0)
  await expect(readLink(new URL(link.slice(0, -12)))).rejects.toThrow()
})

test('checks the fields and total URL size before sharing', async () => {
  await expect(shareLink(page, { ...sample, sender: 'x'.repeat(41) }, 0)).rejects.toBeInstanceOf(LongCard)
  await expect(shareLink(new URL('/' + 'a'.repeat(4000), page), sample, 0)).rejects.toBeInstanceOf(LongCard)
  await expect(shareLink(page, { ...sample, greeting: '   ' }, 0)).rejects.toThrow()
})

async function fixture(card: unknown, expires: unknown) {
  const data = new Blob([JSON.stringify({ card, expires })])
  const stream = data.stream().pipeThrough(new CompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  const url = new URL('?card=1', page)
  url.hash = btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
  return url
}

test('revalidates shape and size when opening links from other sources', async () => {
  await expect(readLink(await fixture(sample, 'never'))).rejects.toThrow()
  await expect(readLink(await fixture({ ...sample, messages: [] }, null))).rejects.toThrow()
  await expect(
    readLink(await fixture({ ...sample, greeting: 'x'.repeat(241) }, null)),
  ).rejects.toBeInstanceOf(LongCard)
  const large = await fixture({ ...sample, extra: 'a'.repeat(100000) }, null)
  expect(large.hash.length).toBeLessThan(4096)
  await expect(readLink(large)).rejects.toBeInstanceOf(LongCard)
})
