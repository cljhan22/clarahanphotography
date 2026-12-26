import type { SeoData } from '#lib/types.ts';
import { faqs } from './faqs.ts';

export const seo: SeoData = {
	title: 'Mori Point Engagement Photos, Parking & Trail Guide | Clara Han',
	description:
		"Inside Mordecai & Jessica's golden hour engagement session at Mori Point, Pacifica—plus neighborhood parking tips, trail walk times, and photo advice.",
	path: '/blogs/mordecai-jessica-mori-point-engagement/',
	image: '/assets/images/couples/mj-09.webp',
	imageAlt:
		'Mordecai proposing to Jessica at golden hour on the coastal bluffs of Mori Point in Pacifica, California',
	og: {
		type: 'article',
		title: 'Mori Point Engagement Photos: Mordecai & Jessica + Parking & Trail Guide',
		description:
			"Step inside Mordecai & Jessica's golden hour engagement shoot at Mori Point, Pacifica—with practical notes on the coastal location, neighborhood parking, and walk time to the trail."
	},
	twitter: {
		title: 'Mori Point Engagement Photos: Mordecai & Jessica + Parking & Trail Guide',
		description:
			'Golden hour engagement photos at Mori Point, Pacifica—plus insider neighborhood parking tips and trail walk times.'
	},
	article: {
		published: '2026-12-25',
		modified: '2026-12-25',
		author: 'Clara Han',
		section: 'Engagement Sessions',
		tags: [
			'Mori Point Engagement Photos',
			'Pacifica Engagement Photographer',
			'Bay Area Engagement Session'
		]
	},
	graph: [
		{
			'@type': 'BlogPosting',
			'@id':
				'https://clarahanphotography.com/blogs/mordecai-jessica-mori-point-engagement/#article',
			headline: 'Mordecai & Jessica: A Golden Hour Engagement Session at Mori Point, Pacifica',
			alternativeHeadline:
				'Mori Point Engagement Photos, Neighborhood Parking Tips, and Trail Walk Time Guide',
			description:
				"The story of photographing Mordecai and Jessica's golden hour engagement session at Mori Point in Pacifica, California, along with a complete guide to the coastal location, residential neighborhood parking, and walk time to the trail and bluffs.",
			image: [
				'https://clarahanphotography.com/assets/images/couples/mj-09.webp',
				'https://clarahanphotography.com/assets/images/couples/mj-04.webp',
				'https://clarahanphotography.com/assets/images/couples/mj-08.webp',
				'https://clarahanphotography.com/assets/images/couples/mj-14.webp'
			],
			datePublished: '2026-12-25',
			dateModified: '2026-12-25',
			author: {
				'@type': 'Person',
				name: 'Clara Han',
				url: 'https://clarahanphotography.com/about/'
			},
			publisher: {
				'@type': 'Organization',
				name: 'Clara Han Photography',
				url: 'https://clarahanphotography.com/',
				logo: {
					'@type': 'ImageObject',
					url: 'https://clarahanphotography.com/assets/images/ui/clara-logo.webp'
				}
			},
			mainEntityOfPage: {
				'@type': 'WebPage',
				'@id': 'https://clarahanphotography.com/blogs/mordecai-jessica-mori-point-engagement/'
			},
			articleSection: 'Bay Area Engagement Sessions',
			keywords: [
				'Mori Point engagement photos',
				'Mori Point Pacifica engagement session',
				'Mori Point parking neighborhood',
				'Mori Point trail walk time',
				'Bay Area engagement photographer',
				'Pacifica coastal engagement photos',
				'South San Francisco photographer'
			],
			contentLocation: {
				'@type': 'Place',
				name: 'Mori Point',
				address: {
					'@type': 'PostalAddress',
					addressLocality: 'Pacifica',
					addressRegion: 'CA',
					addressCountry: 'US'
				}
			}
		},
		{
			'@type': 'FAQPage',
			'@id': 'https://clarahanphotography.com/blogs/mordecai-jessica-mori-point-engagement/#faq',
			mainEntity: faqs.map(({ question, answer }) => ({
				'@type': 'Question',
				name: question,
				acceptedAnswer: { '@type': 'Answer', text: answer }
			}))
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
				},
				{
					'@type': 'ListItem',
					position: 3,
					name: 'Mordecai & Jessica at Mori Point',
					item: 'https://clarahanphotography.com/blogs/mordecai-jessica-mori-point-engagement/'
				}
			]
		}
	]
};
