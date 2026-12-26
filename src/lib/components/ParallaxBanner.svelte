<!-- Full-bleed photo banner whose background drifts gently as the page scrolls. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { photoSources } from '#lib/photos.ts';
	import type { Photo } from '#lib/types.ts';

	interface Props {
		image: Omit<Photo, 'alt'>;
		class?: string;
		children: Snippet;
	}

	let { image, class: className, children }: Props = $props();

	const sources = $derived(photoSources(image.src));

	let banner: HTMLDivElement;
	let background: HTMLImageElement;

	$effect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let frame = 0;

		function update() {
			frame = 0;
			const vh = window.innerHeight || 900;
			const rect = banner.getBoundingClientRect();
			if (rect.bottom < -100 || rect.top > vh + 100) return;

			const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
			const offset = Math.max(-10, Math.min(10, progress * 12));
			background.style.transform = `translate3d(0, ${offset.toFixed(2)}%, 0)`;
		}

		function schedule() {
			frame ||= requestAnimationFrame(update);
		}

		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		update();

		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			cancelAnimationFrame(frame);
		};
	});
</script>

<div class={['parallax-banner', className]} bind:this={banner}>
	<img
		class="parallax-bg"
		loading={image.priority ? undefined : 'lazy'}
		fetchpriority={image.priority ? 'high' : undefined}
		decoding="async"
		sizes="(max-width: 768px) 300vw, 120vw"
		srcset={sources?.srcset}
		style:background-color={sources?.color}
		src={image.src}
		alt=""
		width={image.width}
		height={image.height}
		bind:this={background}
	/>
	<div class="parallax-content">
		{@render children()}
	</div>
</div>
