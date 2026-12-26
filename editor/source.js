// @ts-nocheck: plain JavaScript tooling, not part of the website
/**
 * Turns edits made on the page into edits to the site's source files.
 *
 * Every function takes the current files and returns the changed ones, so the
 * caller can write them together and undo them together.
 */
import { readFile, readdir } from 'node:fs/promises';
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

/** Swaps two photos in a gallery. Their places keep their own loading priority. */
export async function swapPhotos(root, { page, a, b, loc }) {
	for (const file of await candidateFiles(root, page, loc)) {
		if (!file.endsWith('.ts')) continue;
		const source = await readFile(path.join(root, file), 'utf8');
		const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);

		const lists = [];
		const visit = (node) => {
			if (ts.isArrayLiteralExpression(node)) {
				const photos = node.elements.filter(ts.isObjectLiteralExpression).map((object) => {
					const fields = {};
					for (const property of object.properties) {
						if (property.initializer) fields[property.name.text] = property.initializer;
					}
					return fields;
				});
				const pair = [a, b].map((src) => photos.find((photo) => photo.src?.text === src));
				if (pair[0] && pair[1]) lists.push(pair);
			}
			ts.forEachChild(node, visit);
		};
		visit(tree);
		if (!lists.length) continue;

		const [one, two] = lists[0];
		const edits = [];
		for (const key of ['src', 'alt', 'width', 'height']) {
			if (!one[key] || !two[key]) continue;
			edits.push([one[key], two[key].getText(tree)], [two[key], one[key].getText(tree)]);
		}
		edits.sort((x, y) => y[0].pos - x[0].pos);
		let result = source;
		for (const [node, text] of edits) result = splice(result, node.getStart(tree), node.end, text);
		return checked(file, result);
	}
	throw new EditError('Photos can only be swapped within the same gallery.');
}
