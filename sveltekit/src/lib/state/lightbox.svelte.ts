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
}

export function closeLightbox() {
	lightbox.open = false;
}

export function stepLightbox(delta: number) {
	const count = lightbox.photos.length;
	if (count) lightbox.index = (lightbox.index + delta + count) % count;
}
