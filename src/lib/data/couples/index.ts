import type { Couple } from '#lib/types.ts';
import { annaAdam } from './anna-adam.ts';
import { claraAj } from './clara-aj.ts';
import { mordecaiJessica } from './mordecai-jessica.ts';
import { rebeccaWilliam } from './rebecca-william.ts';
import { steveNikki } from './steve-nikki.ts';

/** Gallery pages, keyed by URL slug. */
export const couples: Record<string, Couple> = {
	'anna-adam': annaAdam,
	'clara-aj': claraAj,
	'mordecai-jessica': mordecaiJessica,
	'rebecca-william': rebeccaWilliam,
	'steve-nikki': steveNikki
};
