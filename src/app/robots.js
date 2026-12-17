import { origin } from '@/data'
export default function robots() {
	return {
		rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/'] },
		sitemap: origin + '/sitemap.xml',
	}
}
