<script lang="ts">
	import '#lib/styles/fonts.css';
	import '#lib/styles/styles.css';
	import '#lib/styles/moves.css';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import Lightbox from '#lib/components/Lightbox.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { closeLightbox, lightbox } from '#lib/state/lightbox.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect(() => {
		document.body.classList.toggle('no-scroll', lightbox.open);
	});

	// The stylesheet sets `scroll-behavior: smooth`; page changes should jump
	// straight to the top instead of animating there.
	onNavigate(() => {
		document.documentElement.style.scrollBehavior = 'auto';
	});

	afterNavigate(() => {
		document.documentElement.style.scrollBehavior = '';
		closeLightbox();
	});
</script>

<SiteHeader />

<main>
	{@render children()}
</main>

<SiteFooter />
<Lightbox />
