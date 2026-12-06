import type { CSSProperties, ReactNode } from "react";
import ErrorState from "@/components/ui/ErrorState";

/** `<main>` for pages under the fixed `AppBar`. */
export function DetailMain({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <main className="flex-1 pt-16">
      <div className={`container ${className}`}>{children}</div>
    </main>
  );
}

/** Full-page error shown when a detail resource fails to load. */
export function DetailError({ error }: { error: unknown }) {
  return (
    <DetailMain>
      <ErrorState error={error} />
    </DetailMain>
  );
}

/** Fits a frame of the media's aspect ratio inside the available space. */
export function fitAspect(width: number, height: number): CSSProperties {
  return {
    aspectRatio: `${width} / ${height}`,
    width: `min(100cqw, calc(100cqh * ${width / height}))`,
  };
}

interface DetailLayoutProps {
  header: ReactNode;
  /** The photo/video, sized with a `[container-type:size]` box. */
  media: ReactNode;
  /** Attribution line under the media. */
  credit: ReactNode;
  /** Title, info and "more like this". */
  children: ReactNode;
}

/** Two-column detail page: sticky media on the left, details on the right. */
export default function DetailLayout({
  header,
  media,
  credit,
  children,
}: DetailLayoutProps) {
  return (
    <>
      {header}
      <DetailMain className="xl:grid xl:max-w-360 xl:grid-cols-[1fr_minmax(0,1fr)] xl:items-start xl:gap-6">
        <div className="detail-wrapper grid h-147 grid-rows-[1fr_max-content] place-items-center pt-4 md:pt-6 xl:sticky xl:top-19 xl:h-197">
          {media}
          <p className="text-center text-title-small">{credit}</p>
        </div>
        <div>{children}</div>
      </DetailMain>
    </>
  );
}

export function DetailTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="mt-8 mb-4 text-title-large md:text-headline-medium xl:mt-10">
      {children}
    </h1>
  );
}

export function CreditLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="inline text-primary hover:underline"
    >
      {children}
    </a>
  );
}

/** "More like this" grid; renders nothing when there is nothing similar. */
export function SimilarSection({
  className = "",
  children,
  count,
}: {
  className?: string;
  count: number;
  children: ReactNode;
}) {
  if (count === 0) return null;
  return (
    <section className={className}>
      <h2 className="mb-3 text-title-large md:mb-5">More like this</h2>
      {children}
    </section>
  );
}
