import { withPayload } from '@payloadcms/next/withPayload'
export default withPayload(
	{
		experimental: { cpus: 3 },
		allowedDevOrigins: ['127.0.0.1'],
		images: { formats: ['image/avif', 'image/webp'] },
		async rewrites() {
			return [{ source: '/uploads/:file', destination: '/api/media/file/:file' }]
		},
	},
	{ devBundleServerPackages: false },
)
