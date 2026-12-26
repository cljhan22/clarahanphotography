import type { SeoData } from '#lib/types.ts';

export const seo: SeoData = {
	title: 'About Clara Han | South San Francisco & Bay Area Photographer',
	description:
		'Meet Clara Han, a South San Francisco photographer inspired by nature and travel, documenting couples, engagements, and graduations across the Bay Area.',
	path: '/about/',
	image: '/assets/images/about/tab-meet-clara.webp',
	imageAlt: 'Portrait of Bay Area photographer Clara Han',
	og: {
		type: 'profile',
		title: 'About Clara Han | South San Francisco & Bay Area Photographer',
		description:
			'Based in South San Francisco, California, Clara creates natural, timeless photography for couples, engagements, and graduates across the Bay Area.'
	},
	twitter: {
		title: 'About Clara Han | Bay Area Photographer',
		description:
			'South San Francisco photographer crafting natural, timeless stories for couples and graduates across California.'
	},
	graph: [
		{
			'@type': 'AboutPage',
			'@id': 'https://clarahanphotography.com/about/#webpage',
			name: 'About Clara Han Photography',
			url: 'https://clarahanphotography.com/about/',
			mainEntity: {
				'@type': 'Person',
				name: 'Clara Han',
				jobTitle: 'Photographer',
				homeLocation: {
					'@type': 'Place',
					name: 'South San Francisco, California'
				},
				worksFor: {
					'@type': 'Organization',
					name: 'Clara Han Photography',
					url: 'https://clarahanphotography.com/'
				},
				sameAs: ['https://www.instagram.com/clarahanphotography/']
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
					name: 'About',
					item: 'https://clarahanphotography.com/about/'
				}
			]
		}
	]
};
