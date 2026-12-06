"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/layout/Logo";
import ThemeToggle from "@/features/theme/ThemeToggle";

interface AppBarProps {
  /** Shown next to the logo (e.g. the collection name). */
  title?: string;
  /** Extra buttons placed before the theme toggle. */
  actions?: ReactNode;
}

/** Top bar for detail pages: back, logo, optional title, actions, theme. */
export default function AppBar({ title, actions }: AppBarProps) {
  const router = useRouter();

  return (
    <header className="fixed top-0 right-0 left-0 z-20 flex h-16 items-center gap-1 bg-surface px-[calc(var(--gutter)-12px)]">
      <button
        className="icon-btn"
        onClick={() => router.back()}
        aria-label="Go back"
      >
        <ArrowLeft size={24} />
      </button>

      <Logo className="shrink-0 text-[1.75rem] leading-none whitespace-nowrap sm:text-[2.6rem]" />

      {title && (
        <span className="ml-4 min-w-0 flex-1 truncate text-title-large">
          {title}
        </span>
      )}

      <div
        className={`flex shrink-0 items-center justify-end gap-1 ${title ? "" : "flex-1"}`}
      >
        {actions}
        <ThemeToggle />
      </div>
    </header>
  );
}
