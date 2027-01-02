// @ts-nocheck: plain JavaScript tooling, not part of the website
/**
 * Serves the website editor at /editor/ while running `npm run edit`.
 * It only exists in the development server and is never part of the built site.
 */
import { execFile } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import {
	EditError,
	addPhotos,
	editPhoto,
	editText,
	galleries,
	move,
	moveSection,
	photoLibrary,
	readMoves,
	removeThing,
	siteText,
	swapPhotos
} from './source.js';

const run = promisify(execFile);
const PAGES = {
	'/editor/': 'index.html',
	'/editor/editor.js': 'editor.js',
	'/editor/editor.css': 'editor.css'
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const EDITS = { text: editText, move, section: moveSection, photos: swapPhotos, photo: editPhoto, add: addPhotos, remove: removeThing };
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export function websiteEditor() {
	return {
		name: 'website-editor',
		apply: 'serve',
		/** Adding a photo shouldn't redraw the page while its panel is open. */
		hotUpdate({ file }) {
			const quiet = file.endsWith('photo-manifest.json') && this.environment.name === 'client';
			if (quiet) return [];
		},
		configureServer(server) {
			const root = server.config.root;
			const undo = [];
			const redo = [];

			const git = async (...args) => {
				const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
				return (await run('git', args, { cwd: root, env, timeout: 90_000 })).stdout.trim();
			};

			async function write(files) {
				for (const [file, content] of Object.entries(files)) {
					const target = path.resolve(root, file);
					if (!target.startsWith(path.join(root, 'src') + path.sep)) throw new Error('Outside src');
					await mkdir(path.dirname(target), { recursive: true });
					await writeFile(target, content);
				}
				// Let the dev server notice before the page refreshes.
				await new Promise((resolve) => setTimeout(resolve, 300));
			}

			const read = async (files) => {
				const contents = {};
				for (const file of files) {
					contents[file] = await readFile(path.join(root, file), 'utf8').catch(() => '');
				}
				return contents;
			};

			async function step(from, to) {
				const change = from.at(-1);
				if (!change) return {};
				// Something else (a code editor, say) has touched these files since.
				const now = await read(Object.keys(change.after));
				if (Object.keys(now).some((file) => now[file] !== change.after[file])) {
					from.length = to.length = 0;
					throw new EditError(
						'Those files were changed outside the editor, so this can no longer be undone.'
					);
				}
				await write(change.before);
				from.pop();
				to.push({ before: change.after, after: change.before });
				return {};
			}

			/** What publishing covers: everything but uploaded photos that aren't on the site. */
			async function publishable() {
				const uploads = 'static/assets/images/uploads/';
				const waiting = (
					await git('ls-files', '-z', '--others', '--exclude-standard', '--', uploads)
				).split('\0');
				if (!waiting[0]) return ['src', 'static'];
				const text = await siteText(root);
				const unused = waiting.filter((file) => file && !text.includes(file.replace('static', '')));
				return ['src', 'static', ...unused.map((file) => `:(exclude,literal)${file}`)];
			}

			async function status() {
				const [changed, ahead] = await Promise.all([
					publishable().then((files) =>
						git('status', '--porcelain', '--untracked-files=all', '--', ...files)
					),
					git('rev-list', '--count', '@{upstream}..HEAD').catch(() => '0')
				]);
				return {
					unpublished: Boolean(changed) || ahead !== '0',
					undo: undo.length > 0,
					redo: redo.length > 0,
					moves: await readMoves(root)
				};
			}

			async function publish() {
				if (!(await git('remote'))) {
					throw new EditError('This is the mock-up, so there is nowhere to publish it yet.');
				}
				try {
					await run('npm', ['run', 'check'], { cwd: root, timeout: 120_000, maxBuffer: 1e8 });
				} catch {
					throw new EditError(
						'Something on the site needs fixing first, so nothing was published.'
					);
				}
				if ((await git('branch', '--show-current')) !== 'main') {
					throw new EditError('Nothing was published: this copy is not on the main branch.');
				}
				try {
					await git('fetch', 'origin', 'main');
				} catch {
					throw new EditError(
						"Couldn't reach GitHub. Check your internet connection and try again."
					);
				}
				if ((await git('rev-list', '--count', 'HEAD..origin/main')) !== '0') {
					throw new EditError(
						'GitHub has newer changes than this Mac. They need combining before you publish.'
					);
				}
				const files = await publishable();
				if (await git('status', '--porcelain', '--untracked-files=all', '--', ...files)) {
					await git('add', '--', ...files);
					await git('commit', '-m', 'Update website content', '--', ...files);
				}
				try {
					await git('push', 'origin', 'main');
				} catch {
					throw new EditError(
						'Your changes are saved, but GitHub refused the upload. Your GitHub sign-in may have expired.'
					);
				}
				undo.length = redo.length = 0;
				return {};
			}

			async function edit(kind, body) {
				if (body.loc && !/^src\/[^\0]+\.svelte$/.test(path.posix.normalize(body.loc.file))) {
					throw new Error('Bad file');
				}
				const after = await EDITS[kind](root, body);
				const files = Object.keys(after);
				if (!files.length) return {};
				const before = await read(files);
				await write(after);
				undo.push({ before, after });
				redo.length = 0;
				return {
					shared: files.some((file) => /^src\/lib\/(components|data\/site)|\[couple\]/.test(file))
				};
			}

			const optimize = () =>
				run(process.execPath, ['scripts/optimize-images.js'], { cwd: root, maxBuffer: 1e8 });

			/** Adds a photo from this Mac. The original file is left alone. */
			async function upload({ name, data, more }) {
				let photo = Buffer.from(data, 'base64');
				if (/\.hei[cf]$/i.test(name)) {
					// iPhone photos: macOS can read them, the image library can't.
					const folder = await mkdtemp(path.join(tmpdir(), 'photo-'));
					const [from, to] = [path.join(folder, 'in.heic'), path.join(folder, 'out.jpg')];
					try {
						await writeFile(from, photo);
						await run('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '100', from, '--out', to]);
						photo = await readFile(to);
					} catch {
						throw new EditError("That photo couldn't be opened. Try saving it as a JPG first.");
					} finally {
						await rm(folder, { recursive: true, force: true });
					}
				}
				const slug =
					path
						.parse(name)
						.name.normalize('NFKD')
						.toLowerCase()
						.replace(/[^a-z0-9]+/g, '-')
						.replace(/^-|-$/g, '')
						.slice(0, 60) || 'photo';
				const folder = path.join(root, 'static/assets/images/uploads');
				await mkdir(folder, { recursive: true });
				const taken = (file) =>
					access(path.join(folder, file)).then(
						() => true,
						() => false
					);
				let file = `${slug}.webp`;
				for (let i = 2; await taken(file); i++) file = `${slug}-${i}.webp`;
				try {
					await sharp(photo)
						.rotate()
						.resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
						.toColourspace('srgb')
						.webp({ quality: 92, smartSubsample: true })
						.toFile(path.join(folder, file));
				} catch {
					await rm(path.join(folder, file), { force: true });
					throw new EditError("That file couldn't be opened as a photo. JPG and PNG work best.");
				}
				// When several are coming, the web sizes are made once at the end.
				if (!more) await optimize();
				return { src: `/assets/images/uploads/${file}` };
			}

			/** Moves an unused upload to the Mac's Trash, where it can still be put back. */
			async function discard({ src }) {
				if (!/^\/assets\/images\/uploads\/[\w-]+\.webp$/.test(src)) throw new Error('Bad photo');
				if ((await siteText(root)).includes(src)) {
					throw new EditError('That photo is on your website. Replace or delete it there first.');
				}
				if (JSON.stringify([undo, redo]).includes(src)) {
					throw new EditError('Undo may still need that photo. Publish first, then delete it.');
				}
				await run('/usr/bin/trash', [path.join(root, 'static', src)]);
				await optimize();
				return { library: await photoLibrary(root) };
			}

			const actions = {
				discard,
				status: () => ({}),
				library: async () => ({ library: await photoLibrary(root) }),
				galleries: async () => ({ galleries: await galleries(root) }),
				upload,
				optimize: async () => {
					await optimize();
					return {};
				},
				publish,
				undo: () => step(undo, redo),
				redo: () => step(redo, undo)
			};

			// One at a time, so quick edits can't overwrite each other.
			let queue = Promise.resolve();

			server.middlewares.use(async (req, res, next) => {
				const url = req.url.split('?')[0];
				if (url === '/editor') return res.writeHead(302, { location: '/editor/' }).end();
				if (!url.startsWith('/editor/')) return next();

				const file = PAGES[url];
				if (file && req.method === 'GET') {
					res.setHeader('content-type', TYPES[path.extname(file)]);
					res.setHeader('cache-control', 'no-store');
					return res.end(await readFile(path.join(import.meta.dirname, file)));
				}

				// Only the editor page itself may make changes, not other websites.
				const origin = req.headers.origin && new URL(req.headers.origin).host;
				const trusted = LOCAL.test(req.headers.host) && origin === req.headers.host;
				const name = url.slice('/editor/api/'.length);
				const known = Object.hasOwn(actions, name) || Object.hasOwn(EDITS, name);
				if (req.method !== 'POST' || !trusted || !known) return res.writeHead(404).end();

				let text = '';
				for await (const chunk of req) text += chunk;
				const work = async () => {
					const body = JSON.parse(text || '{}');
					const result = actions[name] ? await actions[name](body) : await edit(name, body);
					return { ...result, ...(await status()) };
				};
				queue = queue.then(work).then(
					(result) => ({ ok: true, ...result }),
					(error) => {
						if (!(error instanceof EditError)) console.error('[editor]', error);
						return {
							ok: false,
							message:
								error instanceof EditError
									? error.message
									: "That didn't work, so nothing was changed."
						};
					}
				);
				res.setHeader('content-type', 'application/json');
				res.end(JSON.stringify(await queue));
			});
		}
	};
}
