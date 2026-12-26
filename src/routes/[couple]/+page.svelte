<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import Masonry from '#lib/components/Masonry.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const couple = $derived(data.couple);
</script>

<Seo seo={couple.seo} photos={couple.photos} />

<section class="words">
	<h1 class="heading couple-names">{couple.names.toLowerCase().replace('+', '&')}</h1>
	<p>{couple.tagline}</p>
	{#if couple.story}
		<p><a class="btn" href={couple.story.href}>{couple.story.label}</a></p>
	{/if}
</section>

<section class="wall">
	<Masonry photos={couple.photos} />
</section>

<CtaBanner
	actions={[
		{ label: 'Get in Touch', href: '/contact/' },
		{ label: 'The Portfolio', href: '/portfolio/' }
	]}
/>
