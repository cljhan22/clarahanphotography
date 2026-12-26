const $ = (selector) => document.querySelector(selector);
const frame = $('#site');

const HINTS = {
	text: 'Click any words to change them, then press Enter to save or Esc to cancel. Click any photo to replace it or adjust its crop.',
	move: 'Drag words, buttons or photos where you want them. Drop one gallery photo on another to swap them. Use the arrows on a section to move the whole section.',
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
	$('#toast').hidden = false;
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => ($('#toast').hidden = true), problem ? 9000 : 5000);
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

function press(attribute, value) {
	for (const button of document.querySelectorAll(`[data-${attribute}]`)) {
		button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
	}
}

function setMode(next) {
	finishText();
	closePhoto();
	select(null);
	mode = next;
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
	frame.addEventListener(
		'load',
		() => frame.contentWindow.scrollTo({ top: y, behavior: 'instant' }),
		{
			once: true
		}
	);
	win.location.reload();
}

for (const button of document.querySelectorAll('[data-mode]')) {
	button.onclick = () => setMode(button.dataset.mode);
}
for (const button of document.querySelectorAll('[data-screen]')) {
	button.onclick = () => {
		finishText();
		closePhoto();
		select(null);
		screen = button.dataset.screen;
		press('screen', screen);
		fit();
	};
}
for (const name of ['undo', 'redo']) {
	$(`#${name}`).onclick = async () => {
		if (await send(name, {}, 'Working…')) reload();
	};
}
$('#page').onchange = (event) => {
	finishText();
	closePhoto(false);
	frame.src = event.target.value;
};
$('#publish').onclick = () => $('#confirm').showModal();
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
	if (busy || editing) event.preventDefault();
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
	</div>
	<div id="chosen" class="bar" hidden><button>Put back</button></div>`;
	const part = (id) => shadow.getElementById(id);

	const cover = (node, el) => {
		node.hidden = !el;
		if (!el) return;
		const { left, top, width, height } = el.getBoundingClientRect();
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
	for (const button of part('section').children) {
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
		if (editing?.el.contains(event.target)) return stop(event);
		const target = event.target;
		if (!target.closest(PASS_THROUGH)) stop(event);
		if (mode === 'text') {
			const block = textBlock(at(event) ?? target);
			// Let tabs and questions open before typing starts.
			if (block) return setTimeout(() => startText(block, event.clientX, event.clientY));
			const photo = photoAt(event.clientX, event.clientY);
			if (photo && !target.closest(PASS_THROUGH)) setTimeout(() => openPhoto(photo));
		}
	});
	on('submit', (event) => mode !== 'browse' && stop(event));
	on('dragstart', (event) => mode !== 'browse' && stop(event));

	on('pointermove', (event) => {
		if (drag) return dragTo(event);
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
	on('pointerup', () => drag && endDrag());
	on('pointercancel', () => drag && endDrag(true));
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

	setMode(mode);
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
	if (busy || editing || mode !== 'text' || !el.isConnected) return;
	closePhoto();
	page.hover(null);
	const { file, line, column } = el.__svelte_meta.loc;
	editing = { el, loc: { file, line, column }, before: read(el), page: page.path };
	el.contentEditable = 'true';
	el.focus({ preventScroll: true });
	const caret = page.doc.caretRangeFromPoint?.(x, y);
	if (caret && el.contains(caret.startContainer)) {
		page.win.getSelection().removeAllRanges();
		page.win.getSelection().addRange(caret);
	}
	el.addEventListener('blur', () => finishText(), { once: true });
}

async function finishText(cancel = false) {
	if (!editing) return;
	const { el, loc, before, page: path } = editing;
	editing = null;
	const after = read(el);
	el.removeAttribute('contenteditable');
	el.blur();
	page.win.getSelection().removeAllRanges();
	const words = (parts) =>
		JSON.stringify(parts)
			.replace(/\u00a0|\\n|\\t/g, ' ')
			.replace(/\s+/g, ' ');
	if (words(before) === words(after)) return;
	if (cancel || !(await send('text', { loc, before, after, page: path }))) reload();
}

/* --------------------------------- Photos --------------------------------- */

let picture = null;
let library = null;

const thumbnail = (src) =>
	src.replace('/assets/images/', '/assets/optimized/').replace(/\.\w+$/, '-400.webp');
const range = (id) => $(`#${id} input`);

async function openPhoto(el) {
	if (busy || editing || picture?.el === el || !el.isConnected) return;
	closePhoto();
	const place = placedBy(el);
	if (!place) return;
	const group = el.closest('.masonry-3col, .masonry-2col, .slideshow');
	const figure = el.closest('.article-figure');
	const src = el.getAttribute('src');
	const photos = group
		? [...group.querySelectorAll('img')].map((image) => image.getAttribute('src'))
		: figure && [src];
	const [x, y] = page.win.getComputedStyle(el).objectPosition.split(' ').map(parseFloat);
	picture = { el, loc: place.loc, src, photos, x, y, change: {}, film: el.closest('.film') };

	$('#photo-now').src = thumbnail(src);
	$('#photo-alt').hidden = !el.alt;
	$('#photo-alt textarea').value = el.alt;
	$('#photo-shape').hidden = !(photos && picture.film);
	$('#photo-remove').hidden = !group || photos.length < 2;
	// Open beside the photo, not over it.
	const { left, width } = el.getBoundingClientRect();
	$('#photo').classList.toggle('left', left + width / 2 > page.win.innerWidth / 2 + 1);
	$('#photo').hidden = false;
	$('#photo .photo-body').scrollTop = 0;
	range('photo-x').value = x;
	range('photo-y').value = y;
	page.part('box').className = 'chosen';
	showCrop();
}

/** Offers only the direction in which part of the photo is hidden. */
function showCrop() {
	const { el, film, change } = picture;
	const box = el.getBoundingClientRect();
	const chosenPhoto = library?.find((photo) => photo.src === (change.src ?? picture.src));
	const natural = chosenPhoto
		? chosenPhoto.width / chosenPhoto.height
		: el.naturalWidth / el.naturalHeight;
	const difference = natural / (box.width / box.height);
	$('#photo-y').hidden = !(difference < 0.99);
	$('#photo-x').hidden = !(difference > 1.01);
	$('#photo-whole').hidden = difference < 0.99 || difference > 1.01;
	const shape = film ? box.width / box.height : 0;
	for (const button of document.querySelectorAll('[data-shape]')) {
		const value = Number(button.dataset.shape) || natural;
		button.setAttribute('aria-pressed', String(Math.abs(shape - value) < 0.02));
	}
	page.cover(page.part('box'), el);
}

function closePhoto(restore = true) {
	if (!picture) return;
	const changed = Object.keys(picture.change).length > 0;
	picture = null;
	$('#photo').hidden = true;
	if (page) page.part('box').hidden = true;
	if (restore && changed) reload();
}

function usePhoto({ src, alt }) {
	const { el, change } = picture;
	change.src = src;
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

function showLibrary() {
	const words = $('#library input').value.toLowerCase().split(/\s+/).filter(Boolean);
	const matches = library.filter((photo) =>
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
			button.append(image);
			button.onclick = () => {
				$('#library').close();
				usePhoto(photo);
			};
			return button;
		})
	);
	if (!matches.length) $('#library-grid').innerHTML = '<p>No photos match that.</p>';
}

$('#photo-choose').onclick = async () => {
	if (busy || !(await loadLibrary())) return;
	$('#library input').value = '';
	showLibrary();
	$('#library').showModal();
};
$('#library input').oninput = showLibrary;
$('#library .library-head button').onclick = () => $('#library').close();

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

for (const axis of ['x', 'y']) {
	range(`photo-${axis}`).oninput = (event) => {
		picture[axis] = Number(event.target.value);
		picture.change.focus = `${picture.x}% ${picture.y}%`;
		picture.el.style.objectPosition = picture.change.focus;
	};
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
$('#photo-save').onclick = async () => {
	if (busy || !picture) return;
	const { loc, src, photos, change, el } = picture;
	const alt = $('#photo-alt textarea').value.trim();
	if (!$('#photo-alt').hidden) {
		if (!alt) {
			$('#photo-alt textarea').focus();
			return toast('Please describe the photo in a few words first.', true);
		}
		if (alt !== el.alt) change.alt = alt;
	}
	if (!Object.keys(change).length) return closePhoto();
	if (await send('photo', { page: page.path, loc, src, photos, change })) {
		closePhoto(false);
		reload();
	}
};
$('#photo-remove').onclick = async () => {
	if (busy || !picture) return;
	const { loc, src, photos } = picture;
	if (await send('photo', { page: page.path, loc, src, photos, change: { remove: true } })) {
		closePhoto(false);
		reload();
		toast('Removed. Press Undo to bring it back.');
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
