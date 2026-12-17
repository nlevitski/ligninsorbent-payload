import { seoPlugin } from '@payloadcms/plugin-seo'

export const sitePages = [
	{ slug: 'home', label: 'Главная', url: '', source: 'home' },
	{ slug: 'articles-page', label: 'Список статей', url: '/articles', source: 'articlesPage' },
	{ slug: 'sitemap', label: 'Карта сайта', url: '/sitemap', source: 'sitemap' },
]
export const globals = sitePages.map(({ slug, label }) => ({
	slug,
	label,
	access: { read: () => true },
	fields: [
		{ type: 'text', name: 'title', label: 'Название' },
		...(slug === 'home' ? [{ name: 'about', type: 'richText', label: 'О компании' }] : []),
	],
}))
const text = (name, label, type = 'text') => ({ name, label, type })
export const siteSEO = seoPlugin({
	collections: ['articles'],
	globals: sitePages.map((page) => page.slug),
	uploadsCollection: 'media',
	fields: ({ defaultFields }) => [
		...defaultFields,
		text('keywords', 'Ключевые слова', 'textarea'),
		text('robots', 'Robots'),
		text('viewport', 'Viewport'),
		text('canonicalURL', 'Canonical URL'),
		{ name: 'structuredData', type: 'json', label: 'JSON-LD' },
		{
			name: 'openGraph',
			type: 'group',
			label: 'Open Graph',
			fields: [
				text('ogTitle', 'Заголовок'),
				text('ogDescription', 'Описание', 'textarea'),
				text('ogType', 'Тип'),
				text('ogUrl', 'URL'),
				{ name: 'ogImage', label: 'Изображение', type: 'upload', relationTo: 'media' },
			],
		},
	],
	generateURL: ({ doc, globalSlug }) =>
		'https://ligninsorbent.ru' +
		(sitePages.find((p) => p.slug === globalSlug)?.url ?? '/' + (doc?.slug ?? '')),
})
