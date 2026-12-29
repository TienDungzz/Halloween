import { parseCard, type Card } from './card'

const maxLink = 4096
const maxBytes = 16 * 1024
export const limits = { sender: 40, recipient: 40, greeting: 240, message: 240, finalWish: 400 }
export type Lifetime = 0 | 7 | 30

export class ExpiredCard extends Error {}
export class LongCard extends Error {}

function checkLengths(card: Card) {
  for (const key of ['sender', 'recipient', 'greeting', 'finalWish'] as const) {
    if (card[key].length > limits[key]) throw new LongCard()
  }
  if (card.messages.some((item) => item.text.length > limits.message)) throw new LongCard()
}

function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

function decode(value: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error()
  const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/'))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  if (encode(bytes) !== value) throw new Error()
  return bytes
}

// Bound the expanded payload before parsing any JSON from a shared link.
async function unpack(value: string) {
  const input = new Blob([decode(value)]).stream()
  const reader = input.pipeThrough(new DecompressionStream('gzip')).getReader()
  const buffer = new Uint8Array(maxBytes)
  let size = 0
  while (true) {
    const chunk = await reader.read()
    if (chunk.done) break
    if (size + chunk.value.length > maxBytes) {
      await reader.cancel()
      throw new LongCard()
    }
    buffer.set(chunk.value, size)
    size += chunk.value.length
  }
  const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size))
  return JSON.parse(text) as { card: unknown; expires: unknown }
}

export async function shareLink(page: URL, input: Card, days: Lifetime, now = Date.now()) {
  const card = parseCard(input)
  checkLengths(card)
  const expires = days ? now + days * 86400000 : null
  const data = new Blob([JSON.stringify({ card, expires })])
  if (data.size > maxBytes) throw new LongCard()
  const compressed = data.stream().pipeThrough(new CompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer())
  const url = new URL('?card=1', page)
  url.hash = encode(bytes)
  if (url.href.length > maxLink) throw new LongCard()
  return url.href
}

export async function readLink(url: URL, now = Date.now()) {
  const versions = url.searchParams.getAll('card')
  if (versions.length !== 1 || versions[0] !== '1' || url.hash.length > maxLink) throw new Error()
  const { card, expires } = await unpack(url.hash.slice(1))
  const result = parseCard(card)
  checkLengths(result)
  if (expires !== null) {
    if (typeof expires !== 'number' || !Number.isSafeInteger(expires) || expires < 1) throw new Error()
    if (expires <= now) throw new ExpiredCard()
  }
  return result
}
