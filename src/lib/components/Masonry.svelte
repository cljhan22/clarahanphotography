<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import PhotoButton from './PhotoButton.svelte';

	interface Props {
		photos: Photo[];
		/** Indexes into `photos` for each column, top to bottom. */
		columns: number[][];
	}

	let { photos, columns }: Props = $props();
</script>

<div class="masonry-{columns.length}col">
	{#each columns as column, i (i)}
		<div class="masonry-col">
			{#each column as index (index)}
				<PhotoButton {photos} {index} />
			{/each}
		</div>
	{/each}
</div>
