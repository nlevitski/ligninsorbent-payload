export function smtpOptions(env) {
	const port = Number(env.SMTP_PORT || 465)
	return {
		host: env.SMTP_HOST,
		port,
		secure: port === 465,
		connectionTimeout: 8000,
		greetingTimeout: 8000,
		socketTimeout: 12000,
		auth: env.SMTP_USER
			? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD || env.SMTP_API_KEY }
			: undefined,
	}
}
