import { Listing, listMeta } from '@/components/list'
import { articles } from '@/data'
import { notFound } from 'next/navigation'
export async function generateStaticParams() {
	return Array.from({ length: (await articles(1)).totalPages - 1 }, (_, i) => ({ number: String(i + 2) }))
}
export async function generateMetadata({ params }) {
	return listMeta(Number((await params).number))
}
export default async function Page({ params }) {
	let n = (await params).number
	if (!/^[1-9]\d*$/.test(n) || n === '1') notFound()
	return <Listing n={Number(n)} />
}
