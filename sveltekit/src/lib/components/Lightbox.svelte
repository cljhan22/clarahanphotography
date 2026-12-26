<script lang="ts">
	import { closeLightbox, lightbox, stepLightbox } from '#lib/state/lightbox.svelte.ts';

	let closeButton: HTMLButtonElement;
	const photo = $derived(lightbox.photos[lightbox.index]);

	// The overlay is `visibility: hidden` until its fade starts, and hidden elements
	// can't take focus, so wait for the fade to finish.
	function ontransitionend(event: TransitionEvent) {
		if (lightbox.open && event.target === event.currentTarget) closeButton.focus();
	}

	function onkeydown(event: KeyboardEvent) {
		if (!lightbox.open) return;
		if (event.key === 'Escape') closeLightbox();
		else if (event.key === 'ArrowLeft') stepLightbox(-1);
		else if (event.key === 'ArrowRight') stepLightbox(1);
	}
</script>

<svelte:window {onkeydown} />

<!-- Keyboard users close with Escape or the close button; the backdrop click is a mouse shortcut. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	class={['lightbox', lightbox.open && 'is-open']}
	role="dialog"
	aria-modal="true"
	aria-label="Image gallery viewer"
	tabindex="-1"
	{ontransitionend}
	onclick={(event) => {
		if (event.target === event.currentTarget) closeLightbox();
	}}
>
	<button
		type="button"
		class="lightbox-btn lightbox-close"
		aria-label="Close gallery"
		bind:this={closeButton}
		onclick={closeLightbox}
	>
		<svg viewBox="0 0 50 50" aria-hidden="true">
			<path
				d="M27.12,25l8.94-8.94a1.5,1.5,0,0,0-2.12-2.12L25,22.88l-8.94-8.94a1.5,1.5,0,0,0-2.12,2.12L22.88,25l-8.94,8.94a1.5,1.5,0,1,0,2.12,2.12L25,27.12l8.94,8.94a1.5,1.5,0,0,0,2.12-2.12Z"
			/>
		</svg>
	</button>
	<button
		type="button"
		class="lightbox-btn lightbox-prev"
		aria-label="Previous image"
		onclick={() => stepLightbox(-1)}
	>
		<svg viewBox="0 0 50 50" aria-hidden="true">
			<path
				d="M30.36,41.44A1.5,1.5,0,0,1,29.3,41L14.36,26.06a1.5,1.5,0,0,1,0-2.12L29.3,9a1.5,1.5,0,1,1,2.12,2.12L17.54,25,31.42,38.88a1.5,1.5,0,0,1-1.06,2.56Z"
			/>
		</svg>
	</button>
	<div class="lightbox-stage">
		{#if photo}
			<img class="lightbox-img" src={photo.src} alt={photo.alt} />
		{/if}
	</div>
	<button
		type="button"
		class="lightbox-btn lightbox-next"
		aria-label="Next image"
		onclick={() => stepLightbox(1)}
	>
		<svg viewBox="0 0 50 50" aria-hidden="true">
			<path
				d="M19.64,41.44a1.5,1.5,0,0,1-1.06-2.56L32.46,25,18.58,11.12A1.5,1.5,0,1,1,20.7,9L35.64,23.94a1.5,1.5,0,0,1,0,2.12L20.7,41A1.5,1.5,0,0,1,19.64,41.44Z"
			/>
		</svg>
	</button>
</div>
