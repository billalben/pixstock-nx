"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const DRAG_THRESHOLD = 5;

interface DragScrollProps {
  className?: string;
  label?: string;
  /** Show previous/next buttons and position dots. */
  controls?: boolean;
  /** Classes for the outer section (the scroller gets `className`). */
  wrapperClassName?: string;
  children: ReactNode;
}

export default function DragScroll({
  className,
  label,
  controls = false,
  wrapperClassName,
  children,
}: DragScrollProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollerId = useId();
  const [position, setPosition] = useState({ index: 0, count: 0 });
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  // Track which card is in view and whether we're at either end.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !controls) return;

    const update = () => {
      const cards = Array.from(el.children) as HTMLElement[];
      const max = el.scrollWidth - el.clientWidth;
      const first = cards[0]?.offsetLeft ?? 0;
      let index = 0;
      let best = Infinity;
      cards.forEach((card, i) => {
        const distance = Math.abs(card.offsetLeft - first - el.scrollLeft);
        if (distance < best) {
          best = distance;
          index = i;
        }
      });
      setPosition({ index, count: cards.length });
      setEdges({
        atStart: el.scrollLeft <= 2,
        atEnd: el.scrollLeft >= max - 2,
      });
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [controls]);

  const scrollToIndex = useCallback((index: number) => {
    const el = scrollerRef.current;
    const card = el?.children[index] as HTMLElement | undefined;
    const first = el?.children[0] as HTMLElement | undefined;
    if (!el || !card || !first) return;
    el.scrollTo({
      left: card.offsetLeft - first.offsetLeft,
      behavior: "smooth",
    });
  }, []);

  const drag = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScroll: 0,
  });

  const handlePointerDown = useCallback((e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScroll: e.currentTarget.scrollLeft,
    };
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    const state = drag.current;
    if (!state.active) return;

    const el = e.currentTarget;
    const dx = e.clientX - state.startX;

    if (!state.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      state.moved = true;
      el.classList.add("dragging");
      el.setPointerCapture(e.pointerId);
    }

    if (state.moved) {
      e.preventDefault();
      el.scrollLeft = state.startScroll - dx;
    }
  }, []);

  const handlePointerUp = useCallback((e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
    drag.current.active = false;
    el.classList.remove("dragging");
  }, []);

  const handleClickCapture = useCallback((e: MouseEvent<HTMLElement>) => {
    if (!drag.current.moved) return;
    e.preventDefault();
    e.stopPropagation();
    drag.current.moved = false;
  }, []);

  const navButton =
    "absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-surface/85 text-on-surface shadow-md backdrop-blur transition-opacity hover:bg-surface";

  return (
    <section aria-label={label} className={wrapperClassName}>
      <div className="relative">
        <div
          ref={scrollerRef}
          id={scrollerId}
          className={className}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClickCapture={handleClickCapture}
        >
          {children}
        </div>

        {controls && (
          <>
            <button
              type="button"
              onClick={() => scrollToIndex(position.index - 1)}
              aria-label="Previous slide"
              aria-controls={scrollerId}
              disabled={edges.atStart}
              className={`${navButton} left-[calc(var(--gutter)+12px)] ${edges.atStart ? "pointer-events-none opacity-0" : "opacity-100"}`}
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(position.index + 1)}
              aria-label="Next slide"
              aria-controls={scrollerId}
              disabled={edges.atEnd}
              className={`${navButton} right-[calc(var(--gutter)+12px)] ${edges.atEnd ? "pointer-events-none opacity-0" : "opacity-100"}`}
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {controls && position.count > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {Array.from({ length: position.count }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollToIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === position.index ? "true" : undefined}
              className={`h-2 rounded-full transition-all ${i === position.index ? "w-6 bg-primary" : "w-2 bg-outline-variant hover:bg-outline"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
