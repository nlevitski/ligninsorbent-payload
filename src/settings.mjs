export const defaults = {
	phone: '+7 999 718 19 66',
	email: 'alex.bizby@gmail.com',
	telegram: 'https://t.me/ligninby',
	whatsapp: 'https://wa.me/79997181966',
	instagram: 'https://instagram.com/lignin.by',
	heading: 'Гидролизный лигнин',
	intro: 'Подберём степень очистки, влажность и фасовку под ваше производство.',
	company: 'ООО «Смарт продактс»',
}
export const settings = {
	slug: 'settings',
	label: 'Контакты и первый экран',
	access: { read: () => true },
	fields: Object.entries(defaults).map(([name, defaultValue], i) => ({
		name,
		type: name === 'email' ? 'email' : 'text',
		label: ['Телефон', 'Почта', 'Telegram', 'WhatsApp', 'Instagram', 'Заголовок', 'Введение', 'Компания'][
			i
		],
		defaultValue,
		required: ![2, 3, 4].includes(i),
		...([2, 3, 4].includes(i)
			? { validate: (v) => !v || /^https:\/\//.test(v) || 'Нужна HTTPS-ссылка' }
			: {}),
	})),
}
