<script lang="ts">
	import { SITE_NAME, SITE_URL } from '#lib/data/site.ts';
	import type { SeoData } from '#lib/types.ts';

	let { seo }: { seo: SeoData } = $props();

	const url = $derived(SITE_URL + seo.path);
	const image = $derived(SITE_URL + seo.image);
	// `<` is escaped so page data can never close the script element early.
	const jsonLd = $derived(
		JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.graph }).replace(
			/</g,
			'\\u003c'
		)
	);
</script>

<svelte:head>
	<title>{seo.title}</title>
	<meta name="description" content={seo.description} />
	<link rel="canonical" href={url} />

	<meta property="og:type" content={seo.og.type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:title" content={seo.og.title} />
	<meta property="og:description" content={seo.og.description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:alt" content={seo.imageAlt} />

	{#if seo.article}
		<meta property="article:published_time" content={seo.article.published} />
		<meta property="article:modified_time" content={seo.article.modified} />
		<meta property="article:author" content={seo.article.author} />
		<meta property="article:section" content={seo.article.section} />
		{#each seo.article.tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={seo.twitter.title} />
	<meta name="twitter:description" content={seo.twitter.description} />
	<meta name="twitter:image" content={image} />

	{@html `<script type="application/ld+json">${jsonLd}</` + `script>`}
</svelte:head>
