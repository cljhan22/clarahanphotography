const ENDPOINT = 'https://api.web3forms.com/submit';

// Web3Forms access keys are designed to be public: a key can only send mail to
// the inbox it was created for.
const ACCESS_KEY = 'f4321ee9-5ac8-4f69-b211-88899d0ec896';

/** Emails the contact form to Clara. Resolves to whether it was accepted. */
export async function sendInquiry(form: FormData): Promise<boolean> {
	const field = (name: string) => String(form.get(name) ?? '').trim();
	const type = field('inquiryType').replace(/^[IVX]+\.\s*/, '');

	const body = new FormData();
	const entries = {
		access_key: ACCESS_KEY,
		subject: `${type} from ${field('fullName')}`,
		from_name: 'Clara Han Photography',
		name: field('fullName'),
		// Also used as the reply-to address.
		email: field('email'),
		'Inquiry type': type,
		Instagram: field('instagram'),
		Package: field('package'),
		'Preferred date': field('date'),
		message: field('story')
	};
	for (const [name, value] of Object.entries(entries)) body.append(name, value);
	if (form.has('botcheck')) body.append('botcheck', 'true');

	try {
		// Sent as form data, not JSON, so the browser skips the CORS preflight,
		// which the service's bot protection can block.
		const response = await fetch(ENDPOINT, {
			method: 'POST',
			headers: { Accept: 'application/json' },
			body,
			signal: AbortSignal.timeout(20_000)
		});
		const result = await response.json();
		return response.ok && result.success === true;
	} catch {
		return false;
	}
}
