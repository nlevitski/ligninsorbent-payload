import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import lines from '../src/app/(site)/policy/text.json' with { type: 'json' }
const browser = await chromium.launch({ channel: 'chrome' })
try {
	const page = await browser.newPage({
		baseURL: 'http://127.0.0.1:3000',
		viewport: { width: 390, height: 844 },
	})
	const requests = []
	await page.route(/googletagmanager|google-analytics|mc.yandex/, (r) => {
		requests.push(r.request().url())
		return r.abort()
	})
	page.setDefaultTimeout(45000)
	await page.goto('/')
	const panel = page.locator('.consent')
	await panel.waitFor()
	if (process.env.SCREENSHOTS) await page.screenshot({ path: process.env.SCREENSHOTS + '/cookie.png' })
	assert.equal(await page.locator('.cards a').count(), 6)
	assert.equal(requests.length, 0)
	await page.getByText('Отказаться', { exact: true }).click()
	await page.reload({ waitUntil: 'networkidle' })
	assert.equal(await panel.count(), 0)
	assert.equal(requests.length, 0)
	await page.locator('.preferences').click()
	await page.getByText('Разрешить', { exact: true }).click()
	await page.waitForTimeout(500)
	console.log('Accepted, script requests:', requests.length)
	await page.goto('/policy', { waitUntil: 'networkidle' })
	assert.equal(await panel.count(), 0)
	assert.deepEqual(
		await page.locator('.policy h1,.policy article p,.policy article h2').allTextContents(),
		lines,
	)
	for (const width of [320, 390, 768, 1440]) {
		await page.setViewportSize({ width, height: 844 })
		assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
		if (process.env.SCREENSHOTS)
			await page.screenshot({ path: process.env.SCREENSHOTS + '/policy-' + width + '.png' })
	}
	await page.locator('.preferences').click()
	await Promise.all([page.waitForNavigation(), page.getByText('Отказаться', { exact: true }).click()])
	requests.length = 0
	await page.goto('/', { waitUntil: 'networkidle' })
	assert.equal(requests.length, 0)
	assert.equal(await panel.count(), 0)
	console.log('Policy and preferences OK')
} finally {
	await browser.close()
}
