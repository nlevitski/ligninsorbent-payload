import { getPayload } from 'payload'
import config from '../src/payload.config.mjs'
import { defaults } from '../src/settings.mjs'
import { products, uses } from '../src/catalog.mjs'
const payload = await getPayload({ config })
try {
	if (!(await payload.findGlobal({ slug: 'settings' })).updatedAt)
		await payload.updateGlobal({ slug: 'settings', data: defaults })
	if (!(await payload.findGlobal({ slug: 'catalog' })).updatedAt) {
		const { docs } = await payload.find({ collection: 'articles', pagination: false, depth: 0 })
		const article = (slug) => docs.find((d) => d.slug === slug).id
		const cards = []
		for (const [title, file, slug] of products) {
			const sourcePath = '/img/' + file + '.webp'
			const [existing] = (
				await payload.find({ collection: 'media', where: { sourcePath: { equals: sourcePath } } })
			).docs
			const image =
				existing ??
				(await payload.create({
					collection: 'media',
					filePath: 'public' + sourcePath,
					data: { sourcePath, alt: title },
				}))
			cards.push({ title, image: image.id, article: article(slug) })
		}
		await payload.updateGlobal({
			slug: 'catalog',
			data: {
				products: cards,
				uses: uses.map(([title, slug, caption]) => ({ title, article: article(slug), caption })),
			},
		})
	}
} finally {
	await payload.destroy()
}
