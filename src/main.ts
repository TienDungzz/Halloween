import { sampleCards } from './ecard/samples'
import { createSession } from './ecard/session'
import { sky } from './night'
import { distance, targets, type TargetId } from './room/layout'
import { Entrance, firstStop, entranceSeconds, doorOpenSeconds } from './room/entrance'
import { Motion } from './room/motion'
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
const size = new URLSearchParams(location.search).get('sample')
const card = sampleCards[size === '5' ? 5 : size === '6' ? 6 : 3]
const session = createSession(card)
const motion = new Motion()
const active: TargetId[] = card.messages.map((item) => item.id)
const pins = new Map<TargetId, HTMLButtonElement>()
const controller = new AbortController()
const options = { signal: controller.signal }
let progress = session.progress
let lastActions = ''

function show(title: string, note: string) {
  motion.stop()
  document.querySelector('#title')!.textContent = title
  document.querySelector('#note')!.textContent = note
  dialog.showModal()
}

function refresh() {
  progress = session.progress
  document.querySelector('#count')!.textContent = `${progress.readIds.length} / ${progress.total}`
  if (progress.gift !== 'locked' && !pins.has('gift')) {
    active.push('gift')
    addPin('gift')
  }
  for (const [id, button] of pins) {
    button.classList.toggle('read', isRead(id))
  }
  hint.textContent = progress.roomLit
    ? '✦  Chọn dấu ✓ để đọc lại'
    : progress.gift === 'ready'
      ? '✦  Mở hộp quà trên thảm'
      : progress.readIds.length
        ? '✦  Tìm những ánh sao còn lại'
        : '✦  Chọn ánh sao để đọc lời nhắn'
}

function interact(id: TargetId) {
  const text = id === 'gift' ? session.openGift() : session.readMessage(id)
  if (!text) return
  refresh()
  show(id === 'gift' ? 'Gửi ' + card.recipient : targets[id].name, text)
}

function select(id: TargetId) {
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
  buttons.replaceChildren()
  ids.forEach((id, i) => {
    const button = document.createElement('button')
    button.textContent = targets[id].name
    button.classList.toggle('primary', i === 0)
    button.onclick = () => interact(id)
    buttons.append(button)
  })
}

function bindInput(view: View) {
  window.addEventListener(
    'keydown',
    (event) => {
      if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return
      if (motion.key(event.code, true)) event.preventDefault()
      if (event.code === 'KeyE' && !event.repeat) {
        const id = nearby()[0]
        if (id) interact(id)
      }
    },
    options,
  )
  window.addEventListener('keyup', (e) => motion.key(e.code, false), options)
  window.addEventListener('blur', () => motion.stop(), options)
  canvas.addEventListener(
    'click',
    (event) => {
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
    entrance.begin()
    document.body.classList.remove('waiting')
    resume()
  }
  function finish() {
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
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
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

function playFrame(view: View, dt: number, elapsed: number, dirty: boolean) {
  const { x, z } = motion.position
  const arrived = dialog.open ? undefined : motion.update(dt)
  if (arrived) interact(arrived)
  const changed = x !== motion.position.x || z !== motion.position.z
  view.draw(motion.position, progress.roomLit, dt, elapsed)
  if (changed || dirty || arrived) {
    updateActions()
    positionPins(view)
  }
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
    const dt = Math.min(0.1, delta)
    last = now
    if (entering) {
      const fraction = entrance.advance(delta, view.duration)
      document.body.classList.toggle(
        'approaching',
        view.duration === entranceSeconds && fraction * view.duration < doorOpenSeconds,
      )
      elapsed += dt
      view.draw(motion.position, false, dt, elapsed, fraction)
      if (fraction === 1) {
        inputs?.abort()
        entering = false
        beginExploration(view)
      }
    } else if (!dialog.open || progress.roomLit || dirty) {
      elapsed += dt
      playFrame(view, dt, elapsed, dirty)
    }
    dirty = false
    if (!entrance.waiting) frame = requestAnimationFrame(draw)
  }
  function resume() {
    cancelAnimationFrame(frame)
    motion.stop()
    last = 0
    if (!document.hidden) frame = requestAnimationFrame(draw)
  }
  const invalidate = () => {
    dirty = true
  }
  dialog.addEventListener('beforetoggle', invalidate, options)
  dialog.addEventListener('close', invalidate, options)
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

sky()
document.querySelector('#dedication')!.textContent = 'Gửi ' + card.recipient + '  ✦  Từ ' + card.sender
document
  .querySelector('#help')!
  .addEventListener(
    'click',
    () =>
      show(
        'Gửi ' + card.recipient,
        card.greeting +
          '\n\nChạm vào sàn để di chuyển hoặc chọn một ngôi sao để tự bay tới món đồ. Bạn cũng có thể dùng phím mũi tên và nhấn E khi đến gần.\n\nĐọc đủ lời nhắn để mở hộp quà trên thảm.\n— ' +
          card.sender,
      ),
    options,
  )

function showText(reason: string) {
  document.body.classList.remove('entering', 'loading', 'waiting')
  document.body.classList.add('fallback')
  document.querySelector('#count')!.textContent = String(card.messages.length)
  hint.textContent = reason
  document.querySelector('main')!.textContent = [
    card.greeting,
    ...card.messages.map((m) => m.text),
    card.finalWish,
  ].join('\n\n')
}

async function init() {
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
    const view = await makeView(canvas, !reducedMotion.matches)
    if (controller.signal.aborted) return view.dispose()
    document.body.classList.remove('loading')
    dispose = start(view)
  } catch (error) {
    console.error(error)
    if (!controller.signal.aborted) showText('Không tải được căn phòng. Bạn có thể đọc thiệp ở đây.')
  }
}

void init()
