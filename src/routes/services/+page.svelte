<script lang="ts">
	import ParallaxBanner from '#lib/components/ParallaxBanner.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { seo } from './seo.ts';
</script>

<Seo {seo} />

<!-- Hero Banner -->
<section class="band services-hero-wrap">
	<ParallaxBanner
		class="services-hero"
		image={{
			src: '/assets/images/services/hero-bg.webp',
			width: 1600,
			height: 1075,
			priority: true
		}}
	>
		<div
			class="services-hero-monogram crop-frame"
			style="--cw: 205cqw; --ar: 0.93677; --cx: 0.0603; --cy: 0.1502;"
		>
			<img src="/assets/images/ui/monogram-c.webp" alt="" width="400" height="427" />
		</div>
		<h1 class="t-title t-light">Photography Collections</h1>
		<p class="t-sub t-light">
			Celebrating your day through carefully curated photography coverage and intentional
			storytelling experiences
		</p>
		<a class="btn btn-secondary" href="/contact/">Get in Touch</a>
	</ParallaxBanner>

	<div class="services-hero-notes t-caption">
		<p>Based in South San Francisco, California</p>
		<p>For Intimate Gatherings &amp; Celebrations</p>
	</div>
</section>

<!-- Collection 1: Couples & Engagements -->
<section class="band services-collection">
	<div class="stage">
		<div
			class="services-couples-photo crop-frame"
			style="--cw: 105.426cqw; --ar: 0.66667; --cx: 0.5; --cy: 0.55348;"
		>
			<ResponsivePhoto
				src="/assets/images/services/couples.webp"
				alt="Bay Area couples and engagement session photographed by Clara Han"
				width="800"
				height="1200"
				sizes="(max-width: 768px) 93vw, 408px"
			/>
		</div>

		<div class="services-copy services-couples-copy">
			<h2 class="t-heading">Couples &amp; Engagements</h2>
			<p class="t-sub">Collection includes:</p>
			<ul class="t-body services-list">
				<li>+ 1-2 hours of guided photography coverage.</li>
				<li>+ A curated gallery of 50+ fully edited photos.</li>
				<li>+ Location recommendation and posing.</li>
				<li>+ Consultation calls to plan outfits, mood boards, and detailing.</li>
			</ul>
			<p class="t-sub services-price">Investment begins at $300</p>
			<a class="btn btn-primary" href="/contact/">Inquire for Details</a>
		</div>
	</div>
</section>

<!-- Collection 2: Graduations -->
<section class="band services-collection">
	<div class="stage services-grads-stage">
		<div class="services-copy services-grads-copy">
			<h2 class="t-heading">Graduations</h2>
			<p class="t-sub">Collection includes:</p>
			<ul class="t-body services-list">
				<li>+ Various locations of your choosing!</li>
				<li>+ 1-2 hours of guided photography coverage.</li>
				<li>+ Iconic posing ideas with stole, cap, and gown</li>
				<li>+ Photos with family, friends, and loved ones</li>
				<li>+ Individual portraits and group photos!</li>
			</ul>
			<p class="t-sub services-price">Investment begins at $250</p>
			<a class="btn btn-primary" href="/contact/">Inquire for Details</a>
		</div>

		<div class="services-grad-collage">
			<div class="services-grad-main photo-frame">
				<ResponsivePhoto
					src="/assets/images/services/grad-main.webp"
					alt="Bay Area college graduate portrait in natural light"
					width="800"
					height="1156"
					sizes="(max-width: 768px) 66vw, 403px"
				/>
			</div>
			<div class="services-grad-top photo-frame">
				<ResponsivePhoto
					src="/assets/images/services/grad-top.webp"
					alt="Graduation celebration cap, gown, and stole portrait"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 37vw, 225px"
				/>
			</div>
			<div class="services-grad-side photo-frame">
				<ResponsivePhoto
					src="/assets/images/services/grad-side.webp"
					alt="Campus graduation portrait session in California"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 32vw, 173px"
				/>
			</div>
		</div>
	</div>
</section>

<!-- Next Steps Banner -->
<section class="band">
	<ParallaxBanner
		class="services-next"
		image={{ src: '/assets/images/services/next-steps-bg.webp', width: 1600, height: 1067 }}
	>
		<h2 class="t-title t-light">Next Steps</h2>
		<p class="t-sub t-light">
			From the moment you inquire to the day your gallery is delivered, every step is designed to
			feel seamless, personal, and well-supported. The process is intentionally simple, allowing you
			to focus on what matters most while feeling confident that every detail is being thoughtfully
			guided along the way.
		</p>
	</ParallaxBanner>
</section>

<!-- 3-Column Process -->
<section class="band services-process">
	<div class="stage">
		<div class="process-grid">
			<article class="process-item">
				<span class="process-numeral">I</span>
				<p class="t-body">
					Begin by sharing a few details about your celebration, plans, and vision. This initial
					inquiry is an opportunity to connect, learn more about your story, and determine whether
					we're the right fit for one another.
				</p>
			</article>

			<article class="process-item">
				<span class="process-numeral">II</span>
				<p class="t-body">
					Once your collection has been selected, a signed agreement and retainer officially reserve
					your date on the calendar. From there, you'll receive guidance to help make planning feel
					effortless and enjoyable.
				</p>
			</article>

			<article class="process-item">
				<span class="process-numeral">III</span>
				<p class="t-body">
					When the day arrives, your focus can remain fully on the experience itself. Every moment,
					interaction, and detail will be documented with care before being thoughtfully curated
					into a gallery for you to relive.
				</p>
			</article>
		</div>
	</div>
</section>
