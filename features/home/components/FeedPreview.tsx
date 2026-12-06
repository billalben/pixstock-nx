import type { ReactNode } from "react";
import Link from "next/link";

/** A media grid that fades out into an "Explore more" link. */
export default function FeedPreview({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      {children}
      <div className="pointer-events-none absolute -bottom-0.5 left-0 z-1 grid w-full place-items-center bg-linear-to-t from-background from-30% to-transparent pt-16 pb-6">
        <Link
          href={href}
          className="btn-primary pointer-events-auto flex h-10 items-center gap-2 rounded-full px-6 text-label-large"
        >
          Explore more
        </Link>
      </div>
    </div>
  );
}
