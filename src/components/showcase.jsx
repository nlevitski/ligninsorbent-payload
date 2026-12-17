'use client'
import { useState } from 'react'
import { Photo, Arrow } from './common'
export function Samples({ products }) {
	const [i, select] = useState(0),
		[name, img] = products[i]
	return (
		<div className="sample crop">
			<Photo image={img} sizes="(max-width: 760px) 94vw, 48vw" priority alt={name} />
			<span className="label">Образец　/　0{i + 1}</span>
			<div>
				<p aria-live="polite">{name}</p>
				<div className="flex gap-2">
					{products.map(([title], j) => (
						<button
							key={title}
							aria-label={title}
							aria-pressed={i === j}
							onClick={() => select(j)}
						/>
					))}
				</div>
			</div>
		</div>
	)
}
export function Industries({ photos, uses }) {
	const [i, set] = useState(0)
	return (
		<div className="industries grid">
			<figure>
				<div className="crop">
					<Photo image={photos[i]} sizes="(max-width:760px) 1px, 42vw" alt={uses[i][0]} />
				</div>
				<figcaption>{uses[i][2]}</figcaption>
			</figure>
			<div>
				{uses.map(([title, slug], j) => (
					<a
						key={slug}
						href={'/' + slug}
						onFocus={() => set(j)}
						onMouseEnter={() => set(j)}
						className="flex items-center justify-between"
						data-active={i === j}
					>
						{title}
						<Arrow />
					</a>
				))}
			</div>
		</div>
	)
}
