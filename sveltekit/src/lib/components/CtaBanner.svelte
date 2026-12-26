<!-- "Intentional Storytelling" call to action that closes most pages. -->
<script lang="ts">
	import type { Photo } from '#lib/types.ts';
	import ParallaxBanner from './ParallaxBanner.svelte';

	interface Props {
		class: string;
		image?: Omit<Photo, 'alt'>;
		text?: string;
		actions?: { label: string; href: string }[];
	}

	let {
		class: className,
		image = { src: '/assets/images/couples/cta-bg.webp', width: 1600, height: 1157 },
		text = "If you're drawn to the idea of experiencing the day fully relaxed and present, I'd love to be part of such a special celebration. Let's connect.",
		actions = [
			{ label: 'Get in Touch', href: '/contact/' },
			{ label: 'Browse the Blog', href: '/blogs/' }
		]
	}: Props = $props();
</script>

<section class="band">
	<ParallaxBanner class="cta-banner {className}" {image}>
		<h2 class="t-title t-light">Intentional Storytelling</h2>
		<p class="t-sub t-light">{text}</p>
		<div class="cta-actions">
			{#each actions as { label, href } (href)}
				<a class="btn btn-secondary" {href}>{label}</a>
			{/each}
		</div>
	</ParallaxBanner>
</section>
