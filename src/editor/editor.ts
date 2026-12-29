import template from './form.html?raw'
import island from './island.png'
import { draft, setupFields, validateStep } from './fields'
import { LongCard, shareLink, type Lifetime } from '../ecard/link'
import './editor.css'

function button(id: string) {
  return document.querySelector<HTMLButtonElement>('#' + id)!
}

function preview(url: string) {
  const dialog = document.querySelector<HTMLDialogElement>('#trial')!
  const frame = document.createElement('iframe')
  frame.title = 'Trải nghiệm của người nhận'
  frame.src = url
  dialog.append(frame)
  dialog.onclose = () => {
    frame.remove()
    button('preview').focus()
  }
  dialog.querySelector('button')!.onclick = () => dialog.close()
  dialog.showModal()
}

function share(url: string, days: Lifetime) {
  const dialog = document.querySelector<HTMLDialogElement>('#share')!
  const link = document.querySelector<HTMLInputElement>('#link')!
  const status = document.querySelector('#copied')!
  document.querySelector('#validity')!.textContent = days
    ? 'Thiệp mở được trong ' + days + ' ngày kể từ bây giờ.'
    : 'Liên kết này không hết hạn.'
  link.value = url
  link.onclick = () => link.select()
  status.textContent = 'Chỉ gửi cho người bạn muốn chia sẻ.'
  button('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url)
      status.textContent = 'Đã sao chép liên kết.'
    } catch {
      link.focus()
      link.select()
      status.textContent = 'Hãy sao chép thủ công phần liên kết đã chọn.'
    }
  }
  dialog.onclose = () => {
    link.value = ''
    button('next').focus()
  }
  button('edit').onclick = () => dialog.close()
  dialog.showModal()
  button('copy').focus()
}

function wizard() {
  const form = document.querySelector<HTMLFormElement>('#composer')!
  const sections = form.querySelectorAll('section')
  const steps = form.querySelectorAll('li')
  const failure = document.querySelector('#failure')!
  const next = button('next')
  let current = 0

  function move(step: number) {
    current = step
    failure.textContent = ''
    sections.forEach((section, i) => {
      section.hidden = i !== step
      steps[i].setAttribute('aria-current', i === step ? 'step' : 'false')
      steps[i].classList.toggle('done', i < step)
    })
    button('back').hidden = step === 0
    button('preview').hidden = step !== 2
    next.textContent = step === 2 ? 'Tạo liên kết' : 'Tiếp theo →'
    sections[step].querySelector('h2')!.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }

  async function advance(trial: boolean) {
    failure.textContent = ''
    if (next.disabled || !validateStep(sections[current])) return
    if (current < 2) return move(current + 1)
    const days = Number(document.querySelector<HTMLSelectElement>('#days')!.value) as Lifetime
    form.inert = true
    next.disabled = true
    try {
      const url = await shareLink(new URL(location.href), draft(), days)
      if (trial) preview(url)
      else share(url, days)
    } catch (error) {
      failure.textContent =
        error instanceof LongCard
          ? 'Liên kết quá dài. Hãy rút ngắn một vài lời nhắn và thử lại.'
          : 'Không tạo được liên kết. Hãy thử lại trong trình duyệt mới nhất.'
    } finally {
      form.inert = false
      next.disabled = false
    }
  }

  button('back').onclick = () => move(current - 1)
  button('preview').onclick = () => advance(true)
  form.onsubmit = (event) => {
    event.preventDefault()
    void advance(false)
  }
  move(0)
}

export function compose() {
  document.title = 'Tạo thiệp Halloween · Gothic Moonlight'
  const header = document.querySelector('header')!
  const home = document.createElement('a')
  home.href = './'
  home.textContent = '← Về đảo bay'
  header.replaceChildren(header.querySelector('h1')!, home)
  document.body.className = 'editor'
  document.body.replaceChildren(document.querySelector('.night')!, header)
  document.body.insertAdjacentHTML('beforeend', template)
  document.querySelector<HTMLImageElement>('.cottage')!.src = island
  setupFields()
  wizard()
}
