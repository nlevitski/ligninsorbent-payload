import test from 'node:test'
import assert from 'node:assert/strict'
import nodemailer from 'nodemailer'
import { POST } from '../src/app/api/request/route.js'
import { smtpOptions } from '../src/mail.mjs'

const origin = 'https://ligninsorbent.ru'
const fields = {
	name: 'Иван',
	phone: '+7 (999) 123-45-67',
	email: 'test@example.org',
	message: 'Пробная партия',
}
function submit(values = {}, headers = {}) {
	return POST(
		new Request(origin + '/api/request', {
			method: 'POST',
			headers: { host: 'ligninsorbent.ru', origin, ...headers },
			body: new URLSearchParams({ ...fields, ...values }),
		}),
	)
}

test('Валидация и доставка заявки без доступа к сети', async (t) => {
	for (const key of Object.keys(process.env)) {
		if (/^(SMTP_|TELEGRAM_)/.test(key)) delete process.env[key]
	}
	let smtpOK = true,
		telegramOK = true
	const mail = t.mock.fn(async () => {
		if (!smtpOK) throw Error('SMTP')
	})
	t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: mail }))
	const telegram = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: telegramOK }))
	t.mock.method(console, 'error', () => {})
	assert.equal((await submit()).status, 503)
	Object.assign(process.env, {
		SMTP_HOST: 'mail.invalid',
		SMTP_FROM_EMAIL: 'site@example.org',
		SMTP_TARGET_EMAIL: 'sales@example.org',
		SMTP_USER: 'site',
		SMTP_API_KEY: 'test',
		TELEGRAM_TOKEN: 'test',
		TELEGRAM_GROUP_CHAT_ID: '123',
	})
	assert.equal(smtpOptions(process.env).auth.pass, 'test')
	for (const input of [
		{ website: 'bot' },
		{ email: 'bad' },
		{ phone: '12' },
		{ name: ' ' },
		{ message: 'x'.repeat(2001) },
	]) {
		assert.equal((await submit(input)).status, 400)
	}
	for (const other of ['null', 'https://bad.example.org']) {
		assert.equal((await submit({}, { origin: other })).status, 403)
	}
	assert.equal((await submit({}, { 'content-length': '30000' })).status, 413)
	assert.equal(mail.mock.callCount() + telegram.mock.callCount(), 0)
	assert.equal((await submit()).status, 200)
	const sent = mail.mock.calls[0].arguments[0]
	assert.equal(sent.replyTo, fields.email)
	assert.equal(sent.to, 'sales@example.org')
	assert.ok(sent.text.includes(fields.message))
	assert.deepEqual(JSON.parse(telegram.mock.calls[0].arguments[1].body), {
		chat_id: '123',
		text: sent.text,
	})
	telegramOK = false
	assert.equal((await submit()).status, 200)
	smtpOK = false
	assert.equal((await submit()).status, 503)
	telegramOK = true
	assert.equal((await submit()).status, 200)
})
