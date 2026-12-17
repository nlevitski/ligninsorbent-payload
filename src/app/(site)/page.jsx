import { Privacy } from '@/components/privacy'
import { article, catalogData, globalData, meta } from '@/data'
import { Contacts, Arrow, Photo, Button } from '@/components/common'
import { Schema, Cards } from '@/components/content'
import { Samples, Industries } from '@/components/showcase'
import { Request, MapBlock } from '@/components/request'
import { RichText } from '@payloadcms/richtext-lexical/react'
export async function generateMetadata() {
	return meta(await globalData('home'), '')
}
function About({ data, company }) {
	if (!data) return null
	const blocks = data.root.children
	const txt = (n) => n.text ?? (n.type === 'linebreak' ? '\n' : n.children?.map(txt).join('') || '')
	const lines = blocks
		.flatMap((n) => txt(n).split('\n'))
		.map((s) => s.trim())
		.filter(Boolean)
	const links = blocks.flatMap((n) => n.children || []).filter((n) => n.type === 'link')
	// Legacy headings inside paragraphs are bold lines separated by soft breaks.
	// Keep edited content in normal Lexical flow if its structure changes.
	const start = lines.indexOf('Качество')
	const docs = lines.indexOf('Документы', start)
	if (start < 3 || docs !== start + 6 || lines.length !== docs + 8 || links.length !== 3)
		return (
			<div className="about">
				<RichText data={data} />
			</div>
		)
	return (
		<div className="about grid">
			<div>
				<span className="label">О компании</span>
				<h2>{company}</h2>
				<p>{lines.slice(2, start).join(' ')}</p>
				<h3>{lines.at(-1)}</h3>
				{lines.slice(docs + 2, -2).map((name, i) =>
					links[i] ? (
						<a key={name} href={links[i].fields.url}>
							{name}
							<Arrow />
						</a>
					) : (
						<div className="plain" key={name}>
							{name}
						</div>
					),
				)}
				<p>{lines.at(-2)}</p>
			</div>
			<div>
				{[start, start + 2, start + 4].map((i) => (
					<div key={i}>
						<h3>{lines[i]}</h3>
						<p>{lines[i + 1]}</p>
					</div>
				))}
				<p>{lines[docs + 1]}</p>
			</div>
		</div>
	)
}
export default async function Home() {
	const [home, c, stories, { products, uses }] = await Promise.all([
		globalData('home'),
		globalData('settings'),
		Promise.all(
			[
				'hydrolyzedlignin',
				'burnoutagent',
				'pellets',
				'agriculture',
				'ligninsoil',
				'ligninfertilizer',
			].map((s) => article(s)),
		),
		catalogData(),
	])
	const photos = await Promise.all(
		uses.map(async ([, slug, , image]) => image || (await article(slug))?.cover?.url),
	)
	return (
		<>
			<Schema doc={home} />
			<main className="wrap">
				<div className="hero grid items-center">
					<div>
						<span className="label">От производителя</span>
						<h1>{c.heading}</h1>
						<p>{c.intro}</p>
						<div className="actions flex items-center">
							<Button />
							<a href="#products">
								Продукция <Arrow dir={135} />
							</a>
						</div>
					</div>
					{products.length > 0 && <Samples products={products} />}
				</div>
				<section id="products" tabIndex={-1}>
					<div className="section-title">
						<h2>Продукция</h2>
						<p>Выберите материал, чтобы узнать подробнее</p>
					</div>
					<div className="products grid">
						{products.map(([title, img, slug], i) => (
							<a key={img} href={'/' + slug}>
								<div className="crop">
									<Photo image={img} sizes="(max-width: 720px) 94vw, 31vw" alt={title} />
								</div>
								<div className="flex">
									<small>0{i + 1}</small>
									<h3>{title}</h3>
									<Arrow />
								</div>
							</a>
						))}
					</div>
				</section>
				<section id="uses" tabIndex={-1}>
					<h2>Применение</h2>
					{uses.length > 0 && <Industries photos={photos} uses={uses} />}
				</section>
				<section id="about" tabIndex={-1}>
					<About data={home.about} company={c.company} />
				</section>
				<section>
					<div className="section-title">
						<h2>Статьи</h2>
						<a href="/articles">
							Все статьи <Arrow />
						</a>
					</div>
					<Cards home items={stories.filter(Boolean)} />
				</section>
			</main>
			<footer id="contacts" tabIndex={-1}>
				<div className="wrap">
					<div className="request grid">
						<div>
							<span className="label">Заявка на поставку</span>
							<h2>Запросить цену</h2>
							<p>Укажите объём партии и город доставки, чтобы мы рассчитали стоимость.</p>
						</div>
						<Request />
						<div>
							<Contacts c={c} />
							<a href={'mailto:' + c.email}>{c.email}</a>
						</div>
					</div>
					<MapBlock />
					<div className="flex justify-between py-8 text-sm">
						<span>
							©{' '}
							{new Intl.DateTimeFormat('ru-RU', {
								year: 'numeric',
								timeZone: 'Europe/Moscow',
							}).format(new Date())}{' '}
							{c.company}
						</span>
						<a href="/sitemap">Карта сайта</a>
					</div>
				</div>
				<div className="wrap">
					<Privacy />
				</div>
			</footer>
		</>
	)
}
