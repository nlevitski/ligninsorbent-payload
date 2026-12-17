// One-time migration of the first local Strapi import, including Payload history.
// Run against a staging copy with no active writers, before opening it with Payload.
import { DatabaseSync } from 'node:sqlite'
const db = new DatabaseSync(process.argv[2])
try {
	db.exec('BEGIN IMMEDIATE')
	for (const [table, prefix] of [
		['articles', ''],
		['_articles_v', 'version_'],
	]) {
		const names = db
			.prepare('PRAGMA table_info(' + table + ')')
			.all()
			.map((row) => row.name)
		if (!names.includes(prefix + 'seo_meta_title')) throw Error('Not the pre-plugin schema')
		for (const old of names) {
			if (!old.startsWith(prefix)) continue
			const key = old.slice(prefix.length)
			let dest
			if (['meta_description', 'meta_keywords'].includes(key)) dest = 'source_' + key
			else if (key.startsWith('seo_')) dest = 'meta_' + key.replace(/^seo_(meta_)?/, '')
			else continue
			db.exec('ALTER TABLE ' + table + ' RENAME COLUMN ' + old + ' TO ' + prefix + dest)
		}
	}
	db.exec('COMMIT')
} finally {
	db.close()
}
