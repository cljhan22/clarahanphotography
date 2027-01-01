<!-- The full-screen photo that closes most pages. -->
<script lang="ts">
	import ResponsivePhoto from './ResponsivePhoto.svelte';

	interface Props {
		image?: string;
		/** Which part of the photo to keep in view, as for `object-position`. */
		focus?: string;
		/** Enlarges the photo inside its frame. */
		zoom?: number;
		text?: string;
		actions?: { label: string; href: string }[];
	}

	let {
		image = '/assets/images/couples/cta-bg.webp',
		focus,
		zoom,
		text = "If you're drawn to the idea of experiencing the day fully relaxed and present, I'd love to be part of such a special celebration. Let's connect.",
		actions = [
			{ label: 'Get in Touch', href: '/contact/' },
			{ label: 'Browse the Blog', href: '/blogs/' }
		]
	}: Props = $props();
</script>

<section class="banner cta">
	<ResponsivePhoto
		src={image}
		alt=""
		sizes="(max-width: 768px) 240vw, 100vw"
		{focus}
		{zoom}
	/>
	<h2 class="heading">Intentional Storytelling</h2>
	<p>{text}</p>
	<div class="cta-actions">
		{#each actions as { label, href } (href)}
			<a class="btn btn-light" {href}>{label}</a>
		{/each}
	</div>
</section>
