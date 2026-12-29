import assert from 'node:assert/strict'
import { readdirSync, statSync } from 'node:fs'
import { desktop, phone, run, site, tab, transfer } from './browser-tools.mjs'

const names = ['Bí ngô', 'Phong thư', 'Quả cầu', 'Cuốn sách', 'Bức tranh', 'Nến']
const recipient = 'Nguyễn Hoàng Minh Anh và những người bạn'
const greeting = 'Cậu ơi! 🌙\n' + 'Đêm Halloween đầy sao. '.repeat(9).trim()
const wish = 'Thương cậu! <b>Thật đấy.</b> ' + 'Chúc một đêm thật ấm áp! '.repeat(14).trim()
const note = (i) => 'Món ' + (i + 1) + ' 🎃 ' + 'Tụi mình cùng ngắm trăng nhé! '.repeat(7).trim()
const touch = { viewport: phone, hasTouch: true, isMobile: true }
const wide = { viewport: desktop }
const still = { deviceScaleFactor: 0.65, reducedMotion: 'reduce' }

async function slow(cdp) {
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 187500,
    uploadThroughput: 93750,
  })
}

async function compose(browser, count) {
  const { page, close } = await tab(browser, { ...still, ...(count === 6 ? touch : wide) })
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto(site + '?mode=create')
  await page.waitForSelector('#composer')
  await page.waitForLoadState('networkidle')
  assert.equal(
    await page.evaluate(() => performance.getEntriesByType('resource').some((r) => r.name.endsWith('.glb'))),
    false,
  )
  console.log('Editor bytes', await transfer(page))
  await page.fill('#recipient', recipient)
  await page.fill('#sender', 'Nhật Hạ')
  await page.fill('#greeting', greeting)
  await page.click('#next')
  if (count === 6) for (const i of [0, 2, 4]) await page.locator('#items button').nth(i).click()
  const fields = page.locator('#messages textarea:enabled')
  assert.equal(await fields.count(), count)
  for (let i = 0; i < count; i++) await fields.nth(i).fill(note(i))
  await page.click('#next')
  await page.fill('#finalWish', wish)
  await page.click('#preview')
  const preview = page.frameLocator('iframe')
  await preview.locator('#actions .primary').click()
  assert.equal(await preview.locator('#count').innerText(), '1 / ' + count)
  await preview.locator('dialog button').click()
  await page.click('#trial button')
  await page.waitForSelector('iframe', { state: 'detached' })
  assert.equal(await page.inputValue('#finalWish'), wish)
  await page.click('#next')
  await page.click('#copy')
  await page.waitForFunction(() => document.querySelector('#copied').textContent.includes('Đã sao chép'))
  const link = await page.evaluate(() => navigator.clipboard.readText())
  assert.equal(link, await page.inputValue('#link'))
  assert(link.startsWith(site + '?card=1#'))
  await close()
  return link
}

async function checkLetter(page, count, selector) {
  const article = page.locator(selector)
  await article.waitFor()
  assert.equal(await article.locator('h2').textContent(), 'Gửi ' + recipient)
  const lines = await article.locator('p').allTextContents()
  assert.deepEqual(lines, [greeting, ...Array.from({ length: count }, (_, i) => note(i)), wish, 'Từ Nhật Hạ'])
  assert.equal(await article.locator('b').count(), 0)
  await article.locator('.signature').scrollIntoViewIfNeeded()
  assert(await article.locator('.signature').evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight))
}

async function openItem(page, name, tap) {
  const pin = page.locator(`.marker[aria-label="${name}"]`)
  if (tap) await pin.tap()
  else await pin.click()
  await page.waitForSelector('dialog[open]')
}

async function explore(page, count) {
  const items = count === 6 ? names : ['Phong thư', 'Cuốn sách', 'Nến']
  const order = count === 6 ? [0, 4, 5, 3, 1, 2] : [2, 0, 1]
  let opened = 0
  for (const i of order) {
    assert.equal(await page.locator('.marker[aria-label="Hộp quà"]').count(), 0)
    await openItem(page, items[i], count === 3)
    assert.equal(await page.locator('#note').textContent(), note(i))
    assert.equal(await page.locator('#count').innerText(), ++opened + ' / ' + count)
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog[open]', { state: 'hidden' })
  }
  await openItem(page, 'Hộp quà', count === 3)
  assert.equal(await page.locator('dialog.wish #note').textContent(), wish + '\n\n— Nhật Hạ')
  await page.click('dialog button')
  if (count === 6) {
    const gift = page.locator('#actions button[data-id="gift"]')
    await gift.waitFor()
    await page.keyboard.down('ArrowUp')
    await gift.waitFor({ state: 'detached', timeout: 12000 })
    await page.keyboard.up('ArrowUp')
    console.log('Released from gift with one arrow key')
  }
  await openItem(page, items[0], count === 3)
  assert.equal(await page.locator('#note').textContent(), note(0))
  assert.equal(await page.locator('#count').innerText(), count + ' / ' + count)
  await page.keyboard.press('Escape')
}

async function rapidSelection(page) {
  // The native close event is dispatched after the next movement has started.
  await page.evaluate(() => {
    document.querySelector('#actions .primary').click()
    document.querySelector('dialog').close()
    document.querySelector('.marker[aria-label="Cuốn sách"]').click()
  })
  await page.waitForSelector('dialog[open]')
  assert.equal(await page.locator('#title').textContent(), 'Cuốn sách')
  assert.equal(await page.locator('#count').textContent(), '2 / 3')
  await page.keyboard.press('Escape')
}

async function receive(browser, count, link) {
  const { page, cdp, close } = await tab(browser, { ...still, ...(count === 3 ? touch : wide) })
  if (count === 3) await slow(cdp)
  const requests = []
  page.on('request', (r) => requests.push(r.url()))
  await page.goto(link)
  await page.click('#quick')
  if (count === 3) await page.setViewportSize({ width: 844, height: 390 })
  await checkLetter(page, count, 'dialog .letter')
  console.log('Quick reading OK')
  await page.click('dialog button')
  if (count === 3) await page.setViewportSize(phone)
  await page.waitForSelector('#actions button')
  assert.equal(await page.locator('#count').innerText(), '0 / ' + count)
  assert.equal(await page.locator('canvas').count(), 1)
  assert((await transfer(page)) <= 4_000_000)
  console.log('Starting exploration', count)
  await explore(page, count)
  await page.reload()
  await page.waitForSelector('#actions button')
  assert.equal(await page.locator('#count').innerText(), '0 / ' + count)
  if (count === 3) await rapidSelection(page)
  await page.goto(link.replace('?card', '?mode=read&card'))
  await checkLetter(page, count, 'main .letter')
  console.log(count, 'messages OK, text bytes', await transfer(page))
  await page.goto(link.slice(0, -16))
  await page.waitForSelector('.problem')
  assert(requests.every((url) => !url.includes(link.split('#')[1])))
  await close()
}

function budget() {
  const files = readdirSync('dist', { recursive: true })
    .map((name) => statSync('dist/' + name))
    .filter((s) => s.isFile())
  const bytes = files.reduce((sum, file) => sum + file.size, 0)
  assert(bytes <= 8_000_000)
  console.log('Total uncompressed dist bytes', bytes)
}

await run(async (browser) => {
  budget()
  for (const count of [3, 6]) {
    const url = await compose(browser, count)
    await receive(browser, count, url)
  }
})
