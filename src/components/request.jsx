'use client'
import { useRef, useState } from 'react'
import { Arrow } from './common'
// Only mirror a new suffix for the duration of its entrance. The native
// control owns selection, composition, scrolling and the submitted value.
function Field({ multiline, ...props }) {
	const Control = multiline ? 'textarea' : 'input'
	const overlay = useRef(null)
	function clear() {
		overlay.current?.replaceChildren()
	}
	function type({ currentTarget: field, nativeEvent: event }) {
		clear()
		const { data, inputType, isComposing } = event
		if (
			isComposing ||
			inputType !== 'insertText' ||
			!data ||
			!data.trim() ||
			!field.value.endsWith(data) ||
			(field.selectionStart != null && field.selectionStart !== field.value.length) ||
			field.scrollWidth > field.clientWidth ||
			field.scrollHeight > field.clientHeight ||
			!window.matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)').matches
		)
			return
		const next = document.createElement('span')
		next.textContent = data
		overlay.current.append(field.value.slice(0, -data.length), next)
		next.animate(
			[
				{ opacity: 0.35, filter: 'blur(1.6px)', transform: 'translateY(2px)' },
				{ opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' },
			],
			{ duration: 145, easing: 'ease-out' },
		).onfinish = () => {
			if (next.isConnected) clear()
		}
	}
	return (
		<span className="entry">
			<Control
				{...props}
				onInput={type}
				onBlur={clear}
				onScroll={clear}
				onPointerDown={clear}
				onKeyDown={clear}
			/>
			<span className="typed" aria-hidden="true" ref={overlay} />
		</span>
	)
}

export function Request() {
	const [state, set] = useState('')
	async function submit(e) {
		e.preventDefault()
		const form = e.currentTarget
		set('Отправляем…')
		try {
			const res = await fetch('/api/request', { method: 'POST', body: new FormData(form) })
			const result = await res.json()
			set(result.message)
			if (res.ok) form.reset()
		} catch {
			set('Ошибка сети. Попробуйте ещё раз.')
		}
	}
	return (
		<form id="request" tabIndex={-1} onSubmit={submit} method="post" action="/api/request">
			<div className="grid grid-cols-2 gap-6">
				<label>
					Имя
					<Field name="name" autoComplete="name" maxLength={100} required />
				</label>
				<label>
					Телефон
					<Field type="tel" autoComplete="tel" name="phone" maxLength={32} required />
				</label>
			</div>
			<label>
				Электронная почта
				<Field type="email" autoComplete="email" name="email" maxLength={254} required />
			</label>
			<label>
				Объём, город и другие пожелания
				<Field multiline name="message" rows={2} maxLength={2000} required />
			</label>
			<input hidden tabIndex={-1} autoComplete="off" name="website" />
			<button className="cta" disabled={state === 'Отправляем…'}>
				Отправить заявку
				<Arrow />
			</button>
			<a className="form-policy" href="/policy" target="_blank" rel="noopener">
				Политика конфиденциальности
			</a>
			<p role="status">{state}</p>
		</form>
	)
}
export function MapBlock() {
	const [active, set] = useState(false)
	return (
		<div className="map">
			{active ? (
				<iframe
					title="Москва на Яндекс Картах"
					src="https://yandex.ru/map-widget/v1/?ll=37.617635%2C55.755814&pt=37.617635%2C55.755814%2Cpm2rdm&z=11"
				/>
			) : (
				<button onClick={() => set(true)}>
					<strong>Москва</strong>
					<span>Центр города</span>Открыть Яндекс Карты <Arrow />
				</button>
			)}
		</div>
	)
}
