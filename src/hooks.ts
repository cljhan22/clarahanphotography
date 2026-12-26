import type { Reroute } from '@sveltejs/kit/hooks';

// The original site linked to `/about/index.html` style URLs. Keep those
// working by treating them as the folder URL.
export const reroute: Reroute = ({ url }) => {
	if (url.pathname.replace(/\/$/, '').endsWith('/index.html')) {
		return url.pathname.replace(/index\.html\/?$/, '');
	}
};
