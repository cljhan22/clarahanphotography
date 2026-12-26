export const SITE_URL = 'https://clarahanphotography.com';
export const SITE_NAME = 'Clara Han Photography';
export const EMAIL = 'claraahan@gmail.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/clarahanphotography/';

export const navLinks = [
	{ id: 'home', label: 'Home', href: '/' },
	{ id: 'about', label: 'About', href: '/about/' },
	{ id: 'services', label: 'Services', href: '/services/' },
	{ id: 'portfolio', label: 'Portfolio', href: '/portfolio/' },
	{ id: 'blogs', label: 'Blogs', href: '/blogs/' },
	{ id: 'contact', label: 'Contact', href: '/contact/' }
];

/** Value for `aria-current`; blog posts count as being inside Blogs. */
export function ariaCurrent(href: string, pathname: string): 'page' | undefined {
	const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
	return active ? 'page' : undefined;
}
