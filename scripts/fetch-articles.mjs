import { mkdir, writeFile } from 'node:fs/promises'
const site = 'ligninsorbent.ru'
async function get(path, params) {
	const res = await fetch('https://' + site + '/api/' + path + '?' + new URLSearchParams(params))
	if (!res.ok) throw Error(path + ' ' + res.status + ' ' + (await res.text()).slice(0, 250))
	return res.json()
}
async function pages(path, params) {
	const items = []
	for (let page = 1; ; page++) {
		const { data, meta } = await get(path, {
			...params,
			'pagination[page]': page,
			'pagination[pageSize]': 25,
		})
		items.push(...data)
		if (page >= meta.pagination.pageCount) return items
	}
}
const rows = await pages('articles', {
	'filters[site]': site,
	status: 'published',
	'populate[cover]': 'true',
	'populate[coverPreview]': 'true',
	'populate[seo][populate][openGraph][populate]': 'ogImage',
	'populate[seo][populate][metaImage]': 'true',
	'sort[0]': 'createdAt:desc',
	'sort[1]': 'documentId:asc',
})
const excluded = new Set(
	(await pages('excluded-articles', { 'populate[article][fields][0]': 'documentId' })).map(
		(e) => e.article?.documentId,
	),
)
if (
	!rows.length ||
	rows.some((r) => r.site !== site || !r.publishedAt) ||
	new Set(rows.map((r) => r.path)).size !== rows.length
)
	throw Error('Empty, mixed or duplicate data')
await mkdir('data/source', { recursive: true })
await writeFile(
	'data/source/articles.json',
	JSON.stringify(
		rows.map((r) => ({ ...r, listed: !excluded.has(r.documentId) })),
		null,
		2,
	),
)
console.log(rows.length)
