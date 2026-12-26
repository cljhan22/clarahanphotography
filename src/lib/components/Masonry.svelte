<!-- Three columns of photos. Each photo hangs in whichever column is shortest so far. -->
<script lang="ts">
	import { photoSources } from '#lib/photos.ts';
	import type { Photo } from '#lib/types.ts';
	import PhotoButton from './PhotoButton.svelte';

	let { photos }: { photos: Photo[] } = $props();

	const GAP = 0.2;

	const columns = $derived.by(() => {
		const result: number[][] = [[], [], []];
		const heights = [0, 0, 0];
		for (const [i, photo] of photos.entries()) {
			const size = photoSources(photo.src);
			const shortest = heights.indexOf(Math.min(...heights));
			result[shortest].push(i);
			heights[shortest] +=
				GAP + 1 / (photo.ratio ?? (size ? size.width / size.height : 2 / 3)) + (photo.caption ? 0.1 : 0);
		}
		return result;
	});
</script>

<div class="masonry-3col">
	{#each columns as column, i (i)}
		<div class="masonry-col">
			{#each column as index (index)}
				<PhotoButton {photos} {index} />
			{/each}
		</div>
	{/each}
</div>
