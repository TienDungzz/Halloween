import type { Card } from './ecard/card'
import { createSession } from './ecard/session'
import { letter, reader } from './ecard/reader'
import { Finale, Guidance } from './room/discovery'
import { distance, targets, type TargetId } from './room/layout'
import { Entrance, firstStop } from './room/entrance'
import { Motion } from './room/motion'
import type { Trial } from './room/metrics'
import type { makeView } from './room/view'

type View = Awaited<ReturnType<typeof makeView>>
const entrance = new Entrance()
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const enter = document.querySelector<HTMLButtonElement>('#enter')!
const skip = document.querySelector<HTMLButtonElement>('#skip')!

const canvas = document.querySelector('canvas')!
const dialog = document.querySelector('dialog')!
const buttons = document.querySelector('#actions')!
const markers = document.querySelector('#markers')!
const hint = document.querySelector('#hint')!
const quick = document.querySelector<HTMLButtonElement>('#quick')!
const params = new URLSearchParams(location.search)
let trial: Trial | undefined
let card: Card
let session: ReturnType<typeof createSession>
const motion = new Motion()
const active: TargetId[] = []
const pins = new Map<TargetId, HTMLButtonElement>()
const controller = new AbortController()
const options = { signal: controller.signal }
let progress: typeof session.progress
let lastActions = ''

const show = reader(dialog, controller.signal)
const guide = new Guidance()
const finale = new Finale()
let remaining: TargetId[] = []
let giftTrigger: HTMLElement | null = null

function revealing() {
  return progress.roomLit && finale.progress < 1
}

function updateGuide(delta: number) {
  const id = guide.advance(delta, motion.position, remaining)
  if (!id) return
  pins.get(id)?.classList.add('guided')
  hint.textContent = '✦  Tìm ' + targets[id].name.toLowerCase() + ' đang sáng'
}

function presentWish(trigger: HTMLElement | null) {
  show('Gửi ' + card.recipient, card.finalWish + '\n\n— ' + card.sender, trigger, true)
}

function refresh() {
  progress = session.progress
  document.querySelector('#count')!.textContent = `${progress.readIds.length} / ${progress.total}`
  if (progress.gift !== 'locked' && !pins.has('gift')) {
    active.push('gift')
    addPin('gift')
  }
  guide.reset()
  remaining = active.filter((id) => !isRead(id))
  for (const [id, button] of pins) {
    button.classList.remove('guided')
    button.classList.toggle('read', isRead(id))
    button.setAttribute('aria-description', isRead(id) ? 'Đã đọc. Chọn để đọc lại.' : 'Chưa mở')
  }
  hint.textContent = progress.roomLit
    ? '✦  Chọn dấu ✓ để đọc lại'
    : progress.gift === 'ready'
      ? '✦  Mở hộp quà trên thảm'
      : progress.readIds.length
        ? '✦  Tìm những ánh sao còn lại'
        : '✦  Chọn ánh sao để đọc lời nhắn'
}

function interact(id: TargetId, trigger = pins.get(id)) {
  if (dialog.open || revealing()) return
  const rereading = isRead(id)
  const text = id === 'gift' ? session.openGift() : session.readMessage(id)
  if (!text) return
  motion.stop()
  if (!rereading) refresh()
  if (id !== 'gift') {
    trial?.opened(false)
    show(targets[id].name, text, trigger ?? null)
  } else if (rereading) {
    presentWish(trigger ?? null)
  } else {
    giftTrigger = trigger ?? null
    document.body.classList.add('celebrating')
    hint.textContent = '✦  Căn phòng đang sáng lên…'
  }
}

function select(id: TargetId) {
  if (dialog.open || revealing()) return
  if (motion.near(id)) interact(id)
  else motion.go(targets[id].approach, id)
}

function addPin(id: TargetId) {
  const button = document.createElement('button')
  button.className = 'marker'
  button.setAttribute('aria-label', targets[id].name)
  button.title = targets[id].name
  button.onclick = () => select(id)
  pins.set(id, button)
  markers.append(button)
}

function isRead(id: TargetId) {
  return id === 'gift' ? progress.roomLit : progress.readIds.includes(id)
}

function nearby() {
  return active
    .filter((id) => motion.near(id))
    .sort((a, b) => {
      const unread = Number(isRead(a)) - Number(isRead(b))
      return (
        unread ||
        distance(motion.position, targets[a].approach) - distance(motion.position, targets[b].approach)
      )
    })
}

function updateActions() {
  const ids = nearby()
  const key = ids.join()
  if (key === lastActions) return
  lastActions = key
  const existing = new Map(Array.from(buttons.querySelectorAll('button'), (b) => [b.dataset.id, b]))
  const focused = document.activeElement
  buttons.replaceChildren()
  ids.forEach((id, i) => {
    const button = existing.get(id) ?? document.createElement('button')
    button.dataset.id = id
    button.textContent = targets[id].name
    button.classList.toggle('primary', i === 0)
    button.onclick = () => interact(id, button)
    buttons.append(button)
    if (button === focused) button.focus({ preventScroll: true })
  })
}

function bindInput(view: View) {
  window.addEventListener(
    'keydown',
    (event) => {
      if (dialog.open || revealing() || event.altKey || event.ctrlKey || event.metaKey) return
      if (motion.key(event.code, true)) event.preventDefault()
      if (event.code === 'KeyE' && !event.repeat) {
        const id = nearby()[0]
        if (id) interact(id, buttons.querySelector<HTMLButtonElement>('.primary') ?? pins.get(id))
      }
    },
    options,
  )
  window.addEventListener('keyup', (e) => motion.key(e.code, false), options)
  window.addEventListener('blur', () => motion.stop(), options)
  canvas.addEventListener(
    'click',
    (event) => {
      if (dialog.open || revealing()) return
      const { name, point } = view.pick(event.offsetX, event.offsetY)
      const id = active.find((item) => item === name)
      if (id) return select(id)
      if (point) motion.go(point)
    },
    options,
  )
}

function positionPins(view: View) {
  const previous: { x: number; y: number }[] = []
  for (const [id, button] of pins) {
    const point = view.project(targets[id].marker)
    // Separate 44px tap targets on small screens, especially on the writing desk.
    for (const other of previous) {
      if (Math.abs(point.x - other.x) < 44 && Math.abs(point.y - other.y) < 44) {
        point.y = other.y + (point.y > other.y ? 44 : -44)
      }
    }
    previous.push(point)
    button.style.transform = `translate(${Math.round(point.x) - 22}px,${Math.round(point.y) - 22}px)`
  }
}

function prepareEntrance(resume: () => void) {
  motion.position = firstStop(card.messages.map(({ id }) => id))
  if (reducedMotion.matches) {
    trial?.start()
    entrance.finish()
    return
  }
  document.body.classList.add('waiting')
  const inputs = new AbortController()
  const listeners = { signal: inputs.signal }
  controller.signal.addEventListener('abort', () => inputs.abort(), { once: true })
  function play() {
    if (!entrance.waiting) return
    if (document.activeElement === enter) skip.focus({ preventScroll: true })
    trial?.start()
    entrance.begin()
    document.body.classList.remove('waiting')
    resume()
  }
  function finish() {
    trial?.start()
    entrance.finish()
    document.body.classList.remove('waiting')
    resume()
  }
  enter.addEventListener('click', play, listeners)
  canvas.addEventListener('click', play, listeners)
  skip.addEventListener('click', finish, listeners)
  reducedMotion.addEventListener(
    'change',
    () => {
      if (reducedMotion.matches) finish()
    },
    listeners,
  )
  window.addEventListener(
    'keydown',
    (event) => {
      if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
      if (event.key === 'Escape') finish()
      if (event.target === document.body && (event.key === 'Enter' || event.key === ' ')) play()
    },
    listeners,
  )
  return inputs
}

function beginExploration(view: View) {
  const restore = document.activeElement === skip
  active.forEach(addPin)
  refresh()
  bindInput(view)
  updateActions()
  positionPins(view)
  document.body.classList.remove('entering')
  if (restore) buttons.querySelector('button')?.focus({ preventScroll: true })
}

function playFrame(view: View, delta: number, elapsed: number, dirty: boolean) {
  const { x, z } = motion.position
  const arrived = revealing() ? undefined : motion.update(delta)
  if (arrived) interact(arrived)
  const changed = x !== motion.position.x || z !== motion.position.z
  const animating = revealing()
  if (!arrived && !animating) updateGuide(delta)
  const complete = finale.advance(arrived ? 0 : delta, progress.roomLit, reducedMotion.matches)
  const redraw = changed || dirty || arrived || animating
  // A still preview needs the hint clock, but no repeated WebGL render.
  if (redraw || !reducedMotion.matches) {
    view.remember(progress.readIds)
    view.draw(motion.position, finale.progress, reducedMotion.matches ? 0 : elapsed)
  }
  if (redraw) {
    updateActions()
    positionPins(view)
  }
  trial?.frame(delta, finale.progress, !reducedMotion.matches && !animating)
  if (complete) {
    trial?.opened(true)
    document.body.classList.remove('celebrating')
    hint.textContent = '✦  Chọn dấu ✓ để đọc lại'
    presentWish(giftTrigger)
    giftTrigger = null
  }
}

function entranceFrame(view: View, delta: number, elapsed: number) {
  const fraction = entrance.advance(delta, view.duration)
  view.draw(motion.position, 0, elapsed, fraction)
  return fraction === 1
}

function start(view: View) {
  let frame = 0,
    last = 0,
    elapsed = 0
  let dirty = true
  let entering = true
  const inputs = prepareEntrance(resume)
  function draw(now: number) {
    const delta = last ? (now - last) / 1000 : 0
    if (dialog.open) return
    last = now
    elapsed += Math.min(0.1, delta)
    if (entering) {
      if (entranceFrame(view, delta, elapsed)) {
        inputs?.abort()
        entering = false
        beginExploration(view)
      }
    } else {
      playFrame(view, delta, elapsed, dirty)
    }
    dirty = false
    if (!entrance.waiting && !dialog.open) frame = requestAnimationFrame(draw)
  }
  function resume() {
    cancelAnimationFrame(frame)
    // A delayed dialog close must not cancel the next movement command.
    if (document.hidden) motion.stop()
    last = 0
    if (!document.hidden) frame = requestAnimationFrame(draw)
  }
  const invalidate = () => {
    dirty = true
  }
  dialog.addEventListener(
    'close',
    () => {
      invalidate()
      resume()
    },
    options,
  )
  const observer = new ResizeObserver(() => {
    view.resize()
    if (entrance.waiting) resume()
    invalidate()
  })
  observer.observe(canvas)
  document.addEventListener('visibilitychange', resume, options)
  view.resize()
  resume()
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    controller.abort()
    markers.replaceChildren()
    buttons.replaceChildren()
    view.dispose()
  }
}

quick.addEventListener(
  'click',
  () => {
    if (revealing()) return
    motion.stop()
    show('Đọc nhanh', letter(card), quick)
  },
  options,
)

const help = document.querySelector<HTMLButtonElement>('#help')!
help.addEventListener(
  'click',
  () => {
    if (revealing()) return
    motion.stop()
    show(
      'Gửi ' + card.recipient,
      card.greeting +
        '\n\nChạm vào sàn để di chuyển hoặc chọn một ngôi sao để tự bay tới món đồ. Bạn cũng có thể dùng phím mũi tên và nhấn E khi đến gần.\n\nĐọc đủ lời nhắn để mở hộp quà trên thảm.\n— ' +
        card.sender,
      help,
    )
  },
  options,
)

function showText(reason: string) {
  if (dialog.open) dialog.close()
  document.body.classList.remove('entering', 'loading', 'waiting')
  document.body.classList.add('fallback')
  document.querySelector('#count')!.textContent = String(card.messages.length)
  hint.textContent = reason
  const main = document.querySelector('main')!
  main.replaceChildren(letter(card))
  main.tabIndex = 0
}

function measurementButton(view: View, measurement: Trial) {
  const button = document.createElement('button')
  button.id = 'measure'
  button.textContent = 'Số đo'
  button.addEventListener(
    'click',
    () => {
      if (revealing()) return
      motion.stop()
      show('Số đo tại máy', measurement.report(view.info, canvas), button)
    },
    options,
  )
  document.querySelector('#create')!.replaceWith(button)
}

async function init() {
  if (params.get('mode') === 'read') return showText('Đọc nhanh')
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) {
    return showText('Trình duyệt chưa hỗ trợ WebGL 2')
  }
  hint.textContent = 'Đang mở căn phòng…'
  let dispose: (() => void) | undefined
  function stop() {
    controller.abort()
    dispose?.()
  }
  import.meta.hot?.dispose(stop)
  window.addEventListener(
    'pagehide',
    (e) => {
      if (!e.persisted) stop()
    },
    options,
  )
  try {
    const { makeView } = await import('./room/view')
    if (controller.signal.aborted) return
    if (params.get('qa') === '1') {
      const { Trial } = await import('./room/metrics')
      trial = new Trial()
    }
    const view = await makeView(canvas, !reducedMotion.matches)
    if (controller.signal.aborted) return view.dispose()
    document.body.classList.remove('loading')
    if (trial) measurementButton(view, trial)
    dispose = start(view)
  } catch (error) {
    console.error(error)
    if (!controller.signal.aborted) showText('Không tải được căn phòng. Bạn có thể đọc thiệp ở đây.')
  }
}

export function play(value: Card) {
  card = value
  session = createSession(card)
  progress = session.progress
  active.push(...card.messages.map((item) => item.id))
  document.querySelector('#dedication')!.textContent = 'Gửi ' + card.recipient + '  ✦  Từ ' + card.sender
  document.body.classList.remove('boot')
  void init()
}
