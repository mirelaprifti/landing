// React ref for keyboard scrolling without an extra tab stop on short examples.
export function scrollableCode(element: HTMLPreElement | null) {
	if (!element) return;
	const update = () => {
		const overflows =
			element.scrollWidth > element.clientWidth ||
			element.scrollHeight > element.clientHeight;
		if (overflows) element.tabIndex = 0;
		else element.removeAttribute("tabindex");
	};
	const observer = new ResizeObserver(update);
	observer.observe(element);
	update();
	return () => observer.disconnect();
}
