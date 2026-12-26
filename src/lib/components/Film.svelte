<!-- A photo, optionally cropped. -->
<script lang="ts">
	import { photoSources } from '#lib/photos.ts';
	import type { Photo } from '#lib/types.ts';
	import ResponsivePhoto from './ResponsivePhoto.svelte';

	interface Props extends Omit<Photo, 'caption' | 'href'> {
		sizes?: string;
	}

	let {
		src,
		alt,
		ratio,
		focus,
		priority,
		sizes = '(max-width: 768px) 44vw, 370px'
	}: Props = $props();

	const size = $derived(photoSources(src));
	const natural = $derived(size ? size.width / size.height : 2 / 3);
</script>

<span class="film" style:aspect-ratio={ratio ?? natural}>
	<ResponsivePhoto {src} {alt} {sizes} {priority} style={focus && `object-position: ${focus}`} />
</span>
