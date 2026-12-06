import type { ReactNode } from "react";

/** Responsive list → 2/3-column grid used for collection rows and skeletons. */
export default function CollectionGrid({ children }: { children: ReactNode }) {
  return (
    <div className="md:grid md:grid-cols-2 xl:grid-cols-3 xl:gap-x-6">
      {children}
    </div>
  );
}
