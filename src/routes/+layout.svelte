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

	let menuOpen = $state(false);
	let navOpen = $state(false);

	$effect(() => {
		document.body.classList.toggle('no-scroll', menuOpen || lightbox.open);
	});

	// The stylesheet sets `scroll-behavior: smooth`; page changes should jump
	// straight to the top instead of animating there.
	onNavigate(() => {
		document.documentElement.style.scrollBehavior = 'auto';
	});

	afterNavigate(() => {
		document.documentElement.style.scrollBehavior = '';
		menuOpen = false;
		navOpen = false;
		closeLightbox();
	});
</script>

<SiteHeader bind:menuOpen bind:navOpen />

<main>
	{@render children()}
</main>

<SiteFooter />
<Lightbox />
