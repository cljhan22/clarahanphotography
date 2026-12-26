<!-- Auto-crossfading slideshow. Stays on the first slide for reduced-motion users. -->
<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import ResponsivePhoto from './ResponsivePhoto.svelte';

	interface Props {
		slides: Photo[];
		/** Displayed width, as for `<img sizes>`. */
		sizes: string;
		interval?: number;
		class?: string;
		/** Set by the website editor when this is dragged. */
		'data-move'?: string;
	}

	let { slides, sizes, interval = 4000, class: className, ...rest }: Props = $props();
	let active = $state(0);

	$effect(() => {
		if (slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const timer = setInterval(() => {
			active = (active + 1) % slides.length;
		}, interval);
		return () => clearInterval(timer);
	});
</script>

<div {...rest} class={[className, 'slideshow']}>
	{#each slides as slide, i (slide.src)}
		<ResponsivePhoto
			class={['slide', i === active && 'is-active']}
			{sizes}
			priority={slide.priority}
			fade={false}
			src={slide.src}
			alt={slide.alt}
			style={slide.focus && `object-position: ${slide.focus}`}
			width={slide.width}
			height={slide.height}
		/>
	{/each}
</div>
