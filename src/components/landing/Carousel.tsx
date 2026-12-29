import { Children, cloneElement, isValidElement, type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { animate } from "motion/react";

// Hold each view for reading, then glide one column from rest to rest.
const slideTiming = { hold: 5000, duration: 1.4, ease: [0.42, 0, 0.3, 1] as const };

type CarouselProps = {
  id: string;
  label: string;
  itemName: string;
  className: string;
  autoPlay?: boolean;
  pageByView?: boolean;
  children: ReactNode;
};

export function Carousel({ id, label, itemName, className, children, autoPlay = false, pageByView = false }: CarouselProps) {
  const count = Children.count(children);
  const track = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ first: 0, last: count - 1 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const loop = autoPlay && count > 1;
  const playing = loop && !reduced && visible && !hovered && !paused;

  useEffect(() => {
    const list = track.current;
    if (!autoPlay || !list) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => {
      setReduced(preference.matches);
      setVisible(inView && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.6;
      // Keep manual browsing still until the reader leaves the carousel.
      if (!entry.isIntersecting) setPaused(false);
      sync();
    }, { threshold: [0, 0.6] });
    observer.observe(list);
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", sync);
    };
  }, [autoPlay]);

  useEffect(() => {
    const list = track.current;
    if (!playing || !list) return;
    let timer: number;
    let slide: { stop(): void } | undefined;
    function advance() {
      if (!list) return;
      const step = (list.children[count] as HTMLElement).offsetLeft / count;
      const next = Math.round(list.scrollLeft / step) + 1;
      const target = list.children[next] as HTMLElement | undefined;
      if (!target) return;
      list.style.scrollSnapType = "none";
      slide = animate(list.scrollLeft, target.offsetLeft, {
        duration: slideTiming.duration,
        ease: slideTiming.ease,
        onUpdate: (x) => { list.scrollLeft = x; },
        onComplete: () => {
          // The duplicate first slide is identical to the original at rest.
          if (next >= count) list.scrollLeft = (list.children[next % count] as HTMLElement).offsetLeft;
          list.style.removeProperty("scroll-snap-type");
          timer = window.setTimeout(advance, slideTiming.hold);
        },
      });
    }
    timer = window.setTimeout(advance, slideTiming.hold);
    return () => {
      window.clearTimeout(timer);
      slide?.stop();
      list.style.removeProperty("scroll-snap-type");
    };
  }, [playing, count]);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const update = () => {
      if (loop) {
        const cycle = (list.children[count] as HTMLElement).offsetLeft;
        if (!cycle) return;
        // Leave the seam itself available for a backward step from the first quote.
        if (!list.style.scrollSnapType && list.scrollLeft > cycle + 1) list.scrollLeft -= cycle;
        const first = Math.round(list.scrollLeft * count / cycle) % count;
        setRange(prev => prev.first === first && prev.last === first ? prev : { first, last: first });
        return;
      }
      const bounds = list.getBoundingClientRect();
      const visible = Array.from(list.children).map((child) => {
        const rect = child.getBoundingClientRect();
        const middle = rect.left + rect.width / 2;
        return middle >= bounds.left && middle <= bounds.right;
      });
      const first = visible.indexOf(true);
      const last = visible.lastIndexOf(true);
      if (first >= 0) setRange(prev =>
        prev.first === first && prev.last === last ? prev : { first, last });
    };
    const observer = new ResizeObserver(() => {
      // Snap to the closest item when the number of columns changes.
      const step = (list.children[1] as HTMLElement | undefined)?.offsetLeft;
      if (step) list.scrollLeft = Math.round(list.scrollLeft / step) * step;
      update();
    });
    observer.observe(list);
    if (list.firstElementChild) observer.observe(list.firstElementChild);
    list.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [count, loop]);

  function move(direction: number) {
    if (autoPlay) setPaused(true);
    const list = track.current;
    if (!list) return;
    let index = range.first + direction;
    if (pageByView && !loop) {
      const size = range.last - range.first + 1;
      index = Math.max(0, Math.min(range.first + direction * size, count - size));
    }
    if (loop && range.first === 0) {
      // Start on the identical copy that has a neighbour in the requested direction.
      const cycle = (list.children[count] as HTMLElement).offsetLeft;
      if (direction < 0) {
        list.scrollLeft = cycle;
        index = count - 1;
      } else if (list.scrollLeft >= cycle - 1) {
        list.scrollLeft = 0;
      }
    }
    const item = list.children[index] as HTMLElement | undefined;
    if (item) list.scrollTo({
      left: item.offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <>
      <ul
        ref={track}
        id={id}
        aria-label={label}
        className={`ef-carousel ${className}`}
        tabIndex={0}
        onMouseEnter={() => autoPlay && setHovered(true)}
        onMouseLeave={() => autoPlay && setHovered(false)}
        onFocus={() => autoPlay && setPaused(true)}
        onPointerDown={() => autoPlay && setPaused(true)}
        onWheel={(event) => {
          if (autoPlay && event.deltaX) setPaused(true);
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const direction = event.key === "ArrowLeft" ? -1 : 1;
          const link = (event.target as HTMLElement).closest("li");
          if (link) {
            const next = direction < 0 ? link.previousElementSibling : link.nextElementSibling;
            next?.querySelector("a")?.focus();
          } else {
            move(direction);
          }
        }}
      >
        {children}
        {loop && Children.map(children, (child) =>
          isValidElement<React.HTMLAttributes<HTMLLIElement>>(child)
            ? cloneElement(child, { key: `repeat-${child.key}`, "aria-hidden": true, inert: true })
            : null
        )}
      </ul>
      {count > 1 && (range.first > 0 || range.last < count - 1) && (
        <div className="ef-carousel-controls">
          <button type="button" aria-label={`Previous ${itemName}`} aria-controls={id}
            onFocus={() => autoPlay && setPaused(true)}
            disabled={!loop && range.first === 0} onClick={() => move(-1)}>
            <ArrowLeft size={18} />
          </button>
          <span aria-live={playing ? "off" : "polite"} aria-atomic="true">
            {range.first + 1}{range.first !== range.last && `–${range.last + 1}`} of {count}
          </span>
          <button type="button" aria-label={`Next ${itemName}`} aria-controls={id}
            onFocus={() => autoPlay && setPaused(true)}
            disabled={!loop && range.last === count - 1} onClick={() => move(1)}>
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </>
  );
}
