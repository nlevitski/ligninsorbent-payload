// Only requests via the admin/API have a Next.js request scope.
// The same config is imported by the offline seed and verification scripts.
export async function refreshSite({ req, doc }) {
	if (!process.env.NEXT_RUNTIME || req.payloadAPI === 'local') return doc
	const { revalidatePath } = await import('next/cache.js')
	revalidatePath('/', 'layout')
	revalidatePath('/sitemap.xml')
	return doc
}
