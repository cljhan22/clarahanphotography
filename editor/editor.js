import { cropStyle } from '/src/lib/crop.ts';

const $ = (selector) => document.querySelector(selector);
const frame = $('#site');

const HINTS = {
	text: 'Click any words to change them, then press Enter to save or Esc to cancel. Click any photo to replace, crop or delete it.',
	move: 'Drag words, buttons or photos where you want them. Drop one gallery photo on another to swap them. Click something once to delete it. Use the buttons on a section to move or delete all of it.',
	browse: 'Preview: links, tabs and photos work just as they do for visitors.'
};

let mode = 'text';
let screen = 'computer';
let state = { moves: {} };
let busy = false;

/* ---------------------------------- Shell --------------------------------- */

let toastTimer;
function toast(message, problem = false) {
	$('#toast').textContent = message;
	$('#toast').className = problem ? 'problem' : '';
	// Shown again each time, so it sits above any open window.
	$('#toast').hidePopover();
	$('#toast').showPopover();
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => $('#toast').hidePopover(), problem ? 9000 : 5000);
}

function showState(label) {
	$('#state').textContent =
		label ??
		(state.unpublished ? 'Saved on this Mac, not published yet' : 'Everything is published');
	$('#undo').disabled = busy || !state.undo;
	$('#redo').disabled = busy || !state.redo;
	$('#publish').disabled = busy || !state.unpublished;
}

async function send(action, body = {}, label = 'Saving…') {
	busy = true;
	showState(label);
	let result;
	try {
		const response = await fetch(`/editor/api/${action}`, {
			method: 'POST',
			body: JSON.stringify(body)
		});
		result = await response.json();
	} catch {
		result = {
			ok: false,
			message: 'The editor has stopped. Close this tab and open "Edit Website" again.'
		};
	}
	busy = false;
	if (result.ok) state = result;
	showState();
	if (!result.ok) toast(result.message, true);
	else if (result.shared) toast('Saved. This is shared, so it changed everywhere it appears.');
	return result.ok;
}

/** Waits for a save in progress, so a click made meanwhile isn't lost. */
async function idle() {
	while (busy) await new Promise((resolve) => setTimeout(resolve, 40));
}

function press(attribute, value) {
	for (const button of document.querySelectorAll(`[data-${attribute}]`)) {
		button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
	}
}

async function setMode(next) {
	finishText();
	if (!(await leavePhoto())) return;
	mode = next;
	showMode();
}

function showMode() {
	select(null);
	press('mode', mode);
	$('#hint').textContent = HINTS[mode];
	page?.root.classList.toggle('editing', mode !== 'browse');
	page?.root.classList.toggle('moving', mode === 'move');
	page?.hover(null);
}

function fit() {
	const { clientWidth, clientHeight } = $('#stage');
	const width = screen === 'phone' ? 390 : Math.max(1280, clientWidth);
	const scale = Math.min(1, clientWidth / width);
	const height = screen === 'phone' ? Math.min(844, clientHeight) : clientHeight / scale;
	frame.style.width = `${width}px`;
	frame.style.height = `${height}px`;
	frame.style.transform = `scale(${scale}) translateX(-50%)`;
}

function reload() {
	const { contentWindow: win } = frame;
	const y = win.scrollY;
	return new Promise((resolve) => {
		frame.addEventListener(
			'load',
			() => {
				frame.contentWindow.scrollTo({ top: y, behavior: 'instant' });
				// The page finishes waking up just after it loads.
				setTimeout(resolve, 150);
			},
			{ once: true }
		);
		win.location.reload();
	});
}

for (const button of document.querySelectorAll('[data-mode]')) {
	button.onclick = () => setMode(button.dataset.mode);
}
for (const button of document.querySelectorAll('[data-screen]')) {
	button.onclick = async () => {
		finishText();
		if (!(await leavePhoto())) return;
		select(null);
		screen = button.dataset.screen;
		press('screen', screen);
		fit();
	};
}
for (const name of ['undo', 'redo']) {
	$(`#${name}`).onclick = async () => {
		if (!(await leavePhoto())) return;
		if (await send(name, {}, 'Working…')) reload();
	};
}
$('#page').onchange = async (event) => {
	const { value } = event.target;
	finishText();
	if (!(await leavePhoto())) return void ($('#page').value = page.path);
	await idle();
	frame.src = value;
};
$('#publish').onclick = async () => {
	finishText();
	if (!(await leavePhoto())) return;
	await idle();
	$('#confirm').showModal();
};
$('#confirm').onclose = async () => {
	const { returnValue } = $('#confirm');
	$('#confirm').returnValue = '';
	if (returnValue !== 'publish') return;
	if (await send('publish', {}, 'Publishing…')) {
		toast('Published. Your live website will update in about 2 minutes.');
	}
};
addEventListener('resize', fit);
addEventListener('beforeunload', (event) => {
	const unsaved = picture && Object.keys(picture.change).length;
	if (busy || editing || addBusy || unsaved) event.preventDefault();
});

/* ------------------------- Finding things on the page --------------------- */

const INLINE = ['STRONG', 'B', 'EM', 'I', 'A', 'SPAN', 'CODE'];
const MOVABLE = ['Slideshow', 'ResponsivePhoto', 'TabBar', 'ArticleFigure'];
const PASS_THROUGH = '[role=tab], .header-toggle, .mobile-menu-close, summary';

const hasText = (el) => [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim());

/** The whole paragraph, heading, button or link around a spot. */
function textBlock(el) {
	while (el && !hasText(el) && INLINE.includes(el.tagName)) el = el.parentElement;
	if (!el || !hasText(el) || !el.__svelte_meta || el.closest('svg, textarea, select, .sr-only')) {
		return null;
	}
	while (INLINE.includes(el.tagName) && hasText(el.parentElement)) el = el.parentElement;
	return el;
}

/** Where a page file placed this element, directly or through a component. */
function placedBy(el) {
	const meta = el?.__svelte_meta;
	if (!meta) return null;
	const onPage = (file) => file.startsWith('src/routes/') && !file.endsWith('+layout.svelte');
	let component = null;
	let repeated = false;
	let at = meta.loc;
	for (let up = meta.parent; ; up = up.parent) {
		if (onPage(at.file)) {
			// Only an each block in the same file repeats this element.
			for (let f = up; f && f.type !== 'component'; f = f.parent) repeated ||= f.type === 'each';
			const { file, line, column } = at;
			return { loc: { file, line, column }, component, repeated };
		}
		while (up && up.type !== 'component') up = up.parent;
		if (!up) return null;
		component = up.componentTag;
		at = up;
	}
}

/** The thing to pick up when dragging from this spot. */
function movable(el) {
	const gallery = el.closest('.masonry-2col, .masonry-3col');
	if (gallery) {
		const item = el.closest('.masonry-item');
		return item && { el: item, photo: true, gallery };
	}
	const target =
		el.closest('figure, .story, .article-fact') ??
		el.closest('.film')?.closest('main div') ??
		el.closest('.slideshow, .photo-frame, .crop-frame, .blog-featured-media, [role=tablist]') ??
		el.closest('ul, dl') ??
		textBlock(el);
	if (!target?.closest('main')) return null;
	const place = placedBy(target);
	if (!place || place.repeated) return { el: target, fixed: true };
	if (place.component && !MOVABLE.includes(place.component)) return { el: target, fixed: true };
	return { el: target, loc: place.loc };
}

/** Where an element shows on screen. A zoomed photo is larger than the frame it shows through. */
function visibleBox(el) {
	const { left, top, width, height } = el.getBoundingClientRect();
	const style = el.ownerDocument.defaultView.getComputedStyle(el);
	const zoom = el.tagName === 'IMG' ? parseFloat(style.scale) || 1 : 1;
	if (zoom === 1) return { left, top, width, height };
	const [x, y] = style.objectPosition.split(' ').map(parseFloat);
	return {
		left: left + (x / 100) * (width - width / zoom),
		top: top + (y / 100) * (height - height / zoom),
		width: width / zoom,
		height: height / zoom
	};
}

/** The photo at a spot, even when words or a tint lie over it. */
function photoAt(x, y) {
	const images = page.doc
		.elementsFromPoint(x, y)
		.filter((el) => el.tagName === 'IMG' && el.closest('main') && el.__svelte_meta);
	return images.find((image) => image.matches('.is-active')) ?? images[0] ?? null;
}

/* ------------------------------- In the page ------------------------------ */

let page;

function attach() {
	const win = frame.contentWindow;
	const doc = win.document;
	if (!doc?.body || win.location.protocol === 'about:') return;

	const { pathname } = win.location;
	$('#page').value = pathname;

	const style = doc.createElement('style');
	style.textContent = `
		.editing main *, .editing footer * { pointer-events: auto !important; }
		.editing main :is(h1,h2,h3,p,a,li,dt,dd,button,summary,figcaption,span,strong,em,time) { cursor: text; }
		.editing:not(.moving) main img { cursor: pointer; }
		.editing:not(.moving) main [data-cropping] { cursor: move; }
		/* Keep a slideshow on the slide being cropped. */
		.slideshow:has([data-cropping]) .slide { opacity: 0; transition: none; }
		.slideshow .slide[data-cropping] { opacity: 1; z-index: 1; }
		.moving main * { cursor: grab !important; }
		[contenteditable=true] { outline: 2px solid #8a5a44 !important; outline-offset: 4px; cursor: text !important; }`;
	doc.head.append(style);

	// The overlay lives outside the page's own content, in a shadow root.
	const host = doc.createElement('div');
	host.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none';
	doc.documentElement.append(host);
	const shadow = host.attachShadow({ mode: 'open' });
	shadow.innerHTML = `<style>
		div { position: fixed; pointer-events: none; }
		[hidden] { display: none !important; }
		#box { border: 2px dashed #8a5a44; outline: 2px solid rgb(255 255 255 / .8); }
		#box.chosen { border-style: solid; }
		#box.fixed { border-color: #999; }
		#drop { background: rgb(138 90 68 / .35); border: 3px solid #8a5a44; }
		#v { top: 0; bottom: 0; width: 1px; background: #d6336c; }
		#h { left: 0; right: 0; height: 1px; background: #d6336c; }
		#ghost { width: 110px; opacity: .85; box-shadow: 0 8px 24px rgb(0 0 0 / .35); }
		#ghost img { width: 100%; display: block; }
		.bar { display: flex; gap: 4px; pointer-events: auto; }
		button { font: 13px/1 -apple-system, sans-serif; padding: 9px 12px; border: 0; border-radius: 4px;
			background: #110e0e; color: #f9f4f1; cursor: pointer; }
		button:hover { background: #8a5a44; }
	</style>
	<div id="box" hidden></div><div id="drop" hidden></div>
	<div id="v" hidden></div><div id="h" hidden></div><div id="ghost" hidden></div>
	<div id="section" class="bar" hidden>
		<button data-by="-1" title="Move this section up">↑ Section</button>
		<button data-by="1" title="Move this section down">↓ Section</button>
		<button title="Delete this whole section">Delete section</button>
	</div>
	<div id="chosen" class="bar" hidden><button>Put back</button></div>`;
	const part = (id) => shadow.getElementById(id);

	const cover = (node, el) => {
		node.hidden = !el;
		if (!el) return;
		const { left, top, width, height } = visibleBox(el);
		Object.assign(node.style, {
			left: `${left - 3}px`,
			top: `${top - 3}px`,
			width: `${width + 6}px`,
			height: `${height + 6}px`,
			boxSizing: 'border-box'
		});
	};

	let section = null;
	const showSection = (el) => {
		const found = el?.closest('main') && el.closest('section');
		const place = found && placedBy(found);
		section = place && !place.repeated ? { el: found, loc: place.loc } : null;
		part('section').hidden = !section;
		if (section) {
			const top = Math.max(8, found.getBoundingClientRect().top + 8);
			Object.assign(part('section').style, { right: '20px', top: `${top}px` });
		}
	};
	part('section').lastElementChild.onclick = () =>
		section && deleteThing(section.loc, 'section', 'the section');
	for (const button of part('section').querySelectorAll('[data-by]')) {
		button.onclick = async () => {
			if (busy || !section) return;
			if (await send('section', { loc: section.loc, direction: Number(button.dataset.by) }))
				reload();
		};
	}
	part('chosen').firstChild.onclick = () => chosen && place(chosen, 0, 0, true);

	page = {
		win,
		doc,
		path: pathname,
		root: doc.documentElement,
		part,
		cover,
		hover(el, fixed = false) {
			if (chosen && !el) return;
			part('box').className = fixed ? 'fixed' : '';
			cover(part('box'), el);
			if (!el) showSection(null);
		},
		refresh() {
			if (!chosen) return;
			part('box').className = 'chosen';
			cover(part('box'), chosen.el);
			const { left, bottom } = chosen.el.getBoundingClientRect();
			const { x, y } = offsetOf(chosen.el);
			part('chosen').hidden = !x && !y;
			Object.assign(part('chosen').style, {
				left: `${Math.max(8, left)}px`,
				top: `${Math.min(win.innerHeight - 44, bottom + 10)}px`
			});
		}
	};

	const at = (event) => doc.elementsFromPoint(event.clientX, event.clientY)[0];
	const on = (type, handler) =>
		win.addEventListener(type, handler, { capture: true, passive: false });
	const stop = (event) => {
		event.preventDefault();
		event.stopImmediatePropagation();
	};
	const ours = (event) => event.composedPath().includes(host);

	on('click', (event) => {
		if (mode === 'browse' || ours(event)) return;
		// Letting go after dragging a photo isn't a click.
		if (panned) return stop(event);
		if (editing?.el.contains(event.target)) return stop(event);
		const target = event.target;
		if (!target.closest(PASS_THROUGH)) stop(event);
		if (mode === 'text') {
			const { clientX: x, clientY: y } = event;
			const text = Boolean(textBlock(at(event) ?? target));
			if (!text && (target.closest(PASS_THROUGH) || !photoAt(x, y))) return;
			const scroll = win.scrollY;
			// Let tabs and questions open, and any save finish, before this starts.
			setTimeout(async () => {
				if (picture && photoAt(x, y) === picture.el && !text) return;
				if (!(await leavePhoto())) return;
				await settled();
				// Saving can refresh the page, so look again at the same spot.
				if (!page || mode !== 'text') return;
				const top = y + scroll - page.win.scrollY;
				if (!text) return openPhoto(photoAt(x, top));
				startText(textBlock(page.doc.elementsFromPoint(x, top)[0]), x, top);
			});
		}
	});
	on('submit', (event) => mode !== 'browse' && stop(event));
	on('dragstart', (event) => mode !== 'browse' && stop(event));

	on('pointermove', (event) => {
		if (drag) return dragTo(event);
		if (pan) return panTo(event);
		if (mode === 'browse' || ours(event) || editing) return;
		const el = at(event);
		if (!el) return;
		if (picture) return;
		if (mode === 'text') {
			return page.hover(textBlock(el) ?? photoAt(event.clientX, event.clientY));
		}
		showSection(el);
		if (!chosen) {
			const found = movable(el);
			page.hover(found?.el, found?.fixed);
			showSection(el);
		}
	});
	on('pointerdown', (event) => {
		panned = false;
		if (picture && !ours(event) && !event.button && !busy) {
			if (photoAt(event.clientX, event.clientY) !== picture.el) return;
			event.preventDefault();
			pan = { x: event.clientX, y: event.clientY, fromX: picture.x, fromY: picture.y };
			return;
		}
		if (mode !== 'move' || ours(event) || event.button || busy) return;
		const el = at(event);
		const found = el && movable(el);
		select(null);
		if (!found) return;
		if (!el.closest(PASS_THROUGH)) event.preventDefault();
		if (found.fixed) {
			toast(
				'This part is built into the page design, so it can’t be dragged. You can still edit its words.'
			);
			return;
		}
		startDrag(found, event);
	});
	on('pointerup', () => {
		pan = null;
		if (drag) endDrag();
	});
	on('pointercancel', () => {
		pan = null;
		if (drag) endDrag(true);
	});
	// Pinching on a trackpad.
	on('wheel', (event) => {
		if (!picture || !event.ctrlKey) return;
		stop(event);
		crop({ zoom: picture.zoom * Math.exp(-event.deltaY / 100) });
	});
	on('scroll', () => {
		page.refresh();
		if (picture) return page.cover(page.part('box'), picture.el);
		if (!chosen) page.hover(null);
	});

	on('paste', (event) => {
		if (!editing) return;
		stop(event);
		const text = event.clipboardData.getData('text/plain').replace(/\s+/g, ' ');
		doc.execCommand('insertText', false, text);
	});
	on('keydown', onKey);
	on('keyup', (event) => editing && event.key === ' ' && stop(event));

	showMode();
	$('#page').value = pathname;
}

/** Clicking a link in Preview changes page without a full reload. */
setInterval(() => {
	const path = frame.contentWindow?.location.pathname;
	if (page && path !== page.path && path?.startsWith('/')) {
		page.path = path;
		$('#page').value = path;
	}
}, 300);

function onKey(event) {
	const command = event.metaKey || event.ctrlKey;
	const typing = editing;
	if (!typing && command && event.key.toLowerCase() === 'z') {
		event.preventDefault();
		$(event.shiftKey ? '#redo' : '#undo').click();
		return;
	}
	if (typing) {
		event.stopImmediatePropagation();
		if (event.key === 'Escape') {
			event.preventDefault();
			finishText(true);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			if (event.shiftKey) page.doc.execCommand('insertLineBreak');
			else finishText();
		} else if (event.key === ' ') {
			// Buttons and questions would treat a space as a click.
			event.preventDefault();
			page.doc.execCommand('insertText', false, ' ');
		}
		return;
	}
	if (!chosen) return;
	const step = event.shiftKey ? 10 : 1;
	const by = {
		ArrowLeft: [-step, 0],
		ArrowRight: [step, 0],
		ArrowUp: [0, -step],
		ArrowDown: [0, step]
	}[event.key];
	if (event.key === 'Escape') select(null);
	if (event.key === 'Backspace' || event.key === 'Delete') {
		event.preventDefault();
		return deleteChosen();
	}
	if (!by) return;
	event.preventDefault();
	event.stopImmediatePropagation();
	nudge(...by);
}
addEventListener('keydown', onKey);

/* ---------------------------------- Text ---------------------------------- */

let editing = null;

function read(el) {
	const parts = [];
	for (const node of el.childNodes) {
		if (node.nodeType === 3 && node.data) parts.push({ text: node.data });
		else if (node.nodeName === 'BR') parts.push({ br: true });
		else if (node.nodeType === 1) {
			const { line, column } = node.__svelte_meta?.loc ?? {};
			parts.push({
				tag: node.localName,
				loc: line && { line, column },
				parts: read(node)
			});
		}
	}
	return parts;
}

function startText(el, x, y) {
	if (!el || busy || editing || mode !== 'text' || !el.isConnected) return;
	page.hover(null);
	const { file, line, column } = el.__svelte_meta.loc;
	editing = {
		el,
		loc: { file, line, column },
		before: read(el),
		page: page.path,
		where: whereIs(el),
		inside: [...el.querySelectorAll('*')]
	};
	el.contentEditable = 'true';
	el.focus({ preventScroll: true });
	showDelete();
	const caret = page.doc.caretRangeFromPoint?.(x, y);
	if (caret && el.contains(caret.startContainer)) {
		page.win.getSelection().removeAllRanges();
		page.win.getSelection().addRange(caret);
	}
	watchText(el);
}

/** Finishes when the cursor leaves, unless the page refreshed underneath. */
function watchText(el) {
	el.addEventListener('blur', () => {
		setTimeout(() => editing?.el === el && el.isConnected && page.doc.activeElement !== el && finishText());
	});
}

/** The Delete button sits above the page, never over words that could be clicked by mistake. */
function showDelete() {
	$('#delete').hidden = !editing && !chosen;
	$('#delete').textContent = editing ? 'Delete this text' : 'Delete this';
}
// Pressing the button mustn't end the typing first, which would save the words.
$('#delete').onpointerdown = $('#delete').onmousedown = (event) => event.preventDefault();
$('#delete').onclick = () => {
	if (busy) return;
	if (!editing) return deleteChosen();
	const { el, loc } = editing;
	stopText();
	deleteText(el, loc);
};

function stopText() {
	const { el } = editing;
	editing = null;
	el.removeAttribute('contenteditable');
	el.blur();
	page.win.getSelection().removeAllRanges();
	showDelete();
}

async function deleteThing(loc, kind, name) {
	if (busy) return;
	if (!(await send('remove', { loc, kind }, 'Deleting…'))) return reload();
	select(null);
	closePhoto(false);
	reload();
	toast(`Deleted ${name}. Press Undo to bring it back.`);
}

function deleteText(el, loc) {
	// Words that come from a shared design have no place of their own on this page.
	const place = placedBy(el);
	if (place && !place.component && !place.repeated) return deleteThing(loc, 'text', 'the text');
	toast("This text is part of the page's design, so it can't be deleted.", true);
	reload();
}

function deleteChosen() {
	if (!chosen || busy) return;
	const { el, loc } = chosen;
	// A pending nudge is pointless now.
	clearTimeout(nudgeTimer);
	nudgeTimer = undefined;
	deleteThing(loc, el.matches('figure') || el.querySelector('img') ? 'photo' : 'item', 'it');
}

async function finishText(cancel = false) {
	if (!editing) return;
	const typed = editing;
	const { el, loc, before, page: path } = editing;
	const after = read(el);
	stopText();
	const words = (parts) =>
		JSON.stringify(parts)
			.replace(/\u00a0|\\n|\\t/g, ' ')
			.replace(/\s+/g, ' ');
	if (words(before) === words(after)) return;
	if (!cancel && !el.textContent.trim()) return deleteText(el, loc);
	if (cancel) return reload();
	saved();
	if (await send('text', { loc, before, after, page: path })) return;
	// Keep the words in place to try again, rather than putting the old ones back.
	editing = typed;
	reload();
}

/* ------------------------------ Page refreshes ----------------------------- */

/** Where an element is, so it can be found again after the page is redrawn. */
function whereIs(el) {
	const steps = [];
	for (let at = el; at.parentElement; at = at.parentElement) {
		steps.unshift([...at.parentElement.children].indexOf(at));
	}
	return steps;
}
const findAgain = (where) => where.reduce((at, i) => at?.children[i], page.doc.documentElement);

/** When the last save happened. Its redraw reaches the page shortly after. */
let savedAt = 0;
const saved = () => (savedAt = Infinity);
async function settled() {
	await idle();
	if (savedAt === Infinity) savedAt = Date.now();
	while (Date.now() - savedAt < 350) await new Promise((resolve) => setTimeout(resolve, 40));
}

const plainWords = (parts) =>
	parts
		.map((part) => part.text ?? (part.br ? ' ' : plainWords(part.parts)))
		.join('')
		.replace(/\s+/g, ' ')
		.trim();

/** Puts unfinished typing or cropping back after a redraw, so neither is ever lost. */
function keepUnfinished() {
	if (!page || page.doc !== frame.contentDocument) return;
	if (editing && page.path === editing.page) {
		const { el: old, where, before, inside } = editing;
		const fresh = findAgain(where);
		if (!old.isConnected || old.ownerDocument !== page.doc) {
			if (!fresh?.__svelte_meta || fresh.localName !== old.localName) return;
			if (plainWords(read(fresh)) !== plainWords(before)) return;
			const { file, line, column } = fresh.__svelte_meta.loc;
			const now = [...fresh.querySelectorAll('*')];
			inside.forEach((child, i) => now[i] && (child.__svelte_meta = now[i].__svelte_meta));
			const { caret } = editing;
			editing = { ...editing, el: fresh, loc: { file, line, column }, before: read(fresh) };
			fresh.replaceChildren(...[...old.childNodes].map((node) => page.doc.adoptNode(node)));
			inside.forEach((child, i) => now[i] && (child.__svelte_meta = now[i].__svelte_meta));
			fresh.contentEditable = 'true';
			fresh.focus({ preventScroll: true });
			const range = page.doc.createRange();
			if (caret && fresh.contains(caret.node)) {
				range.setStart(caret.node, Math.min(caret.offset, caret.node.length ?? caret.node.childNodes.length));
			} else {
				range.selectNodeContents(fresh);
				range.collapse(false);
			}
			const selection = page.win.getSelection();
			selection.removeAllRanges();
			selection.addRange(range);
			watchText(fresh);
			showDelete();
		} else {
			const { anchorNode: node, anchorOffset: offset } = page.win.getSelection();
			if (node && old.contains(node)) editing.caret = { node, offset };
		}
	}
	if (picture && page.path === picture.page) {
		const { el: old, where, src, change, photos } = picture;
		if (old.isConnected && old.ownerDocument === page.doc) return;
		const fresh = findAgain(where);
		const place = fresh?.__svelte_meta && placedBy(fresh);
		if (!place || fresh.tagName !== 'IMG' || fresh.getAttribute('src') !== src) return;
		Object.assign(picture, { el: fresh, loc: place.loc, film: fresh.closest('.film') });
		fresh.dataset.cropping = '';
		if (change.src) {
			fresh.removeAttribute('srcset');
			fresh.src = change.src;
		}
		if (change.focus) fresh.style.cssText = cropStyle(change.focus, picture.zoom);
		if ('ratio' in change && photos) {
			picture.film.style.aspectRatio = change.ratio || fresh.naturalWidth / fresh.naturalHeight;
		}
		showCrop();
	}
}
setInterval(keepUnfinished, 60);

/* --------------------------------- Photos --------------------------------- */

let picture = null;
let pan = null;
let panned = false;
let library = null;

const thumbnail = (src) =>
	src.replace('/assets/images/', '/assets/optimized/').replace(/\.\w+$/, '-400.webp');
const range = (id) => $(`#${id} input`);

async function openPhoto(el) {
	if (!el || busy || editing || picture || !el.isConnected) return;
	const place = placedBy(el);
	if (!place) return;
	const group = el.closest('.masonry-3col, .masonry-2col, .slideshow');
	const figure = el.closest('.article-figure');
	const src = el.getAttribute('src');
	const photos = group
		? [...group.querySelectorAll('img')].map((image) => image.getAttribute('src'))
		: figure && [src];
	const [x, y] = page.win.getComputedStyle(el).objectPosition.split(' ').map(parseFloat);
	const zoom = parseFloat(page.win.getComputedStyle(el).scale) || 1;
	el.dataset.cropping = '';
	picture = { el, where: whereIs(el), page: page.path, loc: place.loc, src, photos, x, y, zoom, change: {}, film: el.closest('.film') };

	$('#photo-now').src = thumbnail(src);
	$('#photo-alt').hidden = !el.alt;
	$('#photo-alt textarea').value = el.alt;
	$('#photo-shape').hidden = !(photos && picture.film);
	// A banner's photo goes only with its whole section.
	$('#photo-remove').hidden = group
		? photos.length < 2
		: place.repeated || place.component === 'CtaBanner' || place.loc.file.includes('[couple]');
	// Open beside the photo, not over it.
	const { left, width } = visibleBox(el);
	$('#photo').classList.toggle('left', left + width / 2 > page.win.innerWidth / 2 + 1);
	$('#photo').hidden = false;
	$('#photo .photo-body').scrollTop = 0;
	range('photo-x').value = x;
	range('photo-y').value = y;
	range('photo-zoom').value = zoom;
	page.part('box').className = 'chosen';
	showCrop();
}

/** The frame, the photo's own shape, and how many pixels are hidden each way. */
function measure() {
	const { el, change, zoom } = picture;
	const box = { width: el.offsetWidth, height: el.offsetHeight };
	const chosenPhoto = library?.find((photo) => photo.src === (change.src ?? picture.src));
	const natural = chosenPhoto
		? chosenPhoto.width / chosenPhoto.height
		: el.naturalWidth / el.naturalHeight;
	const spare = {
		x: Math.max(box.width, box.height * natural) * zoom - box.width,
		y: Math.max(box.height, box.width / natural) * zoom - box.height
	};
	return { box, natural, spare };
}

/** Offers only the directions in which part of the photo is hidden. */
function showCrop() {
	const { el, film } = picture;
	const { box, natural, spare } = measure();
	const [x, y] = [spare.x > box.width * 0.01, spare.y > box.height * 0.01];
	$('#photo-x').hidden = !x;
	$('#photo-y').hidden = !y;
	$('#photo-drag').hidden = !x && !y;
	$('#photo-whole').hidden = x || y;
	const shape = film ? box.width / box.height : 0;
	for (const button of document.querySelectorAll('[data-shape]')) {
		const value = Number(button.dataset.shape) || natural;
		button.setAttribute('aria-pressed', String(Math.abs(shape - value) < 0.02));
	}
	page.cover(page.part('box'), el);
}

/** Moves or zooms the open photo inside its frame. */
function crop({ x = picture.x, y = picture.y, zoom = picture.zoom }) {
	const within = (value, low, high) => Math.min(high, Math.max(low, value));
	const round = (value, by) => Math.round(value * by) / by;
	picture.x = round(within(x, 0, 100), 10);
	picture.y = round(within(y, 0, 100), 10);
	picture.zoom = round(within(zoom, 1, 4), 100);
	picture.change.focus = `${picture.x}% ${picture.y}%`;
	picture.change.zoom = picture.zoom;
	picture.el.style.cssText = cropStyle(picture.change.focus, picture.zoom);
	for (const name of ['x', 'y', 'zoom']) range(`photo-${name}`).value = picture[name];
	showCrop();
}

function panTo(event) {
	// The button was let go outside the page.
	if (!picture || !event.buttons) return (pan = null);
	const [dx, dy] = [event.clientX - pan.x, event.clientY - pan.y];
	if (!panned && Math.hypot(dx, dy) < 4) return;
	panned = true;
	event.preventDefault();
	const { spare } = measure();
	crop({
		x: spare.x > 1 ? pan.fromX - (dx / spare.x) * 100 : picture.x,
		y: spare.y > 1 ? pan.fromY - (dy / spare.y) * 100 : picture.y
	});
}

function closePhoto(restore = true) {
	if (!picture) return;
	pan = null;
	delete picture.el.dataset.cropping;
	const changed = Object.keys(picture.change).length > 0;
	picture = null;
	$('#photo').hidden = true;
	if (page) page.part('box').hidden = true;
	if (restore && changed) reload();
}

function usePhoto({ src, alt }) {
	const { el, change } = picture;
	change.src = src;
	if (picture.zoom > 1) crop({ zoom: 1 });
	el.removeAttribute('srcset');
	el.src = src;
	$('#photo-now').src = thumbnail(src);
	$('#photo-alt textarea').value = alt;
	el.addEventListener('load', () => picture?.el === el && showCrop(), { once: true });
}

async function loadLibrary() {
	if (!(await send('library', {}, 'Finding photos…'))) return false;
	library = state.library;
	return true;
}

let shelf = 'uploads';
for (const button of document.querySelectorAll('[data-shelf]')) {
	button.onclick = () => {
		shelf = button.dataset.shelf;
		showLibrary();
	};
}

function showLibrary() {
	press('shelf', shelf);
	const words = $('#library input').value.toLowerCase().split(/\s+/).filter(Boolean);
	const mine = library.filter((photo) => photo.src.startsWith('/assets/images/uploads/'));
	const matches = (shelf === 'uploads' ? mine : library).filter((photo) =>
		words.every((word) => `${photo.alt} ${photo.src}`.toLowerCase().includes(word))
	);
	$('#library-grid').replaceChildren(
		...matches.map((photo) => {
			const button = document.createElement('button');
			const image = new Image();
			Object.assign(image, { loading: 'lazy', src: thumbnail(photo.src), alt: photo.alt });
			// Small photos have no web-sized copy.
			image.onerror = () => {
				image.onerror = null;
				image.src = photo.src;
			};
			button.title = photo.alt;
			button.setAttribute('aria-label', photo.alt || photo.src.split('/').at(-1));
			button.className = 'pick';
			button.append(image);
			button.onclick = () => {
				$('#library').close();
				usePhoto(photo);
			};
			const cell = document.createElement('div');
			cell.className = 'cell';
			cell.append(button);
			if (!photo.used && photo.src.startsWith('/assets/images/uploads/')) {
				const discard = document.createElement('button');
				discard.className = 'discard';
				discard.textContent = 'Delete';
				discard.onclick = async () => {
					if (busy || !(await send('discard', { src: photo.src }, 'Deleting…'))) return;
					library = state.library;
					showLibrary();
					toast("Moved to your Mac's Trash.");
				};
				cell.append(discard);
			}
			return cell;
		})
	);
	if (!matches.length) {
		const empty = shelf === 'uploads' && !mine.length;
		$('#library-grid').innerHTML = empty
			? '<p>You haven’t uploaded any photos yet. Click Upload photos to add some.</p>'
			: '<p>No photos match that.</p>';
	}
}

$('#photo-choose').onclick = async () => {
	if (busy || !(await loadLibrary())) return;
	$('#library input').value = '';
	shelf = library.some((photo) => photo.src.startsWith('/assets/images/uploads/')) ? 'uploads' : 'all';
	showLibrary();
	$('#library').showModal();
};
$('#library input').oninput = showLibrary;
$('#library-close').onclick = () => $('#library').close();

$('#photo-upload').onclick = () => !busy && $('#photo-file').click();
$('#photo-file').onchange = async () => {
	const [file] = $('#photo-file').files;
	$('#photo-file').value = '';
	if (!file || !picture) return;
	if (file.size > 80_000_000) return toast('That file is too large. Try a JPG version.', true);
	const url = await new Promise((resolve) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.readAsDataURL(file);
	});
	const waiting = picture;
	// Adding a file can refresh the page, so the change is saved before that is visible.
	if (!(await send('upload', { name: file.name, data: url.split(',')[1] }, 'Adding photo…'))) return;
	const { src } = state;
	await loadLibrary();
	if (picture !== waiting) return;
	usePhoto({ src, alt: '' });
	$('#photo-alt textarea').focus();
	toast('Photo added. Describe it in a few words, then press Save.');
};

for (const name of ['x', 'y', 'zoom']) {
	range(`photo-${name}`).oninput = (event) => crop({ [name]: Number(event.target.value) });
}
for (const button of document.querySelectorAll('[data-shape]')) {
	button.onclick = () => {
		const { el, film, change } = picture;
		const ratio = Number(button.dataset.shape);
		change.ratio = ratio;
		film.style.aspectRatio = ratio || el.naturalWidth / el.naturalHeight;
		showCrop();
	};
}
$('#photo-cancel').onclick = $('#photo-close').onclick = () => closePhoto();
/** Saves the open photo. Returns false if something is still needed first. */
async function savePhoto() {
	await idle();
	if (!picture) return true;
	const { loc, src, photos, change, el } = picture;
	const alt = $('#photo-alt textarea').value.trim();
	if (!$('#photo-alt').hidden) {
		if (!alt) {
			$('#photo-alt textarea').focus();
			toast('Please describe the photo in a few words first, or press Cancel.', true);
			return false;
		}
		if (alt !== el.alt) change.alt = alt;
	}
	if (!Object.keys(change).length) {
		closePhoto();
		return true;
	}
	if (!(await send('photo', { page: page.path, loc, src, photos, change }))) return false;
	closePhoto(false);
	await reload();
	return true;
}
/** Going on to something else keeps the changes. Only Cancel drops them. */
const leavePhoto = savePhoto;
$('#photo-save').onclick = savePhoto;
$('#photo-remove').onclick = async () => {
	if (busy || !picture) return;
	const { loc, src, photos, el } = picture;
	if (!el.closest('.masonry-3col, .masonry-2col, .slideshow')) {
		return deleteThing(loc, 'photo', 'the photo');
	}
	if (await send('photo', { page: page.path, loc, src, photos, change: { remove: true } })) {
		closePhoto(false);
		reload();
		toast('Deleted the photo. Press Undo to bring it back.');
	}
};

/* ------------------------------- Adding photos ----------------------------- */

const PHOTO_FILE = /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i;
const RAW_FILE = /\.(cr[23]|nef|arw|raf|dng|orf|rw2|psd)$/i;
let adding = [];
let galleries = [];
let addBusy = false;

const LIBRARY = 'My library, to use later';
const toLibrary = () => $('#add-gallery').value === LIBRARY;

async function openAdding() {
	if (busy) return;
	if (!(await send('galleries', {}, 'Opening…'))) return;
	const list = (galleries = state.galleries);
	$('#add-gallery').replaceChildren(
		new Option(LIBRARY),
		...list.map(({ name }) => new Option(name))
	);
	countAdding();
	$('#add').showModal();
}
$('#add-open').onclick = async () => {
	finishText();
	if (!(await leavePhoto())) return;
	await idle();
	openAdding();
};
$('#library-upload').onclick = openAdding;
$('#add-gallery').onchange = countAdding;

function countAdding() {
	const count = adding.filter((item) => item.chosen).length;
	$('#add-chosen').hidden = !adding.length;
	$('#add-count').textContent = `${count} of ${adding.length} selected`;
	$('#add-save').disabled = addBusy || !count;
	$('#add').classList.toggle('to-library', toLibrary());
	// Partway through choosing a replacement, they can only go in the library.
	$('#add-gallery').disabled = addBusy || $('#library').open;
	$('#add-save').textContent = `${toLibrary() ? 'Upload' : 'Add'} ${count || ''} photo${count === 1 ? '' : 's'}`.replace('  ', ' ');
}

function choose(item, chosen) {
	item.chosen = chosen;
	item.button.setAttribute('aria-pressed', String(chosen));
}

/** Small previews, drawn a few at a time so a big folder doesn't slow the Mac down. */
const previews = new IntersectionObserver((entries) => {
	for (const { isIntersecting, target } of entries) {
		if (!isIntersecting) continue;
		previews.unobserve(target);
		previewQueue = previewQueue.then(() => preview(target)).catch(() => {});
	}
});
let previewQueue = Promise.resolve();
async function preview(button) {
	const item = adding.find((candidate) => candidate.button === button);
	if (!item) return;
	// Browsers can't show every kind, such as iPhone photos. Those keep their file name.
	const image = await createImageBitmap(item.file, { resizeWidth: 320 });
	const canvas = document.createElement('canvas');
	[canvas.width, canvas.height] = [image.width, image.height];
	canvas.getContext('2d').drawImage(image, 0, 0);
	image.close();
	button.replaceChildren(canvas);
}

function addFiles(files) {
	if (addBusy) return;
	const visible = files.filter((file) => !file.name.startsWith('.'));
	const fresh = visible
		.filter((file) => PHOTO_FILE.test(file.name) && file.size <= 80_000_000)
		.filter((file) => !adding.some(({ file: old }) => old.name === file.name && old.size === file.size))
		.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
	const raw = visible.filter((file) => RAW_FILE.test(file.name)).length;
	const large = visible.filter((file) => PHOTO_FILE.test(file.name) && file.size > 80_000_000).length;
	if (raw) toast(`${raw} RAW or Photoshop files were skipped. Export them as JPG first.`, true);
	else if (large) toast(`${large} files over 80 MB were skipped. Try smaller JPGs.`, true);
	else if (!visible.some((file) => PHOTO_FILE.test(file.name))) toast('No photos were found there.', true);
	for (const file of fresh) {
		const box = document.createElement('div');
		box.className = 'add-item';
		const button = document.createElement('button');
		button.textContent = button.title = file.name;
		button.setAttribute('aria-label', file.name);
		const alt = document.createElement('input');
		alt.placeholder = 'Own description';
		alt.setAttribute('aria-label', `Description of ${file.name}`);
		box.append(button, alt);
		const item = { file, button, alt };
		button.onclick = () => {
			if (addBusy) return;
			choose(item, !item.chosen);
			countAdding();
		};
		adding.push(item);
		choose(item, true);
		$('#add-grid').append(box);
		previews.observe(button);
	}
	countAdding();
}

function closeAdding() {
	if (addBusy) return;
	previews.disconnect();
	adding = [];
	$('#add-grid').replaceChildren();
	$('#add-alt').value = '';
	countAdding();
	$('#add').close();
}
$('#add-close').onclick = $('#add-cancel').onclick = closeAdding;
$('#add').oncancel = (event) => {
	// Closing the Mac's file chooser also sends this event.
	if (event.target !== $('#add')) return;
	event.preventDefault();
	closeAdding();
};
for (const kind of ['files', 'folder']) {
	const input = $(`#add-${kind}-input`);
	$(`#add-${kind}`).onclick = () => input.click();
	input.onchange = () => {
		addFiles([...input.files]);
		input.value = '';
	};
}
for (const [id, chosen] of [
	['all', true],
	['none', false]
]) {
	$(`#add-${id}`).onclick = () => {
		if (addBusy) return;
		for (const item of adding) choose(item, chosen);
		countAdding();
	};
}

/** Every file in something dropped from Finder, including inside folders. */
async function filesIn(entry) {
	if (entry.isFile) return [await new Promise((done, fail) => entry.file(done, fail))];
	const reader = entry.createReader();
	const files = [];
	for (;;) {
		const batch = await new Promise((done, fail) => reader.readEntries(done, fail));
		if (!batch.length) return files;
		for (const child of batch) files.push(...(await filesIn(child)));
	}
}
$('#add').ondragover = (event) => {
	event.preventDefault();
	$('#add-drop').classList.add('over');
};
$('#add').ondragleave = () => $('#add-drop').classList.remove('over');
$('#add').ondrop = async (event) => {
	event.preventDefault();
	$('#add-drop').classList.remove('over');
	const entries = [...event.dataTransfer.items].map((item) => item.webkitGetAsEntry()).filter(Boolean);
	try {
		addFiles((await Promise.all(entries.map(filesIn))).flat());
	} catch {
		toast("That folder couldn't be read. Try Choose a folder.", true);
	}
};

const asBase64 = (file) =>
	new Promise((done, fail) => {
		const reader = new FileReader();
		reader.onload = () => done(reader.result.split(',')[1]);
		reader.onerror = () => fail(reader.error);
		reader.readAsDataURL(file);
	});

$('#add-save').onclick = async () => {
	if (busy || addBusy) return;
	const chosen = adding.filter((item) => item.chosen);
	const shared = $('#add-alt').value.trim();
	const shelve = toLibrary();
	const missing = !shelve && chosen.find((item) => !shared && !item.alt.value.trim());
	if (missing) {
		$('#add-alt').focus();
		return toast('Please say what the photos show in a few words first.', true);
	}
	const gallery = galleries.find(({ name }) => name === $('#add-gallery').value);
	const start = $('#add-place').value === 'start';
	addBusy = true;
	countAdding();
	const skipped = [];
	let added = false;
	try {
		for (const [i, item] of chosen.entries()) {
			$('#add-save').textContent = `Uploading ${i + 1} of ${chosen.length}…`;
			// One that already went in on an earlier try isn't copied twice.
			if (item.src) continue;
			const data = await asBase64(item.file).catch(() => null);
			if (data && (await send('upload', { name: item.file.name, data, more: true }, 'Adding photos…'))) {
				item.src = state.src;
			} else skipped.push(item.file.name);
		}
		const items = chosen
			.filter((item) => item.src)
			.map((item) => ({ src: item.src, alt: item.alt.value.trim() || shared }));
		if (!items.length) return;
		$('#add-save').textContent = 'Finishing…';
		added =
			(await send('optimize', {}, 'Making web sizes…')) &&
			(shelve || (await send('add', { gallery: gallery.name, items, start })));
		if (!added) return;
		const count = `${items.length} photo${items.length === 1 ? '' : 's'}`;
		if (skipped.length) toast(`${shelve ? 'Uploaded' : 'Added'} ${count}. These couldn't be opened: ${skipped.join(', ')}`, true);
		else if (shelve) {
			toast(`Uploaded ${count}. To use one, click a photo on your website, then Choose another photo.`);
		} else toast(`Added ${count} to ${gallery.name}. Press Undo to take them out.`);
	} finally {
		addBusy = false;
		countAdding();
		if (added) {
			closeAdding();
			if (shelve) {
				shelf = 'uploads';
				if ($('#library').open && (await loadLibrary())) showLibrary();
			} else if (page?.path === gallery.page) reload();
			else frame.src = gallery.page;
		}
	}
};

/* --------------------------------- Moving --------------------------------- */

let chosen = null;
let drag = null;
let nudgeTimer;

/** Positions are saved in the stylesheet's own unit, so they scale with the design. */
const unit = () => {
	const width = page.win.innerWidth;
	return width > 768 ? Math.min(1, width / 1200) : width / 320;
};
const layout = () => (page.win.innerWidth > 768 ? 'computer' : 'phone');

function offsetOf(el) {
	const [x = 0, y = 0] = page.win.getComputedStyle(el).translate.split(' ').map(parseFloat);
	return { x: x || 0, y: y || 0 };
}

function select(item) {
	flushNudge();
	chosen = item;
	showDelete();
	if (!page) return;
	page.part('chosen').hidden = true;
	if (item) page.refresh();
	else page.part('box').hidden = true;
}

async function place(item, x, y, back = false) {
	const { el, loc } = item;
	el.style.translate = `${x}px ${y}px`;
	page.refresh();
	const saved = await send('move', { loc, screen: layout(), x: x / unit(), y: y / unit() });
	if (!saved) return reload();
	if (back) toast('Put back where it was.');
	// The page redraws with the saved position, so this copy is no longer current.
	select(null);
}

function nudge(dx, dy) {
	const { x, y } = offsetOf(chosen.el);
	chosen.el.style.translate = `${x + dx * unit()}px ${y + dy * unit()}px`;
	page.refresh();
	clearTimeout(nudgeTimer);
	nudgeTimer = setTimeout(flushNudge, 900);
}

function flushNudge() {
	if (!nudgeTimer || !chosen) return;
	clearTimeout(nudgeTimer);
	nudgeTimer = undefined;
	const { x, y } = offsetOf(chosen.el);
	const item = chosen;
	chosen = null;
	place(item, x, y);
}

function startDrag(item, event) {
	const { el } = item;
	const area = (
		el.closest('.stage') ??
		el.closest('section') ??
		page.doc.body
	).getBoundingClientRect();
	drag = {
		...item,
		from: { x: event.clientX, y: event.clientY },
		origin: item.photo ? null : offsetOf(el),
		rect: el.getBoundingClientRect(),
		centre: area.left + area.width / 2,
		moved: false
	};
}

function dragTo(event) {
	let dx = event.clientX - drag.from.x;
	let dy = event.clientY - drag.from.y;
	if (!drag.moved && Math.hypot(dx, dy) < 4) return;
	event.preventDefault();
	const { part, cover } = page;

	if (!drag.moved) {
		drag.moved = true;
		part('section').hidden = true;
		if (drag.photo) {
			const image = page.doc.createElement('img');
			image.src = drag.el.querySelector('img').currentSrc;
			part('ghost').replaceChildren(image);
			part('ghost').hidden = false;
			cover(part('box'), drag.el);
		}
	}

	if (drag.photo) {
		Object.assign(part('ghost').style, {
			left: `${event.clientX + 12}px`,
			top: `${event.clientY + 12}px`
		});
		const over = page.doc.elementFromPoint(event.clientX, event.clientY)?.closest('.masonry-item');
		drag.over = over && over !== drag.el && drag.gallery.contains(over) ? over : null;
		cover(part('drop'), drag.over);
		return;
	}

	// Snap to the middle of the section, and to the original position.
	const { rect, origin, centre } = drag;
	const offCentre = centre - (rect.left + rect.width / 2);
	const snapV = Math.abs(dx - offCentre) < 6;
	if (snapV) dx = offCentre;
	else if (Math.abs(origin.x + dx) < 5) dx = -origin.x;
	const snapH = Math.abs(dy) < 5;
	if (snapH) dy = 0;
	part('v').hidden = !snapV;
	part('v').style.left = `${centre}px`;
	part('h').hidden = !snapH;
	part('h').style.top = `${rect.top + rect.height / 2}px`;

	drag.to = { x: origin.x + dx, y: origin.y + dy };
	drag.el.style.translate = `${drag.to.x}px ${drag.to.y}px`;
	part('box').className = 'chosen';
	cover(part('box'), drag.el);
}

async function endDrag(cancelled = false) {
	const done = drag;
	drag = null;
	for (const id of ['v', 'h', 'ghost', 'drop']) page.part(id).hidden = true;

	if (done.photo) {
		page.part('box').hidden = true;
		if (cancelled || !done.over) return;
		const src = (item) => item.querySelector('img').getAttribute('src');
		const body = {
			a: src(done.el),
			b: src(done.over),
			page: page.path,
			loc: placedBy(done.gallery).loc
		};
		if (await send('photos', body)) reload();
		return;
	}
	if (cancelled) return reload();
	if (!done.moved) return select(done);
	place(done, done.to.x, done.to.y);
}

/* ---------------------------------- Start --------------------------------- */

const title = (path) =>
	path === '/'
		? 'Home'
		: path
				.split('/')
				.filter(Boolean)
				.at(-1)
				.replaceAll('-', ' ')
				.replace(/\b\w/g, (letter) => letter.toUpperCase());

const sitemap = await (await fetch('/sitemap.xml')).text();
for (const [, path] of sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)) {
	$('#page').append(new Option(title(path), path));
}
frame.addEventListener('load', attach);
fit();
frame.src = '/';
$('#hint').textContent = HINTS[mode];
await send('status', {}, 'Opening…');
