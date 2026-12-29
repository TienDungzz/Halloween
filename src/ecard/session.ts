import { parseCard, type MessageId } from './card'

export type GiftState = 'locked' | 'ready' | 'opened'

export function createSession(input: unknown) {
  const card = parseCard(input)
  const readIds = new Set<MessageId>()
  let opened = false

  function giftState(): GiftState {
    if (opened) return 'opened'
    return readIds.size === card.messages.length ? 'ready' : 'locked'
  }

  return {
    get progress() {
      return {
        readIds: [...readIds],
        total: card.messages.length,
        gift: giftState(),
        roomLit: opened,
      }
    },

    readMessage(id: string): string | undefined {
      const message = card.messages.find(item => item.id === id)
      if (!message) return undefined

      readIds.add(message.id)
      return message.text
    },

    openGift(): string | undefined {
      if (giftState() === 'locked') return undefined

      opened = true
      return card.finalWish
    },
  }
}
