import { analytics } from '@/components/privacy'
import './site.css'
import Analytics from '@/components/analytics'
import { globalData, catalogData, origin } from '@/data'
import { nav, Logo, Contacts } from '@/components/common'
import Menu from '@/components/menu'
export const metadata = { metadataBase: new URL(origin), icons: { icon: '/favicon.svg' } }
export const revalidate = 3600
export default async function Layout({ children }) {
	const catalog = await catalogData()
	const { phone, email, telegram, whatsapp, instagram } = await globalData('settings'),
		c = { phone, email, telegram, whatsapp, instagram }
	return (
		<html lang="ru">
			<head>
				<link
					rel="preload"
					href="/fonts/TildaSans-VF.woff2"
					as="font"
					type="font/woff2"
					crossOrigin="anonymous"
				/>
			</head>
			<body id="top">
				<header className="wrap bar flex items-center">
					<Logo />
					<nav className="flex items-center">
						{nav.map(([label, href]) => (
							<a key={href} href={href}>
								{label}
							</a>
						))}
					</nav>
					<Contacts c={c} />
					<Menu c={c} {...catalog} />
				</header>
				{children}
				<Analytics {...analytics} />
			</body>
		</html>
	)
}
