import { origin, index, articles } from '@/data'
export const revalidate = 3600
export default async function sitemap() {
	const { totalPages } = await articles(1)
	return [
		{ url: origin },
		{ url: origin + '/policy' },
		{ url: origin + '/articles' },
		...Array.from({ length: totalPages - 1 }, (_, i) => ({ url: origin + '/articles/page/' + (i + 2) })),
		...(await index()).map((a) => ({ url: origin + '/' + a.slug, lastModified: a.updatedAt })),
	]
}
