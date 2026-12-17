import { origin, db, globalData, meta } from '@/data'
import { Footer, Schema } from '@/components/content'
import { Arrow } from '@/components/common'

const links = [
	{
		title: 'Производим СОРБЕНТ, АДСОРБЕНТ, ЭНТЕРОСОРБЕНТ - ЛИГНИН очищенный. Сорбент для ЛАРН. Брикеты пеллеты из лигнина',
		description:
			'Производим СОРБЕНТ, АДСОРБЕНТ, ЭНТЕРОСОРБЕНТ - ЛИГНИН гидролизный высокой степени очистки. Сорбент для ЛАРН. Россия Беларусь Казахстан Узбекистан Грузия Молдова',
		href: '/',
	},
	{
		title: 'Cтатьи о применении лигнина в различных сферах',
		description: 'Сорбент лигнин статьи научные исследования использование',
		href: '/articles',
	},
]

async function sitemapArticles() {
	const { docs } = await (
		await db()
	).find({
		collection: 'articles',
		overrideAccess: false,
		pagination: false,
		depth: 0,
		// The original HTML map omits the introductory article but includes /application.
		where: { slug: { not_equals: 'hydrolyzedlignin' } },
		sort: ['-sourceCreatedAt', 'legacyID'],
		select: {
			slug: true,
			title: true,
			sourceMetaDescription: true,
			summary: true,
			meta: { description: true },
		},
	})
	return docs.map((a) => ({
		href: '/' + a.slug,
		title: a.title,
		description: a.sourceMetaDescription || a.summary || a.meta?.description,
	}))
}

export async function generateMetadata() {
	return meta(await globalData('sitemap'), '/sitemap')
}
export default async function Page() {
	const [doc, entries] = await Promise.all([globalData('sitemap'), sitemapArticles()])
	// The Strapi sitemap inherited an Organization record from a different site.
	const schema = doc.meta?.structuredData
	const structuredData =
		schema?.['@type'] === 'Organization' || !schema
			? {
					'@context': 'https://schema.org',
					'@type': 'CollectionPage',
					name: doc.title,
					url: origin + '/sitemap',
				}
			: schema
	return (
		<>
			<Schema doc={{ meta: { structuredData } }} />
			<main className="wrap py-14">
				<h1>{doc.title}</h1>
				<nav className="site-index" aria-label={doc.title}>
					{[...links, ...entries].map(({ href, title, description }) => (
						<a href={href} key={href}>
							<div>
								<h2>{title}</h2>
								{description && <p>{description}</p>}
							</div>
							<Arrow />
						</a>
					))}
				</nav>
			</main>
			<Footer />
		</>
	)
}
