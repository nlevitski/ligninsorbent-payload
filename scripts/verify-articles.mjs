import { sitePages } from '../src/site.mjs'
import { listArticles } from '../src/article-list.mjs'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { getPayload } from 'payload'
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import config from '../src/payload.config.mjs'
import titles from './card-titles.json' with { type: 'json' }
import sharp from 'sharp'

const source = JSON.parse(await readFile('data/source/articles.json', 'utf8'))
const urls = JSON.parse(await readFile('docs/ru-pages.json', 'utf8'))
const pages = JSON.parse(await readFile('data/source/pages.json', 'utf8'))
const report = {
	seo: 0,
	pagination: [],
	articles: 0,
	listed: 0,
	teasers: 0,
	media: 0,
	headings: 0,
	lists: 0,
	links: 0,
	slugs: [],
}
const payload = await getPayload({ config })
// Independent traversal of both representations, ignoring only empty text leaves.
function tokens(nodes, legacy) {
	return nodes.flatMap((n) => {
		if (n.type === 'text') {
			const mask = legacy
				? Number(!!n.bold) +
					2 * !!n.italic +
					4 * !!n.strikethrough +
					8 * !!n.underline +
					16 * !!n.code
				: n.format
			return n.text.split('\n').flatMap((t, i) => [...(i ? ['br'] : []), ...(t ? [[mask, t]] : [])])
		}
		if (n.type === 'linebreak') return ['br']
		const type = n.type === 'list-item' ? 'listitem' : n.type
		let label = type
		if (type === 'heading') label = legacy ? 'h' + n.level : n.tag
		if (type === 'list') label = legacy ? (n.format === 'ordered' ? 'ol' : 'ul') : n.tag
		if (type === 'link') label = legacy ? n.url : n.fields.url
		if (!legacy && ['list', 'heading', 'link'].includes(type)) report[type + 's']++
		return [[label, tokens(n.children, legacy)]]
	})
}
try {
	const { docs } = await payload.find({
		collection: 'articles',
		pagination: false,
		depth: 0,
		overrideAccess: false,
	})
	assert.equal(docs.length, source.length)
	assert.deepEqual(
		docs.map((a) => a.slug).sort(),
		urls
			.slice(2)
			.map((u) => new URL(u.url).pathname.slice(1))
			.sort(),
	)
	const { docs: media } = await payload.find({ collection: 'media', pagination: false, depth: 0 })
	const paths = new Map()
	for (const image of media) {
		const meta = await sharp('data/media/' + image.filename).metadata()
		assert.equal(meta.width, image.width)
		assert.equal(meta.height, image.height)
		paths.set(image.id, image.sourcePath)
	}
	report.media = media.length
	function checkSEO(seo, meta) {
		const aliases = {
			metaTitle: 'title',
			metaDescription: 'description',
			metaImage: 'image',
			metaRobots: 'robots',
			metaViewport: 'viewport',
		}
		for (const [from, to] of [
			[seo, meta],
			[seo.openGraph, meta.openGraph],
		]) {
			for (const [k, val] of Object.entries(from)) {
				if (k === 'id' || k === 'openGraph') continue
				const value = to[aliases[k] ?? k]
				if (k.endsWith('Image')) assert.equal(value == null ? undefined : paths.get(value), val?.url)
				else assert.deepEqual(value ?? null, val ?? null, k)
			}
		}
		report.seo++
	}
	for (const row of source) {
		const a = docs.find((a) => a.legacyID === row.documentId)
		assert.equal(a._status, 'published')
		assert.equal(a.slug, row.path)
		assert.equal(a.cardTitle, titles[row.path] ?? row.titleSmall ?? row.title)
		assert.equal(a.featured, row.path === 'hydrolyzedlignin')
		assert.equal(a.sourceMetaDescription, row.metaDescription)
		assert.equal(a.sourceMetaKeywords, row.metaKeywords)
		assert.equal(a.sourceUpdatedAt, row.updatedAt)
		assert.equal(a.sourceCreatedAt, row.createdAt)
		for (const k of [
			'title',
			'titleSmall',
			'summary',
			'subtitle',
			'mission',
			'imgCaption',
			'listed',
			'publishedAt',
		])
			assert.equal(a[k] ?? null, row[k] ?? null, k + ' ' + row.path)
		for (const k of ['cover', 'coverPreview']) assert.equal(paths.get(a[k]), row[k]?.url)
		for (const k of ['content', 'teaser']) {
			assert.deepEqual(
				tokens(a[k]?.root.children ?? [], false),
				tokens(row[k] ?? [], true),
				row.path + ' ' + k,
			)
			if (!row[k]?.length) continue
			const html = convertLexicalToHTML({ data: a[k] })
			assert.ok(html.includes('payload-richtext') && !html.includes('unknown node'))
			if (k === 'teaser') report.teasers++
		}
		checkSEO(row.seo[0], a.meta)
		report.articles++
		if (a.listed) report.listed++
		report.slugs.push(a.slug)
	}
	for (const { slug, source: key } of sitePages) {
		const page = await payload.findGlobal({ slug, depth: 0, overrideAccess: false })
		const p = pages[key]
		assert.equal(page.title, p.title ?? p.siteName)
		checkSEO(p.seo[0] ?? p.seo, page.meta)
		if (slug === 'home') {
			const counts = { headings: report.headings, links: report.links }
			assert.deepEqual(tokens(page.about.root.children, false), tokens(pages.about.content, true))
			report.about = { blocks: page.about.root.children.length, links: report.links - counts.links }
			Object.assign(report, counts)
		}
	}
	const slugs = []
	for (let i = 1; ; i++) {
		const { articles, featured, totalPages, total } = await listArticles(payload, i)
		assert.equal(total, report.listed)
		const batch = featured ? [featured, ...articles] : articles
		report.pagination.push(batch.length)
		slugs.push(...batch.map((a) => a.slug))
		if (i >= totalPages) break
	}
	assert.deepEqual(slugs, [
		'hydrolyzedlignin',
		...source.filter((a) => a.listed && a.path !== 'hydrolyzedlignin').map((a) => a.path),
	])
	await writeFile('docs/import-check.json', JSON.stringify(report, null, 2) + '\n')
	console.log(report)
} finally {
	await payload.destroy()
}
