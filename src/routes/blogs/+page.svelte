<script lang="ts">
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import ResponsivePhoto from '#lib/components/ResponsivePhoto.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { seo } from './seo.ts';
</script>

<Seo {seo} />

<!-- Blog Intro -->
<section class="band blog-intro">
	<div class="blog-intro-inner">
		<p class="blog-kicker">Journal &amp; Location Guides</p>
		<h1 class="t-title">The Blog</h1>
		<p class="t-sub">
			Behind-the-scenes stories from Bay Area engagement sessions, coastal trail &amp; parking
			guides, and thoughtful tips for planning your photos in California.
		</p>
	</div>
</section>

<div class="blog-divider" aria-hidden="true"></div>

<!-- Featured Blog Post: Mordecai & Jessica at Mori Point -->
<section class="band blog-featured" aria-labelledby="featured-post-title">
	<article class="blog-featured-grid">
		<a class="blog-featured-media" href="/blogs/mordecai-jessica-mori-point-engagement/">
			<ResponsivePhoto
				src="/assets/images/couples/mj-09.webp"
				alt="Mordecai kneeling to propose to Jessica at golden hour on the coastal bluffs of Mori Point in Pacifica, California"
				width="1200"
				height="1800"
				sizes="(max-width: 768px) 89vw, 519px"
				priority
			/>
		</a>

		<div class="blog-featured-content">
			<p class="blog-kicker">Featured Story &amp; Location Guide</p>
			<p class="blog-meta-line">
				Mori Point, Pacifica, CA &middot; Engagement Session &middot; 6 min read
			</p>
			<h2 id="featured-post-title" class="blog-featured-title">
				<a href="/blogs/mordecai-jessica-mori-point-engagement/">
					Mordecai &amp; Jessica: A Golden Hour Engagement Session at Mori Point
				</a>
			</h2>
			<p class="t-body blog-featured-excerpt">
				Sweeping Pacifica cliffs, warm golden hour light, and a joyful proposal overlooking the
				Pacific Ocean. Step inside the day I photographed Mordecai and Jessica's engagement session
				at Mori Point—complete with everything you need to know about the coastal location, finding
				stress-free neighborhood street parking, and how long the walk to the trailhead and bluffs
				really takes.
			</p>

			<ul class="blog-highlights" aria-label="Session guide highlights">
				<li>
					<strong>Location</strong> Mori Point, Pacifica (Golden Gate National Recreation Area)
				</li>
				<li>
					<strong>Parking</strong> Quiet neighborhood street parking along Bradford Way &amp; Mori Point
					Rd
				</li>
				<li>
					<strong>Trail Time</strong> 2–3 min walk to the trailhead; 10–15 min scenic walk to the bluffs
				</li>
			</ul>

			<div class="blog-featured-actions">
				<a class="btn btn-primary" href="/blogs/mordecai-jessica-mori-point-engagement/">
					Read the Full Story
				</a>
				<a class="editorial-inline-link" href="/mordecai-jessica/">View Full Photo Gallery</a>
			</div>
		</div>
	</article>
</section>

<div class="blog-divider" aria-hidden="true"></div>

<!-- More California Stories & Galleries -->
<section class="band blog-more" aria-labelledby="more-stories-heading">
	<div class="blog-more-header">
		<p class="blog-kicker">Explore More Locations</p>
		<h2 id="more-stories-heading" class="t-heading">California Stories &amp; Galleries</h2>
		<p class="t-sub">
			Browse recent engagement sessions, coastal elopements, and intimate weddings photographed
			across the Bay Area, Monterey, and Southern California.
		</p>
	</div>

	<div class="blog-more-grid">
		<article class="blog-card">
			<a class="blog-card-media" href="/anna-adam/">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-anna-adam.webp"
					alt="Anna and Adam embracing at golden hour on the coastal bluffs of Torrey Pines Gliderport in La Jolla"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 89vw, 331px"
				/>
			</a>
			<p class="blog-card-tag">Engagement Gallery</p>
			<h3 class="blog-card-title"><a href="/anna-adam/">Anna &amp; Adam</a></h3>
			<p class="blog-card-loc">Gliderport, La Jolla</p>
			<p class="t-body blog-card-desc">
				Sun-soaked golden light and open ocean skies on the dramatic sandstone cliffs of La Jolla.
			</p>
		</article>

		<article class="blog-card">
			<a class="blog-card-media" href="/rebecca-william/">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-rebecca-william.webp"
					alt="Rebecca and William celebrating their intimate coastal elopement at Windansea Beach in La Jolla, San Diego"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 89vw, 331px"
				/>
			</a>
			<p class="blog-card-tag">Coastal Elopement</p>
			<h3 class="blog-card-title"><a href="/rebecca-william/">Rebecca &amp; William</a></h3>
			<p class="blog-card-loc">Windansea Beach, La Jolla</p>
			<p class="t-body blog-card-desc">
				An intimate seaside elopement framed by soft evening light and the iconic shoreline of San
				Diego.
			</p>
		</article>

		<article class="blog-card">
			<a class="blog-card-media" href="/steve-nikki/">
				<ResponsivePhoto
					src="/assets/images/portfolio/featured-nikki-steve.webp"
					alt="Nikki and Steve celebrating their historic wedding at The Perry House in Monterey, California"
					width="800"
					height="1200"
					sizes="(max-width: 768px) 89vw, 331px"
				/>
			</a>
			<p class="blog-card-tag">Intimate Wedding</p>
			<h3 class="blog-card-title"><a href="/steve-nikki/">Nikki &amp; Steve</a></h3>
			<p class="blog-card-loc">The Perry House, Monterey</p>
			<p class="t-body blog-card-desc">
				Timeless garden charm and historic coastal elegance at Monterey Bay's beloved Perry House.
			</p>
		</article>
	</div>
</section>

<!-- Intentional Storytelling CTA -->
<CtaBanner
	class="couple-cta"
	text="Planning an engagement session at Mori Point or anywhere across the San Francisco Bay Area? I'd love to help you choose the perfect spot and light."
	actions={[
		{ label: 'Inquire to Begin', href: '/contact/' },
		{ label: 'View Services', href: '/services/' }
	]}
/>
