import { cancelFrame, frame } from "motion";
import { animate } from "motion/mini";

const devices =
	"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none) and (prefers-contrast: no-preference)";
const controls =
	"a[href], button:enabled, summary, [role=button], .cursor-pointer";
const native =
	"input, textarea, select, [contenteditable], [aria-disabled=true], :disabled, dialog, [role=dialog], iframe, video, canvas, .cursor-grab, .cursor-grabbing";
const copy = "pre, code, p, li, blockquote";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

// Two cubics trace each strand, then fold onto the lower edges of the logomark.
function strand(lane: number, fold: number, speed: number, bend: number) {
	const end = 38 + speed * 22;
	const mid = 24 + speed * 10;
	const y = 24 + bend;
	const crest = y + lane * (4 + speed * 3);
	const edge = 25.5 + lane * 3.5;
	const m = (a: number, b: number) => mix(a, b, fold).toFixed(2);
	return `M${m(14, 16.5)} ${m(16, edge)}
    C${m(19, 19)} ${m(21, edge + 1.4)} ${m(mid - 6, 22)} ${m(crest, edge + 3)} ${m(mid, 24.5)} ${m(crest, edge + 4.5)}
    C${m(mid + 7, 27)} ${m(crest, edge + 3)} ${m(end - 8, 30)} ${m(y - lane * 2, edge + 1.4)} ${m(end, 32.5)} ${m(y + lane * 4, edge)}`;
}

export function mountCursor(svg: SVGSVGElement) {
	const media = matchMedia(devices);
	const strands = svg.querySelector<SVGGElement>("[data-strands]");
	const mark = svg.querySelector<SVGGElement>("[data-stack]");
	const pulse = svg.querySelector<SVGPathElement>("[data-pulse]");
	if (!strands || !mark || !pulse) return;
	const paths = strands.querySelectorAll("path");
	let listeners: AbortController | undefined;
	let target: Element | null = null;
	let control: Element | null = null;
	let x = 0,
		y = 0,
		lastX = 0,
		lastY = 0;
	let speed = 0,
		bend = 0,
		progress = 0,
		pressed = false;

	function hide() {
		cancelFrame(render);
		svg.style.opacity = "0";
		target = control = null;
		pressed = false;
		speed = bend = progress = 0;
	}

	// Keep the tip native. Schedule frames only during motion or a transition.
	const render = ({ delta }: { delta: number }) => {
		const dx = x - lastX,
			dy = y - lastY;
		lastX = x;
		lastY = y;
		const velocity = clamp(Math.hypot(dx, dy) / delta);
		speed = mix(
			speed,
			velocity,
			1 - Math.exp(-delta / (velocity > speed ? 32 : 85)),
		);
		bend = mix(
			bend,
			Math.max(-8, Math.min(8, ((dx - dy) * 8) / delta)),
			1 - Math.exp(-delta / 65),
		);
		progress = clamp(progress + delta / (control ? 250 : -145));
		const fold = progress * progress * (3 - 2 * progress);
		const reveal = clamp((fold - 0.62) / 0.38);
		if (!control && !progress && speed < 0.005) {
			svg.style.opacity = "0";
			return;
		}
		const left = x > innerWidth - 37 ? x - 49 : x;
		const top = y > innerHeight - 37 ? y - 51 : y;
		svg.style.transform = `translate3d(${left}px,${top}px,0)`;
		svg.style.opacity = String(Math.max(fold, Math.min(0.7, speed * 1.8)));
		strands.style.opacity = String(1 - reveal);
		if (reveal < 1) {
			paths.forEach((path, i) => {
				path.setAttribute("d", strand(i - 1, fold, speed, bend));
			});
		}
		mark.style.opacity = String(reveal);
		mark.setAttribute("transform", pressed ? "translate(0 6) scale(1 .8)" : "");
		if (progress === 1 && control) return;
		frame.update(render);
	};

	function move(event: PointerEvent) {
		if (event.pointerType !== "mouse" || !(event.target instanceof Element))
			return hide();
		if (event.type === "pointermove" && event.buttons && !pressed)
			return hide();
		if (event.target !== target) {
			const el = event.target;
			const next = el.closest(controls);
			if (el.closest(native) || (!next && el.closest(copy))) return hide();
			if (!target) {
				lastX = event.clientX;
				lastY = event.clientY;
			}
			target = el;
			control = next;
		}
		x = event.clientX;
		y = event.clientY;
		frame.update(render);
	}

	function press(event: PointerEvent) {
		if (event.button !== 0 || event.pointerType !== "mouse") return hide();
		move(event);
		if (!control) return hide();
		pressed = true;
		progress = 1;
		frame.update(render);
	}

	const release = () => {
		if (!pressed) return;
		pressed = false;
		frame.update(render);
		animate(
			pulse,
			{ opacity: [0.85, 0], transform: ["scale(1)", "scale(2.4)"] },
			{ duration: 0.36, ease: "easeOut" },
		);
	};

	function sync() {
		listeners?.abort();
		hide();
		if (!media.matches) return;
		listeners = new AbortController();
		const options = { passive: true, signal: listeners.signal };
		window.addEventListener("pointermove", move, options);
		window.addEventListener("pointerdown", press, options);
		window.addEventListener("pointerup", release, options);
		document.documentElement.addEventListener("pointerleave", hide, options);
		for (const event of [
			"pointercancel",
			"blur",
			"keydown",
			"dragstart",
			"pagehide",
			"scroll",
		]) {
			window.addEventListener(event, hide, options);
		}
	}

	media.addEventListener("change", sync);
	sync();
}
