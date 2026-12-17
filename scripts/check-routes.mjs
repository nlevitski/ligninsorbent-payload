import assert from 'node:assert/strict'
import source from '../docs/ru-pages.json' with { type: 'json' }

const local = 'http://127.0.0.1:3000'
const origin = 'https://ligninsorbent.ru'
const paths = [
	...source.map(({ url }) => new URL(url).pathname),
	'/articles/page/2',
	'/articles/page/3',
	'/sitemap',
]
const read = async (path, status = 200) => {
	const res = await fetch(local + path, { redirect: 'manual' })
	assert.equal(res.status, status, path)
	return res.text()
}
const xml = await read('/sitemap.xml')
const robots = await read('/robots.txt')
assert.ok(robots.includes(origin + '/sitemap.xml'))
assert.ok(robots.includes('Allow: /api/media/file/'))
const urls = new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, s]) => new URL(s).href))
for (const path of paths) {
	const html = await read(path)
	const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
	assert.ok(canonical, path)
	assert.equal(new URL(canonical).href, origin + path, path)
	assert.equal(html.match(/<h1(?: |>|\n)/g)?.length, 1, path)
	if (path !== '/sitemap') assert.ok(urls.has(origin + path), path)
	if (!path.startsWith('/articles/page/')) {
		const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1]
		assert.ok(json && JSON.parse(json)['@type'], path)
	}
}
for (const path of ['/this-page-is-missing', '/articles/page/4', '/articles/page/0']) await read(path, 404)
console.log(
	paths.length,
	'страниц,',
	urls.size,
	'URL в sitemap.xml. Canonical, H1, JSON-LD, robots.txt и 404 проверены.',
)
