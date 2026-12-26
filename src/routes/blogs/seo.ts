import type { SeoData } from '#lib/types.ts';

export const seo: SeoData = {
	title: 'Bay Area Engagement Stories & Location Guides | Clara Han',
	description:
		'Real Bay Area engagement stories and photo location guides by photographer Clara Han, including parking, trail and sunset tips for Mori Point in Pacifica.',
	path: '/blogs/',
	image: '/assets/images/couples/mj-09.webp',
	imageAlt:
		'Mordecai proposing to Jessica at golden hour on the coastal bluffs of Mori Point in Pacifica, California',
	og: {
		type: 'website',
		title: 'Photography Blog & Bay Area Location Guides | Clara Han Photography',
		description:
			'Engagement stories, Mori Point parking and trail tips, and Bay Area photo session guides by Clara Han Photography.'
	},
	twitter: {
		title: 'Photography Blog & Bay Area Location Guides | Clara Han Photography',
		description:
			'Engagement stories, coastal location guides, parking tips, and trail advice from Bay Area photographer Clara Han.'
	},
	graph: [
		{
			'@type': 'Blog',
			'@id': 'https://clarahanphotography.com/blogs/#blog',
			name: 'Clara Han Photography Blog',
			description:
				'Bay Area engagement stories, coastal photography location guides, parking notes, and session planning advice by Clara Han Photography.',
			url: 'https://clarahanphotography.com/blogs/',
			publisher: {
				'@type': 'Organization',
				name: 'Clara Han Photography',
				url: 'https://clarahanphotography.com/',
				logo: {
					'@type': 'ImageObject',
					url: 'https://clarahanphotography.com/assets/images/ui/clara-logo.webp'
				}
			},
			blogPost: [
				{
					'@type': 'BlogPosting',
					headline: 'Mordecai & Jessica: A Golden Hour Engagement Session at Mori Point, Pacifica',
					url: 'https://clarahanphotography.com/blogs/mordecai-jessica-mori-point-engagement/',
					image: 'https://clarahanphotography.com/assets/images/couples/mj-09.webp',
					datePublished: '2026-12-25',
					author: {
						'@type': 'Person',
						name: 'Clara Han'
					}
				}
			]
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
					name: 'Blogs',
					item: 'https://clarahanphotography.com/blogs/'
				}
			]
		}
	]
};
