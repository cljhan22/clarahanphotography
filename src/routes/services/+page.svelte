<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import Film from '#lib/components/Film.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { seo } from './seo.ts';
</script>

<Seo {seo} />

<!-- Opening banner -->
<section class="services-hero-wrap">
	<div class="banner services-hero">
		<ResponsivePhoto focus="54% 100%" src="/assets/images/services/hero-bg.webp" alt="" sizes="(max-width: 768px) 310vw, 100vw" priority />
		<span class="services-mark" aria-hidden="true"></span>
		<h1 class="heading">Photography Collections</h1>
		<p>
			Celebrating your day through carefully curated photography coverage and intentional
			storytelling experiences
		</p>
		<a class="btn btn-light" href="/contact/">Get in Touch</a>
	</div>
	<div class="services-hero-notes">
		<p>Based in South San Francisco, California</p>
		<p>For Intimate Gatherings &amp; Celebrations</p>
	</div>
</section>

<!-- Two tall photos, side by side -->
<section class="services-duo" aria-label="Photographs">
	<ResponsivePhoto
		src="/assets/images/couples/mj-02.webp"
		alt="Mordecai and Jessica cheek to cheek above the ocean at their Pacifica engagement session"
		sizes="50vw"
	/>
	<ResponsivePhoto focus="50% 50%"
		src="/assets/images/uploads/k-s-proposal-at-garrapata-state-park-49.webp"
		alt="A couple embracing looking out into the sunset after a proposal."
		sizes="50vw"
	/>
</section>

<!-- Couples & Engagements -->
<section class="services-collection">
	<div class="stage">
		<div class="services-couples-photo">
			<Film
				src="/assets/images/services/couples.webp"
				alt="Anna and Adam walking hand in hand at the Salk Institute in La Jolla"
				focus="50% 55%"
				sizes="(max-width: 768px) 88vw, 390px"
			/>
		</div>
		<div class="services-copy services-couples-copy">
			<h2 class="heading">Couples &amp; Engagements</h2>
			<p>Collection includes:</p>
			<ul>
				<li>+ 1-2 hours of guided photography coverage.</li>
				<li>+ A curated gallery of 50+ fully edited photos.</li>
				<li>+ Location recommendation and posing.</li>
				<li>+ Consultation calls to plan outfits, mood boards, and detailing.</li>
			</ul>
			<p>Investment begins at $300</p>
			<a class="btn btn-dark" href="/contact/">Inquire for Details</a>
		</div>
	</div>
</section>

<!-- Graduations -->
<section class="services-collection">
	<div class="stage services-grads-stage">
		<div class="services-copy services-grads-copy">
			<h2 class="heading">Graduations</h2>
			<p>Collection includes:</p>
			<ul>
				<li>+ Various locations of your choosing!</li>
				<li>+ 1-2 hours of guided photography coverage.</li>
				<li>+ Iconic posing ideas with stole, cap, and gown</li>
				<li>+ Photos with family, friends, and loved ones</li>
				<li>+ Individual portraits and group photos!</li>
			</ul>
			<p>Investment begins at $250</p>
			<a class="btn btn-dark" href="/contact/">Inquire for Details</a>
		</div>
		<div class="services-grad-collage">
			<div class="services-grad-main">
				<Film
					src="/assets/images/services/grad-main.webp"
					alt="UC Berkeley graduate sitting on the lawn below the Campanile"
					sizes="(max-width: 768px) 66vw, 403px"
				/>
			</div>
			<div class="services-grad-top">
				<Film
					src="/assets/images/services/grad-top.webp"
					alt="Eight graduates in navy stoles lined up on the beach"
					sizes="(max-width: 768px) 37vw, 225px"
				/>
			</div>
			<div class="services-grad-side">
				<Film
					src="/assets/images/services/grad-side.webp"
					alt="A graduate leaning against a concrete wall"
					sizes="(max-width: 768px) 32vw, 173px"
				/>
			</div>
		</div>
	</div>
</section>

<!-- Next Steps -->
<section class="banner services-next">
	<ResponsivePhoto src="/assets/images/services/next-steps-bg.webp" alt="" sizes="100vw" />
	<h2 class="heading">Next Steps</h2>
	<p>
		From the moment you inquire to the day your gallery is delivered, every step is designed to feel
		seamless, personal, and well-supported. The process is intentionally simple, allowing you to
		focus on what matters most while feeling confident that every detail is being thoughtfully
		guided along the way.
	</p>
</section>

<section class="process-grid" aria-label="The process">
	<div class="process-item">
		<span class="process-numeral">I</span>
		<p>
			Begin by sharing a few details about your celebration, plans, and vision. This initial inquiry
			is an opportunity to connect, learn more about your story, and determine whether we're the
			right fit for one another.
		</p>
	</div>
	<div class="process-item">
		<span class="process-numeral">II</span>
		<p>
			Once your collection has been selected, a signed agreement and retainer officially reserve
			your date on the calendar. From there, you'll receive guidance to help make planning feel
			effortless and enjoyable.
		</p>
	</div>
	<div class="process-item">
		<span class="process-numeral">III</span>
		<p>
			When the day arrives, your focus can remain fully on the experience itself. Every moment,
			interaction, and detail will be documented with care before being thoughtfully curated into a
			gallery for you to relive.
		</p>
	</div>
</section>

<CtaBanner />
