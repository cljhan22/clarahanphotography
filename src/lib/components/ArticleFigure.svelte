<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import PhotoButton from './PhotoButton.svelte';

	interface Props {
		photos: Photo[];
		index: number;
		caption: string;
		/** Displayed width on desktop, in pixels. */
		width: number;
		/** Set by the website editor when this is dragged. */
		'data-move'?: string;
	}

	let { photos, index, caption, width, ...rest }: Props = $props();
</script>

<figure {...rest} class="article-figure">
	<PhotoButton {photos} {index} sizes="(max-width: 768px) 95vw, {width}px" />
	<figcaption class="t-caption">{caption}</figcaption>
</figure>
