export const products = [
	['Лигнин высокой степени очистки', 'high-degree-purified-lignin', 'medicine'],
	['Лигнин очищенный технический', 'purified-lignin', 'sorbent'],
	['Топливные брикеты и пеллеты', 'pellet-bricket-lignin', 'pellets'],
]
export const uses = [
	['Сельское хозяйство', 'agriculture', 'Кормовые добавки и удобрения'],
	['Фармацевтика', 'medicine', 'Сырьё для энтеросорбентов'],
	['Ликвидация разливов нефти', 'sorbent', 'Сорбент для сбора нефтепродуктов'],
	['Топливо', 'pellets', 'Брикеты и пеллеты'],
	['Промышленность', 'application', 'Применение гидролизного лигнина'],
]
export const catalog = {
	slug: 'catalog',
	label: 'Продукция и применение',
	access: { read: () => true },
	fields: ['products', 'uses'].map((name, i) => ({
		name,
		type: 'array',
		required: true,
		minRows: 1,
		label: i ? 'Применение' : 'Продукция',
		fields: [
			{ name: 'title', type: 'text', required: true, label: 'Заголовок' },
			{
				name: 'article',
				type: 'relationship',
				relationTo: 'articles',
				required: true,
				label: 'Статья',
			},
			{ name: 'image', type: 'upload', relationTo: 'media', required: !i, label: 'Фотография' },
			...(i ? [{ name: 'caption', type: 'text', label: 'Подпись' }] : []),
		],
	})),
}
