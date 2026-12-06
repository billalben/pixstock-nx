import { Suspense, type ReactNode } from "react";

interface HomeSectionProps {
  id: string;
  title: string;
  fallback: ReactNode;
  children: ReactNode;
}

/** Titled home-page section that streams its content in. */
export default function HomeSection({
  id,
  title,
  fallback,
  children,
}: HomeSectionProps) {
  const labelId = `${id}-label`;
  return (
    <section className="section mb-6 md:mb-9" aria-labelledby={labelId}>
      <div className="container">
        <h2
          id={labelId}
          className="mb-3 text-title-large md:mb-5 md:text-headline-small xl:mb-6 xl:text-headline-medium"
        >
          {title}
        </h2>
        <Suspense fallback={fallback}>{children}</Suspense>
      </div>
    </section>
  );
}
