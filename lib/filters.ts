/**
 * Search filter definitions and validation shared by the client (FilterBar,
 * galleries) and the API routes. Keep this file free of server-only imports.
 */

export interface FilterOption {
  label: string;
  value: string;
  hex?: string;
}

export const ORIENTATIONS = [
  { label: "Portrait", value: "portrait" },
  { label: "Landscape", value: "landscape" },
  { label: "Square", value: "square" },
] as const satisfies readonly FilterOption[];

export const SIZES = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
  { label: "Large", value: "large" },
] as const satisfies readonly FilterOption[];

export const COLORS = [
  { label: "Red", value: "red", hex: "#EF5350" },
  { label: "Orange", value: "orange", hex: "#FF9800" },
  { label: "Yellow", value: "yellow", hex: "#FFEB3B" },
  { label: "Green", value: "green", hex: "#4CAF50" },
  { label: "Turquoise", value: "turquoise", hex: "#00BCD4" },
  { label: "Blue", value: "blue", hex: "#2196F3" },
  { label: "Violet", value: "violet", hex: "#9C27B0" },
  { label: "Pink", value: "pink", hex: "#E91E63" },
  { label: "Brown", value: "brown", hex: "#795548" },
  { label: "Black", value: "black", hex: "#212121" },
  { label: "Gray", value: "gray", hex: "#9E9E9E" },
  { label: "White", value: "white", hex: "#FFFFFF" },
] as const satisfies readonly FilterOption[];

export const FILTER_KEYS = ["orientation", "size", "color"] as const;

export type FilterKey = (typeof FILTER_KEYS)[number];

export interface Filters {
  orientation: string;
  size: string;
  color: string;
}

const ALLOWED: Record<FilterKey, ReadonlySet<string>> = {
  orientation: new Set(ORIENTATIONS.map((o) => o.value)),
  size: new Set(SIZES.map((s) => s.value)),
  color: new Set(COLORS.map((c) => c.value)),
};

/** Returns the value if it is allowed for `key`, otherwise "" ("all"). */
export function sanitizeFilter(key: FilterKey, raw: string | null): string {
  const value = raw?.trim().toLowerCase() ?? "";
  return ALLOWED[key].has(value) ? value : "";
}

/**
 * Reads orientation/size/color from search params. Unknown or invalid values
 * fall back to "" so they are ignored instead of erroring.
 */
export function parseFilters(
  params: Pick<URLSearchParams, "get">,
  { allowColor = true }: { allowColor?: boolean } = {},
): Filters {
  return {
    orientation: sanitizeFilter("orientation", params.get("orientation")),
    size: sanitizeFilter("size", params.get("size")),
    color: allowColor ? sanitizeFilter("color", params.get("color")) : "",
  };
}
