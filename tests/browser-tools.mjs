import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

const executablePath =
  process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
export const site = 'http://127.0.0.1:' + (process.env.PREVIEW_PORT || '4173') + '/'
export const phone = { width: 390, height: 844 }
export const desktop = { width: 1024, height: 680 }

export async function run(checks) {
  const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] })
  try {
    console.log('Chromium', browser.version())
    await checks(browser)
  } finally {
    await browser.close()
  }
}

export async function tab(browser, options) {
  const errors = []
  const page = await browser.newPage(options)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  page.setDefaultTimeout(60000)
  page.on('pageerror', (e) => errors.push(e.name))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push('console error')
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status())
  })
  page.on('requestfailed', (r) => errors.push(r.failure()?.errorText))
  async function close() {
    await page.close()
    assert.deepEqual(errors, [])
  }
  return { page, cdp, close }
}

export async function transfer(page) {
  return page.evaluate(() =>
    performance
      .getEntriesByType('navigation')
      .concat(performance.getEntriesByType('resource'))
      .reduce((n, entry) => n + entry.transferSize, 0),
  )
}
