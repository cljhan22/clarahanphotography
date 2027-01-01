/**
 * Styles that crop a photo inside its frame. `focus` is the part to keep in view, as for
 * `object-position`, and `zoom` enlarges the photo around it. The clip keeps an enlarged
 * photo inside its own frame, so no wrapper is needed.
 */
export function cropStyle(focus?: string, zoom = 1) {
	if (zoom <= 1) return focus && `object-position: ${focus}`;
	const position = focus ?? '50% 50%';
	const [x, y] = position.split(' ').map(parseFloat);
	const hidden = 1 - 1 / zoom;
	const inset = [y, 100 - x, 100 - y, x].map((side) => `${(side * hidden).toFixed(3)}%`);
	return `object-position: ${position}; transform-origin: ${position}; scale: ${zoom}; clip-path: inset(${inset.join(' ')})`;
}
