"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/features/theme/ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      className="icon-btn theme-btn"
      onClick={toggleTheme}
      aria-label="Switch theme"
    >
      {theme === "dark" ? <Sun size={24} /> : <Moon size={24} />}
    </button>
  );
}
