import { ru } from '@payloadcms/translations/languages/ru'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { smtpOptions } from './mail.mjs'
import { refreshSite } from './refresh.mjs'
import { catalog } from './catalog.mjs'
import { settings } from './settings.mjs'
import { globals, siteSEO } from './site.mjs'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import path from 'node:path'
import { Articles } from './collections/articles.mjs'

if (!process.env.PAYLOAD_SECRET) throw Error('PAYLOAD_SECRET is required')
export default buildConfig({
	secret: process.env.PAYLOAD_SECRET,
	i18n: { supportedLanguages: { ru }, fallbackLanguage: 'ru' },
	email:
		process.env.SMTP_HOST && process.env.SMTP_FROM_EMAIL
			? nodemailerAdapter({
					defaultFromAddress: process.env.SMTP_FROM_EMAIL,
					defaultFromName: 'Ligninsorbent.ru',
					skipVerify: true,
					transportOptions: smtpOptions(process.env),
				})
			: undefined,
	db: sqliteAdapter({
		client: { url: 'file:' + path.resolve(process.env.PAYLOAD_DB_PATH || 'data/payload.db') },
	}),
	editor: lexicalEditor(),
	globals: [...globals, settings, catalog].map((g) => ({ ...g, hooks: { afterChange: [refreshSite] } })),
	plugins: [siteSEO],
	sharp,
	collections: [
		{ slug: 'users', auth: true, fields: [] },
		{
			slug: 'media',
			hooks: { afterChange: [refreshSite], afterDelete: [refreshSite] },
			access: { read: () => true },
			upload: { staticDir: path.resolve('data/media'), mimeTypes: ['image/*'] },
			fields: [
				{ name: 'alt', type: 'text' },
				{ name: 'caption', type: 'textarea' },
				{ name: 'sourcePath', type: 'text', unique: true },
			],
		},
		{ ...Articles, hooks: { afterChange: [refreshSite], afterDelete: [refreshSite] } },
	],
})
