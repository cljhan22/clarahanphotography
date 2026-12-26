import type { Photo } from '#lib/types.ts';

export const lightbox = $state<{ open: boolean; photos: Photo[]; index: number }>({
	open: false,
	photos: [],
	index: 0
});

export function openLightbox(photos: Photo[], index: number) {
	lightbox.photos = photos;
	lightbox.index = index;
	lightbox.open = true;
	preloadNeighbours();
}

/** Fetches the photos on either side so the arrows respond right away. */
function preloadNeighbours() {
	const { photos, index } = lightbox;
	for (const offset of [1, -1]) {
		new Image().src = photos[(index + offset + photos.length) % photos.length].src;
	}
}

export function closeLightbox() {
	lightbox.open = false;
}

export function stepLightbox(delta: number) {
	const count = lightbox.photos.length;
	if (!count) return;
	lightbox.index = (lightbox.index + delta + count) % count;
	preloadNeighbours();
}
