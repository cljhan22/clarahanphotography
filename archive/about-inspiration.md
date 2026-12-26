# About page: III. Inspiration

Taken off the About page on December 26, 2026, to use again later.

To bring it back, in `src/routes/about/+page.svelte`:

1. Add this to the `tabs` list, after "II. My Approach":

```ts
{ id: 'inspiration', label: 'III. Inspiration' }
```

2. Add this after the My Approach panel, inside `<section class="about-tabs">`:

```svelte
	<div class="about-panel" role="tabpanel" hidden={active !== 'inspiration'}>
		<ResponsivePhoto
			src="/assets/images/couples/mj-01.webp"
			alt="Mordecai and Jessica holding hands in the last light of the day"
			sizes="(max-width: 768px) 53vw, 505px"
		/>
		<div class="about-panel-words">
			<h2 class="heading">Inspiration</h2>
			<p class="tagline">Natural moments that reflect your essence</p>
			<p>
				I'm endlessly inspired by golden hour along the California coast, alpine landscapes, film
				tones, and the quiet joy found in everyday relationships. Whether we're walking a
				windswept bluff in Pacifica or celebrating on campus with your closest friends, my hope is
				to craft classic, sunlit photographs that bring you right back to how that season felt.
			</p>
		</div>
	</div>
```
