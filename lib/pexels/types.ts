import type { Filters } from "@/features/search/filters";

export interface PageOptions {
  page?: number;
  perPage?: number;
}

export interface SearchOptions extends PageOptions {
  query: string;
  filters?: Partial<Filters>;
}
