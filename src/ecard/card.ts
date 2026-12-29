export const messageIds = ['pumpkin', 'letter', 'crystal', 'book', 'painting', 'candles'] as const
export type MessageId = typeof messageIds[number]

export interface Message {
  readonly id: MessageId
  readonly text: string
}

export interface Card {
  readonly version: 1
  readonly sender: string
  readonly recipient: string
  readonly greeting: string
  readonly messages: readonly Message[]
  readonly finalWish: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`${field} phải là văn bản có nội dung`)
  }
  return value.trim()
}

function parseMessages(value: unknown): Message[] {
  if (!Array.isArray(value) || value.length < 3 || value.length > messageIds.length) {
    throw new TypeError('messages phải có từ 3 đến 6 lời nhắn')
  }

  const seen = new Set<MessageId>()
  return Array.from(value, (entry: unknown, index) => {
    const field = `messages[${index}]`
    if (!isRecord(entry)) throw new TypeError(`${field} phải là một đối tượng`)

    const id = messageIds.find(key => key === entry.id)
    if (!id) throw new TypeError(`${field}.id không thuộc danh sách vật thể`)
    if (seen.has(id)) throw new TypeError(`${field}.id bị trùng`)
    seen.add(id)
    return { id, text: requiredText(entry.text, `${field}.text`) }
  })
}

// Only copy shareable fields. Preview progress must never travel with the card.
export function parseCard(input: unknown): Card {
  if (!isRecord(input)) throw new TypeError('Dữ liệu thiệp phải là một đối tượng')
  if (input.version !== 1) throw new TypeError('version không được hỗ trợ')

  return {
    version: 1,
    sender: requiredText(input.sender, 'sender'),
    recipient: requiredText(input.recipient, 'recipient'),
    greeting: requiredText(input.greeting, 'greeting'),
    messages: parseMessages(input.messages),
    finalWish: requiredText(input.finalWish, 'finalWish'),
  }
}
