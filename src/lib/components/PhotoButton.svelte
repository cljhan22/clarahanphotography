<!-- A photo that opens the viewer, or leads to a story if it has one. -->
<script lang="ts">
	import { openLightbox } from '#lib/state/lightbox.svelte.ts';
	import type { Photo } from '#lib/types.ts';
	import Film from './Film.svelte';

	let { photos, index, sizes }: { photos: Photo[]; index: number; sizes?: string } = $props();
	const photo = $derived(photos[index]);
</script>

{#if photo.href}
	<a class="masonry-item" href={photo.href}>
		<Film {...photo} {sizes} />
		<span class="caption">{photo.caption}</span>
	</a>
{:else}
	<button type="button" class="masonry-item" onclick={() => openLightbox(photos, index)}>
		<Film {...photo} {sizes} />
		{#if photo.caption}<span class="caption">{photo.caption}</span>{/if}
	</button>
{/if}
