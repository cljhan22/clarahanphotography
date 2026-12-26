/**
 * Makes web-sized copies of every photo in static/assets/images.
 *
 * Runs automatically before `npm run dev`, `check` and `build`. Originals are
 * never modified. Copies go to static/assets/optimized (not committed), and
 * src/lib/data/photo-manifest.json records what is available for each photo.
 */
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE = 'static/assets/images';
const OUTPUT = 'static/assets/optimized';
const MANIFEST = 'src/lib/data/photo-manifest.json';

const WIDTHS = [260, 400, 680, 800, 1000, 1200];
/** High enough to keep film grain; lower settings visibly smooth skies and skin. */
const QUALITY = 92;
/** Logos and menu artwork are already small. */
const SKIP = ['ui'];

const modified = (file) =>
	stat(file).then(
		(info) => info.mtimeMs,
		() => 0
	);
const scriptTime = await modified(import.meta.filename);

async function optimize(name) {
	const source = path.join(SOURCE, name);
	const id = name.replace(/\.\w+$/, '').replaceAll(path.sep, '/');
	const sourceTime = Math.max(await modified(source), scriptTime);
	const { width, height } = await sharp(source).metadata();

	// The original itself covers full size, so skip widths close to it.
	const widths = WIDTHS.filter((w) => w < width * 0.9);
	const files = widths.map((w) => `${id}-${w}.webp`);

	for (const [i, file] of files.entries()) {
		const target = path.join(OUTPUT, file);
		if ((await modified(target)) > sourceTime) continue;
		await mkdir(path.dirname(target), { recursive: true });
		await sharp(source)
			.resize({ width: widths[i] })
			.webp({ quality: QUALITY, smartSubsample: true, effort: 5 })
			.toFile(target);
	}

	const { data } = await sharp(source)
		.resize(1, 1)
		.removeAlpha()
		.toColourspace('srgb')
		.raw()
		.toBuffer({ resolveWithObject: true });
	const color = '#' + data.subarray(0, 3).toString('hex');

	return {
		id,
		files,
		entry: { width, height, color, widths }
	};
}

const names = (await readdir(SOURCE, { recursive: true }))
	.filter((name) => /\.(webp|jpe?g|png)$/i.test(name) && !SKIP.includes(name.split(path.sep)[0]))
	.sort();

const results = [];
const queue = names.entries();
await Promise.all(
	Array.from({ length: Math.max(1, availableParallelism() >> 1) }, async () => {
		for (const [i, name] of queue) results[i] = await optimize(name);
	})
);

// Remove copies of photos that no longer exist.
const wanted = new Set(results.flatMap((result) => result.files));
for (const file of await readdir(OUTPUT, { recursive: true })) {
	if (file.endsWith('.webp') && !wanted.has(file.replaceAll(path.sep, '/'))) {
		await rm(path.join(OUTPUT, file));
	}
}

const manifest = Object.fromEntries(results.map(({ id, entry }) => [id, entry]));
await writeFile(MANIFEST, JSON.stringify(manifest) + '\n');
console.log(`Photos ready: ${results.length}`);
