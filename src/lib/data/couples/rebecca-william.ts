import type { Couple } from '#lib/types.ts';

export const rebeccaWilliam: Couple = {
	names: 'REBECCA + WILLIAM',
	tagline: 'An elopement overlooking Windansea Beach in San Diego',
	photos: [
		{
			src: '/assets/images/couples/rw-00.webp',
			alt: 'Rebecca and William smiling during their intimate seaside wedding ceremony at Windansea Beach',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/rw-01.webp',
			alt: 'Intimate coastal elopement moment of Rebecca and William overlooking the Pacific Ocean',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/rw-02.webp',
			alt: 'Rebecca and William embracing by the ocean cliffs of La Jolla during their elopement',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/rw-03.webp',
			alt: 'Rebecca and William celebrating along the shoreline of Windansea Beach in La Jolla',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/rw-04.webp',
			alt: 'Candid beachside wedding portrait of Rebecca and William at Windansea',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/rw-05.webp',
			alt: 'Timeless California elopement photography of Rebecca and William at sunset',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/rw-06.webp',
			alt: 'Golden evening elopement portrait of Rebecca and William in San Diego',
			width: 1200,
			height: 1800
		}
	],
	columns: [
		[0, 3, 6],
		[1, 4],
		[2, 5]
	],
	seo: {
		title: 'Rebecca & William | Windansea Beach Elopement — Clara Han',
		description:
			"View Rebecca and William's intimate coastal elopement overlooking Windansea Beach in La Jolla, San Diego, photographed in natural light by Clara Han.",
		path: '/rebecca-william/',
		image: '/assets/images/couples/rw-00.webp',
		imageAlt:
			'Rebecca and William exchanging wedding vows during their Windansea Beach elopement in La Jolla',
		og: {
			type: 'article',
			title: 'Rebecca & William | Windansea Beach, La Jolla Elopement Photos',
			description:
				'An intimate seaside elopement overlooking Windansea Beach in La Jolla, San Diego by Clara Han Photography.'
		},
		twitter: {
			title: 'Rebecca & William | Windansea Beach Elopement Photos',
			description:
				'Intimate California coastal elopement overlooking Windansea Beach in La Jolla, San Diego.'
		},
		graph: [
			{
				'@type': 'ImageGallery',
				'@id': 'https://clarahanphotography.com/rebecca-william/#gallery',
				name: 'Rebecca & William — Windansea Beach, La Jolla Elopement',
				description:
					'An intimate coastal elopement overlooking Windansea Beach in La Jolla, San Diego photographed by Clara Han Photography.',
				url: 'https://clarahanphotography.com/rebecca-william/',
				author: {
					'@type': 'Person',
					name: 'Clara Han'
				},
				contentLocation: {
					'@type': 'Place',
					name: 'Windansea Beach, La Jolla, CA'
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
					},
					{
						'@type': 'ListItem',
						position: 3,
						name: 'Rebecca & William',
						item: 'https://clarahanphotography.com/rebecca-william/'
					}
				]
			}
		]
	}
};
