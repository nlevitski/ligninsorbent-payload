import Image from 'next/image'
export const nav = [
	['Продукция', '/#products'],
	['Применение', '/#uses'],
	['О компании', '/#about'],
	['Статьи', '/articles'],
	['Контакты', '/#contacts'],
]
export function Arrow({ dir = 0 }) {
	return (
		<svg
			aria-hidden="true"
			className="arrow"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path transform={'rotate(' + dir + ' 12 12)'} d="M5 19 19 5M5 5h14v14" />
		</svg>
	)
}
export function Button({ children = 'Запросить цену', href = '/#request' }) {
	return (
		<a className="cta" href={href}>
			{children}
			<Arrow />
		</a>
	)
}
export function Photo({ image, sizes, priority = false, alt = '' }) {
	return image ? (
		<Image
			className="photo"
			src={typeof image === 'string' ? image : image.url}
			alt={alt || image.alt || ''}
			fill
			sizes={sizes}
			preload={priority}
		/>
	) : null
}
export function Contacts({ c }) {
	return (
		<div className="contact flex items-center">
			<a href={'tel:' + c.phone.replace(/[^+0-9]/g, '')}>{c.phone}</a>
			<div className="social flex">
				{[
					['Telegram', c.telegram, 'telegram'],
					['WhatsApp', c.whatsapp, 'whatsup'],
					['Instagram', c.instagram, 'instagram'],
				].map(
					([label, url, file]) =>
						url && (
							<a
								key={label}
								aria-label={label}
								href={url}
								target="_blank"
								rel="noopener noreferrer"
							>
								<i style={{ maskImage: 'url(/img/' + file + '.svg)' }} />
							</a>
						),
				)}
			</div>
		</div>
	)
}
export function Logo() {
	return (
		<a href="/" aria-label="Лигнин — главная">
			<img className="logo" src="/logo.svg" width="60" height="37" alt="" />
		</a>
	)
}
