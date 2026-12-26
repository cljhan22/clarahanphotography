<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import Masonry from '#lib/components/Masonry.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
		import TabBar from '#lib/components/TabBar.svelte';
	import { couples, graduates } from './galleries.ts';
	import { seo } from './seo.ts';

	const tabs = [
		{ id: 'graduates', label: 'I. Graduates' },
		{ id: 'couples', label: 'II. Couples' }
	];
	let active = $state('graduates');
	const photos = $derived(active === 'graduates' ? graduates.photos : couples.photos);
</script>

<Seo {seo} photos={graduates.photos} />

<h1 class="tagline portfolio-words">
	Each celebration is unique, shaped by the people, places, and moments that make it yours. This
	portfolio is a curated selection of gatherings and meaningful connections captured with an
	approach that is intentional, and deeply rooted in visual storytelling.
</h1>

<!-- Stories -->
<section class="featured" aria-label="Featured stories">
	<a class="featured-story" href="/anna-adam/">
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-anna-adam.webp"
			alt="Anna and Adam hugging against a clear sky during their La Jolla engagement session"
			sizes="(max-width: 768px) 79vw, 249px"
			priority
		/>
		<h2>Anna &amp; Adam</h2>
		<p>Gliderport, La Jolla</p>
	</a>
	<a class="featured-story" href="/clara-aj/">
		<ResponsivePhoto
			src="/assets/images/couples/cta-bg.webp"
			alt="Clara and AJ beneath the vine-covered arches of Montalvo Arts Center in Saratoga"
			sizes="(max-width: 768px) 79vw, 559px"
			priority
		/>
		<h2>Clara &amp; AJ</h2>
		<p>Montalvo Arts Center, Saratoga</p>
	</a>
	<a class="featured-story" href="/mordecai-jessica/">
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-mordecai-jessica.webp"
			alt="Mordecai and Jessica hugging above the ocean at Mori Point in Pacifica"
			sizes="(max-width: 768px) 79vw, 249px"
			priority
		/>
		<h2>Mordecai &amp; Jessica</h2>
		<p>Mori Point, Pacifica</p>
	</a>
	<a class="featured-story" href="/rebecca-william/">
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-rebecca-william.webp"
			alt="Rebecca and William hugging on the shore at Windansea Beach as her veil lifts in the wind"
			sizes="(max-width: 768px) 79vw, 249px"
		/>
		<h2>Rebecca &amp; William</h2>
		<p>Windansea, La Jolla</p>
	</a>
	<a class="featured-story" href="/steve-nikki/">
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-nikki-steve.webp"
			alt="Nikki and Steve beside the bay windows of the historic Perry House on their wedding day"
			sizes="(max-width: 768px) 79vw, 249px"
		/>
		<h2>Nikki &amp; Steve</h2>
		<p>The Perry House, Monterey</p>
	</a>
</section>

<!-- Galleries -->
<section class="gallery" id="galleries">
	<TabBar class="tab-bar tab-bar-apart" label="Galleries" {tabs} bind:active />
	{#key active}
		<Masonry {photos} />
	{/key}
</section>

<CtaBanner image="/assets/images/home/offerings-bg.webp" />
