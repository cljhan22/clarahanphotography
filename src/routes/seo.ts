import type { SeoData } from '#lib/types.ts';

export const seo: SeoData = {
	title: 'Bay Area Engagement & Graduation Photographer | Clara Han',
	description:
		'Clara Han is a Bay Area photographer based in South San Francisco, creating natural, timeless engagement, couples and graduation photos across California.',
	path: '/',
	image: '/assets/images/home/hero-right.webp',
	imageAlt:
		'Black and white editorial portrait of a couple holding hands by Bay Area photographer Clara Han',
	og: {
		type: 'website',
		title: 'Clara Han Photography | Bay Area Engagement, Couples & Graduation Photographer',
		description:
			'A refined perspective on modern romance and timeless storytelling. Based in South San Francisco, capturing couples, engagements, and graduations across the Bay Area and California.'
	},
	twitter: {
		title: 'Clara Han Photography | Bay Area Engagement & Couples Photographer',
		description:
			'Timeless engagement, couples, and graduation photography in South San Francisco, Pacifica, and across the San Francisco Bay Area.'
	},
	graph: [
		{
			'@type': 'WebSite',
			'@id': 'https://clarahanphotography.com/#website',
			name: 'Clara Han Photography',
			url: 'https://clarahanphotography.com/',
			description:
				'Bay Area engagement, couples, intimate wedding, and graduation photographer based in South San Francisco, California.'
		},
		{
			'@type': ['LocalBusiness', 'ProfessionalService'],
			'@id': 'https://clarahanphotography.com/#business',
			name: 'Clara Han Photography',
			url: 'https://clarahanphotography.com/',
			logo: 'https://clarahanphotography.com/assets/images/ui/clara-logo.webp',
			image: [
				'https://clarahanphotography.com/assets/images/home/hero-right.webp',
				'https://clarahanphotography.com/assets/images/couples/mj-09.webp'
			],
			description:
				'Bay Area photographer specializing in natural, timeless engagement sessions, couples portraits, intimate weddings, and graduation photography in South San Francisco, Pacifica, San Francisco, Berkeley, Santa Cruz, Monterey, San Diego, and across California.',
			email: 'mailto:claraahan@gmail.com',
			priceRange: '$$',
			address: {
				'@type': 'PostalAddress',
				addressLocality: 'South San Francisco',
				addressRegion: 'CA',
				addressCountry: 'US'
			},
			areaServed: [
				{
					'@type': 'Place',
					name: 'San Francisco Bay Area, CA'
				},
				{
					'@type': 'City',
					name: 'South San Francisco, CA'
				},
				{
					'@type': 'City',
					name: 'Pacifica, CA'
				},
				{
					'@type': 'City',
					name: 'San Francisco, CA'
				},
				{
					'@type': 'City',
					name: 'Berkeley, CA'
				},
				{
					'@type': 'City',
					name: 'Saratoga, CA'
				},
				{
					'@type': 'City',
					name: 'Santa Cruz, CA'
				},
				{
					'@type': 'City',
					name: 'Monterey, CA'
				},
				{
					'@type': 'City',
					name: 'San Diego, CA'
				},
				{
					'@type': 'State',
					name: 'California'
				}
			],
			sameAs: ['https://www.instagram.com/clarahanphotography/'],
			founder: {
				'@type': 'Person',
				name: 'Clara Han',
				jobTitle: 'Photographer'
			}
		}
	]
};
