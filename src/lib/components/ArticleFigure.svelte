<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import PhotoButton from './PhotoButton.svelte';

	interface Props {
		photos: Photo[];
		index: number;
		caption: string;
		/** Displayed width on desktop, in pixels. */
		width: number;
	}

	let { photos, index, caption, width }: Props = $props();
</script>

<figure class="article-figure">
	<PhotoButton {photos} {index} sizes="(max-width: 768px) 95vw, {width}px" />
	<figcaption class="t-caption">{caption}</figcaption>
</figure>
