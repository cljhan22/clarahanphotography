<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { ariaCurrent, navLinks } from '#lib/data/site.ts';
	import ResponsivePhoto from './ResponsivePhoto.svelte';

	/** On computers the links fade in beside the signature; phones get a full-screen menu. */
	let linksOpen = $state(false);
	let phoneOpen = $state(false);
	let phoneMenu: HTMLDialogElement;

	const isPhone = () => matchMedia('(max-width: 768px)').matches;

	function toggle() {
		if (isPhone()) {
			phoneMenu.showModal();
			phoneOpen = true;
		} else linksOpen = !linksOpen;
	}

	afterNavigate(() => {
		linksOpen = false;
		phoneMenu.close();
	});
</script>

<svelte:window
	onkeydown={(event) => event.key === 'Escape' && (linksOpen = false)}
	onresize={() => phoneOpen && !isPhone() && phoneMenu.close()}
/>

{#snippet link({ label, href }: (typeof navLinks)[number])}
	<a {href} aria-current={ariaCurrent(href, page.url.pathname)}>{label}</a>
{/snippet}

<!-- The phone menu comes first because page styles depend on the header being next to main. -->
<dialog
	class="mobile-menu"
	aria-label="Menu"
	bind:this={phoneMenu}
	onclose={() => (phoneOpen = false)}
>
	<ResponsivePhoto
		class="mobile-menu-photo"
		src="/assets/images/home/menu-bg.webp"
		alt=""
		sizes="120vw"
		fade={false}
	/>
	<span class="mobile-menu-mark" aria-hidden="true"></span>
	<button
		type="button"
		class="mobile-menu-close"
		aria-label="Close menu"
		onclick={() => phoneMenu.close()}
	>
		<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" aria-hidden="true">
			<path d="M1 1l16 16M17 1L1 17" />
		</svg>
	</button>
	<a class="signature" href="/" aria-label="Clara Han Photography, home"></a>
	<!-- A link to the page you're already on should still close the menu. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<nav aria-label="Menu" onclick={() => phoneMenu.close()}>
		{#each navLinks as item (item.id)}{@render link(item)}{/each}
	</nav>
</dialog>

<header class={['site-header', linksOpen && 'is-open']}>
	<nav class="site-nav" aria-label="Main">
		<div class="site-nav-group">
			{#each navLinks.slice(0, 3) as item (item.id)}{@render link(item)}{/each}
		</div>
		<a class="signature" href="/" aria-label="Clara Han Photography, home"></a>
		<div class="site-nav-group">
			{#each navLinks.slice(3) as item (item.id)}{@render link(item)}{/each}
		</div>
	</nav>
	<button
		type="button"
		class="header-toggle"
		aria-label="Menu"
		aria-expanded={linksOpen || phoneOpen}
		onclick={toggle}
	>
		<svg viewBox="0 0 26 10" fill="none" stroke="currentColor" aria-hidden="true">
			<path d="M0 1.5h26M0 8.5h26" vector-effect="non-scaling-stroke" />
		</svg>
	</button>
</header>
