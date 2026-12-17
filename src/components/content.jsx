import { Privacy } from './privacy'
import { Photo, Arrow, Contacts } from './common'
import { localized, globalData } from '@/data'
export async function Schema({ doc }) {
	let value = doc.meta?.structuredData
	if (!value) return null
	const c = await globalData('settings')
	if (typeof value === 'string') {
		try {
			value = JSON.parse(value)
		} catch {
			return null
		}
	}
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{
				__html: JSON.stringify(value, (_, v) =>
					typeof v === 'string' ? localized(v, c) : v,
				).replaceAll('<', '\\u003c'),
			}}
		/>
	)
}
export function date(d) {
	return new Date(d).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' })
}
export function Cards({ items, home = false, firstVisible = false }) {
	return (
		<div className="cards grid">
			{items.map((a, i) => (
				<a key={a.slug} href={'/' + a.slug}>
					<div className={'crop ' + a.slug}>
						<Photo
							image={a.coverPreview || a.cover}
							priority={firstVisible && i === 0}
							sizes="(max-width: 720px) 94vw, (max-width: 1400px) 31vw, 412px"
						/>
					</div>
					{!home && <time dateTime={a.publishedAt}>{date(a.publishedAt)}</time>}
					<h3 className="flex justify-between gap-3">
						{a.cardTitle || a.title}
						{!home && <Arrow />}
					</h3>
				</a>
			))}
		</div>
	)
}
export async function Footer() {
	const c = await globalData('settings')
	return (
		<footer>
			<div className="wrap compact">
				<div>
					<span className="label">{c.company}</span>
					<Contacts c={c} />
					<a href={'mailto:' + c.email}>{c.email}</a>
				</div>
				<a href="/sitemap">Карта сайта</a>
				<a href="#top">
					К началу <Arrow dir={-45} />
				</a>
			</div>
			<div className="wrap">
				<Privacy />
			</div>
		</footer>
	)
}
