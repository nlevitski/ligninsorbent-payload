import { Footer } from '@/components/content'
import { origin } from '@/data'
import lines from './text.json'

const [title, intro, ...body] = lines
const sections = []
for (const line of body) {
	if (/^\d\. /.test(line)) sections.push({ heading: line, paragraphs: [] })
	else sections.at(-1).paragraphs.push(line)
}
export const metadata = { title, description: intro, alternates: { canonical: origin + '/policy' } }

export default function Policy() {
	return (
		<>
			<main className="wrap policy">
				<h1>{title}</h1>
				<div className="policy-grid">
					<nav aria-label="Содержание политики">
						{sections.map(({ heading }, i) => (
							<a key={heading} href={'#section-' + (i + 1)}>
								{heading}
							</a>
						))}
					</nav>
					<article>
						<p>{intro}</p>
						{sections.map(({ heading, paragraphs }, i) => (
							<section key={heading} id={'section-' + (i + 1)}>
								<h2>{heading}</h2>
								{paragraphs.map((text, j) => (
									<p key={j}>{text}</p>
								))}
							</section>
						))}
					</article>
				</div>
			</main>
			<Footer />
		</>
	)
}
