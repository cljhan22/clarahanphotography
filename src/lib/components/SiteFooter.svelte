<script lang="ts">
	import { EMAIL, INSTAGRAM_URL } from '#lib/data/site.ts';
</script>

<footer class="site-footer">
	<div>
		<a
			class="footer-instagram"
			href={INSTAGRAM_URL}
			target="_blank"
			rel="noopener noreferrer"
			aria-label="Instagram"
		>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
				<rect x="2.5" y="2.5" width="19" height="19" rx="5" ry="5" />
				<circle cx="12" cy="12" r="4.2" />
				<circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none" />
			</svg>
		</a>
		<p>2026 Clara Han Photography</p>
	</div>
	<a class="footer-mark" href="/" aria-label="Clara Han Photography, home"></a>
	<div class="footer-contact">
		<a href="/contact/">Contact</a>
		<a href="mailto:{EMAIL}">{EMAIL}</a>
	</div>
</footer>
