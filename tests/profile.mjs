import assert from 'node:assert/strict'
import { phone, run, site, tab, transfer } from './browser-tools.mjs'

async function heap(cdp) {
  await cdp.send('HeapProfiler.collectGarbage')
  const { usedSize } = await cdp.send('Runtime.getHeapUsage')
  return usedSize
}

async function report(page) {
  await page.locator('#measure').evaluate((b) => b.click())
  const text = await page.locator('#note').innerText()
  await page.keyboard.press('Escape')
  return text
}

async function open(page, name) {
  await page.locator(`.marker[aria-label="${name}"]`).evaluate((b) => b.click())
  await page.waitForSelector('dialog[open]')
  console.log('Opened', name)
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog[open]', { state: 'hidden' })
}

async function frames(page) {
  return page.evaluate(async () => {
    const stamps = []
    for (let i = 0; i < 24; i++) stamps.push(await new Promise(requestAnimationFrame))
    const ms = (stamps[23] - stamps[3]) / 20
    return { fps: +(1000 / ms).toFixed(2), ms: +ms.toFixed(2) }
  })
}

await run(async (browser) => {
  const { page, cdp, close } = await tab(browser, {
    viewport: phone,
    hasTouch: true,
    deviceScaleFactor: Number(process.env.DPR || 1),
  })
  await page.goto(site + '?sample=3&qa=1')
  await page.waitForSelector('.waiting')
  await page.locator('#skip').evaluate((b) => b.click())
  await page.waitForSelector('#actions button')
  const initial = await transfer(page)
  assert(initial > 0 && initial <= 4_000_000)
  console.log('Cold bytes', initial, 'Dark', await frames(page))
  console.log(await report(page))
  const readings = []
  for (let i = 0; i < 3; i++) {
    for (const item of ['Phong thư', 'Cuốn sách', 'Nến', 'Hộp quà']) await open(page, item)
    assert.equal(await page.locator('#count').innerText(), '3 / 3')
    if (!i) console.log('Lit', await frames(page))
    const info = await report(page)
    const memory = info.split('\n').at(-1)
    if (!i) console.log(info)
    readings.push({ memory, heap: await heap(cdp) })
    console.log(i + 1, readings[i])
  }
  assert.equal(new Set(readings.map((r) => r.memory)).size, 1)
  assert((await transfer(page)) <= 8_000_000)
  await close()
})
