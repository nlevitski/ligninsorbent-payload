'use client'
import { useState } from 'react'
import { Arrow } from './common'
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
					<input name="name" autoComplete="name" maxLength={100} required />
				</label>
				<label>
					Телефон
					<input type="tel" autoComplete="tel" name="phone" maxLength={32} required />
				</label>
			</div>
			<label>
				Электронная почта
				<input type="email" autoComplete="email" name="email" maxLength={254} required />
			</label>
			<label>
				Объём, город и другие пожелания
				<textarea name="message" rows={2} maxLength={2000} required />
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
