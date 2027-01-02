// @ts-nocheck: plain JavaScript tooling, not part of the website
/**
 * Turns edits made on the page into edits to the site's source files.
 *
 * Every function takes the current files and returns the changed ones, so the
 * caller can write them together and undo them together.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'svelte/compiler';
import ts from 'typescript';

export const MOVES_FILE = 'src/lib/styles/moves.css';

/** A problem worth explaining to the person editing. */
export class EditError extends Error {}

const squash = (text) => text.replace(/[\s\u00a0]+/g, ' ');
const same = (a, b) => squash(a).trim() === squash(b).trim();

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '{': '&#123;', '}': '&#125;' };
const escapeText = (text) => squash(text).replace(/[&<>{}]/g, (c) => escapes[c]);

function splice(source, start, end, text) {
	return source.slice(0, start) + text + source.slice(end);
}

/** Fails loudly instead of ever writing a file that would break the site. */
function checked(file, source) {
	if (file.endsWith('.svelte')) parse(source, { modern: true });
	if (file.endsWith('.ts')) {
		const { parseDiagnostics } = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
		if (parseDiagnostics.length) throw new Error(`Edit would break ${file}`);
	}
	return { [file]: source };
}

function* walk(node, parent) {
	if (!node || typeof node !== 'object') return;
	if (Array.isArray(node)) {
		for (const child of node) yield* walk(child, parent);
		return;
	}
	if (typeof node.type === 'string') yield [node, parent];
	for (const [key, value] of Object.entries(node)) {
		if (key !== 'loc' && key !== 'name_loc') yield* walk(value, node);
	}
}

function offsetOf(source, { line, column }) {
	let offset = 0;
	for (let i = 1; i < line; i++) offset = source.indexOf('\n', offset) + 1;
	return offset + column;
}

const TAGS = ['RegularElement', 'Component'];

async function findTag(root, loc) {
	const source = await readFile(path.join(root, loc.file), 'utf8');
	const start = offsetOf(source, loc);
	for (const [node, parent] of walk(parse(source, { modern: true }).fragment)) {
		if (node.start === start && TAGS.includes(node.type)) return { source, node, parent };
	}
	throw new EditError('The page changed since it was loaded. Please try that again.');
}

const openingTag = (source, node) =>
	source.slice(node.start, node.fragment.nodes[0]?.start ?? source.indexOf('>', node.start) + 1);

/* -------------------------------------------------------------------------- */
/* Text                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * `before` and `after` are lists of parts: `{ text }`, `{ br: true }` or
 * `{ tag, loc?, parts }`, where `loc` says which existing element it was.
 */
export async function editText(root, { loc, before, after, page }) {
	const { source, node } = await findTag(root, loc);
	const plain = (parts) =>
		parts.map((part) => part.text ?? (part.br ? ' ' : plain(part.parts))).join('');
	if (!plain(after).trim()) throw new EditError("Text can't be left empty.");

	const written = [...walk(node.fragment)].every(
		([child]) => !['ExpressionTag', 'EachBlock', 'IfBlock', 'Component'].includes(child.type)
	);
	if (!written) return editData(root, { loc, before, after, page });

	const known = new Map();
	for (const [child] of walk(node.fragment)) {
		if (child.type === 'RegularElement') known.set(child.start, child);
	}

	const render = (parts) =>
		parts
			.map((part) => {
				if (part.br) return '<br />';
				if (part.text !== undefined) return escapeText(part.text);
				const original = part.loc && known.get(offsetOf(source, part.loc));
				const inner = render(part.parts);
				if (original) return `${openingTag(source, original)}${inner}</${original.name}>`;
				const tag = { b: 'strong', strong: 'strong', i: 'em', em: 'em' }[part.tag];
				return tag && inner.trim() ? `<${tag}>${inner}</${tag}>` : inner;
			})
			.join('');

	const first = node.fragment.nodes[0];
	const last = node.fragment.nodes.at(-1);
	const current = source.slice(first.start, last.end);
	const currentText = [...walk(node.fragment)]
		.filter(([child]) => child.type === 'Text')
		.map(([child]) => child.data)
		.join('');
	if (squash(currentText).replaceAll(' ', '') !== squash(plain(before)).replaceAll(' ', '')) {
		throw new EditError('The page changed since it was loaded. Please try that again.');
	}

	// Keep the indentation around the text, but not inside it.
	const [lead] = current.match(/^\s*/);
	const [trail] = current.match(/\s*$/);
	const text = lead + render(after).trim() + trail;
	return checked(loc.file, splice(source, first.start, last.end, text));
}

/** Text that comes from a list, a setting or a component option. */
async function editData(root, { loc, before, after, page }) {
	const pieces = (parts) => {
		const out = [''];
		for (const part of parts) {
			if (part.text !== undefined) out[out.length - 1] += part.text;
			else if (part.br) out.push('');
			else out.push(...pieces(part.parts), '');
		}
		return out;
	};
	const from = pieces(before);
	const to = pieces(after);
	if (from.length !== to.length) {
		throw new EditError(
			"Line breaks and bold can't be added to this text, only the words changed."
		);
	}

	const changes = {};
	for (const [i, text] of to.entries()) {
		if (same(from[i], text)) continue;
		if (!text.trim()) throw new EditError("Text can't be left empty.");
		const { file, source, literal } = await findLiteral(root, from[i], { loc, page, changes });
		const value = squash(text).trim();
		const replacement = literal.attribute
			? escapeText(value).replaceAll('"', '&quot;')
			: quote(value);
		Object.assign(changes, checked(file, splice(source, literal.start, literal.end, replacement)));
	}
	return changes;
}

function quote(text) {
	const escaped = text.replaceAll('\\', '\\\\');
	return text.includes("'") && !text.includes('"')
		? `"${escaped}"`
		: `'${escaped.replaceAll("'", "\\'")}'`;
}

function literals(file, source) {
	const found = [];
	if (file.endsWith('.ts')) {
		const visit = (node) => {
			if (ts.isImportDeclaration(node)) return;
			if (ts.isStringLiteralLike(node)) {
				found.push({ value: node.text, start: node.getStart(tree), end: node.end });
			}
			ts.forEachChild(node, visit);
		};
		const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
		visit(tree);
		return found;
	}
	const tree = parse(source, { modern: true });
	for (const [node, parent] of walk([tree.instance?.content, tree.fragment])) {
		if (node.type === 'Literal' && typeof node.value === 'string') {
			if (parent?.type !== 'ImportDeclaration') found.push(node);
		} else if (node.type === 'Attribute' && node.value?.length === 1) {
			const [value] = node.value;
			if (value.type === 'Text') {
				found.push({ value: value.data, start: value.start, end: value.end, attribute: true });
			}
		}
	}
	return found;
}

/** Files that could hold a page's text, most specific first. */
async function candidateFiles(root, page, loc) {
	const all = (await readdir(path.join(root, 'src'), { recursive: true }))
		.map((name) => `src/${name.replaceAll(path.sep, '/')}`)
		.filter((name) => /\.(svelte|ts)$/.test(name) && !/\/seo\.ts$/.test(name));
	const slug = page.replace(/^\/|\/$/g, '');
	const folder = slug ? `src/routes/${slug}/` : 'src/routes/';
	const couple = all.includes(`src/lib/data/couples/${slug}.ts`);
	const rank = (file) => {
		if (file.startsWith(folder) && !file.slice(folder.length).includes('/')) return 0;
		if (file === `src/lib/data/couples/${slug}.ts`) return 0;
		if (file === loc.file) return 1;
		// The couples all share one page design.
		if (couple && file.startsWith('src/routes/[couple]/')) return 1;
		if (file.startsWith('src/lib/components/') || file === 'src/lib/data/site.ts') return 2;
		return 9;
	};
	return all.filter((file) => rank(file) < 9).sort((a, b) => rank(a) - rank(b));
}

async function findLiteral(root, text, { loc, page, changes }) {
	for (const file of await candidateFiles(root, page, loc)) {
		const source = changes[file] ?? (await readFile(path.join(root, file), 'utf8'));
		const literal = literals(file, source).find(({ value }) => same(value, text));
		if (literal) return { file, source, literal };
	}
	throw new EditError("This text is put together automatically, so it can't be edited here.");
}

/* -------------------------------------------------------------------------- */
/* Position                                                                   */
/* -------------------------------------------------------------------------- */

const MOVES_HEADER = `/*
 * Positions set by dragging things in the website editor.
 * The editor rewrites this file, so change it there rather than by hand.
 */
`;
const SCREENS = { computer: '(min-width: 769px)', phone: '(max-width: 768px)' };

export async function readMoves(root) {
	const css = await readFile(path.join(root, MOVES_FILE), 'utf8').catch(() => '');
	const moves = {};
	let screen;
	for (const line of css.split('\n')) {
		screen = Object.keys(SCREENS).find((name) => line.includes(SCREENS[name])) ?? screen;
		const rule = line.match(/\[data-move='([\w-]+)'\].*?\((-?[\d.]+) .*?\((-?[\d.]+) /);
		if (rule) (moves[rule[1]] ??= {})[screen] = { x: Number(rule[2]), y: Number(rule[3]) };
	}
	return moves;
}

function writeMoves(moves) {
	let css = MOVES_HEADER;
	for (const [screen, query] of Object.entries(SCREENS)) {
		const rules = Object.entries(moves)
			.filter(([, at]) => at[screen] && (at[screen].x || at[screen].y))
			.map(([id, at]) => {
				const { x, y } = at[screen];
				return `\t[data-move='${id}'] { translate: calc(${x} * var(--u)) calc(${y} * var(--u)); }\n`;
			});
		if (rules.length) css += `\n@media ${query} {\n${rules.join('')}}\n`;
	}
	return css;
}

export async function move(root, { loc, screen, x, y }) {
	if (!SCREENS[screen] || ![x, y].every(Number.isFinite)) throw new Error('Bad position');
	const { source, node } = await findTag(root, loc);
	const changes = {};

	const attribute = node.attributes.find((attr) => attr.name === 'data-move');
	let id = attribute?.value[0].data;
	if (!id) {
		id = `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
		const at = node.start + 1 + node.name.length;
		Object.assign(changes, checked(loc.file, splice(source, at, at, ` data-move="${id}"`)));
	}

	const moves = await readMoves(root);
	const round = (n) => Math.round(n * 2) / 2;
	(moves[id] ??= {})[screen] = { x: round(x), y: round(y) };
	changes[MOVES_FILE] = writeMoves(moves);
	return changes;
}

/* -------------------------------------------------------------------------- */
/* Order                                                                      */
/* -------------------------------------------------------------------------- */

const isDivider = (source, node) => /aria-hidden="true"/.test(openingTag(source, node));

/** Swaps a section with the one above (-1) or below (1) it. */
export async function moveSection(root, { loc, direction }) {
	const { source, node, parent } = await findTag(root, loc);
	const siblings = (parent?.type === 'Fragment' ? parent : parent?.fragment)?.nodes ?? [];
	const sections = siblings.filter(
		(item) => TAGS.includes(item.type) && item.name !== 'Seo' && !isDivider(source, item)
	);
	const other = sections[sections.indexOf(node) + direction];
	if (!sections.includes(node) || !other) {
		throw new EditError(
			direction < 0 ? 'This is already at the top.' : 'This is already at the bottom.'
		);
	}

	// A comment directly above a section belongs to it.
	const range = (item) => {
		const i = siblings.indexOf(item);
		const [gap, comment] = [siblings[i - 1], siblings[i - 2]];
		const titled = comment?.type === 'Comment' && gap?.type === 'Text' && !gap.data.trim();
		return [titled ? comment.start : item.start, item.end];
	};
	const [[aStart, aEnd], [bStart, bEnd]] = [range(node), range(other)].sort((a, b) => a[0] - b[0]);
	return checked(
		loc.file,
		source.slice(0, aStart) +
			source.slice(bStart, bEnd) +
			source.slice(aEnd, bStart) +
			source.slice(aStart, aEnd) +
			source.slice(bEnd)
	);
}

/* -------------------------------------------------------------------------- */
/* Deleting                                                                   */
/* -------------------------------------------------------------------------- */

const WRAPPERS = ['div', 'span', 'p', 'a', 'figure', 'ul', 'ol', 'li', 'dl', 'blockquote'];
const isBlank = (node) => node.type === 'Comment' || (node.type === 'Text' && !node.data.trim());

/** Deletes something from a page. `kind` is `text`, `photo`, `item` or `section`. */
export async function removeThing(root, { loc, kind }) {
	const fixed = () => {
		throw new EditError("This is part of the page's design, so it can't be deleted.");
	};
	// The couples all share one page, so deleting there would delete from every couple.
	if (!loc.file.startsWith('src/routes/') || /\[couple\]|\+layout/.test(loc.file)) fixed();
	const source = await readFile(path.join(root, loc.file), 'utf8');
	const start = offsetOf(source, loc);

	let above;
	const search = (node, parents) => {
		if (!node || typeof node !== 'object' || above) return;
		if (Array.isArray(node)) return node.forEach((child) => search(child, parents));
		if (node.start === start && TAGS.includes(node.type)) return void (above = [...parents, node]);
		const next = typeof node.type === 'string' ? [...parents, node] : parents;
		for (const [key, value] of Object.entries(node)) {
			if (key !== 'loc' && key !== 'name_loc') search(value, next);
		}
	};
	search(parse(source, { modern: true }).fragment, []);
	if (!above) throw new EditError('The page changed since it was loaded. Please try that again.');
	let node = above.pop();
	if (above.some((up) => up.type === 'EachBlock' || up.name === 'form')) fixed();
	if (['Seo', 'TabBar', 'form'].includes(node.name)) fixed();
	if (node.name === 'CtaBanner' && kind !== 'section') fixed();

	// Take the frame or list along when nothing else is in it, and a picture's caption with it.
	const tags = above.filter((up) => up.type !== 'Fragment');
	while (kind !== 'section' && tags.length) {
		const up = tags.pop();
		if (up.type !== 'RegularElement' || !WRAPPERS.includes(up.name)) break;
		const alone = up.fragment.nodes.every((child) => child === node || isBlank(child));
		if (!alone && !(kind === 'photo' && up.name === 'figure')) break;
		node = up;
	}

	let from = node.start;
	const before = source.slice(0, from);
	// A comment directly above a section is its title.
	const title = kind === 'section' && before.match(/<!--(?:(?!-->)[\s\S])*-->\s*$/);
	if (title) from = title.index;
	from -= source.slice(0, from).match(/(\n[ \t]*)?$/)[0].length;
	return checked(loc.file, splice(source, from, node.end, ''));
}

/** All of the site's own source, for checking whether a photo is used. */
export async function siteText(root) {
	let text = '';
	for (const name of await readdir(path.join(root, 'src'), { recursive: true })) {
		if (/\.(svelte|ts|css|html)$/.test(name)) text += await readFile(path.join(root, 'src', name));
	}
	return text;
}

/* -------------------------------------------------------------------------- */
/* Photos                                                                     */
/* -------------------------------------------------------------------------- */

const MANIFEST = 'src/lib/data/photo-manifest.json';
const PHOTO = /^\/assets\/images\/[\w/-]+\.(webp|jpe?g|png)$/;
const FOCUS = /^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/;

/** The gallery or slideshow list that holds all of these photos. */
async function findList(root, { page, loc, photos }) {
	for (const file of await candidateFiles(root, page, loc)) {
		if (!file.endsWith('.ts')) continue;
		const source = await readFile(path.join(root, file), 'utf8');
		const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
		let found;
		const visit = (node) => {
			if (ts.isArrayLiteralExpression(node)) {
				const items = node.elements.filter(ts.isObjectLiteralExpression).map((object) => {
					const fields = {};
					for (const property of object.properties) {
						if (property.initializer) fields[property.name.text] = property;
					}
					return { object, fields, src: fields.src?.initializer.text };
				});
				if (photos.every((src) => items.some((item) => item.src === src))) {
					found ??= { file, source, tree, items };
				}
			}
			ts.forEachChild(node, visit);
		};
		visit(tree);
		if (found) return found;
	}
	return null;
}

/** Rewrites one photo's settings. A value of `undefined` removes that setting. */
function withFields({ source, tree }, { object, fields }, values) {
	const kept = object.properties
		.filter((property) => !(property.name.text in values))
		.map((property) => [property.name.text, property.getText(tree)]);
	const lines = new Map(object.properties.map((property) => [property.name.text, null]));
	for (const [key, text] of kept) lines.set(key, text);
	for (const [key, value] of Object.entries(values)) {
		if (value === undefined) lines.delete(key);
		else lines.set(key, `${key}: ${typeof value === 'string' ? quote(value) : value}`);
	}
	const start = fields.src.getStart(tree);
	const indent = source.slice(source.lastIndexOf('\n', start) + 1, start);
	return `{\n${[...lines.values()].map((line) => indent + line).join(',\n')}\n${indent.slice(1)}}`;
}

const literalValue = (property) => {
	const node = property?.initializer;
	if (!node) return undefined;
	return ts.isStringLiteralLike(node) ? node.text : Number(node.getText());
};

/**
 * Swaps two photos in a gallery. Each place keeps its shape and loading
 * priority; everything that describes the photo moves with it.
 */
export async function swapPhotos(root, { page, a, b, loc }) {
	const list = await findList(root, { page, loc, photos: [a, b] });
	if (!list) throw new EditError('Photos can only be swapped within the same gallery.');
	const [one, two] = [a, b].map((src) => list.items.find((item) => item.src === src));
	const describes = ['src', 'alt', 'width', 'height', 'caption', 'href', 'focus', 'zoom'];
	const valuesOf = (item) =>
		Object.fromEntries(describes.map((key) => [key, literalValue(item.fields[key])]));
	const edits = [
		[one.object, withFields(list, one, valuesOf(two))],
		[two.object, withFields(list, two, valuesOf(one))]
	].sort((x, y) => y[0].pos - x[0].pos);
	let result = list.source;
	for (const [node, text] of edits) {
		result = splice(result, node.getStart(list.tree), node.end, text);
	}
	return checked(list.file, result);
}

/**
 * Changes one photo: which photo it is, its description, its crop or its shape.
 * `photos` lists the gallery or slideshow it belongs to, if any.
 */
export async function editPhoto(root, { page, loc, src, photos, change }) {
	const { remove } = change;
	if (change.src && !PHOTO.test(change.src)) throw new Error('Bad photo');
	if (change.focus && !FOCUS.test(change.focus)) throw new Error('Bad crop');
	if (change.ratio && !(change.ratio >= 0.4 && change.ratio <= 3)) throw new Error('Bad shape');
	if ('zoom' in change && !(change.zoom >= 1 && change.zoom <= 4)) throw new Error('Bad zoom');
	const swapped = change.src && change.src !== src;

	if (photos) {
		const list = await findList(root, { page, loc, photos });
		const item = list?.items.find((candidate) => candidate.src === src);
		if (!item) throw new EditError('The page changed since it was loaded. Please try that again.');

		if (remove) {
			if (list.items.length < 2) throw new EditError('This is the only photo here.');
			const all = item.object.parent.elements;
			const i = all.indexOf(item.object);
			const [start, end] =
				i + 1 < all.length
					? [item.object.getStart(list.tree), all[i + 1].getStart(list.tree)]
					: [all[i - 1].end, item.object.end];
			return checked(list.file, splice(list.source, start, end, ''));
		}

		if (swapped && list.items.some((candidate) => candidate.src === change.src)) {
			throw new EditError('That photo is already here. Use Move things to swap two photos.');
		}
		const values = {};
		for (const key of ['src', 'alt', 'focus']) if (change[key]) values[key] = change[key];
		if ('zoom' in change) values.zoom = change.zoom > 1 ? change.zoom : undefined;
		if ('ratio' in change) values.ratio = change.ratio || undefined;
		if (swapped) {
			if (item.fields.width) {
				const manifest = JSON.parse(await readFile(path.join(root, MANIFEST), 'utf8'));
				const id = change.src.replace('/assets/images/', '').replace(/\.\w+$/, '');
				values.width = manifest[id]?.width;
				values.height = manifest[id]?.height;
			}
			// A couple's name must not stay under someone else's photo.
			const set = (name) => name.match(/couples\/([a-z]+)-/)?.[1];
			if (item.fields.caption && set(src) !== set(change.src)) {
				values.caption = values.href = undefined;
			}
		}
		const { object } = item;
		const text = withFields(list, item, values);
		return checked(list.file, splice(list.source, object.getStart(list.tree), object.end, text));
	}

	const { source, node } = await findTag(root, loc);
	const banner = node.name === 'CtaBanner';
	const named = (name) => node.attributes.find((attribute) => attribute.name === name);
	const edits = [];
	const set = (name, value) => {
		const attribute = named(name);
		const text = `${name}="${escapeText(value).replaceAll('"', '&quot;')}"`;
		const end = node.start + 1 + node.name.length;
		edits.push(attribute ? [attribute.start, attribute.end, text] : [end, end, ` ${text}`]);
	};
	const current = named(banner ? 'image' : 'src');
	if (!banner && current?.value?.[0]?.data !== src) {
		throw new EditError("This photo is part of the page design, so it can't be changed here.");
	}
	if (swapped) set(banner ? 'image' : 'src', change.src);
	// An empty description marks a background photo, which stays that way.
	if (change.alt && named('alt')?.value?.[0]?.data) set('alt', change.alt);
	if (change.focus) set('focus', change.focus);
	if ('zoom' in change) {
		const attribute = named('zoom');
		const text = change.zoom > 1 ? ` zoom={${change.zoom}}` : '';
		const end = node.start + 1 + node.name.length;
		if (attribute) {
			const gap = source.slice(0, attribute.start).match(/\s*$/)[0].length;
			edits.push([attribute.start - gap, attribute.end, text]);
		} else if (text) edits.push([end, end, text]);
	}
	if (!edits.length) return {};
	edits.sort((x, y) => y[0] - x[0]);
	let result = source;
	for (const edit of edits) result = splice(result, ...edit);
	return checked(loc.file, result);
}

/** The galleries new photos can be added to: a name, the page it is on, and where its list lives. */
export async function galleries(root) {
	const found = [
		{ name: 'Home: photo wall', page: '/', file: 'src/routes/wall.ts', list: 'wall' },
		{ name: 'Home: opening slideshow', page: '/', file: 'src/routes/slides.ts', list: 'slides' },
		...['graduates', 'couples'].map((list) => ({
			name: `Portfolio: ${list}`,
			page: '/portfolio/',
			file: 'src/routes/portfolio/galleries.ts',
			list
		}))
	];
	const index = await readFile(path.join(root, 'src/lib/data/couples/index.ts'), 'utf8');
	for (const [, slug, list] of index.matchAll(/'([\w-]+)': (\w+)/g)) {
		const [, file] = index.match(new RegExp(`\\{ ${list} \\} from '\\./([\\w-]+\\.ts)'`)) ?? [];
		if (!file) continue;
		const names = slug
			.split('-')
			// Two letters are initials, as in AJ.
			.map((word) => (word.length < 3 ? word : word[0]).toUpperCase() + word.slice(word.length < 3 ? 2 : 1));
		found.push({
			name: `Couple: ${names.join(' & ')}`,
			page: `/${slug}/`,
			file: `src/lib/data/couples/${file}`,
			list
		});
	}
	return found;
}

/** Adds photos to the start or end of a gallery. `gallery` is the name of one from `galleries`. */
export async function addPhotos(root, { gallery, items, start }) {
	const target = (await galleries(root)).find(({ name }) => name === gallery);
	if (!target || !items?.length) throw new Error('Nothing to add');
	const source = await readFile(path.join(root, target.file), 'utf8');
	const tree = ts.createSourceFile(target.file, source, ts.ScriptTarget.Latest, true);

	let list;
	const visit = (node, inside) => {
		if (ts.isVariableDeclaration(node)) inside = node.name.text === target.list;
		if (inside && ts.isArrayLiteralExpression(node)) {
			const first = node.elements[0];
			if (first && ts.isObjectLiteralExpression(first) && /\bsrc:/.test(first.getText(tree))) {
				list ??= node;
			}
		}
		ts.forEachChild(node, (child) => visit(child, inside));
	};
	visit(tree, false);
	if (!list) throw new EditError("That gallery couldn't be found, so nothing was added.");

	const manifest = JSON.parse(await readFile(path.join(root, MANIFEST), 'utf8'));
	const sized = /\bwidth:/.test(list.elements[0].getText(tree));
	const at = list.elements[0].getStart(tree);
	const indent = source.slice(source.lastIndexOf('\n', at) + 1, at);
	const entries = items.map(({ src, alt }) => {
		const size = manifest[src?.replace('/assets/images/', '').replace(/\.\w+$/, '')];
		if (!PHOTO.test(src) || !size) throw new Error('Bad photo');
		if (!alt?.trim()) throw new EditError('Please describe the photos in a few words first.');
		const fields = [`src: ${quote(src)}`, `alt: ${quote(squash(alt).trim())}`];
		if (sized) fields.push(`width: ${size.width}`, `height: ${size.height}`);
		return `{\n${fields.map((field) => `${indent}\t${field}`).join(',\n')}\n${indent}}`;
	});
	const text = entries.join(`,\n${indent}`);
	const end = list.elements.at(-1).end;
	return checked(
		target.file,
		start
			? splice(source, at, at, `${text},\n${indent}`)
			: splice(source, end, end, `,\n${indent}${text}`)
	);
}

/** Every photo that can be chosen, with its description where one is known. */
export async function photoLibrary(root) {
	const manifest = JSON.parse(await readFile(path.join(root, MANIFEST), 'utf8'));
	const text = await siteText(root);
	const known = {};
	for (const name of await readdir(path.join(root, 'src'), { recursive: true })) {
		if (!/\.(svelte|ts)$/.test(name)) continue;
		const source = await readFile(path.join(root, 'src', name), 'utf8');
		const pairs = source.matchAll(/\bsrc[:=]\s*['"]([^'"]+)['"],?\s*alt[:=]\s*(['"])(.*?)\2/g);
		for (const [, src, , alt] of pairs) if (alt) known[src] ??= alt.replaceAll("\\'", "'");
	}
	const files = await readdir(path.join(root, 'static/assets/images'), { recursive: true });
	// Newest uploads first.
	const added = {};
	for (const name of files.filter((file) => file.startsWith('uploads'))) {
		added[name.replaceAll(path.sep, '/')] = (
			await stat(path.join(root, 'static/assets/images', name))
		).mtimeMs;
	}
	return files
		.map((name) => name.replaceAll(path.sep, '/'))
		// Template leftovers, footer thumbnails and a photo that isn't Clara's.
		.filter((name) => manifest[name.replace(/\.\w+$/, '')])
		.filter((name) => !/^footer\/|placeholder|about\/tab-inspiration/.test(name))
		.sort((a, b) => (added[b] ?? 0) - (added[a] ?? 0) || a.localeCompare(b))
		.map((name) => {
			const { width, height } = manifest[name.replace(/\.\w+$/, '')];
			const src = `/assets/images/${name}`;
			return { src, width, height, alt: known[src] ?? '', used: text.includes(src) };
		});
}
