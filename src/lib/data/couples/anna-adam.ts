import type { Couple } from '#lib/types.ts';

export const annaAdam: Couple = {
	names: 'ANNA + ADAM',
	tagline: 'An intimate engagement session on the coastal bluffs of La Jolla',
	photos: [
		{
			src: '/assets/images/couples/anna-00.webp',
			alt: 'Anna and Adam hugging against a clear sky during their La Jolla engagement session',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/anna-01.webp',
			alt: 'Anna and Adam kissing at the edge of the water under a pink La Jolla sunset',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/anna-02.webp',
			alt: 'Close view of Adam holding Anna’s hand with her engagement ring in warm light',
			width: 1200,
			height: 1800,
			priority: true
		},
		{
			src: '/assets/images/couples/anna-03.webp',
			alt: 'Anna and Adam walking hand in hand at the Salk Institute in La Jolla',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-04.webp',
			alt: 'Black and white engagement portrait of Anna and Adam on the beach below the La Jolla cliffs',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-05.webp',
			alt: 'Anna and Adam kissing at sunset on the beach in La Jolla, San Diego',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-06.webp',
			alt: 'Adam dipping Anna for a kiss below the golden sandstone cliffs of La Jolla',
			width: 1200,
			height: 1800
		},
		{
			src: '/assets/images/couples/anna-07.webp',
			alt: 'Anna and Adam embracing on the shore at dusk during their San Diego engagement photos',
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
		title: 'La Jolla Engagement Photos | Anna & Adam – Clara Han',
		description:
			"Anna and Adam's sunset engagement photos in La Jolla, from the Salk Institute to the beach below the Torrey Pines cliffs, by California photographer Clara Han.",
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
