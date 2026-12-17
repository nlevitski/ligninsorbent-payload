import { articles, globalData, meta } from '@/data'
import { Arrow, Photo } from './common'
import { Cards, Footer, Schema } from './content'
import { notFound } from 'next/navigation'
const path = (n) => (n === 1 ? '/articles' : '/articles/page/' + n)
export async function listMeta(n) {
	return meta(await globalData('articles-page'), path(n), n)
}
export async function Listing({ n }) {
	if (!Number.isSafeInteger(n) || n < 1 || n > 100000) notFound()
	const [{ featured: f, articles: items, total, totalPages }, doc] = await Promise.all([
		articles(n),
		globalData('articles-page'),
	])
	if (n > totalPages) notFound()
	const unit = new Intl.PluralRules('ru').select(total)
	return (
		<>
			<main className="wrap listing">
				{n === 1 && <Schema doc={doc} />}
				<div className="section-title">
					<h1>Статьи о лигнине</h1>
					<span>
						{total} {{ one: 'материал', few: 'материала', many: 'материалов' }[unit]}
					</span>
				</div>
				{f && (
					<a className="featured grid items-center" href={'/' + f.slug}>
						<div className="crop">
							<Photo image={f.cover} sizes="(max-width:760px) 94vw, 48vw" priority />
						</div>
						<div>
							<span className="label">С чего начать</span>
							<h2>{f.cardTitle || f.title}</h2>Читать статью <Arrow />
						</div>
					</a>
				)}
				<Cards items={items} firstVisible={!f} />
				<nav className="paging flex items-center justify-center" aria-label="Страницы статей">
					{n > 1 && (
						<a href={path(n - 1)} aria-label="Назад">
							<Arrow dir={225} />
							<span>Назад</span>
						</a>
					)}
					{Array.from({ length: totalPages }, (_, i) => (
						<a key={i} href={path(i + 1)} aria-current={i + 1 === n ? 'page' : undefined}>
							{i + 1}
						</a>
					))}
					{n < totalPages && (
						<a href={path(n + 1)} aria-label="Далее">
							<span>Далее</span>
							<Arrow dir={45} />
						</a>
					)}
				</nav>
			</main>
			<Footer />
		</>
	)
}
