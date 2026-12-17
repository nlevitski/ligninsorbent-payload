import { smtpOptions } from '../../../mail.mjs'
import nodemailer from 'nodemailer'
const env = process.env
export async function POST(req) {
	const reply = (status, message) => Response.json({ message }, { status })
	const origin = req.headers.get('origin')
	if (origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get('host')))
		return reply(403, 'Неверный источник')
	if (Number(req.headers.get('content-length')) > 20000) return reply(413, 'Слишком большой запрос')
	const form = await req.formData().catch(() => null)
	const [name, phone, email, message, trap] = ['name', 'phone', 'email', 'message', 'website'].map((k) =>
		String(form?.get(k) || '').trim(),
	)
	if (
		trap ||
		!name ||
		name.length > 100 ||
		!message ||
		message.length > 2000 ||
		email.length > 254 ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
		!/^\+?\d{7,15}$/.test(phone.replace(/[ ()-]/g, ''))
	)
		return reply(400, 'Проверьте имя, телефон, почту и текст заявки.')
	const text = ['Имя: ' + name, 'Телефон: ' + phone, 'Email: ' + email, 'Сообщение: ' + message].join('\n')
	const pending = []
	if (env.SMTP_HOST && env.SMTP_FROM_EMAIL && env.SMTP_TARGET_EMAIL) {
		pending.push(
			nodemailer.createTransport(smtpOptions(env)).sendMail({
				from: env.SMTP_FROM_EMAIL,
				to: env.SMTP_TARGET_EMAIL,
				subject: 'Заявка с ligninsorbent.ru',
				text,
				replyTo: email,
			}),
		)
	}
	if (env.TELEGRAM_TOKEN && env.TELEGRAM_GROUP_CHAT_ID)
		pending.push(
			fetch('https://api.telegram.org/bot' + env.TELEGRAM_TOKEN + '/sendMessage', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ chat_id: env.TELEGRAM_GROUP_CHAT_ID, text }),
				signal: AbortSignal.timeout(8000),
			}).then(async (r) => {
				if (!r.ok || !(await r.json()).ok) throw Error('Telegram')
			}),
		)
	const results = await Promise.allSettled(pending)
	if (results.some((r) => r.status === 'rejected'))
		console.error('Не удалось доставить уведомление по одному из каналов')
	return results.some((r) => r.status === 'fulfilled')
		? reply(200, 'Спасибо! Заявка отправлена.')
		: reply(503, 'Не удалось отправить заявку. Свяжитесь с нами по телефону или почте.')
}
