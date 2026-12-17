import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const baseURL = 'http://127.0.0.1:3000'
const out = process.env.SCREENSHOTS
if (out) await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
try {
	const page = await browser.newPage({
		baseURL,
		viewport: { width: 390, height: 844 },
		isMobile: true,
		hasTouch: true,
		reducedMotion: 'reduce',
	})
	page.setDefaultTimeout(20000)
	page.on('response', (r) => {
		if (r.status() >= 400 && r.url().startsWith(baseURL + '/')) errors.push(r.status() + ' ' + r.url())
	})
	page.on('pageerror', (e) => errors.push(e.message))
	page.on('console', (m) => {
		if (m.type() === 'error') console.warn(m.text().slice(0, 200))
	})
	const snapshot = async (name) => {
		if (out) await page.screenshot({ path: out + '/' + name + '.png' })
	}
	const goto = async (url) => {
		const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 })
		assert.equal(res.status(), 200, url)
		console.log(url, await page.title())
	}
	await goto('/')
	if (await page.locator('.consent').isVisible()) await page.locator('.consent button').first().click()
	await snapshot('home')
	const sample = page.locator('.sample')
	await sample.locator('button').nth(1).click()
	await sample.locator('[aria-pressed=true]:nth-child(2)').waitFor()
	assert.match(await sample.locator('p').textContent(), /технический/)
	for (let i = 0; i < 2; i++) {
		await page.getByRole('button', { name: 'Открыть меню' }).click()
		const menu = page.getByRole('dialog')
		await menu.locator('summary').nth(i).click()
		await menu.locator('details[open] a').first().waitFor()
		await snapshot('menu' + i)
		if (i) await menu.getByRole('link', { name: 'О компании' }).click()
		else await menu.getByRole('button', { name: 'Закрыть' }).click()
		await menu.waitFor({ state: 'hidden' })
	}
	await page.waitForURL('**/#about')
	await page.waitForFunction(
		() => Math.abs(document.querySelector('#about').getBoundingClientRect().top) < 2,
	)
	assert.equal(await page.locator('input[hidden]').isVisible(), false)
	console.log('About scroll OK')
	await snapshot('about')
	assert.equal(await page.locator('iframe').count(), 0)
	await page.locator('.map button').click()
	await page.locator('.map iframe').waitFor()
	await page.waitForTimeout(1400)
	await snapshot('contacts')
	const slugs = []
	for (let i = 1; i <= 3; i++) {
		if (i === 1) await goto('/articles')
		else {
			await page.locator('.paging [aria-label="Далее"]').click()
			await page.waitForURL('**/articles/page/' + i)
		}
		assert.equal(await page.locator('.paging [aria-current]').textContent(), String(i))
		slugs.push(
			...(await page
				.locator('.cards a,.featured')
				.evaluateAll((nodes) => nodes.map((n) => n.pathname))),
		)
	}
	assert.equal(slugs.length, 22)
	assert.equal(new Set(slugs).size, 22)
	await goto('/hydrolyzedlignin')
	await snapshot('article')
	await page.locator('aside summary').click()
	const parts = await page
		.locator('aside details a')
		.evaluateAll((ns) => ns.map((n) => document.querySelector(n.hash)?.innerText))
	assert.ok(parts.length && parts.every(Boolean))
	console.log('Sections', parts.length)
	for (const width of [320, 375, 390, 430, 768, 1024, 1100, 1440]) {
		await page.setViewportSize({ width, height: 844 })
		if (width === 320) await goto('/')
		assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'layout ' + width)
		await snapshot('home-' + width)
	}
	await goto('/admin')
	console.log('Payload', page.url())
	assert.deepEqual(errors, [])
} finally {
	await browser.close()
}
