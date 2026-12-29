import { sampleCards } from './ecard/samples'
import { createSession } from './ecard/session'
import { sky } from './night'
import { distance, targets, type TargetId } from './room/layout'
import { Motion } from './room/motion'
import { makeView } from './room/view'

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

function bindInput(view: ReturnType<typeof makeView>) {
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
      const click = { x: event.offsetX, y: event.offsetY }
      for (const [id, pin] of pins) {
        const [x, y, z] = targets[id].marker
        const center = view.project([x, y - 0.72, z])
        if (Math.hypot(center.x - click.x, center.y - click.y) < Math.max(20, pin.offsetWidth * 0.65)) {
          select(id)
          return
        }
      }
      const point = view.floorPoint(click.x, click.y)
      if (point) motion.go(point)
    },
    options,
  )
}

function positionPins(view: ReturnType<typeof makeView>) {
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

function start(view: ReturnType<typeof makeView>) {
  active.forEach(addPin)
  refresh()
  bindInput(view)
  let frame = 0,
    last = 0,
    elapsed = 0
  let dirty = true
  function draw(now: number) {
    const { x, z } = motion.position
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
    last = now
    elapsed += dt
    if (!dialog.open) {
      const arrived = motion.update(dt)
      if (arrived) interact(arrived)
      if (arrived) dirty = true
    }
    const changed = x !== motion.position.x || z !== motion.position.z
    if (changed || dirty) updateActions()
    view.draw(motion.position, progress.roomLit, dt, elapsed)
    if (changed || dirty) {
      positionPins(view)
      dirty = false
    }
    frame = requestAnimationFrame(draw)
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

if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  const dispose = start(makeView(canvas))
  import.meta.hot?.dispose(dispose)
  window.addEventListener(
    'pagehide',
    (e) => {
      if (!e.persisted) dispose()
    },
    options,
  )
} else {
  document.body.classList.add('fallback')
  document.querySelector('#count')!.textContent = String(card.messages.length)
  hint.textContent = 'Trình duyệt chưa hỗ trợ WebGL 2'
  document.querySelector('main')!.textContent = [
    card.greeting,
    ...card.messages.map((m) => m.text),
    card.finalWish,
  ].join('\n\n')
}
