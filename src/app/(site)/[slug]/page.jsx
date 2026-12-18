import { ArticleTable, withArticleTables } from '@/components/article-table'
import { article, index, meta, origin } from '@/data'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { notFound } from 'next/navigation'
import { Arrow, Photo, Button } from '@/components/common'
import { Schema, Footer } from '@/components/content'
export async function generateStaticParams() {
	return (await index()).map(({ slug }) => ({ slug }))
}
export async function generateMetadata({ params }) {
	const { slug } = await params
	return meta(await article(slug), '/' + slug)
}
function text(n) {
	return n.text ?? n.children?.map(text).join('') ?? ''
}
export default async function Page({ params }) {
	const { slug } = await params,
		a = await article(slug)
	if (!a) notFound()
	const headings = a.content.root.children.filter((n) => n.type === 'heading' && text(n).trim())
	const primary = headings.some((n) => n.tag === 'h2') ? 'h2' : headings[0]?.tag
	const toc = headings
		.filter((n) => n.tag === primary)
		.map((n) => (
			<a key={headings.indexOf(n)} href={'#part-' + headings.indexOf(n)}>
				{text(n)}
			</a>
		))
	const converters = ({ defaultConverters }) => ({
		...defaultConverters,
		articleTable: ArticleTable,
		heading: ({ node, nodesToJSX }) => {
			const Tag = /^h[2-6]$/.test(node.tag) ? node.tag : 'h2'
			return <Tag id={'part-' + headings.indexOf(node)}>{nodesToJSX({ nodes: node.children })}</Tag>
		},
	})
	const ld = {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: a.title,
		datePublished: a.publishedAt,
		dateModified: a.sourceUpdatedAt || a.updatedAt,
		url: origin + '/' + slug,
		image: a.cover ? origin + a.cover.url : undefined,
	}
	return (
		<>
			<Schema doc={a.meta?.structuredData ? a : { meta: { structuredData: ld } }} />
			<main className="wrap">
				<div className="article-head grid">
					<div>
						<a href="/articles">
							<Arrow dir={225} /> Все статьи
						</a>
						<h1>{a.title}</h1>
						<span className="label">
							{new Date(a.publishedAt).toLocaleDateString('ru-RU', {
								year: 'numeric',
								month: 'long',
								day: 'numeric',
								timeZone: 'Europe/Moscow',
							})}
						</span>
					</div>
					<figure>
						<div className={'crop ' + slug}>
							<Photo image={a.cover} sizes="(max-width: 760px) 94vw, 38vw" priority />
						</div>
						{a.imgCaption && <figcaption>{a.imgCaption}</figcaption>}
					</figure>
				</div>
				<div className="reading grid">
					<aside>
						{toc.length > 0 && (
							<>
								<span className="label">Содержание</span>
								<nav>{toc}</nav>
								<details>
									<summary>Содержание</summary>
									{toc}
								</details>
							</>
						)}
						<Button />
					</aside>
					<article>
						{a.subtitle && <h2>{a.subtitle}</h2>}
						{a.mission && <strong>{a.mission}</strong>}
						<RichText data={withArticleTables(a.content)} converters={converters} />
						<Button>Запросить цену</Button>
					</article>
				</div>
			</main>
			<Footer />
		</>
	)
}
