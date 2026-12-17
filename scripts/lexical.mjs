const base = { direction: null, format: '', indent: 0, version: 1 }
function convert(n, i) {
	const children = n.children?.flatMap(convert)
	switch (n.type) {
		case 'text': {
			const format = ['bold', 'italic', 'strikethrough', 'underline', 'code'].reduce(
				(mask, k, i) => (n[k] ? mask | (1 << i) : mask),
				0,
			)
			return n.text
				.split('\n')
				.flatMap((text, i) => [
					...(i ? [{ type: 'linebreak', version: 1 }] : []),
					...(text
						? [{ type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1 }]
						: []),
				])
		}
		case 'link':
			return {
				...base,
				type: 'link',
				version: 3,
				fields: { linkType: 'custom', url: n.url, newTab: false },
				children,
			}
		case 'heading':
			return { ...base, type: 'heading', tag: 'h' + n.level, children }
		case 'paragraph':
			return { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children }
		case 'quote':
			return { ...base, type: 'quote', children }
		case 'list': {
			const ordered = n.format === 'ordered'
			return {
				...base,
				type: 'list',
				start: 1,
				listType: ordered ? 'number' : 'bullet',
				tag: ordered ? 'ol' : 'ul',
				children,
			}
		}
		case 'list-item':
			return { ...base, type: 'listitem', value: i + 1, children }
		default:
			throw Error('Unsupported Strapi block: ' + n.type)
	}
}
export function lexical(blocks) {
	return blocks?.length ? { root: { ...base, type: 'root', children: blocks.flatMap(convert) } } : null
}
