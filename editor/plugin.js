// @ts-nocheck: plain JavaScript tooling, not part of the website
/**
 * Serves the website editor at /editor/ while running `npm run edit`.
 * It only exists in the development server and is never part of the built site.
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { EditError, editText, move, moveSection, readMoves, swapPhotos } from './source.js';

const run = promisify(execFile);
const PAGES = {
	'/editor/': 'index.html',
	'/editor/editor.js': 'editor.js',
	'/editor/editor.css': 'editor.css'
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const EDITS = { text: editText, move, section: moveSection, photos: swapPhotos };
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export function websiteEditor() {
	return {
		name: 'website-editor',
		apply: 'serve',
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

			async function status() {
				const [changed, ahead] = await Promise.all([
					git('status', '--porcelain', '--', 'src', 'static'),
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
				if (await git('status', '--porcelain', '--', 'src', 'static')) {
					await git('add', '--', 'src', 'static');
					await git('commit', '-m', 'Update website content', '--', 'src', 'static');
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

			const actions = {
				status: () => ({}),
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
					const result = actions[name] ? await actions[name]() : await edit(name, body);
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
