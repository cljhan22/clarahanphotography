import manifest from '#lib/data/photo-manifest.json';

interface Entry {
	width: number;
	height: number;
	/** Average colour, shown while the photo loads. */
	color: string;
	widths: number[];
}

const entries = manifest as Record<string, Entry>;

/** Available sizes of a photo in `/assets/images/`, made by scripts/optimize-images.js. */
export function photoSources(src: string) {
	const id = src.replace(/^\/assets\/images\//, '').replace(/\.\w+$/, '');
	const entry = entries[id];
	if (!entry) return undefined;

	const { width, height, color, widths } = entry;
	const srcset = [
		...widths.map((w) => `/assets/optimized/${id}-${w}.webp ${w}w`),
		`${src} ${width}w`
	].join(', ');

	return { srcset, width, height, color };
}
