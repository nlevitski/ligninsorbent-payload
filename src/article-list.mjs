// The introductory article occupies its own slot on the first page.
export async function listArticles(payload, page = 1) {
	if (!Number.isSafeInteger(page) || page < 1) throw new RangeError('Invalid page')
	const common = {
		collection: 'articles',
		overrideAccess: false,
		depth: 1,
		sort: ['-sourceCreatedAt', 'legacyID'],
		select: {
			slug: true,
			title: true,
			cardTitle: true,
			coverPreview: true,
			cover: true,
			publishedAt: true,
		},
	}
	const visible = { listed: { equals: true }, _status: { equals: 'published' } }
	const [intro] = (
		await payload.find({ ...common, where: { ...visible, featured: { equals: true } }, limit: 1 })
	).docs
	const result = await payload.find({
		...common,
		page,
		limit: 9,
		where: { ...visible, ...(intro ? { id: { not_equals: intro.id } } : {}) },
	})
	return {
		featured: page === 1 ? intro : undefined,
		articles: result.docs,
		total: result.totalDocs + Number(Boolean(intro)),
		page,
		totalPages: result.totalPages,
	}
}
