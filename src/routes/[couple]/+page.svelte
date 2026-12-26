<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import Masonry from '#lib/components/Masonry.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const couple = $derived(data.couple);
</script>

<Seo seo={couple.seo} />

<section class="band couple-intro">
	<div>
		<h1 class="couple-intro-title">{couple.names}<br />{couple.tagline}</h1>
		{#if couple.story}
			<p class="couple-story-link-wrap">
				<a class="editorial-inline-link" href={couple.story.href}>{couple.story.label}</a>
			</p>
		{/if}
	</div>
</section>

<section class="band couple-gallery">
	<div class="couple-divider" aria-hidden="true"></div>
	<Masonry photos={couple.photos} columns={couple.columns} />
</section>

<CtaBanner
	class="couple-cta"
	actions={[
		{ label: 'Get in Touch', href: '/contact/' },
		couple.story
			? { label: 'Read the Blog Story', href: couple.story.href }
			: { label: 'Browse the Blog', href: '/blogs/' }
	]}
/>
