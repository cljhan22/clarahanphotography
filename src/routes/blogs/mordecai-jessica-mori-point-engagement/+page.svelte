<script lang="ts">
	import ArticleFigure from '#lib/components/ArticleFigure.svelte';
	import CtaBanner from '#lib/components/CtaBanner.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { faqs } from './faqs.ts';
	import { photos } from './photos.ts';
	import { seo } from './seo.ts';
</script>

<Seo {seo} />

<article>
	<!-- Article Header -->
	<header class="band article-header">
		<div class="article-header-inner">
			<nav class="breadcrumbs" aria-label="Breadcrumb">
				<a href="/">Home</a>
				<span aria-hidden="true">/</span>
				<a href="/blogs/">Blogs</a>
				<span aria-hidden="true">/</span>
				<span aria-current="page">Mordecai &amp; Jessica at Mori Point</span>
			</nav>

			<p class="blog-kicker">Bay Area Engagement Session &amp; Location Guide</p>
			<h1 class="article-title">
				Mordecai &amp; Jessica: A Golden Hour Engagement Session at Mori Point, Pacifica
			</h1>
			<p class="lead">
				A warm, windswept afternoon along the Pacifica bluffs—plus everything to know about Mori
				Point's location, neighborhood street parking, and the walk to the trail.
			</p>

			<div class="article-meta">
				<span>By Clara Han</span>
				<span aria-hidden="true">&middot;</span>
				<span>Mori Point, Pacifica, CA</span>
				<span aria-hidden="true">&middot;</span>
				<time datetime="2026-12-25">December 25, 2026</time>
				<span aria-hidden="true">&middot;</span>
				<span>6 min read</span>
			</div>
		</div>
	</header>

	<!-- Hero Photo Diptych -->
	<section
		class="band"
		aria-label="Featured photographs from Mordecai and Jessica's Mori Point engagement session"
	>
		<div class="article-hero-diptych">
			<ArticleFigure
				{photos}
				index={0}
				width={502}
				caption="Golden hour on the headlands overlooking the Pacifica coast."
			/>

			<ArticleFigure
				{photos}
				index={1}
				width={502}
				caption="Walking hand in hand along the cliffside trail in warm coastal light."
			/>
		</div>
	</section>

	<!-- Quick Reference Guide -->
	<section class="band article-facts-wrap" aria-labelledby="quick-guide-heading">
		<div class="article-facts">
			<h2 id="quick-guide-heading" class="article-facts-heading">
				Mori Point Engagement Session Quick Guide
			</h2>
			<dl class="article-facts-grid">
				<div class="article-fact">
					<dt>Location</dt>
					<dd>
						Mori Point, Pacifica, CA (Golden Gate National Recreation Area) — about 15 minutes from
						South San Francisco and 20–25 minutes from downtown SF.
					</dd>
				</div>
				<div class="article-fact">
					<dt>Neighborhood Parking</dt>
					<dd>
						The small Highway 1 trailhead lot holds only ~8–10 cars. Residential street parking
						along nearby <strong>Bradford Way</strong> and <strong>Mori Point Road</strong> is the easiest
						backup.
					</dd>
				</div>
				<div class="article-fact">
					<dt>Time to the Trail &amp; Bluffs</dt>
					<dd>
						About <strong>2–3 minutes</strong> on foot from neighborhood parking to the trailhead,
						plus a scenic <strong>10–15 minute walk</strong> (~0.5–0.75 mi) up to the main ocean bluffs.
					</dd>
				</div>
				<div class="article-fact">
					<dt>Best Lighting &amp; Layers</dt>
					<dd>
						Start 60–90 minutes before sunset for golden hour glow. Wear comfortable trail shoes and
						bring a cozy sweater for the Pacifica breeze.
					</dd>
				</div>
			</dl>
		</div>
	</section>

	<!-- Body Part 1: The Location -->
	<section class="band">
		<div class="article-prose">
			<h2>Engagement Session at Mori Point</h2>
			<p>
				Part of the Golden Gate National Recreation Area, Mori Point offers an incredible mix of textures all within a compact coastal headland. In a single engagement shoot, you get sweeping Pacific Ocean panoramas and lush grassy hilltops with long views stretching north toward Sharp Park Beach and the Pacifica Pier.
			</p>
			<p>
				For Mordecai and Jessica, the vision was a setting that felt distinctly green and coastal. While we had originally planned to shoot in Santa Cruz, a quick scout of the area we initially had in mind, pointed us towards Mori Point, which offered a closer match to what the couple had envisioned.
			</p>
			<p>
				Especially during the winter months, coastal hillsides can often look dried out and muted. But the upper trails of Mori Point still held onto their rich green tones, creating exactly the kind of landscape we were looking for. Paired with the rugged coastline and open ocean views, it felt like the most perfect setting to shoot.
			</p>
		</div>
	</section>

	<!-- Photo Spread 1: The Proposal Moment -->
	<section class="band article-spread" aria-label="Proposal and ring photographs from Mori Point">
		<div class="article-spread-2">
			<ArticleFigure
				{photos}
				index={2}
				width={472}
				caption="A tender pause right on the bluff overlooking the Pacifica coves."
			/>

			<ArticleFigure
				{photos}
				index={3}
				width={472}
				caption="Warm late-day sunlight catching the coastal hills during the ring moment."
			/>
		</div>
	</section>

	<!-- Body Part 2: Neighborhood Parking -->
	<section class="band">
		<div class="article-prose">
			<h2>Arriving to your engagement session</h2>
			<p>
				Right off Highway 1 near the Mori Point entrance (by Bradford Way and Old Mori Rd), there is a small trailhead parking area. Though it only holds roughly eight to ten vehicles, there is plenty of residential parking nearby. Even on the most popular days, Friday or Saturday evenings, you can almost always find an open spot a block or two away.
			</p>
			<p>
				To allow for ample time, I often suggest couples to arrive 90 minutes before sunset. This way, you are given plenty of time to enjoy the trail, not feel rushed, and make any last minute touch ups or restroom breaks. Before the day of your shoot, here are some thing to take into consideration:
			</p>
			<ul class="article-tips">
				<li>
					<strong>Build in a 10-minute parking buffer:</strong> Arriving slightly early gives you plenty
					of time to circle Bradford Way or Mori Point Road, grab your shoes and layers from the trunk,
					and walk in without watching the clock.
				</li>
				<li>
					<strong>Pin your meeting spot ahead of time:</strong> Cell reception near the highway and trailhead
					is usually good, though it can dip slightly near the cliffs—so I always send my couples an exact
					pin before we meet.
				</li>
			</ul>
		</div>
	</section>

	<!-- Body Part 3: Time to the Trail -->
	<section class="band">
		<div class="article-prose">
			<h2>The Time to the Trail: Walking from the Neighborhood to the Coastal Bluffs</h2>
			<p>
				Once you park in the neighborhood, getting onto the trail is quick and only takes about <strong>2 to 3 minutes on foot</strong> to reach the Mori Point trailhead entrance.
			</p>
			<p>
				From the trailhead out to the main oceanfront bluffs where we photographed Mordecai and Jessica, plan on about a <strong>10-to-15-minute walk</strong> each way (roughly half a mile to three-quarters of a mile, depending on which path we take). You definitely do not need to be an avid hiker to enjoy Mori Point, and we always treat the walk itself as part of the session rather than a rushing.
			</p>
			<h3>What the Trail Terrain Feels Like</h3>
			<p>
				The walk begins on wide, mostly flat dirt paths bordered by coastal scrub and wooden boardwalks before a steep incline of stairs leading you toward the headlands. The staircase may be a bit tiring, but it reward you with an amazing view at the top, especially during sunrise or sunset.
			</p>
			<p>
				Because the dirt paths can be dusty and slightly uneven, comfortable footwear is key. Wearing sneakers is highly recommended, but if you prefer wearing heels or dress shoes for certain portraits, I would suggest hiking in sneakers and packing your second pair of shoes for a quick change.
			</p>

		</div>
	</section>

	<!-- Photo Spread 2: Trail, Steps, Bench & Coast -->
	<section
		class="band article-spread"
		aria-label="Trail and overlook portraits of Mordecai and Jessica at Mori Point"
	>
		<div class="article-spread-3">
			<ArticleFigure
				{photos}
				index={4}
				width={322}
				caption="Big smiles along the iconic wooden steps leading up the Mori Point hillside."
			/>

			<ArticleFigure
				{photos}
				index={5}
				width={308}
				caption="A favorite quiet stop at the weathered coastal trail bench."
			/>

			<ArticleFigure
				{photos}
				index={6}
				width={316}
				caption="Adding a cozy white cardigan as the breeze picked up overlooking Pacifica Pier."
			/>
		</div>
	</section>

	<!-- Body Part 4: The Story of Their Session -->
	<section class="band">
		<div class="article-prose">
			<h2>Inside Mordecai &amp; Jessica's Golden Hour Session</h2>
			<p>
				As we walked towards the top of the stairs, we stopped along the trail to capture a variety of backdrops. Pictures at sunset versus an hour before can look drastically different and can be nice to have different tones and feelings throughout your gallery.
			</p>
			<p>
				After reaching the peak of the headlands, we spent the next hour wandering along the bluffs, shooting as many candid moments as possible. I also do my best to guide couples through posing ideas or recreate any visuals the couple may be hoping for.
			</p>
			<p>
				When the classic Pacifica breeze began cooling down near the end of golden hour, Jessica
				slipped on a soft white knit cardigan—a simple layer that kept her comfortable while staying
				effortlessly cohesive with their palette. That balance of ease, movement, and genuine
				connection is what makes their photos feel so alive. You can see all fifteen highlights over
				in <a href="/mordecai-jessica/">Mordecai &amp; Jessica's full Mori Point gallery</a>.
			</p>
		</div>
	</section>

	<!-- Photo Spread 3: Warm Sunset Finale -->
	<section
		class="band article-spread"
		aria-label="Golden hour sunset portraits of Mordecai and Jessica"
	>
		<div class="article-spread-2">
			<ArticleFigure
				{photos}
				index={7}
				width={472}
				caption="Last rays of sunset light settling over the grassy headlands."
			/>

			<ArticleFigure
				{photos}
				index={8}
				width={472}
				caption="Pure joy overlooking the sunlit coves of Pacifica."
			/>
		</div>
	</section>

	<!-- Body Part 5: Planning Tips -->
	<section class="band">
		<div class="article-prose">
			<h2>Tips for Planning Your Own Mori Point Engagement Photos</h2>
			<p>
				If Mori Point is on your shortlist for engagement photos or a surprise coastal proposal near
				San Francisco, here are a few practical reminders I share with all of my Bay Area couples:
			</p>
			<ul class="article-tips">
				<li>
					<strong>Time your arrival around sunset:</strong> Plan to park about 90 minutes before sunset
					so you have plenty of breathing room for the neighborhood walk and can catch the softest golden
					light on the bluffs.
				</li>
				<li>
					<strong>Expect Pacifica's microclimate:</strong> Even when South San Francisco or San Mateo
					is warm and sunny, coastal winds pick up quickly at Mori Point. Bring a neutral sweater, jacket,
					or wrap that complements your outfit between shots.
				</li>
				<li>
					<strong>Choose neutral, breezy fabrics:</strong> Whites, creams, soft denim, and earth tones
					photograph timelessly against Mori Point's golden grasses and blue-grey ocean. Flowing fabrics
					also catch the ocean breeze beautifully.
				</li>
				<li>
					<strong>Stay on established trails:</strong> Mori Point is home to delicate coastal habitats
					and seasonal wildflowers—sticking to marked paths keeps the bluffs pristine for everyone to
					enjoy.
				</li>
			</ul>
			<p>
				Dreaming of a relaxed, storytelling-centered engagement session along the Bay Area coast?
				Take a look at my <a href="/services/">
					Couples &amp; Engagements photography collections
				</a>, browse more recent sessions in my <a href="/portfolio/">portfolio</a>, or
				<a href="/contact/">reach out here</a> to start planning your date together.
			</p>
		</div>
	</section>

	<!-- FAQ Section -->
	<section class="band article-faq" aria-labelledby="mori-point-faq-heading">
		<h2 id="mori-point-faq-heading" class="heading">Mori Point Engagement Photo FAQs</h2>
		<div class="faq-list">
			{#each faqs as { question, answer }, i (question)}
				<details class="faq-item" open={i === 0}>
					<summary>{question}</summary>
					<p class="faq-answer">{answer}</p>
				</details>
			{/each}
		</div>
	</section>

	<!-- Continue Exploring Bar -->
	<nav class="article-footer-nav" aria-label="Post navigation">
		<a class="editorial-inline-link" href="/blogs/">&larr; Back to All Blogs</a>
		<div class="article-footer-actions">
			<a class="btn" href="/mordecai-jessica/">View Full Gallery</a>
			<a class="btn" href="/contact/">Book Your Session</a>
		</div>
	</nav>
</article>

<!-- Intentional Storytelling CTA -->
<CtaBanner
	text="If you're drawn to the idea of experiencing your day fully relaxed and present, I'd love to be part of such a special celebration. Let's connect."
/>
