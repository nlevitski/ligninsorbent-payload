import { Preferences } from './analytics'
const { GTM_ID, GA_ID, YM_ID } = process.env
export const analytics = {
	ga: /^G-[A-Z0-9]+$/.test(GA_ID) ? GA_ID : null,
	gtm: /^GTM-[A-Z0-9]+$/.test(GTM_ID) ? GTM_ID : null,
	ym: /^[1-9]\d*$/.test(YM_ID) ? YM_ID : null,
	preview: process.env.NODE_ENV === 'development' || process.env.ANALYTICS_PREVIEW === '1',
}
if (analytics.ga) analytics.gtm = null
export function Privacy() {
	return (
		<div className="privacy">
			<a href="/policy">Политика конфиденциальности</a>
			{Object.values(analytics).some(Boolean) && <Preferences />}
		</div>
	)
}
