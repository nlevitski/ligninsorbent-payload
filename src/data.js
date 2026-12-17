import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { listArticles } from './article-list.mjs'
import pages from '../docs/ru-pages.json'
export const origin = 'https://ligninsorbent.ru'
export const db = cache(() => getPayload({ config }))
export const globalData = cache(async (slug) =>
	(await db()).findGlobal({ slug, overrideAccess: false, depth: 1 }),
)
export const articles = cache(async (page) => listArticles(await db(), page))
export const article = cache(
	async (slug) =>
		(
			await (
				await db()
			).find({
				collection: 'articles',
				where: { slug: { equals: slug } },
				overrideAccess: false,
				limit: 1,
				depth: 1,
			})
		).docs[0],
)
export const index = cache(
	async () =>
		(
			await (
				await db()
			).find({
				collection: 'articles',
				overrideAccess: false,
				pagination: false,
				depth: 0,
				select: { slug: true, title: true, updatedAt: true },
			})
		).docs,
)
export function localized(text, c) {
	return text
		?.replaceAll('https://wa.me/375297290243', c.whatsapp || '')
		.replaceAll('+375 29 729 02 43', c.phone)
		.replaceAll('+375297290243', c.phone.replace(/[^+0-9]/g, ''))
}
export async function meta(doc, path, page = 1) {
	if (!doc) return {}
	const c = await globalData('settings'),
		m = doc.meta || {},
		og = m.openGraph || {},
		suffix = page > 1 ? ' — Страница ' + page : ''
	const url = origin + path,
		by = pages.find((p) => p.url === url)?.by
	const title = (m.title || doc.title) + suffix,
		description = localized(m.description, c)
	const image = og.ogImage || m.image || doc.cover
	return {
		title,
		description,
		keywords: m.keywords,
		robots: m.robots || undefined,
		alternates: {
			canonical: page > 1 ? url : m.canonicalURL || url,
			languages: by ? { 'ru-RU': url, 'ru-BY': by } : undefined,
		},
		openGraph: {
			title: og.ogTitle ? og.ogTitle + suffix : title,
			description: localized(og.ogDescription, c) || description,
			url,
			type: doc.slug ? 'article' : 'website',
			images: image ? [origin + image.url] : [],
		},
	}
}
export const catalogData = cache(async () => {
	const { products, uses } = await globalData('catalog')
	return {
		products: (products || [])
			.filter((p) => p.article?.slug && p.image?.url)
			.map((p) => [p.title, p.image.url, p.article.slug]),
		uses: (uses || [])
			.filter((p) => p.article?.slug)
			.map((p) => [p.title, p.article.slug, p.caption, p.image?.url]),
	}
})
