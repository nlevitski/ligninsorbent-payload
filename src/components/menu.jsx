'use client'
import { useRef, useState } from 'react'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet'
import { nav, Contacts, Logo, Arrow, Button } from './common'
export default function Menu({ c, products, uses }) {
	const [open, set] = useState(false)
	const anchor = useRef(null)
	function navigate(event) {
		const link = event.target.closest('a')
		if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey) return
		if (link.pathname === location.pathname && link.hash) {
			anchor.current = document.getElementById(link.hash.slice(1))
		}
		set(false)
	}
	function focusSection(event) {
		const section = anchor.current
		anchor.current = null
		if (!section) return
		event.preventDefault()
		section.focus({ preventScroll: true })
		section.scrollIntoView()
	}
	return (
		<Sheet open={open} onOpenChange={set}>
			<SheetTrigger aria-label="Открыть меню" className="burger">
				<svg width="24" height="24">
					<path stroke="currentColor" strokeWidth="2" d="M0 8h24M0 16h24" />
				</svg>
			</SheetTrigger>
			<SheetContent onClick={navigate} onCloseAutoFocus={focusSection}>
				<SheetTitle className="sr-only">Меню</SheetTitle>
				<div className="bar flex items-center">
					<Logo />
					<Contacts c={c} />
					<SheetClose className="burger" aria-label="Закрыть">
						<svg width="24" height="24">
							<path stroke="currentColor" strokeWidth="2" d="M3 3l18 18M3 21L21 3" />
						</svg>
					</SheetClose>
				</div>
				<nav>
					<a href="/">Главная</a>
					{nav.map(([title, url], i) =>
						i < 2 ? (
							<details name="sections" key={url}>
								<summary>{title}</summary>
								{(i ? uses : products).map((row) => (
									<a key={row[0]} href={'/' + row[i ? 1 : 2]}>
										{row[0]}
										<Arrow />
									</a>
								))}
							</details>
						) : (
							<a key={url} href={url}>
								{title}
							</a>
						),
					)}
				</nav>
				<div className="mt-auto pb-7">
					<Button />
					<a className="block mt-6" href={'mailto:' + c.email}>
						{c.email}
					</a>
				</div>
			</SheetContent>
		</Sheet>
	)
}
