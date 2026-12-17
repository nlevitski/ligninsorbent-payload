import { mkdir, writeFile } from 'node:fs/promises'
const site = 'ligninsorbent.ru'
async function fetchPage(path, filter) {
	const params = filter
		? new URLSearchParams({
				['filters[' + filter + ']']: site,
				'populate[seo][populate][openGraph][populate]': 'ogImage',
				'populate[seo][populate][metaImage]': 'true',
			})
		: ''
	const res = await fetch('https://' + site + '/api/' + path + '?' + params)
	if (!res.ok) throw Error(path + ' ' + res.status + ' ' + (await res.text()).slice(0, 250))
	const { data } = await res.json()
	if (filter && (data.length !== 1 || data[0][filter] !== site)) throw Error('Unexpected site: ' + path)
	const page = filter ? data[0] : data
	if (!page.publishedAt) throw Error('Unpublished page: ' + path)
	return page
}
const pages = {
	about: await fetchPage('about-us'),
	home: await fetchPage('home-pages', 'site'),
	articlesPage: await fetchPage('site-articles-pages', 'site'),
	sitemap: await fetchPage('sitemaps', 'for'),
}
await mkdir('data/source', { recursive: true })
await writeFile('data/source/pages.json', JSON.stringify(pages, null, 2) + '\n')
