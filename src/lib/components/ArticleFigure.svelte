<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import PhotoButton from './PhotoButton.svelte';

	let { photos, index, caption }: { photos: Photo[]; index: number; caption: string } = $props();
</script>

<figure class="article-figure">
	<PhotoButton {photos} {index} />
	<figcaption class="t-caption">{caption}</figcaption>
</figure>
