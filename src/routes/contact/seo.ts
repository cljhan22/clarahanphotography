import type { SeoData } from '#lib/types.ts';

export const seo: SeoData = {
	title: 'Contact & Book a Session | Clara Han Photography — Bay Area',
	description:
		'Inquire about engagement sessions, couples portraits, intimate weddings, and graduation photography in South San Francisco and across the Bay Area.',
	path: '/contact/',
	image: '/assets/images/home/hero-right.webp',
	imageAlt: 'Clara Han Photography Bay Area couples portrait',
	og: {
		type: 'website',
		title: 'Contact & Book a Photo Session | Clara Han Photography',
		description:
			'Reach out to Clara Han Photography to book your Bay Area engagement, wedding, couples, or graduation session.'
	},
	twitter: {
		title: 'Contact & Book a Session | Clara Han Photography',
		description:
			'Inquire about Bay Area engagement, wedding, and graduation photography with Clara Han.'
	},
	graph: [
		{
			'@type': 'ContactPage',
			'@id': 'https://clarahanphotography.com/contact/#webpage',
			name: 'Contact Clara Han Photography',
			url: 'https://clarahanphotography.com/contact/',
			mainEntity: {
				'@type': 'Organization',
				name: 'Clara Han Photography',
				email: 'mailto:claraahan@gmail.com',
				url: 'https://clarahanphotography.com/'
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
					name: 'Contact',
					item: 'https://clarahanphotography.com/contact/'
				}
			]
		}
	]
};
