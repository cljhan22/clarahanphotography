<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import Masonry from '#lib/components/Masonry.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Slideshow from '#lib/components/Slideshow.svelte';
	import { seo } from './seo.ts';
	import { slides } from './slides.ts';
	import { wall } from './wall.ts';
</script>

<Seo {seo} />

<!-- Opening -->
<section class="home-hero">
	<Slideshow class="home-hero-left" {slides} sizes="(max-width: 768px) 80vw, 45vw" />
	<div class="home-hero-right">
		<ResponsivePhoto zoom={1.06}
			focus="43.5% 100%"
			src="/assets/images/home/hero-right.webp"
			alt="Clara and AJ holding hands, her satin gown beside his dark suit, in black and white"
			sizes="(max-width: 768px) 80vw, 45vw"
			priority
		/>
	</div>
	<div class="home-hero-words">
		<span class="home-hero-mark" aria-hidden="true"></span>
		<h1>Bay Area Photographer</h1>
		<p>A refined perspective on modern romance and timeless storytelling</p>
		<a class="btn btn-light" href="/contact/">Let's Connect</a>
	</div>
</section>

<!-- Introduction -->
<section class="words home-intro">
	<h2 class="heading">Classic Imagery of Your Day</h2>
	<p class="tagline">A thoughtful approach to documenting the details of your story</p>
	<p>
		Drawn to the beauty of everyday moments, my goal with photography is to capture both the big and
		little things that make life meaningful. Whether you're celebrating a milestone or documenting
		time spent with someone you love, I hope to preserve these fleeting moments that make each
		season of life so special.
	</p>
	<p>
		I think relationships are one of life's sweetest gifts, and there's something so special about
		being able to hold onto the moments we share with the people who mean the most to us. My hope
		through photography is to allow you to revisit these moments for years to come.
	</p>
	<a class="btn btn-outline" href="/portfolio/">The Portfolio</a>
</section>

<section class="wall" aria-label="Photographs">
	<Masonry photos={wall} />
</section>

<!-- Offerings -->
<section class="banner offerings">
	<ResponsivePhoto
		src="/assets/images/home/offerings-bg.webp"
		alt=""
		sizes="(max-width: 768px) 110vw, 100vw"
	/>
	<h2 class="heading">Photography Offerings</h2>
	<p class="tagline">Currently offering bookings for couples and graduates</p>
	<a class="btn btn-light" href="/services/">View Services</a>
</section>

<!-- Meet Clara -->
<section class="meet">
	<div class="meet-words">
		<h2 class="heading">Meet Clara</h2>
		<p>
			Hi I’m Clara! Born in Melbourne, raised in Los Angeles, and currently based in the Bay Area. I
			enjoy capturing moments with people and places I love!
		</p>
		<a class="btn btn-outline" href="/about/">Learn More</a>
	</div>
	<ResponsivePhoto
		class="meet-small"
		src="/assets/images/home/meet-clara-small.webp"
		alt="Bay Area photographer Clara Han in a studio portrait with tulips"
		sizes="(max-width: 768px) 33vw, 178px"
	/>
	<ResponsivePhoto
		class="meet-main"
		src="/assets/images/home/meet-clara-main.webp"
		alt="Photographer Clara Han beside a mountain lake"
		sizes="(max-width: 768px) 110vw, 860px"
	/>
</section>

<CtaBanner
	image="/assets/images/home/cta-bg.webp"
	actions={[
		{ label: 'Inquire to Begin', href: '/contact/' },
		{ label: 'Browse the Blog', href: '/blogs/' }
	]}
/>
