<script lang="ts">
	import { page } from '$app/state';
	import ResponsivePhoto from './ResponsivePhoto.svelte';
	import { ariaCurrent, EMAIL, INSTAGRAM_URL, navLinks } from '#lib/data/site.ts';

	const tiles = Array.from(
		{ length: 15 },
		(_, i) => `/assets/images/footer/footer-${String(i + 1).padStart(2, '0')}.webp`
	);
</script>

<footer class="site-footer">
	<a class="footer-brand" href="/">Clara</a>
	<div class="footer-rule-top" aria-hidden="true"></div>

	<nav class="footer-nav" aria-label="Footer navigation">
		{#each navLinks as { id, label, href } (id)}
			<a class="footer-nav-link f-{id}" {href} aria-current={ariaCurrent(href, page.url.pathname)}>
				{label}
			</a>
		{/each}
	</nav>

	<div class="footer-rule-bottom" aria-hidden="true"></div>

	<div class="footer-strip" aria-label="Portfolio highlights">
		{#each tiles as src (src)}
			<div class="footer-tile">
				<ResponsivePhoto {src} alt="" sizes="(max-width: 768px) 39vw, 125px" />
			</div>
		{/each}
	</div>

	<div class="footer-bottom">
		<p class="footer-copy">2026 CLARA HAN PHOTOGRAPHY</p>
		<div class="footer-socials">
			<a
				class="footer-social"
				href={INSTAGRAM_URL}
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Instagram"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.6"
					aria-hidden="true"
				>
					<rect x="2.5" y="2.5" width="19" height="19" rx="5" ry="5" />
					<circle cx="12" cy="12" r="4.2" />
					<circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none" />
				</svg>
			</a>
			<a class="footer-social" href="mailto:{EMAIL}" aria-label="Email Clara Han">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<rect x="2.5" y="5" width="19" height="14" rx="1" />
					<path d="M3 6l9 7 9-7" />
				</svg>
			</a>
		</div>
	</div>
</footer>
