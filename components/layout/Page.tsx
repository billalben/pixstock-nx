import type { ReactNode } from "react";

export function PageHeading({ children }: { children: ReactNode }) {
  return (
    <h1 className="mb-4 text-title-large capitalize md:text-headline-small xl:text-headline-medium">
      {children}
    </h1>
  );
}

/** Standard listing page shell: `<main>` + container + optional heading. */
export default function Page({
  title,
  children,
}: {
  title?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex-1 pt-3">
      <div className="container">
        {title && <PageHeading>{title}</PageHeading>}
        {children}
      </div>
    </main>
  );
}
