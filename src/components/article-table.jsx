// Strapi imported each Markdown row as a separate Lexical paragraph.
function parseRow(node) {
	if (node?.type !== 'paragraph' || !node.children.every((c) => c.type === 'text')) return null
	const line = node.children
		.map((c) => c.text)
		.join('')
		.trim()
	if (!line.startsWith('|') || !line.endsWith('|')) return null
	const cells = line
		.slice(1, -1)
		.split(/(?<!\\)\|/)
		.map((s) => s.trim().replace(/\\([+|])/g, '$1'))
	return cells.length > 1 ? cells : null
}

export function withArticleTables(data) {
	const blocks = data.root.children
	const children = []
	for (let i = 0; i < blocks.length; i++) {
		const headers = parseRow(blocks[i])
		const separator = headers && parseRow(blocks[i + 1])
		if (
			separator &&
			separator.length === headers.length &&
			separator.every((s) => /^:?-{3,}:?$/.test(s))
		) {
			const body = []
			let j = i + 2
			let row
			while ((row = parseRow(blocks[j])) && row.length === headers.length) {
				body.push(row)
				j++
			}
			if (body.length) {
				children.push({ type: 'articleTable', version: 1, headers, body })
				i = j - 1
				continue
			}
		}
		children.push(blocks[i])
	}
	return { ...data, root: { ...data.root, children } }
}

export function ArticleTable({ node: { headers, body } }) {
	return (
		<div className="article-table" role="region" tabIndex={0} aria-label={headers.join(', ')}>
			<table>
				<thead>
					<tr>
						{headers.map((title, i) => (
							<th key={i} scope="col">
								{title}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{body.map((row, i) => (
						<tr key={i}>
							{row.map((cell, j) => (
								<td key={j}>{cell}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
