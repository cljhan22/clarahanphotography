import type { Couple } from '#lib/types.ts';

export const rebeccaWilliam: Couple = {
	names: 'REBECCA + WILLIAM',
	tagline: 'An elopement overlooking Windansea Beach in San Diego',
	photos: [
		{
			src: '/assets/images/couples/rw-00.webp',
			alt: 'Rebecca and William holding hands with their officiant during their Windansea Beach elopement in La Jolla',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/rw-01.webp',
			alt: 'Rebecca and William hugging on the shore at Windansea Beach as her veil lifts in the wind',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/rw-02.webp',
			alt: 'Rebecca holding a calla lily bouquet beside William against the sandstone at Windansea Beach',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/rw-03.webp',
			alt: 'Calla lily elopement bouquet resting on mossy rocks at Windansea Beach, La Jolla',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/rw-04.webp',
			alt: 'Rebecca and William walking along the water at dusk after their San Diego beach elopement',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/rw-05.webp',
			alt: 'Rebecca’s long veil trailing behind her as she walks Windansea Beach with William at sunset',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/rw-06.webp',
			alt: 'Black and white portrait of Rebecca and William laughing on their La Jolla elopement day',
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
		title: 'Windansea Beach Elopement in La Jolla | Rebecca & William',
		description:
			"Rebecca and William's intimate beach elopement at Windansea in La Jolla, San Diego, photographed in soft evening light by California photographer Clara Han.",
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
