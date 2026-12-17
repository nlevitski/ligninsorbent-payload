import { sitePages } from '../src/site.mjs'
import { getPayload } from 'payload'
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { lexical } from './lexical.mjs'
import config from '../src/payload.config.mjs'
import titles from './card-titles.json' with { type: 'json' }

const rows = JSON.parse(await readFile('data/source/articles.json', 'utf8'))
const pages = JSON.parse(await readFile('data/source/pages.json', 'utf8'))
const pageSEO = (page) => (Array.isArray(page.seo) ? page.seo[0] : page.seo)
const files = new Map()
for (const row of [
	...rows,
	...sitePages.map(({ source }) => {
		const p = pages[source]
		return { ...p, site: p.site ?? p.for, seo: [pageSEO(p)] }
	}),
]) {
	if (row.site !== 'ligninsorbent.ru' || !row.publishedAt || row.contentMD || row.seo.length !== 1)
		throw Error('Check source: ' + row.path)
	const seo = row.seo[0]
	for (const image of [row.cover, row.coverPreview, seo.metaImage, seo.openGraph?.ogImage]) {
		if (!image || files.has(image.url)) continue
		if (!/^\/uploads\/[\w.-]+\.(webp|png|jpe?g)$/i.test(image.url)) throw Error(image.url)
		const filePath = path.resolve('../lignin-service/public' + image.url)
		if (Math.abs((await stat(filePath)).size - image.size * 1000) > 6)
			throw Error('Local file differs: ' + image.url)
		files.set(image.url, { image, filePath })
	}
}
await mkdir('data/media', { recursive: true })
const payload = await getPayload({ config })
try {
	const ids = new Map()
	for (const [sourcePath, { image, filePath }] of files) {
		const old = await payload.find({
			collection: 'media',
			where: { sourcePath: { equals: sourcePath } },
			limit: 1,
			depth: 0,
		})
		const media =
			old.docs[0] ??
			(await payload.create({
				collection: 'media',
				filePath,
				data: {
					sourcePath,
					alt: image.alternativeText,
					caption: image.caption,
				},
			}))
		ids.set(sourcePath, media.id)
	}
	const rel = (img) => (img ? ids.get(img.url) : null)
	function meta(source) {
		const {
			metaTitle,
			metaDescription,
			metaImage,
			keywords,
			metaRobots,
			metaViewport,
			canonicalURL,
			structuredData,
			openGraph,
		} = source
		const { id, ogImage, ...og } = openGraph || {}
		return {
			title: metaTitle,
			description: metaDescription,
			image: rel(metaImage),
			keywords,
			robots: metaRobots,
			viewport: metaViewport,
			canonicalURL,
			structuredData,
			openGraph: { ...og, ogImage: rel(ogImage) },
		}
	}
	const globals = {}
	for (const { slug, source } of sitePages) {
		const page = pages[source]
		const current = await payload.findGlobal({ slug, depth: 0 })
		globals[slug] = current.updatedAt
			? current
			: await payload.updateGlobal({
					slug,
					depth: 0,
					data: {
						title: page.title ?? page.siteName,
						meta: meta(pageSEO(page)),
						...(slug === 'home' ? { about: lexical(pages.about.content) } : {}),
					},
				})
	}
	const articles = []
	for (const r of rows) {
		const data = {
			_status: 'published',
			legacyID: r.documentId,
			slug: r.path,
			listed: r.listed,
			featured: r.path === 'hydrolyzedlignin',
			publishedAt: r.publishedAt,
			sourceCreatedAt: r.createdAt,
			sourceUpdatedAt: r.updatedAt,
			title: r.title,
			titleSmall: r.titleSmall,
			cardTitle: titles[r.path] ?? r.titleSmall ?? r.title,
			summary: r.summary,
			subtitle: r.subtitle,
			mission: r.mission,
			imgCaption: r.imgCaption,
			cover: rel(r.cover),
			coverPreview: rel(r.coverPreview),
			content: lexical(r.content),
			teaser: lexical(r.teaser),
			sourceMetaDescription: r.metaDescription,
			sourceMetaKeywords: r.metaKeywords,
			meta: meta(r.seo[0]),
		}
		const previous = await payload.find({
			collection: 'articles',
			where: { legacyID: { equals: r.documentId } },
			draft: true,
			depth: 0,
			limit: 1,
		})
		// Never overwrite edits on rerun.
		const article = previous.docs[0] ?? (await payload.create({ collection: 'articles', data, depth: 0 }))
		articles.push(article)
	}
	await writeFile(
		'data/articles.lexical.json',
		JSON.stringify({ media: Object.fromEntries(ids), globals, articles }, null, 2) + '\n',
	)
	console.log(articles.length, 'articles,', ids.size, 'media')
} finally {
	await payload.destroy()
}
