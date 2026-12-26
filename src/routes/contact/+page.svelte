<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
	import { EMAIL } from '#lib/data/site.ts';
	import { seo } from './seo.ts';
	import { sendInquiry } from './send-inquiry.ts';

	const tabs = [
		{ id: 'wedding', label: 'I. Wedding Inquiry' },
		{ id: 'engagement', label: 'II. Engagement Inquiry' },
		{ id: 'lifestyle', label: 'III. Lifestyle Inquiry' }
	];
	let active = $state('wedding');
	const inquiryType = $derived(tabs.find((tab) => tab.id === active)?.label);

	let form: HTMLFormElement;
	let submitted = $state(false);
	let sending = $state(false);
	let error = $state('');

	async function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		if (sending) return;

		const data = new FormData(form);
		const name = String(data.get('fullName') ?? '').trim();
		const email = String(data.get('email') ?? '').trim();

		if (!name || !email.includes('@')) {
			error = 'Please enter your full name and a valid email address.';
			return;
		}

		error = '';
		sending = true;
		const sent = await sendInquiry(data);
		sending = false;

		if (sent) submitted = true;
		else error = `Sorry, your inquiry couldn't be sent. Please try again, or email me at ${EMAIL}.`;
	}

	function reset() {
		form.reset();
		submitted = false;
	}
</script>

<Seo {seo} />

<section class="band contact-section">
	<h1 class="t-heading contact-page-heading">Inquire &amp; Connect</h1>

	<TabBar class="contact-tabs-bar" label="Inquiry category" {tabs} bind:active />

	<p class="t-body contact-intro" style:display={submitted ? 'none' : undefined}>
		Every meaningful story begins with a conversation. Use the form below to share your vision, your
		plans, and what matters most to you. I'll be in touch soon with availability, next steps, and
		all the information you need to move forward with confidence.
	</p>

	<form
		class="contact-form"
		novalidate
		bind:this={form}
		{onsubmit}
		style:display={submitted ? 'none' : undefined}
	>
		<input type="hidden" name="inquiryType" value={inquiryType} />
		<!-- Spam trap: people never see this, but bots tick it. -->
		<input
			type="checkbox"
			name="botcheck"
			style="display: none"
			tabindex="-1"
			autocomplete="off"
			aria-hidden="true"
		/>

		<label class="sr-only" for="fullName">Full Name</label>
		<input
			class="contact-field"
			id="fullName"
			name="fullName"
			type="text"
			placeholder="Full Name"
			autocomplete="name"
			required
		/>

		<label class="sr-only" for="email">Email</label>
		<input
			class="contact-field"
			id="email"
			name="email"
			type="email"
			placeholder="Email"
			autocomplete="email"
			required
		/>

		<label class="sr-only" for="instagram">Instagram</label>
		<input
			class="contact-field"
			id="instagram"
			name="instagram"
			type="text"
			placeholder="Instagram"
		/>

		<label class="sr-only" for="package">Which package are you drawn to?</label>
		<input
			class="contact-field"
			id="package"
			name="package"
			type="text"
			placeholder="Which package are you drawn to?"
		/>

		<label class="sr-only" for="date">Do you have a preferred date in mind?</label>
		<input
			class="contact-field"
			id="date"
			name="date"
			type="text"
			placeholder="Do you have a preferred date in mind?"
		/>

		<label class="sr-only" for="story">Tell me about your story</label>
		<textarea
			class="contact-field contact-textarea"
			id="story"
			name="story"
			placeholder="Tell me a little bit about you and your loved ones – what's your story? How do you enjoy spending your time together? Is there anything else you'd like to share with me?"
		></textarea>

		<p class={['contact-error', error && 'is-visible']} role="alert">{error}</p>

		<div class="contact-submit-wrap">
			<button type="submit" class="btn btn-primary contact-submit" aria-disabled={sending}>
				{sending ? 'Sending…' : "Let's Connect"}
			</button>
		</div>
	</form>

	<div class={['contact-thanks', submitted && 'is-visible']} aria-live="polite">
		<h2 class="t-heading">Thank You for Reaching Out</h2>
		<p class="t-sub">Your inquiry has been received</p>
		<p class="t-body">
			Thank you so much for sharing a glimpse into your story. I will be in touch soon with
			availability and next steps.
		</p>
		<button type="button" class="btn btn-primary" onclick={reset}>Send Another Inquiry</button>
	</div>
</section>
