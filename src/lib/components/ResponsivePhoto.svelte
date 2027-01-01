<!--
	A photo that downloads at the size it is displayed. `sizes` describes that
	displayed width. Until it arrives, its frame shows the photo's average colour.
-->
<script lang="ts">
	import type { HTMLImgAttributes } from 'svelte/elements';
	import { cropStyle } from '#lib/crop.ts';
	import { photoSources } from '#lib/photos.ts';

	interface Props extends Omit<HTMLImgAttributes, 'srcset' | 'loading' | 'fetchpriority' | 'style'> {
		src: string;
		alt: string;
		sizes: string;
		/** Which part to keep when cropping, as for `object-position`. */
		focus?: string;
		/** Enlarges the photo inside its frame. 1 just fills it. */
		zoom?: number;
		/** Above the fold: fetch right away instead of lazy-loading. */
		priority?: boolean;
		/** Set to false where the stylesheet already animates the photo's opacity. */
		fade?: boolean;
	}

	let {
		src,
		alt,
		sizes,
		focus,
		zoom = 1,
		priority = false,
		fade = !priority,
		width,
		height,
		...rest
	}: Props = $props();

	const sources = $derived(photoSources(src));
	/** An enlarged photo needs a larger file to stay sharp. */
	const zoomedSizes = $derived(
		zoom > 1 ? sizes.replace(/\S+(?=,|$)/g, (width) => `calc(${width} * ${zoom})`) : sizes
	);

	/** Fades the photo in once it has loaded. Without JavaScript it simply appears. */
	function fadeIn(img: HTMLImageElement) {
		if (!fade || img.complete) return;

		const frame = img.parentElement;
		if (frame && sources) frame.style.backgroundColor = sources.color;
		img.style.opacity = '0';

		const controller = new AbortController();
		const show = () => {
			img.style.opacity = '';
			if (matchMedia('(prefers-reduced-motion: reduce)').matches) return clear();
			img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease' }).onfinish =
				clear;
		};
		const clear = () => frame?.style.removeProperty('background-color');

		img.addEventListener('load', show, { once: true, signal: controller.signal });
		img.addEventListener('error', show, { once: true, signal: controller.signal });
		return () => controller.abort();
	}
</script>

<img
	{...rest}
	loading={priority ? undefined : 'lazy'}
	fetchpriority={priority ? 'high' : undefined}
	decoding="async"
	sizes={zoomedSizes}
	style={cropStyle(focus, zoom)}
	srcset={sources?.srcset}
	{src}
	{alt}
	width={width ?? sources?.width}
	height={height ?? sources?.height}
	{@attach fadeIn}
/>
