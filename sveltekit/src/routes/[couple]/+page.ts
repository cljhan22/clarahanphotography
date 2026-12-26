import { error } from '@sveltejs/kit';
import { couples } from '#lib/data/couples/index.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => Object.keys(couples).map((couple) => ({ couple }));

export const load: PageLoad = ({ params }) => {
	if (!Object.hasOwn(couples, params.couple)) error(404, 'Not found');
	return { couple: couples[params.couple] };
};
