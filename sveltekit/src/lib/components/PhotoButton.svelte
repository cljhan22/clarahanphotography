<!-- A photo that opens the fullscreen lightbox at its position within `photos`. -->
<script lang="ts">
	import { openLightbox } from '#lib/state/lightbox.svelte.ts';
	import type { Photo } from '#lib/types.ts';

	let { photos, index }: { photos: Photo[]; index: number } = $props();
	const photo = $derived(photos[index]);
</script>

<button type="button" class="masonry-item" onclick={() => openLightbox(photos, index)}>
	<img
		loading={photo.priority ? undefined : 'lazy'}
		fetchpriority={photo.priority ? 'high' : undefined}
		decoding="async"
		src={photo.src}
		alt={photo.alt}
		width={photo.width}
		height={photo.height}
	/>
</button>
