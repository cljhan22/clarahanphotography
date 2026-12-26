export interface Photo {
	src: string;
	alt: string;
	width?: number;
	height?: number;
	/** Above the fold: fetch eagerly at high priority instead of lazy-loading. */
	priority?: boolean;
}

export interface SeoData {
	title: string;
	description: string;
	/** Site-relative path, with leading and trailing slash. */
	path: string;
	image: string;
	imageAlt: string;
	og: { type: 'website' | 'article' | 'profile'; title: string; description: string };
	twitter: { title: string; description: string };
	article?: {
		published: string;
		modified: string;
		author: string;
		section: string;
		tags: string[];
	};
	/** schema.org nodes, emitted as a JSON-LD `@graph`. */
	graph: Record<string, unknown>[];
}

export interface Couple {
	names: string;
	tagline: string;
	photos: Photo[];
	/** Indexes into `photos` for each masonry column. */
	columns: number[][];
	/** Path of the matching blog story, if there is one. */
	story?: { href: string; label: string };
	seo: SeoData;
}
