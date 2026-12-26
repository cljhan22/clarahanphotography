<!-- A photo that opens the fullscreen lightbox at its position within `photos`. -->
<script lang="ts">
	import { openLightbox } from '#lib/state/lightbox.svelte.ts';
	import type { Photo } from '#lib/types.ts';
	import ResponsivePhoto from './ResponsivePhoto.svelte';

	let { photos, index, sizes }: { photos: Photo[]; index: number; sizes: string } = $props();
	const photo = $derived(photos[index]);
</script>

<button type="button" class="masonry-item" onclick={() => openLightbox(photos, index)}>
	<ResponsivePhoto
		{sizes}
		priority={photo.priority}
		src={photo.src}
		alt={photo.alt}
		width={photo.width}
		height={photo.height}
	/>
</button>
