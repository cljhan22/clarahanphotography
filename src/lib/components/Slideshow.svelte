<!-- Auto-crossfading slideshow. Stays on the first slide for reduced-motion users. -->
<script lang="ts">
	import type { Photo } from '#lib/types.ts';

	interface Props {
		slides: Photo[];
		interval?: number;
		class?: string;
	}

	let { slides, interval = 4000, class: className }: Props = $props();
	let active = $state(0);

	$effect(() => {
		if (slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const timer = setInterval(() => {
			active = (active + 1) % slides.length;
		}, interval);
		return () => clearInterval(timer);
	});
</script>

<div class={[className, 'slideshow']}>
	{#each slides as slide, i (slide.src)}
		<img
			class={['slide', i === active && 'is-active']}
			loading={slide.priority ? undefined : 'lazy'}
			fetchpriority={slide.priority ? 'high' : undefined}
			decoding="async"
			src={slide.src}
			alt={slide.alt}
			width={slide.width}
			height={slide.height}
		/>
	{/each}
</div>
