"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import {
  COLORS,
  ORIENTATIONS,
  SIZES,
  type FilterKey,
  type FilterOption,
  type Filters,
} from "@/features/search/filters";

interface FilterBarProps {
  filters: Filters;
  onChange: (key: FilterKey, value: string) => void;
  onClearAll: () => void;
  showColor?: boolean;
}

function FilterChip({
  name,
  value,
  options,
  onSelect,
}: {
  name: string;
  value: string;
  options: readonly FilterOption[];
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const listId = useId();

  const current = options.find((o) => o.value === value);
  const selected = Boolean(current);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [open]);

  // Move focus to the active option while the menu is open.
  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  const openMenu = (index?: number) => {
    const selectedIndex = options.findIndex((o) => o.value === value);
    setActiveIndex(index ?? (selectedIndex >= 0 ? selectedIndex : 0));
    setOpen(true);
  };

  const closeMenu = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const choose = (v: string) => {
    onSelect(v);
    closeMenu();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openMenu(e.key === "ArrowUp" ? options.length - 1 : undefined);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(options[activeIndex].value);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <div
        className={`flex h-8 items-center overflow-hidden rounded-lg transition-shadow ${selected ? "bg-secondary-container hover:shadow-md" : "border border-outline"}`}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => (open ? closeMenu(false) : openMenu())}
          onKeyDown={handleTriggerKeyDown}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-label={current ? `${name}: ${current.label}` : name}
          className={`flex h-full items-center gap-1.5 text-label-large ${selected ? "pr-1 pl-2 text-on-secondary-container" : "px-3 text-on-surface-variant"}`}
        >
          {selected && <Check size={16} aria-hidden="true" />}
          {current?.hex && (
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 rounded-full border border-outline-variant"
              style={{ backgroundColor: current.hex }}
            />
          )}
          <span>{current ? current.label : name}</span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
        {selected && (
          <button
            type="button"
            onClick={() => onSelect("")}
            aria-label={`Clear ${name.toLowerCase()} filter`}
            className="mr-1 grid h-6 w-6 place-items-center rounded-full text-on-secondary-container hover:bg-on-secondary-container/10"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={name}
          onKeyDown={handleListKeyDown}
          className="absolute top-full left-0 z-50 mt-1 w-max min-w-40 animate-[menu-in_200ms_ease_forwards] rounded-lg bg-surface-container py-2 shadow-[0_1px_2px_rgba(0,0,0,0.3),0_2px_6px_2px_rgba(0,0,0,0.15)]"
        >
          {options.map((opt, index) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                role="option"
                aria-selected={isSelected}
                tabIndex={index === activeIndex ? 0 : -1}
                onClick={() => choose(opt.value)}
                onMouseEnter={() => setActiveIndex(index)}
                className="flex h-10 cursor-pointer items-center gap-3 px-4 text-body-large text-on-surface outline-none hover:bg-on-surface/8 focus:bg-on-surface/12"
              >
                {opt.hex && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full border border-outline-variant"
                    style={{ backgroundColor: opt.hex }}
                  />
                )}
                <span className="flex-1">{opt.label}</span>
                {isSelected && (
                  <Check
                    size={16}
                    aria-hidden="true"
                    className="text-primary"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function FilterBar({
  filters,
  onChange,
  onClearAll,
  showColor = true,
}: FilterBarProps) {
  const activeCount = [
    filters.orientation,
    filters.size,
    showColor ? filters.color : "",
  ].filter(Boolean).length;

  return (
    <div
      role="group"
      aria-label="Search filters"
      className="my-4 flex flex-wrap items-center gap-2"
    >
      <FilterChip
        name="Orientation"
        value={filters.orientation}
        options={ORIENTATIONS}
        onSelect={(v) => onChange("orientation", v)}
      />
      <FilterChip
        name="Size"
        value={filters.size}
        options={SIZES}
        onSelect={(v) => onChange("size", v)}
      />
      {showColor && (
        <FilterChip
          name="Color"
          value={filters.color}
          options={COLORS}
          onSelect={(v) => onChange("color", v)}
        />
      )}
      {activeCount > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="h-8 rounded-lg px-3 text-label-large text-primary hover:bg-primary/8"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
