<script lang="ts">
	import { page } from '$app/state';
	import { ariaCurrent, navLinks } from '#lib/data/site.ts';

	interface Props {
		/** Full-screen menu (mobile). */
		menuOpen: boolean;
		/** Inline links revealed by the toggle (desktop). */
		navOpen: boolean;
	}

	let { menuOpen = $bindable(), navOpen = $bindable() }: Props = $props();

	const isMobile = () => matchMedia('(max-width: 768px)').matches;

	function toggle() {
		if (isMobile()) menuOpen = !menuOpen;
		else navOpen = !navOpen;
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		if (menuOpen) menuOpen = false;
		else navOpen = false;
	}

	function onresize() {
		if (menuOpen && !isMobile()) menuOpen = false;
	}
</script>

<svelte:window {onkeydown} {onresize} />

<header class={['site-header', navOpen && 'is-nav-open']}>
	<a class="header-logo" href="/" aria-label="Clara Han Photography Home">
		<div class="crop-frame" style="--cw: 112.766cqw; --ar: 0.76046; --cx: 1; --cy: 0.14815;">
			<img
				src="/assets/images/ui/clara-logo.webp"
				alt="Clara Han Photography"
				width="400"
				height="526"
			/>
		</div>
	</a>

	<nav class="header-nav" aria-label="Primary navigation">
		{#each navLinks as { id, label, href } (id)}
			<a
				class="header-nav-link nav-{id}"
				{href}
				aria-current={ariaCurrent(href, page.url.pathname)}
			>
				{label}
			</a>
		{/each}
	</nav>

	<button
		type="button"
		class="header-toggle"
		aria-expanded={menuOpen || navOpen}
		aria-label="Toggle navigation menu"
		onclick={toggle}
	>
		<svg viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
			<line x1="0" y1="4" x2="24" y2="4" />
			<line x1="0" y1="10" x2="24" y2="10" />
		</svg>
	</button>
</header>

<div class={['mobile-menu', menuOpen && 'is-open']} aria-hidden={!menuOpen}>
	<img
		class="mobile-menu-bg"
		loading="lazy"
		src="/assets/images/ui/mobile-menu-bg.webp"
		alt=""
		width="1200"
		height="1834"
	/>
	<a href="/" aria-label="Home" onclick={() => (menuOpen = false)}>
		<img
			class="mobile-menu-wordmark"
			loading="lazy"
			src="/assets/images/ui/mobile-menu-wordmark.webp"
			alt="Clara Han Photography"
			width="200"
			height="123"
		/>
	</a>
	<button
		type="button"
		class="mobile-menu-close"
		aria-label="Close navigation menu"
		onclick={() => (menuOpen = false)}
	>
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
			<line x1="4" y1="4" x2="20" y2="20" />
			<line x1="20" y1="4" x2="4" y2="20" />
		</svg>
	</button>
	<nav class="mobile-menu-links" aria-label="Mobile navigation">
		{#each navLinks as { id, label, href } (id)}
			<a
				class="mobile-menu-link"
				{href}
				aria-current={ariaCurrent(href, page.url.pathname)}
				onclick={() => (menuOpen = false)}
			>
				{label}
			</a>
		{/each}
	</nav>
	<div
		class="mobile-menu-monogram crop-frame"
		style="--cw: 195.938cqw; --ar: 0.93677; --cx: 0.02156; --cy: 0.15421;"
	>
		<img
			loading="lazy"
			src="/assets/images/ui/monogram-c-large.webp"
			alt=""
			width="800"
			height="854"
		/>
	</div>
</div>
