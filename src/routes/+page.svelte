<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import ParallaxBanner from '#lib/components/ParallaxBanner.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Slideshow from '#lib/components/Slideshow.svelte';
	import { heroSlides, triptychSlides } from './slides.ts';
	import { seo } from './seo.ts';
</script>

<Seo {seo} />

<!-- Hero Split Banner -->
<section class="band home-hero">
	<div class="home-hero-card">
		<Slideshow class="home-hero-left" slides={heroSlides} sizes="(max-width: 768px) 51vw, 528px" />

		<div
			class="home-hero-right crop-frame"
			style="--cw: 100cqw; --ar: 0.66667; --cx: 0.5; --cy: 0.28387;"
		>
			<ResponsivePhoto
				src="/assets/images/home/hero-right.webp"
				alt="Black and white portrait of a couple holding hands during a Bay Area session"
				width="1200"
				height="1800"
				sizes="(max-width: 768px) 50vw, 528px"
				priority
			/>
		</div>

		<div class="home-hero-overlay">
			<div
				class="home-hero-monogram crop-frame"
				style="--cw: 205cqw; --ar: 0.93677; --cx: 0.0603; --cy: 0.1502;"
			>
				<img src="/assets/images/ui/monogram-c.webp" alt="" width="400" height="427" />
			</div>
			<h1 class="t-title home-hero-title">Bay Area Photographer</h1>
			<h2 class="t-sub home-hero-sub">
				A refined perspective on modern romance and timeless storytelling
			</h2>
		</div>
	</div>
</section>

<!-- Intro Copy -->
<section class="band home-intro">
	<div class="stage">
		<h2 class="t-heading home-intro-heading">Classic Imagery of Your Day</h2>
		<h3 class="t-sub home-intro-sub">
			A thoughtful approach to documenting the details of your story
		</h3>
		<div class="t-body home-intro-copy">
			<p>
				Drawn to the beauty of everyday moments, my goal with photography is to capture both the big
				and little things that make life meaningful. Whether you're celebrating a milestone or
				documenting time spent with someone you love, I hope to preserve these fleeting moments that
				make each season of life so special.
			</p>
			<p>
				I think relationships are one of life's sweetest gifts, and there's something so special
				about being able to hold onto the moments we share with the people who mean the most to us.
				My hope through photography is to allow you to revisit these moments for years to come.
			</p>
		</div>
	</div>
</section>

<!-- Portfolio Triptych -->
<section class="band home-triptych">
	<div class="stage">
		<div
			class="triptych-left crop-frame"
			style="--cw: 100.709cqw; --ar: 0.65844; --cx: 1; --cy: 0.84379;"
		>
			<ResponsivePhoto
				src="/assets/images/home/triptych-left.webp"
				alt="Intimate wedding celebration detail in California"
				width="800"
				height="1215"
				sizes="(max-width: 768px) 27vw, 284px"
			/>
		</div>

		<Slideshow
			class="triptych-center"
			slides={triptychSlides}
			sizes="(max-width: 768px) 39vw, 313px"
			interval={3800}
		/>

		<div
			class="triptych-right crop-frame"
			style="--cw: 100cqw; --ar: 0.66834; --cx: 0.5; --cy: 0.99992;"
		>
			<ResponsivePhoto
				src="/assets/images/home/triptych-right.webp"
				alt="Natural light engagement portrait by Clara Han"
				width="800"
				height="1197"
				sizes="(max-width: 768px) 28vw, 289px"
			/>
		</div>

		<a class="btn btn-primary home-triptych-btn" href="/portfolio/">The Portfolio</a>
	</div>
</section>

<!-- Photography Offerings Parallax Banner -->
<section class="band home-offerings-wrap">
	<ParallaxBanner
		class="home-offerings"
		image={{ src: '/assets/images/home/offerings-bg.webp', width: 1600, height: 2400 }}
	>
		<h2 class="t-title t-light">Photography Offerings</h2>
		<p class="t-sub t-light">Currently offering bookings for couples and graduates</p>
		<a class="btn btn-secondary" href="/services/">View Services</a>
	</ParallaxBanner>
</section>

<!-- Meet Clara -->
<section class="band home-meet">
	<div class="home-meet-photos-mobile">
		<div class="home-meet-small photo-frame">
			<ResponsivePhoto
				src="/assets/images/home/meet-clara-small.webp"
				alt="Bay Area photographer Clara Han holding fresh flowers"
				width="800"
				height="1200"
				sizes="(max-width: 768px) 33vw, 178px"
			/>
		</div>
		<div
			class="home-meet-main crop-frame"
			style="--cw: 217.694cqw; --ar: 1.5; --cx: 0.5635; --cy: 0.97759;"
		>
			<ResponsivePhoto
				src="/assets/images/home/meet-clara-main.webp"
				alt="Portrait of photographer Clara Han smiling by an alpine lake"
				width="1200"
				height="800"
				sizes="(max-width: 768px) 105vw, 1095px"
			/>
		</div>
	</div>

	<div class="home-meet-text">
		<h2 class="t-heading">Meet Clara</h2>
		<p class="t-body">
			Hi I’m Clara! Born in Melbourne, raised in Los Angeles, and currently based in the Bay Area. I
			enjoy capturing moments with people and places I love!
		</p>
		<a class="btn btn-primary" href="/about/">Learn More</a>
	</div>
</section>

<!-- Intentional Storytelling CTA -->
<CtaBanner
	class="home-cta"
	image={{ src: '/assets/images/home/cta-bg.webp', width: 1600, height: 1364 }}
	actions={[
		{ label: 'Inquire to Begin', href: '/contact/' },
		{ label: 'Browse the Blog', href: '/blogs/' }
	]}
/>
