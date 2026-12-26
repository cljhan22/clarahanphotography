import type { SeoData } from '#lib/types.ts';

export const seo: SeoData = {
	title: 'Bay Area Engagement & Grad Photography Prices | Clara Han',
	description:
		'Bay Area couples and engagement sessions from $300, and graduation sessions from $250. See what each collection includes and how booking with Clara Han works.',
	path: '/services/',
	image: '/assets/images/services/couples.webp',
	imageAlt: 'Bay Area couples and engagement photography by Clara Han',
	og: {
		type: 'website',
		title: 'Photography Services & Pricing | Clara Han Photography',
		description:
			'Couples & engagement sessions starting at $300 and graduation portraits starting at $250 in South San Francisco and across the Bay Area.'
	},
	twitter: {
		title: 'Photography Services & Pricing | Clara Han Photography',
		description:
			'Curated photography collections for Bay Area couples, engagements, and graduations.'
	},
	graph: [
		{
			'@type': 'Service',
			'@id': 'https://clarahanphotography.com/services/#service',
			name: 'Bay Area Couples, Engagement & Graduation Photography',
			provider: {
				'@type': 'LocalBusiness',
				'@id': 'https://clarahanphotography.com/#business',
				name: 'Clara Han Photography',
				url: 'https://clarahanphotography.com/'
			},
			areaServed: 'San Francisco Bay Area, CA',
			hasOfferCatalog: {
				'@type': 'OfferCatalog',
				name: 'Photography Collections',
				itemListElement: [
					{
						'@type': 'Offer',
						name: 'Couples & Engagements Collection',
						description:
							'1-2 hours of guided photography coverage, curated gallery of 50+ edited photos, location recommendation and posing, and planning consultation calls.',
						priceCurrency: 'USD',
						price: '300',
						url: 'https://clarahanphotography.com/services/'
					},
					{
						'@type': 'Offer',
						name: 'Graduations Collection',
						description:
							'1-2 hours of guided graduation photography at your chosen locations, posing with stole, cap, and gown, plus individual and family/friends portraits.',
						priceCurrency: 'USD',
						price: '250',
						url: 'https://clarahanphotography.com/services/'
					}
				]
			}
		},
		{
			'@type': 'BreadcrumbList',
			itemListElement: [
				{
					'@type': 'ListItem',
					position: 1,
					name: 'Home',
					item: 'https://clarahanphotography.com/'
				},
				{
					'@type': 'ListItem',
					position: 2,
					name: 'Services',
					item: 'https://clarahanphotography.com/services/'
				}
			]
		}
	]
};
