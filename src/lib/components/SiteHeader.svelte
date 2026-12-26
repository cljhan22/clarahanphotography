<script lang="ts">
	import { page } from '$app/state';
	import { ariaCurrent, navLinks } from '#lib/data/site.ts';
</script>

{#snippet group(links: typeof navLinks)}
	<div class="site-nav-group">
		{#each links as { id, label, href } (id)}
			<a {href} aria-current={ariaCurrent(href, page.url.pathname)}>{label}</a>
		{/each}
	</div>
{/snippet}

<!-- One slim row: three links, the signature, three links -->
<header class="site-header">
	<nav class="site-nav" aria-label="Main">
		{@render group(navLinks.slice(0, 3))}
		<a class="signature" href="/" aria-label="Clara Han Photography, home"></a>
		{@render group(navLinks.slice(3))}
	</nav>
</header>
