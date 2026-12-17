const text = (name, label, type = 'text') => ({ name, label, type })
const image = (name, label) => ({ name, label, type: 'upload', relationTo: 'media' })

export const Articles = {
	slug: 'articles',
	labels: { singular: 'Статья', plural: 'Статьи' },
	admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', 'listed', 'publishedAt', '_status'] },
	versions: { drafts: true },
	access: { read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }) },
	fields: [
		{ ...text('title', 'Заголовок'), required: true },
		{
			...text('slug', 'Путь без начального слеша'),
			required: true,
			unique: true,
			validate: (v) =>
				(typeof v === 'string' &&
					/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) &&
					!['admin', 'api', 'articles', 'sitemap', 'policy', 'uploads'].includes(v)) ||
				'Нужен уникальный путь из латинских букв, цифр и дефисов',
		},
		{ name: 'publishedAt', label: 'Дата публикации', type: 'date', required: true },
		{ name: 'listed', label: 'Показывать в списке статей', type: 'checkbox', defaultValue: true },
		{ name: 'featured', label: 'Вводная статья', type: 'checkbox', defaultValue: false },
		{
			type: 'tabs',
			tabs: [
				{
					label: 'Материал',
					fields: [
						image('cover', 'Обложка'),
						text('imgCaption', 'Подпись к обложке'),
						text('subtitle', 'Подзаголовок'),
						text('mission', 'Вступление', 'textarea'),
						{ name: 'content', type: 'richText', label: 'Текст статьи', required: true },
					],
				},
				{
					label: 'Карточка',
					fields: [
						text('cardTitle', 'Заголовок карточки'),
						image('coverPreview', 'Превью'),
						text('summary', 'Описание', 'textarea'),
						{ name: 'teaser', type: 'richText', label: 'Анонс' },
					],
				},
				{
					label: 'Источник',
					fields: [
						{ ...text('legacyID', 'Strapi documentId'), unique: true },
						text('sourceMetaDescription', 'Описание в старой карточке', 'textarea'),
						text('sourceMetaKeywords', 'Исходные ключевые слова'),
						text('titleSmall', 'Исходный короткий заголовок'),
						{
							type: 'date',
							name: 'sourceCreatedAt',
							defaultValue: () => new Date().toISOString(),
							label: 'Создано в Strapi',
						},
						{ type: 'date', name: 'sourceUpdatedAt', label: 'Обновлено в Strapi' },
					],
				},
			],
		},
	],
}
