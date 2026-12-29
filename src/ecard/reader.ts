import type { Card } from './card'
import { targets } from '../room/layout'

function line(tag: 'p' | 'h2' | 'h3', text: string, style = '') {
  const element = document.createElement(tag)
  element.className = style
  element.textContent = text
  return element
}

// The same HTML is available without Three.js, including when a model fails to load.
export function letter(card: Card) {
  const article = document.createElement('article')
  article.className = 'letter'
  article.append(line('h2', 'Gửi ' + card.recipient), line('p', card.greeting, 'greeting'))
  for (const { id, text } of card.messages) {
    article.append(line('h3', targets[id].name), line('p', text))
  }
  article.append(
    line('h3', 'Lời chúc cuối'),
    line('p', card.finalWish),
    line('p', 'Từ ' + card.sender, 'signature'),
  )
  return article
}

export function reader(dialog: HTMLDialogElement, signal: AbortSignal) {
  const title = dialog.querySelector<HTMLElement>('#title')!
  const note = dialog.querySelector<HTMLElement>('#note')!
  const close = dialog.querySelector('button')!
  let origin: HTMLElement | null = null

  dialog.addEventListener(
    'close',
    () => {
      if (dialog.open) return
      origin?.focus({ preventScroll: true })
      origin = null
    },
    { signal },
  )

  return (heading: string, content: string | HTMLElement, trigger: HTMLElement | null, final = false) => {
    if (dialog.open) return
    origin = trigger
    const quick = typeof content !== 'string'
    dialog.classList.toggle('quick', quick)
    dialog.classList.toggle('wish', final)
    if (quick) dialog.removeAttribute('aria-describedby')
    else dialog.setAttribute('aria-describedby', note.id)
    title.textContent = heading
    note.replaceChildren(content)
    close.textContent = quick ? 'Đóng' : final ? 'Ngắm căn phòng' : 'Tiếp tục'
    dialog.showModal()
    note.scrollTop = 0
    dialog.scrollTop = 0
  }
}
