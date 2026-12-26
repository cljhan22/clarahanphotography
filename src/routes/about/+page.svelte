<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
	import { seo } from './seo.ts';

	const tabs = [
		{ id: 'meet', label: 'I. Meet Clara' },
		{ id: 'approach', label: 'II. My Approach' },
		{ id: 'inspiration', label: 'III. Inspiration' }
	];
	let active = $state('meet');
</script>

<Seo {seo} />

<!-- Travel Photo Collage -->
<section class="band about-collage">
	<figure class="about-photo about-fig-landro" style="margin:0;">
		<div class="crop-frame" style="--cw: 150.199cqw; --ar: 1.50094; --cx: 0.79068; --cy: 0.5;">
			<ResponsivePhoto
				src="/assets/images/about/collage-landro.webp"
				alt="Alpine waters at Lago di Landro, Italy photographed by Clara Han"
				width="800"
				height="533"
				sizes="(max-width: 768px) 63vw, 377px"
				priority
			/>
		</div>
		<figcaption class="t-caption">Lago di Landro, Italy</figcaption>
	</figure>

	<figure class="about-photo about-fig-yosemite" style="margin:0;">
		<div class="photo-frame">
			<ResponsivePhoto
				src="/assets/images/about/collage-yosemite.webp"
				alt="Golden granite cliffs in Yosemite National Park, California"
				width="800"
				height="1200"
				sizes="(max-width: 768px) 28vw, 203px"
			/>
		</div>
		<figcaption class="t-caption">Yosemite National Park</figcaption>
	</figure>

	<div class="stage">
		<figure class="about-photo about-fig-monterosso" style="margin:0;">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/about/collage-monterosso.webp"
					alt="Coastal hillside view in Monterosso al Mare, Italy"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 31vw, 244px"
					priority
				/>
			</div>
			<figcaption class="t-caption">Monterosso al Mare, Italy</figcaption>
		</figure>

		<figure class="about-photo about-fig-switzerland" style="margin:0;">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/about/collage-switzerland.webp"
					alt="Scenic mountain landscape in Arth-Goldau, Switzerland"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 60vw, 401px"
					priority
				/>
			</div>
			<figcaption class="t-caption">Arth-Goldau, Switzerland</figcaption>
		</figure>

		<h1 class="t-sub about-statement">
			Based in South San Francisco, California, Clara is a photographer with a focus on creating a
			natural and timeless feel when celebrating graduates and couples. Currently available for
			bookings locally and within California.
		</h1>

		<figure class="about-photo about-fig-dolomites" style="margin:0;">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/about/collage-dolomites.webp"
					alt="Mountain ridges at Three Peaks in The Dolomites, Italy"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 43vw, 344px"
				/>
			</div>
			<figcaption class="t-caption">Three Peaks, The Dolomites</figcaption>
		</figure>

		<figure class="about-photo about-fig-santacruz" style="margin:0;">
			<div class="photo-frame">
				<ResponsivePhoto
					src="/assets/images/about/collage-santacruz.webp"
					alt="Ocean sunset overlooking Pleasure Point in Santa Cruz, California"
					width="1200"
					height="1800"
					sizes="(max-width: 768px) 89vw, 563px"
				/>
			</div>
			<figcaption class="t-caption">Pleasure Point, Santa Cruz</figcaption>
		</figure>
	</div>
</section>

<!-- 3-Tab Bio Section -->
<section class="band about-tabs">
	<TabBar class="about-tabs-bar" label="About Clara" {tabs} bind:active />

	<div class="about-panels">
		<div
			class={['about-panel', active === 'meet' && 'is-active']}
			role="tabpanel"
			hidden={active !== 'meet'}
		>
			<div
				class="about-panel-media is-meet crop-frame"
				style="--cw: 167.547cqw; --ar: 0.66667; --cx: 0.49766; --cy: 0.5049;"
			>
				<ResponsivePhoto
					src="/assets/images/about/tab-meet-clara.webp"
					alt="Portrait of South San Francisco photographer Clara Han"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 89vw, 557px"
				/>
			</div>
			<div class="about-panel-copy">
				<h2 class="t-heading">Hi, I'm Clara</h2>
				<p class="t-sub">Observing the real and documenting its beauty</p>
				<p class="t-body">
					Born in Melbourne, raised in Los Angeles, and now based in South San Francisco, my love
					for photography first began through travel and quiet mornings spent outdoors. Over time,
					celebrating the milestones of the people I love turned that curiosity into a
					calling—preserving engagements, intimate celebrations, and graduations across the Bay Area
					and California with warmth, honesty, and care.
				</p>
			</div>
		</div>

		<div
			class={['about-panel', active === 'approach' && 'is-active']}
			role="tabpanel"
			hidden={active !== 'approach'}
		>
			<div class="about-panel-media is-std photo-frame">
				<ResponsivePhoto
					src="/assets/images/about/tab-approach.webp"
					alt="Editorial couple and engagement photography approach by Clara Han"
					width="800"
					height="1201"
					sizes="(max-width: 768px) 53vw, 265px"
				/>
			</div>
			<div class="about-panel-copy">
				<h2 class="t-heading">My Approach</h2>
				<p class="t-sub">A study in simplicity and connection</p>
				<p class="t-body">
					Every session is designed to feel unhurried and deeply personal. From helping you scout
					coastal overlooks like Mori Point or garden estates across the Bay Area, to guiding
					outfits, lighting, and natural movement, I handle the thoughtful details so you can stay
					completely present with each other while I document the candid expressions and in-between
					moments that tell your story.
				</p>
			</div>
		</div>

		<div
			class={['about-panel', active === 'inspiration' && 'is-active']}
			role="tabpanel"
			hidden={active !== 'inspiration'}
		>
			<div class="about-panel-media is-std photo-frame">
				<ResponsivePhoto
					src="/assets/images/about/tab-inspiration.webp"
					alt="Natural golden hour celebration photography in California"
					width="800"
					height="1092"
					sizes="(max-width: 768px) 53vw, 266px"
				/>
			</div>
			<div class="about-panel-copy">
				<h2 class="t-heading">Inspiration</h2>
				<p class="t-sub">Natural moments that reflect your essence</p>
				<p class="t-body">
					I'm endlessly inspired by golden hour along the California coast, alpine landscapes, film
					tones, and the quiet joy found in everyday relationships. Whether we're walking a
					windswept bluff in Pacifica or celebrating on campus with your closest friends, my hope is
					to craft classic, sunlit photographs that bring you right back to how that season felt.
				</p>
			</div>
		</div>
	</div>

	<div class="about-tabs-bottom-rule" aria-hidden="true"></div>
</section>

<!-- Portfolio Preview Triptych -->
<section class="band about-triptych">
	<div class="stage">
		<div class="triptych-left photo-frame">
			<ResponsivePhoto
				src="/assets/images/portfolio/featured-mordecai-jessica.webp"
				alt="Mordecai and Jessica embracing at Mori Point in Pacifica during golden hour"
				width="800"
				height="1200"
				sizes="(max-width: 768px) 27vw, 282px"
			/>
		</div>
		<div class="triptych-center photo-frame">
			<ResponsivePhoto
				src="/assets/images/portfolio/featured-clara-aj.webp"
				alt="Clara and AJ engagement portrait at Montalvo Arts Center in Saratoga"
				width="800"
				height="1203"
				sizes="(max-width: 768px) 39vw, 313px"
			/>
		</div>
		<div class="triptych-right photo-frame">
			<ResponsivePhoto
				src="/assets/images/portfolio/featured-anna-adam.webp"
				alt="Anna and Adam golden hour engagement session at Gliderport in La Jolla"
				width="800"
				height="1200"
				sizes="(max-width: 768px) 28vw, 289px"
			/>
		</div>
		<a class="btn btn-primary about-triptych-btn" href="/portfolio/">Portfolio</a>
	</div>
</section>

<!-- Intentional Storytelling CTA -->
<CtaBanner
	class="about-cta"
	image={{ src: '/assets/images/about/cta-bg.webp', width: 1600, height: 1067 }}
/>
