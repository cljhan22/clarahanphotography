<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
	import { seo } from './seo.ts';

	const tabs = [
		{ id: 'meet', label: 'I. Meet Clara' },
		{ id: 'approach', label: 'II. My Approach' }
	];
	let active = $state('meet');
</script>

<Seo {seo} />

<!-- Collage -->
<section class="collage">
	<div class="stage">
		<figure class="collage-monterosso">
			<ResponsivePhoto
				src="/assets/images/about/collage-monterosso.webp"
				alt="Coastal houses with orange shutters in Monterosso al Mare"
				sizes="(max-width: 768px) 31vw, 244px"
				priority
			/>
			<figcaption>Monterosso al Mare, Italy</figcaption>
		</figure>
		<figure class="collage-switzerland">
			<ResponsivePhoto
				src="/assets/images/about/collage-switzerland.webp"
				alt="Trains below green mountains in Arth-Goldau"
				sizes="(max-width: 768px) 60vw, 401px"
				priority
			/>
			<figcaption>Arth-Goldau, Switzerland</figcaption>
		</figure>
		<figure class="collage-landro">
			<ResponsivePhoto
				src="/assets/images/about/collage-landro.webp"
				alt="A still lake and mountains at Lago di Landro"
				sizes="(max-width: 768px) 63vw, 377px"
				priority
			/>
			<figcaption>Lago di Landro, Italy</figcaption>
		</figure>
		<h1 class="tagline collage-words">
			Based in South San Francisco, California, Clara is a photographer with a focus on creating a
			natural and timeless feel when celebrating graduates and couples. Currently available for
			bookings locally and within California.
		</h1>
		<figure class="collage-yosemite">
			<ResponsivePhoto
				src="/assets/images/about/collage-yosemite.webp"
				alt="Granite cliffs above the river in Yosemite"
				sizes="(max-width: 768px) 28vw, 203px"
			/>
			<figcaption>Yosemite National Park</figcaption>
		</figure>
		<figure class="collage-dolomites">
			<ResponsivePhoto
				src="/assets/images/about/collage-dolomites.webp"
				alt="Hikers below the ridges of the Dolomites"
				sizes="(max-width: 768px) 43vw, 344px"
			/>
			<figcaption>Three Peaks, The Dolomites</figcaption>
		</figure>
		<figure class="collage-santacruz">
			<ResponsivePhoto
				src="/assets/images/about/collage-santacruz.webp"
				alt="Surfers waiting in green water at Pleasure Point"
				sizes="(max-width: 768px) 89vw, 563px"
			/>
			<figcaption>Pleasure Point, Santa Cruz</figcaption>
		</figure>
	</div>
</section>

<!-- Meet Clara, My Approach. The archived Inspiration tab is in archive/about-inspiration.md -->
<section class="about-tabs">
	<TabBar class="tab-bar" label="About Clara" {tabs} bind:active />
	<div class="about-panel" role="tabpanel" hidden={active !== 'meet'}>
		<ResponsivePhoto
			src="/assets/images/about/tab-meet-clara.webp"
			alt="Clara standing in a meadow of wildflowers"
			sizes="(max-width: 768px) 53vw, 505px"
		/>
		<div class="about-panel-words">
			<h2 class="heading">Hi, I'm Clara</h2>
			<p class="tagline">Observing the real and documenting its beauty</p>
			<p>
				Born in Melbourne, raised in Los Angeles, and now based in South San Francisco, my love for photography first began through traveling and capturing moments that would otherwise go unnoticed. Over time, celebrating the milestones of the people I love drew me to continue to use photography to preserve engagements and celebrations across the Bay Area. Along the way, photography has also introduced me to people and stories I might not otherwise have encountered. I feel incredibly fortunate to witness the unique ways God is at work in each story and to somehow be given the privilege to capture them!
			</p>
		</div>
	</div>
	<div class="about-panel" role="tabpanel" hidden={active !== 'approach'}>
		<ResponsivePhoto
			src="/assets/images/about/tab-approach.webp"
			alt="A couple photographed by Clara"
			sizes="(max-width: 768px) 53vw, 505px"
		/>
		<div class="about-panel-words">
			<h2 class="heading">My Approach</h2>
			<p class="tagline">A study in simplicity and connection</p>
			<p>
				Every session is designed with the goal to feel unhurried and deeply personal. From helping you scout coastal overlooks or garden estates across the Bay Area, to guiding outfits, posing, and inspiration, I strive to take care of the thoughtful details so that you and your loved ones can stay completely present with each other while I document the in-between moments that tell your story.
			</p>
		</div>
	</div>
</section>

<!-- Three photos -->
<section class="triptych">
	<div class="triptych-photos">
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-mordecai-jessica.webp"
			alt="Mordecai and Jessica holding each other above the Pacifica coast"
			sizes="(max-width: 768px) 27vw, 289px"
		/>
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-clara-aj.webp"
			alt="Clara and AJ dancing beneath a stone archway"
			sizes="(max-width: 768px) 39vw, 313px"
		/>
		<ResponsivePhoto
			src="/assets/images/portfolio/featured-anna-adam.webp"
			alt="Anna and Adam embracing against a clear evening sky"
			sizes="(max-width: 768px) 28vw, 289px"
		/>
	</div>
	<a class="btn btn-outline" href="/portfolio/">Portfolio</a>
</section>

<CtaBanner image="/assets/images/about/cta-bg.webp" />
