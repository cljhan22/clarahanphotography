import type { Couple } from '#lib/types.ts';

export const annaAdam: Couple = {
	names: 'ANNA + ADAM',
	tagline: 'An intimate engagement session on the coastal bluffs of La Jolla',
	photos: [
		{
			src: '/assets/images/couples/anna-00.webp',
			alt: 'Anna and Adam embracing at golden hour on the coastal bluffs of Gliderport in La Jolla',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/anna-01.webp',
			alt: 'Anna and Adam smiling together during their coastal engagement shoot in La Jolla',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/anna-02.webp',
			alt: 'Anna and Adam sharing a warm embrace along the sandstone bluffs of La Jolla',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/anna-03.webp',
			alt: 'Candid golden hour engagement portrait of Anna and Adam overlooking the La Jolla coastline',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-04.webp',
			alt: 'Intimate sunset engagement portrait of Anna and Adam in San Diego',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-05.webp',
			alt: 'Natural light coastal engagement photo of Anna and Adam in California',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-06.webp',
			alt: 'Anna and Adam walking along the cliffs at Torrey Pines Gliderport at sunset',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-07.webp',
			alt: 'Romantic golden hour moment between Anna and Adam on the La Jolla bluffs',
			width: 1200,
			height: 1800
		}
	],
	columns: [
		[0, 3, 6],
		[1, 4, 7],
		[2, 5]
	],
	seo: {
		title: 'Anna & Adam | Gliderport, La Jolla Engagement — Clara Han',
		description:
			"Explore Anna and Adam's golden hour engagement session on the coastal bluffs of Torrey Pines Gliderport in La Jolla, photographed by Clara Han.",
		path: '/anna-adam/',
		image: '/assets/images/couples/anna-00.webp',
		imageAlt: 'Anna and Adam embracing at golden hour on the coastal bluffs of La Jolla',
		og: {
			type: 'article',
			title: 'Anna & Adam | Gliderport, La Jolla Engagement Photos',
			description:
				'An intimate coastal engagement session on the sun-drenched bluffs of La Jolla, California.'
		},
		twitter: {
			title: 'Anna & Adam | Gliderport, La Jolla Engagement Photos',
			description:
				'Intimate golden hour engagement session on the coastal bluffs of La Jolla, California.'
		},
		graph: [
			{
				'@type': 'ImageGallery',
				'@id': 'https://clarahanphotography.com/anna-adam/#gallery',
				name: 'Anna & Adam — Gliderport, La Jolla Engagement Session',
				description:
					'An intimate engagement session on the coastal bluffs of Torrey Pines Gliderport in La Jolla, California by Clara Han Photography.',
				url: 'https://clarahanphotography.com/anna-adam/',
				author: {
					'@type': 'Person',
					name: 'Clara Han'
				},
				contentLocation: {
					'@type': 'Place',
					name: 'Torrey Pines Gliderport, La Jolla, CA'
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
						name: 'Anna & Adam',
						item: 'https://clarahanphotography.com/anna-adam/'
					}
				]
			}
		]
	}
};
