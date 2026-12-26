import type { SeoData } from '#lib/types.ts';

export const seo: SeoData = {
	title: 'Engagement, Wedding & Graduation Portfolio | Clara Han',
	description:
		'Engagements, elopements and weddings from Pacifica to Monterey and La Jolla, plus graduation photos at UC Berkeley, UC San Diego and Santa Cruz.',
	path: '/portfolio/',
	image: '/assets/images/portfolio/featured-mordecai-jessica.webp',
	imageAlt: 'Mordecai and Jessica engagement portrait at Mori Point in Pacifica, California',
	og: {
		type: 'website',
		title: 'Photography Portfolio | Clara Han Photography',
		description:
			'Curated galleries of engagement sessions, intimate weddings, coastal elopements, and graduation portraits across the San Francisco Bay Area and California.'
	},
	twitter: {
		title: 'Photography Portfolio | Clara Han Photography',
		description:
			'Explore Bay Area engagements, California weddings, and graduation portraits by Clara Han Photography.'
	},
	graph: [
		{
			'@type': ['CollectionPage', 'ImageGallery'],
			'@id': 'https://clarahanphotography.com/portfolio/#gallery',
			name: 'Clara Han Photography Portfolio',
			description:
				'Curated selection of Bay Area and California engagement sessions, weddings, elopements, and graduation portraits.',
			url: 'https://clarahanphotography.com/portfolio/',
			author: {
				'@type': 'Person',
				name: 'Clara Han'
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
					name: 'Portfolio',
					item: 'https://clarahanphotography.com/portfolio/'
				}
			]
		}
	]
};
