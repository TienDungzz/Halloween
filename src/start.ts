import { sky } from './night'
import { sampleCards } from './ecard/samples'
import { ExpiredCard, readLink } from './ecard/link'

function problem(expired: boolean) {
  document.body.className = 'problem'
  const main = document.createElement('main')
  const title = document.createElement('h1')
  const description = document.createElement('p')
  const link = document.createElement('a')
  title.textContent = expired ? 'Thiệp đã hết hạn' : 'Không mở được thiệp'
  description.textContent = expired
    ? 'Bạn hãy nhờ người gửi tạo một liên kết mới.'
    : 'Hãy mở toàn bộ liên kết, kể cả phần sau dấu #, trong trình duyệt mới nhất hoặc xin lại liên kết.'
  link.href = '?mode=create'
  link.textContent = 'Tạo thiệp của bạn'
  main.append(title, description, link)
  document.body.replaceChildren(document.querySelector('.night')!, main)
}

async function start() {
  sky()
  const url = new URL(location.href)
  const params = url.searchParams
  if (params.has('card') || url.hash) {
    // A second link opened in this tab may differ only by its fragment.
    window.addEventListener('hashchange', () => location.reload())
    const card = await readLink(url)
    const { play } = await import('./main')
    play(card)
  } else if (params.get('mode') === 'create') {
    const { compose } = await import('./editor/editor')
    compose()
  } else {
    const size = params.get('sample')
    const { play } = await import('./main')
    document.querySelector<HTMLElement>('#create')!.hidden = false
    play(sampleCards[size === '5' ? 5 : size === '6' ? 6 : 3])
  }
}

start().catch((error) => problem(error instanceof ExpiredCard))
