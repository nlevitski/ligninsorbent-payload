'use client'
import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'

function read(key) {
	try {
		return localStorage.getItem(key)
	} catch {
		return null
	}
}

export default function Analytics({ gtm, ga, ym, preview }) {
	const [open, setOpen] = useState(false)
	const [allowed, setAllowed] = useState(false)
	const active = useRef(false)
	const panel = useRef(null)
	const configured = Boolean(gtm || ga || ym)
	const enabled = configured || preview
	const key = configured ? 'ligninsorbent.analytics.v1' : 'ligninsorbent.analytics.preview.v1'
	useEffect(() => {
		if (!enabled) return
		function sync() {
			const stored = read(key)
			if (active.current && stored !== 'yes') return location.reload()
			active.current = stored === 'yes'
			setAllowed(active.current)
			setOpen(stored !== 'yes' && stored !== 'no' && location.pathname !== '/policy')
		}
		function settings() {
			setOpen(true)
			requestAnimationFrame(() => panel.current?.focus())
		}
		function storage(e) {
			if (!e.key || e.key === key) sync()
		}
		sync()
		window.addEventListener('storage', storage)
		window.addEventListener('pageshow', sync)
		window.addEventListener('analytics-settings', settings)
		return () => {
			window.removeEventListener('storage', storage)
			window.removeEventListener('pageshow', sync)
			window.removeEventListener('analytics-settings', settings)
		}
	}, [enabled, key])
	function decide(yes) {
		try {
			localStorage.setItem(key, yes ? 'yes' : 'no')
		} catch {
			/* use the choice for this page only */
		}
		setOpen(false)
		if (allowed && !yes) return location.reload()
		active.current = yes
		setAllowed(yes)
	}
	if (!enabled) return null
	return (
		<>
			{open && (
				<div
					className="consent"
					role="region"
					aria-labelledby="cookie-title"
					ref={panel}
					tabIndex={-1}
				>
					<h2 id="cookie-title">Аналитика сайта</h2>
					<p>
						Разрешите использовать cookie, чтобы понять, какие материалы полезны. Вы можете
						изменить выбор внизу страницы.
					</p>
					<a href="/policy">Политика конфиденциальности</a>
					<div>
						<button onClick={() => decide(false)}>Отказаться</button>
						<button onClick={() => decide(true)}>Разрешить</button>
					</div>
				</div>
			)}
			{allowed && gtm && (
				<Script id="gtm">{`(function(){window.dataLayer=window.dataLayer||[];dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});const tag=document.createElement('script');tag.src='https://www.googletagmanager.com/gtm.js?id=${gtm}';document.head.appendChild(tag)})()`}</Script>
			)}
			{allowed && ga && (
				<>
					<Script src={'https://www.googletagmanager.com/gtag/js?id=' + ga} />
					<Script id="ga-config">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}')`}</Script>
				</>
			)}
			{allowed && ym && (
				<Script id="metrika">{`(function(){window.ym=window.ym||function(){(ym.a=ym.a||[]).push(arguments)};ym.l=Date.now();const tag=document.createElement('script');tag.src='https://mc.yandex.ru/metrika/tag.js';document.head.appendChild(tag);ym(${ym},'init',{trackLinks:true,accurateTrackBounce:true})})()`}</Script>
			)}
		</>
	)
}

export function Preferences() {
	return (
		<button className="preferences" onClick={() => window.dispatchEvent(new Event('analytics-settings'))}>
			Настройки аналитики
		</button>
	)
}
