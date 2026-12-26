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
</script>

<Seo {seo} />

<!-- Portfolio Intro -->
<section class="band portfolio-intro">
	<h1 class="t-sub">
		Each celebration is unique, shaped by the people, places, and moments that make it yours. This
		portfolio is a curated selection of gatherings and meaningful connections captured with an
		approach that is intentional, and deeply rooted in visual storytelling.
	</h1>
</section>

<!-- Featured 5 Couple Stories -->
<section class="band portfolio-featured" aria-label="Featured couple photography stories">
	<div class="stage">
		<a class="story-card story-card-link story-anna" href="/anna-adam/">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-anna-adam.webp"
					alt="Anna and Adam golden hour engagement session at Gliderport, La Jolla"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 79vw, 273px"
					priority
				/>
			</div>
			<h2 class="story-card-title">Anna &amp; Adam</h2>
			<p class="story-card-loc">Gliderport, La Jolla</p>
		</a>

		<div class="story-card story-clara">
			<div class="crop-frame" style="--cw: 100cqw; --ar: 0.665; --cx: 0.5; --cy: 1;">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-clara-aj.webp"
					alt="Clara and AJ engagement portrait at Montalvo Arts Center in Saratoga"
					width="800"
					height="1203"
					sizes="(max-width: 768px) 79vw, 338px"
					priority
				/>
			</div>
			<h2 class="story-card-title">Clara &amp; AJ</h2>
			<p class="story-card-loc">Montalvo Arts Center, Saratoga</p>
		</div>

		<a class="story-card story-card-link story-mordecai" href="/mordecai-jessica/">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-mordecai-jessica.webp"
					alt="Mordecai and Jessica coastal engagement session at Mori Point, Pacifica"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 79vw, 267px"
					priority
				/>
			</div>
			<h2 class="story-card-title">Mordecai &amp; Jessica</h2>
			<p class="story-card-loc">Mori Point, Pacifica</p>
		</a>

		<a class="story-card story-card-link story-rebecca" href="/rebecca-william/">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-rebecca-william.webp"
					alt="Rebecca and William coastal elopement at Windansea Beach, La Jolla"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 79vw, 249px"
				/>
			</div>
			<h2 class="story-card-title">Rebecca &amp; William</h2>
			<p class="story-card-loc">Windansea, La Jolla</p>
		</a>

		<a class="story-card story-card-link story-nikki" href="/steve-nikki/">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-nikki-steve.webp"
					alt="Nikki and Steve intimate wedding at The Perry House in Monterey"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 79vw, 252px"
				/>
			</div>
			<h2 class="story-card-title">Nikki &amp; Steve</h2>
			<p class="story-card-loc">The Perry House, Monterey</p>
		</a>
	</div>
</section>

<!-- Tabbed Masonry Galleries -->
<section class="band portfolio-gallery">
	<TabBar class="portfolio-tabs-bar" label="Portfolio categories" {tabs} bind:active />

	<!-- Tab I: Graduates (2-column masonry, 26 images) -->
	<div
		class={['gallery-panel', active === 'graduates' && 'is-active']}
		role="tabpanel"
		hidden={active !== 'graduates'}
	>
		<Masonry {...graduates} />
	</div>

	<!-- Tab II: Couples (3-column curated highlights from Clara's California couple galleries) -->
	<div
		class={['gallery-panel', active === 'couples' && 'is-active']}
		role="tabpanel"
		hidden={active !== 'couples'}
	>
		<Masonry {...couples} />
	</div>
</section>

<!-- Intentional Storytelling CTA -->
<CtaBanner class="portfolio-cta" />
