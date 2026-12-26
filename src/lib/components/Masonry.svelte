<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import PhotoButton from './PhotoButton.svelte';

	interface Props {
		photos: Photo[];
		/** Indexes into `photos` for each column, top to bottom. */
		columns: number[][];
	}

	let { photos, columns }: Props = $props();

	const sizes = $derived(
		columns.length === 2 ? '(max-width: 768px) 46vw, 370px' : '(max-width: 768px) 30vw, 328px'
	);
</script>

<div class="masonry-{columns.length}col">
	{#each columns as column, i (i)}
		<div class="masonry-col">
			{#each column as index (index)}
				<PhotoButton {photos} {index} {sizes} />
			{/each}
		</div>
	{/each}
</div>
