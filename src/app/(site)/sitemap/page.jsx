import { origin, index, globalData, meta } from '@/data'
import { Footer, Schema } from '@/components/content'
export async function generateMetadata() {
	return meta(await globalData('sitemap'), '/sitemap')
}
export default async function Page() {
	const doc = await globalData('sitemap')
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
				<nav className="grid gap-5 py-10">
					<a href="/">Главная</a>
					<a href="/policy">Политика конфиденциальности</a>
					<a href="/articles">Статьи</a>
					{(await index()).map((a) => (
						<a href={'/' + a.slug} key={a.slug}>
							{a.title}
						</a>
					))}
				</nav>
			</main>
			<Footer />
		</>
	)
}
