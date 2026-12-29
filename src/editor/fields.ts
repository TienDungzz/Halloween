import { messageIds, type Card, type MessageId } from '../ecard/card'
import { limits } from '../ecard/link'
import { targets } from '../room/layout'

type Field = HTMLInputElement | HTMLTextAreaElement

// Paths use a 24 × 24 view box.
const icons: Record<MessageId, string> = {
  pumpkin: 'M12 7C3 2-2 19 8 20Q12 21 16 20C26 19 21 2 12 7ZM12 7Q12 3 15 2M10 7Q4 13 10 20M14 7Q20 13 14 20',
  letter: 'M2 5H22V19H2ZM2 6L12 14L22 6M2 19L9 12M22 19L15 12',
  crystal: 'M8 17A8 8 0 1 1 16 17ZM8 17L5 21H19L16 17M12 6V12M9 9H15',
  book: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  painting: 'M3 3H21V21H3ZM3 17L9 10L15 16L18 13L21 16M15 8a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  candles: 'M8 20V11H16V20M5 21H19M12 2Q6 10 12 9Q18 10 12 2ZM8 14Q11 13 12 15T16 14',
}

function addItem(id: MessageId) {
  const button = document.createElement('button')
  button.type = 'button'
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`
  button.append(targets[id].name)
  const label = document.createElement('label')
  label.textContent = targets[id].name
  const field = document.createElement('textarea')
  field.id = id
  field.rows = 2
  field.required = true
  field.placeholder = 'Viết một lời nhắn…'
  label.append(field)
  document.querySelector('#messages')!.append(label)
  document.querySelector('#items')!.append(button)

  function select(active: boolean) {
    field.disabled = !active
    label.hidden = !active
    button.setAttribute('aria-pressed', String(active))
  }
  select(id === 'letter' || id === 'book' || id === 'candles')
  button.onclick = () => {
    select(field.disabled)
    selection()
  }
}

function selection(validate = false) {
  const count = document.querySelectorAll('#messages textarea:enabled').length
  const summary = document.querySelector('#selection')!
  const more = count < 3 ? ' · Chọn thêm ' + (3 - count) + ' món' : ''
  summary.textContent = 'Đã chọn ' + count + '/6 món' + more
  summary.classList.toggle('error', validate && count < 3)
  return count >= 3
}

function fieldLimit(field: Field) {
  return limits[field.id as keyof typeof limits] ?? limits.message
}

function describe(field: Field) {
  const limit = fieldLimit(field)
  const error = document.createElement('small')
  error.id = field.id + '-error'
  error.className = 'error'
  field.setAttribute('aria-describedby', error.id)
  field.after(error)
  const counter = document.createElement('span')
  counter.className = 'length'
  counter.setAttribute('aria-hidden', 'true')
  field.before(counter)
  function update() {
    counter.textContent = field.value.length + '/' + limit
    if (field.hasAttribute('aria-invalid') || field.value.length > limit) validateField(field)
  }
  field.addEventListener('input', update)
  update()
}

function validateField(field: Field) {
  const limit = fieldLimit(field)
  const error = document.getElementById(field.id + '-error')!
  if (!field.value.trim()) error.textContent = 'Vui lòng nhập nội dung.'
  else if (field.value.length > limit) error.textContent = 'Hãy rút gọn còn tối đa ' + limit + ' ký tự.'
  else error.textContent = ''
  if (error.textContent) field.setAttribute('aria-invalid', 'true')
  else field.removeAttribute('aria-invalid')
  return !error.textContent
}

function value(id: string) {
  return document.querySelector<Field>('#' + id)!.value.trim()
}

export function setupFields() {
  messageIds.forEach(addItem)
  selection()
  document.querySelectorAll<Field>('#composer input, #composer textarea').forEach(describe)
  document.querySelector('#recipient')!.addEventListener('input', () => {
    const name = value('recipient')
    document.querySelector('#personal')!.textContent =
      name && name.length <= limits.recipient ? 'Gửi ' + name : 'Một đêm Halloween ấm áp'
  })
}

export function validateStep(section: HTMLElement) {
  const enough = !section.querySelector('#items') || selection(true)
  const fields = section.querySelectorAll<Field>('input, textarea:enabled')
  const errors = [...fields].filter((field) => !validateField(field))
  if (!enough) section.querySelector('button')!.focus()
  else errors[0]?.focus()
  return enough && !errors.length
}

export function draft(): Card {
  const ids = messageIds.filter((id) => !document.querySelector<HTMLTextAreaElement>('#' + id)!.disabled)
  return {
    version: 1,
    sender: value('sender'),
    recipient: value('recipient'),
    greeting: value('greeting'),
    finalWish: value('finalWish'),
    messages: ids.map((id) => ({ id, text: value(id) })),
  }
}
