import { Listing, listMeta } from '@/components/list'
export const generateMetadata = () => listMeta(1)
export default function Page() {
	return <Listing n={1} />
}
